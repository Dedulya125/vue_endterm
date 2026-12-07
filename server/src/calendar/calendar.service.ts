import { BadRequestException, Injectable } from '@nestjs/common';
import type { AuthUser } from '../common/auth.decorators.js';
import { day, fmt, isValidDate, percent, todayStr } from '../common/dates.js';
import { compareTasks, PRIORITIES, PRIORITY_META, STATUS_META, STATUSES, type PresentedTask } from '../common/presenters.js';
import { GoalsService } from '../goals/goals.service.js';
import { TaskFiltersDto } from '../tasks/tasks.dto.js';
import { TasksService } from '../tasks/tasks.service.js';

function summarize(tasks: PresentedTask[]) {
  const done = tasks.filter((t) => t.status === 'DONE').length;
  return {
    total: tasks.length,
    done,
    inProgress: tasks.filter((t) => t.status === 'IN_PROGRESS').length,
    todo: tasks.filter((t) => t.status === 'TODO').length,
    overdue: tasks.filter((t) => t.isOverdue).length,
    progress: percent(done, tasks.length),
  };
}

@Injectable()
export class CalendarService {
  constructor(
    private readonly tasks: TasksService,
    private readonly goals: GoalsService,
  ) {}

  private anchor(value?: string) {
    if (!value) return day(todayStr());
    if (!isValidDate(value)) throw new BadRequestException('Date must be YYYY-MM-DD');
    return day(value);
  }

  async week(user: AuthUser, date: string | undefined, filters: TaskFiltersDto) {
    const anchor = this.anchor(date);
    const start = anchor.startOf('week');
    const end = start.add(6, 'day');
    const today = todayStr();
    const tasks = await this.tasks.findPresented(
      user,
      this.tasks.where(user, { ...filters, from: fmt(start), to: fmt(end) }),
    );
    tasks.sort(compareTasks);

    const days = Array.from({ length: 7 }, (_, i) => {
      const current = start.add(i, 'day');
      const key = fmt(current);
      const dayTasks = tasks.filter((t) => t.date === key);
      return {
        date: key,
        weekday: current.format('dddd'),
        short: current.format('ddd'),
        dayNumber: current.date(),
        monthShort: current.format('MMM'),
        isToday: key === today,
        isPast: key < today,
        isWeekend: current.day() === 0 || current.day() === 6,
        tasks: dayTasks,
        unscheduled: dayTasks.filter((t) => !t.startTime),
        summary: summarize(dayTasks),
      };
    });

    const hours = tasks.filter((t) => t.startTime).map((t) => Number(t.startTime!.slice(0, 2)));
    const firstHour = Math.min(8, ...hours);
    const lastHour = Math.max(17, ...hours);
    const slots = [];
    for (let hour = firstHour; hour <= lastHour; hour++) {
      const label = `${String(hour).padStart(2, '0')}:00`;
      slots.push({
        hour: label,
        label: day().hour(hour).format('h A'),
        cells: days.map((d) => ({
          date: d.date,
          tasks: d.tasks.filter((t) => t.startTime && Number(t.startTime.slice(0, 2)) === hour),
        })),
      });
    }

    const sameMonth = start.month() === end.month();
    return {
      start: fmt(start),
      end: fmt(end),
      label: sameMonth
        ? `${start.format('MMMM D')} – ${end.format('D, YYYY')}`
        : `${start.format('MMM D')} – ${end.format('MMM D, YYYY')}`,
      monthLabel: anchor.format('MMMM YYYY'),
      prev: fmt(start.subtract(7, 'day')),
      next: fmt(start.add(7, 'day')),
      today,
      isCurrentWeek: today >= fmt(start) && today <= fmt(end),
      days: days.map(({ unscheduled, ...rest }) => ({ ...rest, unscheduled })),
      slots,
      hasUnscheduled: days.some((d) => d.unscheduled.length),
      summary: summarize(tasks),
    };
  }

