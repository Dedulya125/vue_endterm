import type { Prisma } from '../generated/prisma/client.js';
import type { AuthUser } from './auth.decorators.js';

export function visibleTasks(user: AuthUser): Prisma.TaskWhereInput {
  if (user.role === 'ADMIN') return {};
  return { OR: [{ assignees: { some: { id: user.id } } }, { creatorId: user.id }] };
}

export function assignedTo(userId: number): Prisma.TaskWhereInput {
  return { assignees: { some: { id: userId } } };
}
