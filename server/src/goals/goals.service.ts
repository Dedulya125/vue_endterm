import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { Goal } from '../generated/prisma/client.js';
import type { AuthUser } from '../common/auth.decorators.js';
import { dayjs, percent } from '../common/dates.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateGoalDto, UpdateGoalDto } from './goals.dto.js';

const STATUS = {
  done: { label: 'Done', color: '#12B76A' },
  active: { label: 'In progress', color: '#593BF2' },
  upcoming: { label: 'Upcoming', color: '#8E8B99' },
  missed: { label: 'Missed', color: '#F04438' },
};

type Presented = ReturnType<GoalsService['present']>;

@Injectable()
export class GoalsService {
  constructor(private readonly prisma: PrismaService) {}

  private range(year: number, month?: number | null) {
    const start = month ? dayjs.utc(`${year}-${String(month).padStart(2, '0')}-01`) : dayjs.utc(`${year}-01-01`);
    return { start, end: start.add(1, month ? 'month' : 'year') };
  }

  present(goal: Goal) {
    const { start, end } = this.range(goal.year, goal.month);
    const now = dayjs();
    let status: keyof typeof STATUS = 'active';
    if (goal.done) status = 'done';
    else if (now.isBefore(start)) status = 'upcoming';
    else if (!now.isBefore(end)) status = 'missed';
    return {
      id: goal.id,
      title: goal.title,
      description: goal.description,
      period: goal.period,
      year: goal.year,
      month: goal.month,
      done: goal.done,
      periodLabel: goal.month ? start.format('MMMM YYYY') : String(goal.year),
      status,
      statusLabel: STATUS[status].label,
      statusColor: STATUS[status].color,
    };
  }

  private summarize(goals: Presented[]) {
    const done = goals.filter((g) => g.done).length;
    return {
      total: goals.length,
      done,
      missed: goals.filter((g) => g.status === 'missed').length,
      active: goals.filter((g) => g.status === 'active').length,
      progress: percent(done, goals.length),
    };
  }

  async overview(user: AuthUser, year: number) {
    const goals = (await this.prisma.goal.findMany({ where: { userId: user.id, year }, orderBy: { createdAt: 'asc' } })).map((g) => this.present(g));
    const now = dayjs();
    const yearGoals = goals.filter((g) => g.period === 'YEAR');
    const months = Array.from({ length: 12 }, (_, index) => {
      const start = dayjs.utc(`${year}-${String(index + 1).padStart(2, '0')}-01`);
      const list = goals.filter((g) => g.period === 'MONTH' && g.month === index + 1);
      return {
        month: index + 1,
        label: start.format('MMMM'),
        isCurrent: now.year() === year && now.month() === index,
        goals: list,
        summary: this.summarize(list),
      };
    });
    return {
      year,
      prevYear: year - 1,
      nextYear: year + 1,
      yearGoals,
      yearSummary: this.summarize(yearGoals),
      months,
      summary: this.summarize(goals),
    };
  }

  async forMonth(userId: number, year: number, month: number) {
    const goals = await this.prisma.goal.findMany({ where: { userId, period: 'MONTH', year, month }, orderBy: { createdAt: 'asc' } });
    const list = goals.map((g) => this.present(g));
    return { goals: list, summary: this.summarize(list) };
  }

  private normalize(dto: CreateGoalDto | UpdateGoalDto, current?: Goal) {
    const period = dto.period ?? current?.period;
    const month = period === 'YEAR' ? null : (dto.month ?? current?.month ?? null);
    if (period === 'MONTH' && !month) throw new BadRequestException('Choose a month for a monthly goal');
    return { period: period!, year: dto.year ?? current!.year, month };
  }

  async create(user: AuthUser, dto: CreateGoalDto) {
    const goal = await this.prisma.goal.create({
      data: { title: dto.title, description: dto.description || null, done: dto.done ?? false, userId: user.id, ...this.normalize(dto) },
    });
    return this.present(goal);
  }

  private async owned(user: AuthUser, id: number) {
    const goal = await this.prisma.goal.findUnique({ where: { id } });
    if (!goal) throw new NotFoundException('Goal not found');
    if (goal.userId !== user.id && user.role !== 'ADMIN') throw new ForbiddenException('This goal belongs to another user');
    return goal;
  }

  async update(user: AuthUser, id: number, dto: UpdateGoalDto) {
    const current = await this.owned(user, id);
    const goal = await this.prisma.goal.update({
      where: { id },
      data: {
        ...this.normalize(dto, current),
        title: dto.title ?? undefined,
        description: dto.description !== undefined ? dto.description || null : undefined,
        done: dto.done ?? undefined,
      },
    });
    return this.present(goal);
  }

  async remove(user: AuthUser, id: number) {
    await this.owned(user, id);
    await this.prisma.goal.delete({ where: { id } });
    return { id };
  }
}
