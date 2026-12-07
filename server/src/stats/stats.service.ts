import { Injectable } from '@nestjs/common';
import { ActivityService } from '../activity/activity.service.js';
import type { AuthUser } from '../common/auth.decorators.js';
import { day, dayjs, fmt, minutesOf, percent, todayStr } from '../common/dates.js';
import { compareTasks, PRIORITIES, PRIORITY_META, presentUserShort, STATUS_META, STATUSES, timeLabel } from '../common/presenters.js';
import { assignedTo, visibleTasks } from '../common/task-scope.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

const TASK_SELECT = {
  id: true,
  title: true,
  status: true,
  priority: true,
  date: true,
  startTime: true,
  endTime: true,
  completedAt: true,
  createdAt: true,
  updatedAt: true,
  project: { select: { id: true, name: true } },
  assignees: { select: { id: true } },
} as const;

type Row = Prisma.TaskGetPayload<{ select: typeof TASK_SELECT }>;

function card(key: string, title: string, value: number, caption: string, tone: string, icon: string) {
  return { key, title, value, caption, tone, icon };
}

@Injectable()
export class StatsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly activity: ActivityService,
  ) {}

  private rows(where: Prisma.TaskWhereInput): Promise<Row[]> {
    return this.prisma.task.findMany({ where, select: TASK_SELECT });
  }

  async dashboard(user: AuthUser) {
    const tasks = await this.rows(visibleTasks(user));
    const today = day(todayStr());
    const todayKey = fmt(today);
    const monthStart = today.startOf('month');
    const current = tasks.filter((t) => dayjs.utc(t.date).isSame(monthStart, 'month'));

    const cards = [
      card('total', 'Total tasks', current.length, 'Scheduled this month', 'violet', 'list-checks'),
      card('overdue', 'Overdue tasks', tasks.filter((t) => t.status !== 'DONE' && fmt(t.date) < todayKey).length, 'Past their due date', 'lime', 'alarm-clock'),
      card('open', 'Open tasks', current.filter((t) => t.status !== 'DONE').length, 'Still to finish this month', 'sky', 'folder-open'),
      card('completed', 'Completed tasks', tasks.filter((t) => t.completedAt && dayjs(t.completedAt).isSame(monthStart, 'month')).length, 'Finished this month', 'peach', 'circle-check'),
    ];

    const daysLeft = monthStart.endOf('month').diff(today, 'day');
    const ticks = 30;
    const workload = [
      { key: 'IN_PROGRESS', title: 'Work in Progress', color: '#593BF2', count: current.filter((t) => t.status === 'IN_PROGRESS').length },
      { key: 'DONE', title: 'Completed', color: '#12B5A6', count: current.filter((t) => t.status === 'DONE').length },
    ].map((item) => {
      const pct = percent(item.count, current.length);
      return { ...item, percent: pct, filled: Math.round((pct / 100) * ticks), ticks, daysLabel: `${daysLeft} Days` };
    });

    return {
      title: 'Dashboard',
      monthLabel: today.format('MMMM YYYY'),
      cards,
      workload,
      timeline: this.timeline(tasks.filter((t) => fmt(t.date) === todayKey && t.startTime)),
      upcoming: this.upcoming(tasks, today),
    };
  }

  private upcoming(tasks: Row[], today: dayjs.Dayjs) {
    const todayKey = fmt(today);
    const items = tasks
      .filter((t) => t.status !== 'DONE' && fmt(t.date) >= todayKey)
      .sort((a, b) => fmt(a.date).localeCompare(fmt(b.date)) || compareTasks(a, b))
      .slice(0, 6)
      .map((t) => {
        const daysLeft = dayjs.utc(t.date).diff(today, 'day');
        return {
          id: t.id,
          title: t.title,
          color: PRIORITY_META[t.priority].color,
          project: t.project?.name ?? null,
          dateLabel: dayjs.utc(t.date).format('ddd, D MMM'),
          timeLabel: timeLabel(t.startTime, t.endTime),
          dueLabel: daysLeft === 0 ? 'Today' : daysLeft === 1 ? 'Tomorrow' : `In ${daysLeft} days`,
          urgent: daysLeft <= 1,
          priorityLabel: PRIORITY_META[t.priority].label,
          priorityColor: PRIORITY_META[t.priority].color,
        };
      });
    return { items, total: tasks.filter((t) => t.status !== 'DONE' && fmt(t.date) >= todayKey).length };
  }

  private timeline(tasks: Row[]) {
    const items = tasks
      .map((t) => ({ task: t, start: minutesOf(t.startTime)!, end: minutesOf(t.endTime) ?? minutesOf(t.startTime)! + 60 }))
      .sort((a, b) => a.start - b.start);
    const from = Math.min(7 * 60, ...items.map((i) => Math.floor(i.start / 60) * 60));
    const to = Math.max(15 * 60, ...items.map((i) => Math.ceil(i.end / 60) * 60));
    const span = to - from;
    const rows: number[] = [];
    const placed = items.map((item) => {
      let row = rows.findIndex((end) => end <= item.start);
      if (row === -1) {
        rows.push(item.end);
        row = rows.length - 1;
      } else rows[row] = item.end;
      return {
        id: item.task.id,
        title: item.task.title,
        status: item.task.status,
        timeLabel: `${item.task.startTime} - ${item.task.endTime ?? ''}`.trim(),
        color: STATUS_META[item.task.status].color,
        done: item.task.status === 'DONE',
        row,
        left: ((item.start - from) / span) * 100,
        width: Math.max(((item.end - item.start) / span) * 100, 12),
      };
    });
    const now = dayjs();
    const nowMinutes = now.hour() * 60 + now.minute();
    const marks = [];
    for (let m = from; m <= to; m += 60) {
      marks.push({ label: dayjs().hour(m / 60).minute(0).format('HH:mm'), left: ((m - from) / span) * 100 });
    }
    return {
      marks,
      rows: Math.max(rows.length, 1),
      items: placed,
      now: nowMinutes >= from && nowMinutes <= to ? { left: ((nowMinutes - from) / span) * 100, label: now.format('hh:mmA') } : null,
    };
  }

  async overview(user: AuthUser) {
    const tasks = await this.rows(assignedTo(user.id));
    const now = dayjs();
    const today = day(todayStr());

    const weeks = Array.from({ length: 12 }, (_, i) => today.startOf('week').subtract(11 - i, 'week'));
    const priorityBreakdown = {
      categories: weeks.map((w) => w.format('D MMM')),
      series: PRIORITIES.map((p) => {
        let running = tasks.filter((t) => t.priority === p && dayjs.utc(t.date).isBefore(weeks[0])).length;
        return {
          name: PRIORITY_META[p].label,
          color: PRIORITY_META[p].color,
          data: weeks.map((w) => {
            running += tasks.filter((t) => t.priority === p && !dayjs.utc(t.date).isBefore(w) && dayjs.utc(t.date).isBefore(w.add(1, 'week'))).length;
            return running;
          }),
        };
      }),
    };

    const statusOverview = STATUSES.map((s) => {
      const count = tasks.filter((t) => t.status === s).length;
      return { key: s, label: STATUS_META[s].label, color: STATUS_META[s].color, count, percent: percent(count, tasks.length), caption: `${count} Work` };
    });

    const [members, recentActivity] = await Promise.all([
      this.prisma.user.findMany({
        where: { teams: { some: { members: { some: { id: user.id } } } } },
        select: { id: true, name: true, avatar: true, position: true, tasks: { select: { status: true, date: true } } },
      }),
      this.activity.recent({ OR: [{ userId: user.id }, { task: assignedTo(user.id) }] }, 6),
    ]);
    const days = Array.from({ length: 7 }, (_, i) => now.startOf('day').subtract(6 - i, 'day'));
    const perDay = days.map((d) => tasks.filter((t) => t.completedAt && dayjs(t.completedAt).isSame(d, 'day')).length);
    const thisWeek = perDay.reduce((a, b) => a + b, 0);
    const completedWeek = {
      totalLabel: `${thisWeek} tasks`,
      categories: days.map((d) => d.format('ddd')),
      data: perDay,
    };

    const monthStart = today.startOf('month');
    const ranked = members
      .map((m) => {
        const monthTasks = m.tasks.filter((t) => dayjs.utc(t.date).isSame(monthStart, 'month'));
        return { user: presentUserShort(m), total: monthTasks.length, done: monthTasks.filter((t) => t.status === 'DONE').length };
      })
      .filter((m) => m.total)
      .sort((a, b) => b.done - a.done)
      .slice(0, 4);
    const colors = ['#593BF2', '#B07CFF', '#FF692E', '#12B5A6'];
    const sumDone = ranked.reduce((s, r) => s + r.done, 0);
    const sumTotal = ranked.reduce((s, r) => s + r.total, 0);
    const completionByAssignee = {
      percent: percent(sumDone, sumTotal),
      caption: 'work done by assignee',
      labels: ranked.map((r) => r.user.name),
      series: ranked.map((r) => r.done),
      colors: colors.slice(0, ranked.length),
      items: ranked.map((r, i) => ({ ...r, color: colors[i], percent: percent(r.done, sumDone) })),
    };

    return {
      title: 'My Tasks',
      priorityBreakdown,
      statusOverview,
      completedWeek,
      completionByAssignee,
      recentActivity,
    };
  }
}
