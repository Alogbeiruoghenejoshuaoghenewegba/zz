import { db } from "@/lib/db";
import { NotFoundError, ForbiddenError } from "@/lib/utils/errors";
import { NotificationService } from "./notification.service";

const notifications = new NotificationService();

export class CommunityService {
  async listRooms(userId: string) {
    const rooms = await db.community.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    });

    const memberships = await db.communityMember.findMany({
      where: { userId, leftAt: null },
      select: { communityId: true },
    });
    const joinedIds = new Set(memberships.map((m) => m.communityId));

    const counts = await db.communityMember.groupBy({
      by: ["communityId"],
      where: { leftAt: null },
      _count: { _all: true },
    });
    const countMap = new Map(counts.map((c) => [c.communityId, c._count._all]));

    return rooms.map((r) => ({
      ...r,
      memberCount: countMap.get(r.id) ?? 0,
      isJoined: joinedIds.has(r.id),
    }));
  }

  async getRoom(slugOrId: string) {
    const room = await db.community.findFirst({
      where: { OR: [{ id: slugOrId }, { slug: slugOrId }] },
    });
    if (!room) throw new NotFoundError("Room not found.");
    return room;
  }

  async join(userId: string, roomId: string) {
    const room = await this.getRoom(roomId);
    return db.communityMember.upsert({
      where: { communityId_userId: { communityId: room.id, userId } },
      create: { communityId: room.id, userId },
      update: { leftAt: null },
    });
  }

  async leave(userId: string, roomId: string) {
    const room = await this.getRoom(roomId);
    return db.communityMember.updateMany({
      where: { communityId: room.id, userId },
      data: { leftAt: new Date() },
    });
  }

  /**
   * Returns (or creates) the single shared ChatSession that backs a room's
   * message stream. All members share one session per room.
   */
  private async getOrCreateRoomSession(roomId: string, actingUserId: string) {
    const existing = await db.chatSession.findFirst({
      where: { communityId: roomId, type: "COMMUNITY_ROOM" },
    });
    if (existing) return existing;

    return db.chatSession.create({
      data: { communityId: roomId, userId: actingUserId, type: "COMMUNITY_ROOM" },
    });
  }

  async listMessages(roomId: string, cursor?: string, limit = 40) {
    const room = await this.getRoom(roomId);
    const session = await db.chatSession.findFirst({
      where: { communityId: room.id, type: "COMMUNITY_ROOM" },
    });
    if (!session) return { roomSessionId: null, messages: [], nextCursor: null };

    const messages = await db.message.findMany({
      where: { chatSessionId: session.id, deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: limit,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      include: {
        user: { include: { profile: true } },
        replyTo: { select: { id: true, content: true, user: { include: { profile: true } } } },
        reactions: true,
      },
    });

    return {
      roomSessionId: session.id,
      messages: messages.reverse(),
      nextCursor: messages.length === limit ? messages[0]?.id : null,
    };
  }

  async sendMessage(userId: string, roomId: string, content: string, replyToId?: string, imageUrl?: string) {
    const room = await this.getRoom(roomId);
    const isMember = await db.communityMember.findUnique({
      where: { communityId_userId: { communityId: room.id, userId } },
    });
    if (!isMember || isMember.leftAt) {
      // auto-join on first message rather than hard-blocking — matches
      // "join rooms" being a lightweight action, not a gate
      await this.join(userId, room.id);
    }

    const session = await this.getOrCreateRoomSession(room.id, userId);

    const message = await db.message.create({
      data: {
        chatSessionId: session.id,
        userId,
        role: "USER",
        content,
        replyToId,
        imageUrl,
      },
      include: {
        user: { include: { profile: true } },
        replyTo: { select: { id: true, content: true, user: { include: { profile: true } } } },
      },
    });

    // Notify the person being replied to (best-effort, never blocks the send)
    if (replyToId && message.replyTo?.user && message.replyTo.user.id !== userId) {
      await notifications
        .create({
          userId: message.replyTo.user.id,
          type: "MESSAGE",
          title: "Someone replied to your message",
          body: content.slice(0, 80),
          link: `/community/${room.slug}`,
        })
        .catch(() => {});
    }

    return message;
  }

  async react(userId: string, messageId: string, emoji: string) {
    const existing = await db.messageReaction.findUnique({
      where: { messageId_userId_emoji: { messageId, userId, emoji } },
    });
    if (existing) {
      await db.messageReaction.delete({ where: { id: existing.id } });
      return { toggled: "off" as const };
    }
    await db.messageReaction.create({ data: { messageId, userId, emoji } });
    return { toggled: "on" as const };
  }

  async editMessage(userId: string, messageId: string, content: string) {
    const message = await db.message.findUnique({ where: { id: messageId } });
    if (!message) throw new NotFoundError("Message not found.");
    if (message.userId !== userId) throw new ForbiddenError("You can only edit your own messages.");

    return db.message.update({
      where: { id: messageId },
      data: { content, editedAt: new Date() },
    });
  }

  async deleteMessage(userId: string, messageId: string, isAdmin: boolean) {
    const message = await db.message.findUnique({ where: { id: messageId } });
    if (!message) throw new NotFoundError("Message not found.");
    if (message.userId !== userId && !isAdmin) {
      throw new ForbiddenError("You can only delete your own messages.");
    }
    return db.message.update({ where: { id: messageId }, data: { deletedAt: new Date() } });
  }
}
