import { Injectable } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { timeAgo } from '../common/dates.js';
import { presentUserShort } from '../common/presenters.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ActivityService {
  constructor(private readonly prisma: PrismaService) {}

  log(userId: number, action: string, message: string, taskId?: number | null) {
    return this.prisma.activity.create({ data: { userId, action, message, taskId: taskId ?? null } });
  }

  async recent(where: Prisma.ActivityWhereInput, take = 6) {
    const items = await this.prisma.activity.findMany({
      where,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, avatar: true, position: true } },
        task: { select: { id: true, title: true, project: { select: { name: true } } } },
      },
    });
    return items.map((item) => ({
      id: item.id,
      action: item.action,
      message: item.message,
      user: presentUserShort(item.user),
      task: item.task ? { id: item.task.id, title: item.task.title, project: item.task.project } : null,
      createdAt: item.createdAt,
      timeAgo: timeAgo(item.createdAt),
    }));
  }
}
