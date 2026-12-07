import type { Priority, Role, TaskStatus } from '../generated/prisma/enums.js';
import { day, fmt, minutesOf, timeAgo, todayStr } from './dates.js';

export const STATUS_META: Record<TaskStatus, { label: string; color: string }> = {
  TODO: { label: 'To Do', color: '#593BF2' },
  IN_PROGRESS: { label: 'In Progress', color: '#B07CFF' },
  DONE: { label: 'Done', color: '#FF692E' },
};

export const PRIORITY_META: Record<Priority, { label: string; color: string; weight: number }> = {
  HIGH: { label: 'High', color: '#593BF2', weight: 3 },
  MEDIUM: { label: 'Medium', color: '#FF692E', weight: 2 },
  LOW: { label: 'Low', color: '#F5B544', weight: 1 },
};

export const STATUSES = Object.keys(STATUS_META) as TaskStatus[];
export const PRIORITIES = Object.keys(PRIORITY_META) as Priority[];

const AVATAR_COLORS = ['#593BF2', '#FF692E', '#12B5A6', '#E2557B', '#3A8DFF', '#9B51E0', '#F5A524', '#2E9F5E'];

export interface UserLike {
  id: number;
  name: string;
  email?: string;
  position?: string | null;
  avatar?: string | null;
  role?: Role;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function userColor(id: number): string {
  return AVATAR_COLORS[id % AVATAR_COLORS.length];
}

export function presentUserShort(user: UserLike) {
  return {
    id: user.id,
    name: user.name,
    initials: initials(user.name),
    color: userColor(user.id),
    avatar: user.avatar ?? null,
    position: user.position ?? null,
  };
}

export function presentUser(user: UserLike) {
  return {
    ...presentUserShort(user),
    email: user.email,
    role: user.role,
    roleLabel: user.role === 'ADMIN' ? 'Admin' : 'Member',
  };
}

export interface TaskLike {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: Priority;
  date: Date;
  startTime: string | null;
  endTime: string | null;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  creatorId: number;
  project?: { id: number; name: string } | null;
  assignees?: UserLike[];
  creator?: UserLike;
}

export interface Viewer {
  id: number;
  role: Role;
}

export function canEditTask(task: TaskLike, viewer: Viewer): boolean {
  if (viewer.role === 'ADMIN' || task.creatorId === viewer.id) return true;
  return (task.assignees ?? []).some((user) => user.id === viewer.id);
}

export function canDeleteTask(task: TaskLike, viewer: Viewer): boolean {
  return viewer.role === 'ADMIN' || task.creatorId === viewer.id;
}

export function timeLabel(start: string | null, end: string | null): string | null {
  if (!start) return null;
  return end ? `${start} - ${end}` : start;
}

export function presentTask(task: TaskLike, viewer: Viewer) {
  const date = fmt(task.date);
  const isOverdue = task.status !== 'DONE' && date < todayStr();
  const start = minutesOf(task.startTime);
  const end = minutesOf(task.endTime);
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    status: task.status,
    statusLabel: STATUS_META[task.status].label,
    statusColor: STATUS_META[task.status].color,
    priority: task.priority,
    priorityLabel: PRIORITY_META[task.priority].label,
    priorityColor: PRIORITY_META[task.priority].color,
    date,
    dateLabel: day(task.date).format('ddd, D MMM YYYY'),
    shortDateLabel: day(task.date).format('D MMM'),
    startTime: task.startTime,
    endTime: task.endTime,
    timeLabel: timeLabel(task.startTime, task.endTime),
    durationMinutes: start !== null && end !== null ? end - start : null,
    project: task.project ? { id: task.project.id, name: task.project.name } : null,
    assignees: (task.assignees ?? []).map(presentUserShort),
    creator: task.creator ? presentUserShort(task.creator) : null,
    completedAt: task.completedAt,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
    updatedLabel: timeAgo(task.updatedAt),
    isOverdue,
    canEdit: canEditTask(task, viewer),
    canDelete: canDeleteTask(task, viewer),
  };
}

export type PresentedTask = ReturnType<typeof presentTask>;

export const TASK_INCLUDE = {
  project: { select: { id: true, name: true } },
  assignees: { select: { id: true, name: true, avatar: true, position: true } },
  creator: { select: { id: true, name: true, avatar: true, position: true } },
} as const;

export function compareTasks(a: { startTime: string | null; priority: Priority; title: string }, b: { startTime: string | null; priority: Priority; title: string }) {
  const sa = a.startTime ?? '99:99';
  const sb = b.startTime ?? '99:99';
  if (sa !== sb) return sa < sb ? -1 : 1;
  const pw = PRIORITY_META[b.priority].weight - PRIORITY_META[a.priority].weight;
  if (pw) return pw;
  return a.title.localeCompare(b.title);
}
