import { db } from "@/lib/db";
import { NotFoundError, ConflictError } from "@/lib/utils/errors";
import { NotificationService } from "./notification.service";

const notifications = new NotificationService();

export class EventService {
  async list(includeArchived = false) {
    return db.event.findMany({
      where: { deletedAt: null, ...(includeArchived ? {} : { isArchived: false }) },
      orderBy: { startsAt: "asc" },
      include: { _count: { select: { registrations: { where: { status: "CONFIRMED" } } } } },
    });
  }

  async get(id: string) {
    const event = await db.event.findFirst({ where: { id, deletedAt: null } });
    if (!event) throw new NotFoundError("Event not found.");
    return event;
  }

  async create(data: {
    title: string;
    description: string;
    location?: string;
    bannerUrl?: string;
    startsAt: Date;
    endsAt?: Date;
    capacity?: number;
    createdBy: string;
  }) {
    return db.event.create({ data });
  }

  async update(id: string, data: Partial<{
    title: string; description: string; location: string; bannerUrl: string;
    startsAt: Date; endsAt: Date; capacity: number; isArchived: boolean;
  }>) {
    await this.get(id);
    return db.event.update({ where: { id }, data });
  }

  async remove(id: string) {
    await this.get(id);
    return db.event.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  async register(userId: string, eventId: string) {
    const event = await this.get(eventId);

    const existing = await db.eventRegistration.findUnique({
      where: { eventId_userId: { eventId, userId } },
    });
    if (existing && existing.status === "CONFIRMED") {
      throw new ConflictError("You're already registered for this event.");
    }

    let status: "CONFIRMED" | "WAITLISTED" = "CONFIRMED";
    if (event.capacity) {
      const confirmedCount = await db.eventRegistration.count({
        where: { eventId, status: "CONFIRMED" },
      });
      if (confirmedCount >= event.capacity) status = "WAITLISTED";
    }

    const registration = await db.eventRegistration.upsert({
      where: { eventId_userId: { eventId, userId } },
      create: { eventId, userId, status },
      update: { status, cancelledAt: null },
    });

    await notifications
      .create({
        userId,
        type: "EVENT_REMINDER",
        title: status === "CONFIRMED" ? "You're registered!" : "You're on the waitlist",
        body: `${event.title} — ${event.startsAt.toDateString()}`,
        link: `/events/${event.id}`,
      })
      .catch(() => {});

    return registration;
  }

  async cancelRegistration(userId: string, eventId: string) {
    const registration = await db.eventRegistration.findUnique({
      where: { eventId_userId: { eventId, userId } },
    });
    if (!registration) throw new NotFoundError("You're not registered for this event.");

    return db.eventRegistration.update({
      where: { eventId_userId: { eventId, userId } },
      data: { status: "CANCELLED", cancelledAt: new Date() },
    });
  }

  async myRegistrations(userId: string) {
    return db.eventRegistration.findMany({
      where: { userId, status: { in: ["CONFIRMED", "WAITLISTED"] } },
      include: { event: true },
    });
  }
}
