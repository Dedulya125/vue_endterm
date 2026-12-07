import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { AuthUser } from '../common/auth.decorators.js';
import { day, dayjs, fmt, percent, todayStr, toDate } from '../common/dates.js';
import { presentUser, presentUserShort, STATUS_META, STATUSES } from '../common/presenters.js';
import { visibleTasks } from '../common/task-scope.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateProjectDto, CreateTeamDto, UpdateProjectDto, UpdateTeamDto } from './projects.dto.js';

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  private async projectStats(user: AuthUser, projectIds: number[]) {
    const rows = await this.prisma.task.groupBy({
      by: ['projectId', 'status'],
      where: { AND: [visibleTasks(user), { projectId: { in: projectIds } }] },
      _count: { _all: true },
    });
    const stats = new Map<number, { total: number; done: number }>();
    for (const row of rows) {
      const entry = stats.get(row.projectId!) ?? { total: 0, done: 0 };
      entry.total += row._count._all;
      if (row.status === 'DONE') entry.done += row._count._all;
      stats.set(row.projectId!, entry);
    }
    return stats;
  }

  async navigation(user: AuthUser) {
    const [projects, teams] = await Promise.all([
      this.prisma.project.findMany({ orderBy: { id: 'asc' }, select: { id: true, name: true } }),
      this.prisma.team.findMany({
        orderBy: { id: 'asc' },
        include: { members: { select: { id: true, name: true, avatar: true, position: true } } },
      }),
    ]);
    const stats = await this.projectStats(user, projects.map((p) => p.id));
    return {
      projects: projects.map((p) => ({ ...p, open: (stats.get(p.id)?.total ?? 0) - (stats.get(p.id)?.done ?? 0) })),
      teams: teams.map((t) => ({ id: t.id, name: t.name, memberCount: t.members.length, members: t.members.map(presentUserShort), isMember: t.members.some((m) => m.id === user.id) })),
    };
  }

  async options() {
    const [projects, users] = await Promise.all([
      this.prisma.project.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
      this.prisma.user.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true, avatar: true, position: true } }),
    ]);
    return {
      projects: projects.map((p) => ({ value: p.id, label: p.name })),
      users: users.map((u) => ({ value: u.id, label: u.name, ...presentUserShort(u) })),
      statuses: STATUSES.map((s) => ({ value: s, label: STATUS_META[s].label, color: STATUS_META[s].color })),
      priorities: [
        { value: 'HIGH', label: 'High', color: '#593BF2' },
        { value: 'MEDIUM', label: 'Medium', color: '#FF692E' },
        { value: 'LOW', label: 'Low', color: '#F5B544' },
      ],
    };
  }

  async get(user: AuthUser, id: number) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        owner: { select: { id: true, name: true, avatar: true, position: true } },
        team: { include: { members: { select: { id: true, name: true, avatar: true, position: true } } } },
      },
    });
    if (!project) throw new NotFoundException('Project not found');
    const today = toDate(todayStr());
    const scope = { AND: [visibleTasks(user), { projectId: id }] };
    const [byStatus, overdue] = await Promise.all([
      this.prisma.task.groupBy({ by: ['status'], where: scope, _count: { _all: true } }),
      this.prisma.task.count({ where: { AND: [scope, { status: { not: 'DONE' }, date: { lt: today } }] } }),
    ]);
    const count = (status: string) => byStatus.find((r) => r.status === status)?._count._all ?? 0;
    const total = byStatus.reduce((sum, r) => sum + r._count._all, 0);
    return {
      id: project.id,
      name: project.name,
      teamId: project.teamId,
      canManage: user.role === 'ADMIN',
      owner: presentUserShort(project.owner),
      team: project.team ? { id: project.team.id, name: project.team.name, members: project.team.members.map(presentUserShort) } : null,
      stats: [
        { key: 'total', title: 'Total tasks', value: total, tone: 'violet' },
        { key: 'progress', title: 'In progress', value: count('IN_PROGRESS'), tone: 'sky' },
        { key: 'done', title: 'Completed', value: count('DONE'), tone: 'peach' },
        { key: 'overdue', title: 'Overdue', value: overdue, tone: 'lime' },
      ],
      progress: percent(count('DONE'), total),
    };
  }

  async createProject(user: AuthUser, dto: CreateProjectDto) {
    const project = await this.prisma.project.create({
      data: { name: dto.name, teamId: dto.teamId ?? null, ownerId: user.id },
    });
    return { id: project.id, name: project.name };
  }

  async updateProject(id: number, dto: UpdateProjectDto) {
    await this.findProject(id);
    if (dto.teamId) await this.findTeam(dto.teamId);
    const project = await this.prisma.project.update({
      where: { id },
      data: { name: dto.name, teamId: dto.teamId === undefined ? undefined : dto.teamId },
    });
    return { id: project.id, name: project.name };
  }

  async removeProject(id: number) {
    await this.findProject(id);
    await this.prisma.project.delete({ where: { id } });
    return { id };
  }

  private async findProject(id: number) {
    const project = await this.prisma.project.findUnique({ where: { id } });
    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  private async checkUsers(ids: number[]) {
    const found = await this.prisma.user.count({ where: { id: { in: ids } } });
    if (found !== ids.length) throw new BadRequestException('Some of the selected users do not exist');
  }

  async createTeam(dto: CreateTeamDto) {
    const ids = [...new Set(dto.memberIds ?? [])];
    await this.checkUsers(ids);
    const team = await this.prisma.team.create({
      data: { name: dto.name, members: { connect: ids.map((id) => ({ id })) } },
      include: { members: true },
    });
    return { id: team.id, name: team.name, members: team.members.map(presentUser) };
  }

  async updateTeam(id: number, dto: UpdateTeamDto) {
    await this.findTeam(id);
    const ids = dto.memberIds ? [...new Set(dto.memberIds)] : undefined;
    if (ids) await this.checkUsers(ids);
    const team = await this.prisma.team.update({
      where: { id },
      data: { name: dto.name, members: ids ? { set: ids.map((memberId) => ({ id: memberId })) } : undefined },
      include: { members: true },
    });
    return { id: team.id, name: team.name, members: team.members.map(presentUser) };
  }

  async removeTeam(id: number) {
    await this.findTeam(id);
    await this.prisma.team.delete({ where: { id } });
    return { id };
  }

  private async findTeam(id: number) {
    const team = await this.prisma.team.findUnique({ where: { id } });
    if (!team) throw new NotFoundException('Team not found');
    return team;
  }

  async getTeam(user: AuthUser, id: number) {
    const team = await this.prisma.team.findUnique({
      where: { id },
      include: { members: { select: { id: true, name: true, email: true, avatar: true, position: true, role: true }, orderBy: { name: 'asc' } } },
    });
    if (!team) throw new NotFoundException('Team not found');
    const today = day(todayStr());
    const todayKey = fmt(today);
    const memberIds = team.members.map((m) => m.id);
    const tasks = await this.prisma.task.findMany({
      where: { assignees: { some: { id: { in: memberIds } } } },
      select: { status: true, date: true, completedAt: true, assignees: { select: { id: true } } },
    });
    const members = team.members.map((m) => {
      const own = tasks.filter((t) => t.assignees.some((a) => a.id === m.id));
      return {
        ...presentUser(m),
        open: own.filter((t) => t.status !== 'DONE').length,
        overdue: own.filter((t) => t.status !== 'DONE' && fmt(t.date) < todayKey).length,
        doneThisMonth: own.filter((t) => !!t.completedAt && dayjs(t.completedAt).isSame(today, 'month')).length,
      };
    });
    return { id: team.id, name: team.name, canManage: user.role === 'ADMIN', memberIds, members };
  }
}
