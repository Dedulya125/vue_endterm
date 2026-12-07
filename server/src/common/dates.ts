import dayjs, { Dayjs } from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import isoWeek from 'dayjs/plugin/isoWeek.js';
import relativeTime from 'dayjs/plugin/relativeTime.js';

dayjs.extend(utc);
dayjs.extend(isoWeek);
dayjs.extend(relativeTime);

export const DATE_FORMAT = 'YYYY-MM-DD';

export function day(value?: string | Date | Dayjs): Dayjs {
  if (value === undefined) return dayjs.utc(dayjs().format(DATE_FORMAT));
  if (typeof value === 'string') return dayjs.utc(value.slice(0, 10));
  return dayjs.utc(value).startOf('day');
}

export function todayStr(): string {
  return dayjs().format(DATE_FORMAT);
}

export function toDate(value: string | Dayjs): Date {
  return (typeof value === 'string' ? day(value) : value).toDate();
}

export function fmt(value: Date | Dayjs): string {
  return dayjs.utc(value).format(DATE_FORMAT);
}

export function isValidDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && dayjs.utc(value).isValid();
}

export function timeAgo(value: Date): string {
  return dayjs(value).fromNow();
}

export function minutesOf(time: string | null | undefined): number | null {
  if (!time) return null;
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

export function percent(part: number, total: number): number {
  return total ? Math.round((part / total) * 100) : 0;
}

export { dayjs };
