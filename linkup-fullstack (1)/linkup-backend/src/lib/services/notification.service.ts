import { db } from "@/lib/db";
import type { NotificationType } from "@prisma/client";

interface CreateNotificationInput {
  userId: string;
  type: NotificationType;
  title: string;
  body?: string;
  link?: string;
}

export class NotificationService {
  async create(input: CreateNotificationInput) {
    return db.notification.create({ data: input });
  }

  async list(userId: string, unreadOnly = false) {
    return db.notification.findMany({
      where: { userId, ...(unreadOnly ? { isRead: false } : {}) },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
  }

  async unreadCount(userId: string) {
    return db.notification.count({ where: { userId, isRead: false } });
  }

  async markRead(userId: string, id: string) {
    // scoped by userId so one user can't mark another's notification read
    return db.notification.updateMany({ where: { id, userId }, data: { isRead: true } });
  }

  async markAllRead(userId: string) {
    return db.notification.updateMany({ where: { userId, isRead: false }, data: { isRead: true } });
  }

  async remove(userId: string, id: string) {
    return db.notification.deleteMany({ where: { id, userId } });
  }
}