  async day(user: AuthUser, date: string, filters: TaskFiltersDto) {
    const current = this.anchor(date);
    const key = fmt(current);
    const [tasks, all] = await Promise.all([
      this.tasks.findPresented(user, this.tasks.where(user, { ...filters, from: key, to: key })),
      this.tasks.findPresented(user, this.tasks.where(user, { from: key, to: key })),
    ]);
    tasks.sort(compareTasks);
    const today = todayStr();
    const scheduledMinutes = tasks.reduce((sum, t) => sum + (t.durationMinutes ?? 0), 0);
    return {
      date: key,
      label: current.format('dddd, MMMM D, YYYY'),
      weekday: current.format('dddd'),
      shortLabel: current.format('D MMM'),
      relative: key === today ? 'Today' : key === fmt(day(today).add(1, 'day')) ? 'Tomorrow' : key === fmt(day(today).subtract(1, 'day')) ? 'Yesterday' : null,
      isToday: key === today,
      isPast: key < today,
      prev: fmt(current.subtract(1, 'day')),
      next: fmt(current.add(1, 'day')),
      week: fmt(current.startOf('week')),
      tasks,
      filtered: Object.values(filters).some((v) => v !== undefined && v !== ''),
      summary: {
        ...summarize(all),
        scheduledLabel: `${Math.floor(scheduledMinutes / 60)}h ${scheduledMinutes % 60}m`,
        byStatus: STATUSES.map((s) => ({ key: s, label: STATUS_META[s].label, color: STATUS_META[s].color, count: all.filter((t) => t.status === s).length })),
        byPriority: PRIORITIES.map((p) => ({ key: p, label: PRIORITY_META[p].label, color: PRIORITY_META[p].color, count: all.filter((t) => t.priority === p).length })),
      },
    };
  }

  async month(user: AuthUser, month: string | undefined, filters: TaskFiltersDto) {
    if (month && !/^\d{4}-\d{2}$/.test(month)) throw new BadRequestException('Month must be YYYY-MM');
    const first = month ? day(`${month}-01`) : day(todayStr()).startOf('month');
    const gridStart = first.startOf('week');
    const gridEnd = first.endOf('month').endOf('week').startOf('day');
    const today = todayStr();
    const tasks = await this.tasks.findPresented(user, this.tasks.where(user, { ...filters, from: fmt(gridStart), to: fmt(gridEnd) }));
    tasks.sort(compareTasks);
    const weeks = [];
    for (let cursor = gridStart; !cursor.isAfter(gridEnd); cursor = cursor.add(7, 'day')) {
      weeks.push({
        start: fmt(cursor),
        days: Array.from({ length: 7 }, (_, i) => {
          const current = cursor.add(i, 'day');
          const key = fmt(current);
          const dayTasks = tasks.filter((t) => t.date === key);
          return {
            date: key,
            dayNumber: current.date(),
            inMonth: current.month() === first.month(),
            isToday: key === today,
            isPast: key < today,
            tasks: dayTasks.slice(0, 3).map((t) => ({ id: t.id, title: t.title, status: t.status, statusColor: t.statusColor, priorityColor: t.priorityColor, startTime: t.startTime })),
            more: Math.max(0, dayTasks.length - 3),
            summary: summarize(dayTasks),
          };
        }),
      });
    }
    const inMonth = tasks.filter((t) => t.date.startsWith(first.format('YYYY-MM')));
    return {
      month: first.format('YYYY-MM'),
      label: first.format('MMMM YYYY'),
      prev: first.subtract(1, 'month').format('YYYY-MM'),
      next: first.add(1, 'month').format('YYYY-MM'),
      weekdays: Array.from({ length: 7 }, (_, i) => gridStart.add(i, 'day').format('ddd')),
      weeks,
      summary: summarize(inMonth),
      goals: await this.goals.forMonth(user.id, first.year(), first.month() + 1),
    };
  }

}
