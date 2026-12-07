import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { ActivityService } from '../activity/activity.service.js';
import type { AuthUser } from '../common/auth.decorators.js';
import { day, fmt, minutesOf, toDate, todayStr } from '../common/dates.js';
import {
  canDeleteTask,
  canEditTask,
  compareTasks,
  PRIORITY_META,
  presentTask,
  STATUS_META,
  STATUSES,
  TASK_INCLUDE,
} from '../common/presenters.js';
import { assignedTo, visibleTasks } from '../common/task-scope.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateTaskDto, TaskFiltersDto, TaskQueryDto, UpdateTaskDto } from './tasks.dto.js';

const STATUS_ORDER = { TODO: 0, IN_PROGRESS: 1, DONE: 2 };

@Injectable()
export class TasksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly activity: ActivityService,
  ) {}

  where(user: AuthUser, filters: TaskFiltersDto & Partial<TaskQueryDto> = {}): Prisma.TaskWhereInput {
    const and: Prisma.TaskWhereInput[] = [visibleTasks(user)];
    if (filters.mine) and.push(assignedTo(user.id));
    if (filters.search) {
      and.push({
        OR: [
          { title: { contains: filters.search } },
          { description: { contains: filters.search } },
          { project: { name: { contains: filters.search } } },
        ],
      });
    }
    if (filters.status) and.push({ status: filters.status });
    if (filters.priority) and.push({ priority: filters.priority });
    if (filters.projectId) and.push({ projectId: filters.projectId });
    if (filters.assigneeId) and.push(assignedTo(filters.assigneeId));
    if (filters.from) and.push({ date: { gte: toDate(filters.from) } });
    if (filters.to) and.push({ date: { lte: toDate(filters.to) } });
    const today = toDate(todayStr());
    if (filters.scope === 'overdue') and.push({ status: { not: 'DONE' }, date: { lt: today } });
    if (filters.scope === 'today') and.push({ date: today });
    if (filters.scope === 'upcoming') and.push({ date: { gt: today } });
    return { AND: and };
  }

  findPresented(user: AuthUser, where: Prisma.TaskWhereInput) {
    return this.prisma.task
      .findMany({ where, include: TASK_INCLUDE })
      .then((tasks) => tasks.map((task) => presentTask(task, user)));
  }

  async list(user: AuthUser, query: TaskQueryDto) {
    const tasks = await this.findPresented(user, this.where(user, query));
    const sort = query.sort ?? 'date';
    const direction = (query.order ?? (sort === 'updatedAt' ? 'desc' : 'asc')) === 'asc' ? 1 : -1;
    tasks.sort((a, b) => {
      let result = 0;
      if (sort === 'date') result = a.date.localeCompare(b.date) || compareTasks(a, b);
      if (sort === 'title') result = a.title.localeCompare(b.title);
      if (sort === 'priority') result = PRIORITY_META[a.priority].weight - PRIORITY_META[b.priority].weight;
      if (sort === 'status') result = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
      if (sort === 'updatedAt') result = +a.updatedAt - +b.updatedAt;
      return result * direction || a.id - b.id;
    });
    const pageSize = query.pageSize ?? 10;
    const pages = Math.max(1, Math.ceil(tasks.length / pageSize));
    const page = Math.min(query.page ?? 1, pages);
    const counts = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<string, number>;
    tasks.forEach((task) => counts[task.status]++);
    return {
      items: tasks.slice((page - 1) * pageSize, page * pageSize),
      total: tasks.length,
      page,
      pageSize,
      pages,
      statusCounts: STATUSES.map((status) => ({ key: status, label: STATUS_META[status].label, color: STATUS_META[status].color, count: counts[status] })),
    };
  }

  async board(user: AuthUser, query: TaskQueryDto) {
    const today = day(todayStr());
    const from = query.from ?? fmt(today.subtract(14, 'day'));
    const to = query.to ?? fmt(today.add(14, 'day'));
    const tasks = await this.findPresented(user, this.where(user, { ...query, from, to }));
    tasks.sort((a, b) => a.date.localeCompare(b.date) || compareTasks(a, b));
    return {
      from,
      to,
      rangeLabel: `${day(from).format('D MMM')} – ${day(to).format('D MMM YYYY')}`,
      columns: STATUSES.map((status) => {
        const items = tasks.filter((t) => t.status === status);
        return {
          key: status,
          label: STATUS_META[status].label,
          color: STATUS_META[status].color,
          count: items.length,
          tasks: status === 'DONE' ? items.reverse() : items,
        };
      }),
    };
  }

  async get(user: AuthUser, id: number) {
    const task = await this.prisma.task.findFirst({ where: { AND: [{ id }, visibleTasks(user)] }, include: TASK_INCLUDE });
    if (!task) throw new NotFoundException('Task not found');
    const activity = await this.activity.recent({ taskId: id }, 10);
    return {
      ...presentTask(task, user),
      activity,
      dayLink: fmt(task.date),
    };
  }

  private async validateRelations(dto: CreateTaskDto | UpdateTaskDto) {
    if (dto.startTime && dto.endTime && minutesOf(dto.endTime)! <= minutesOf(dto.startTime)!) {
      throw new BadRequestException('End time must be later than start time');
    }
    if (!dto.startTime && dto.endTime) throw new BadRequestException('Set a start time before the end time');
    if (dto.date && !day(dto.date).isValid()) throw new BadRequestException('Invalid date');
    if (dto.projectId) {
      const project = await this.prisma.project.findUnique({ where: { id: dto.projectId } });
      if (!project) throw new BadRequestException('Project not found');
    }
    if (dto.assigneeIds?.length) {
      const found = await this.prisma.user.count({ where: { id: { in: dto.assigneeIds } } });
      if (found !== dto.assigneeIds.length) throw new BadRequestException('Some assignees do not exist');
    }
  }

  async create(user: AuthUser, dto: CreateTaskDto) {
    await this.validateRelations(dto);
    const assigneeIds = dto.assigneeIds?.length ? dto.assigneeIds : [user.id];
    const status = dto.status ?? 'TODO';
    const task = await this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description || null,
        status,
        priority: dto.priority ?? 'MEDIUM',
        date: toDate(dto.date),
        startTime: dto.startTime ?? null,
        endTime: dto.startTime ? (dto.endTime ?? null) : null,
        projectId: dto.projectId ?? null,
        completedAt: status === 'DONE' ? new Date() : null,
        creatorId: user.id,
        assignees: { connect: assigneeIds.map((id) => ({ id })) },
      },
      include: TASK_INCLUDE,
    });
    await this.activity.log(user.id, 'created', `created “${task.title}”`, task.id);
    return presentTask(task, user);
  }

  async update(user: AuthUser, id: number, dto: UpdateTaskDto) {
    const current = await this.prisma.task.findFirst({ where: { AND: [{ id }, visibleTasks(user)] }, include: TASK_INCLUDE });
    if (!current) throw new NotFoundException('Task not found');
    if (!canEditTask(current, user)) throw new ForbiddenException('You cannot edit this task');
    const merged = {
      startTime: dto.startTime !== undefined ? dto.startTime : current.startTime,
      endTime: dto.endTime !== undefined ? dto.endTime : dto.startTime === null ? null : current.endTime,
      date: dto.date,
      projectId: dto.projectId,
      assigneeIds: dto.assigneeIds,
    };
    await this.validateRelations(merged);
    const data: Prisma.TaskUpdateInput = {};
    if (dto.title !== undefined) data.title = dto.title;
    if (dto.description !== undefined) data.description = dto.description || null;
    if (dto.priority) data.priority = dto.priority;
    if (dto.date) data.date = toDate(dto.date);
    if (dto.startTime !== undefined) data.startTime = dto.startTime;
    if (dto.endTime !== undefined || dto.startTime === null) data.endTime = merged.startTime ? merged.endTime : null;
    if (dto.projectId !== undefined) data.project = dto.projectId ? { connect: { id: dto.projectId } } : { disconnect: true };
    if (dto.assigneeIds) data.assignees = { set: (dto.assigneeIds.length ? dto.assigneeIds : [user.id]).map((uid) => ({ id: uid })) };
    if (dto.status && dto.status !== current.status) {
      data.status = dto.status;
      data.completedAt = dto.status === 'DONE' ? new Date() : null;
    }
    const task = await this.prisma.task.update({ where: { id }, data, include: TASK_INCLUDE });
    if (dto.status && dto.status !== current.status) {
      const verb = dto.status === 'DONE' ? 'completed' : `moved to ${STATUS_META[dto.status].label}`;
      await this.activity.log(user.id, dto.status === 'DONE' ? 'completed' : 'status', `${verb} “${task.title}”`, task.id);
    } else {
      await this.activity.log(user.id, 'updated', `updated “${task.title}”`, task.id);
    }
    return presentTask(task, user);
  }

  async remove(user: AuthUser, id: number) {
    const task = await this.prisma.task.findFirst({ where: { AND: [{ id }, visibleTasks(user)] }, include: TASK_INCLUDE });
    if (!task) throw new NotFoundException('Task not found');
    if (!canDeleteTask(task, user)) throw new ForbiddenException('Only the author or an admin can delete this task');
    await this.prisma.task.delete({ where: { id } });
    await this.activity.log(user.id, 'deleted', `deleted “${task.title}”`, null);
    return { id, date: fmt(task.date) };
  }
}
