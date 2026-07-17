import { db } from "@/lib/db";
import { NotFoundError } from "@/lib/utils/errors";

export class ReflectionService {
  async listPublished(userId?: string) {
    const reflections = await db.dailyReflection.findMany({
      where: { deletedAt: null, publishedAt: { not: null, lte: new Date() } },
      orderBy: { scheduledAt: "desc" },
      take: 30,
      include: { _count: { select: { likes: true, savedBy: true } } },
    });

    if (!userId) return reflections.map((r) => ({ ...r, isLiked: false, isSaved: false }));

    const [likes, saves] = await Promise.all([
      db.reflectionLike.findMany({ where: { userId }, select: { reflectionId: true } }),
      db.savedReflection.findMany({ where: { userId }, select: { reflectionId: true } }),
    ]);
    const likedIds = new Set(likes.map((l) => l.reflectionId));
    const savedIds = new Set(saves.map((s) => s.reflectionId));

    return reflections.map((r) => ({
      ...r,
      isLiked: likedIds.has(r.id),
      isSaved: savedIds.has(r.id),
    }));
  }

  async todaysReflection(userId?: string) {
    const all = await this.listPublished(userId);
    if (all.length === 0) return null;
    const dayIndex = new Date().getDate() % all.length;
    return all[dayIndex];
  }

  async create(data: { tag: string; content: string; scheduledAt: Date; createdBy: string; publishNow?: boolean }) {
    return db.dailyReflection.create({
      data: {
        tag: data.tag,
        content: data.content,
        scheduledAt: data.scheduledAt,
        createdBy: data.createdBy,
        publishedAt: data.publishNow ? new Date() : null,
      },
    });
  }

  async update(id: string, data: Partial<{ tag: string; content: string; scheduledAt: Date; publishedAt: Date | null }>) {
    const existing = await db.dailyReflection.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundError("Reflection not found.");
    return db.dailyReflection.update({ where: { id }, data });
  }

  async remove(id: string) {
    const existing = await db.dailyReflection.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundError("Reflection not found.");
    return db.dailyReflection.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  async toggleLike(userId: string, reflectionId: string) {
    const existing = await db.reflectionLike.findUnique({
      where: { userId_reflectionId: { userId, reflectionId } },
    });
    if (existing) {
      await db.reflectionLike.delete({ where: { id: existing.id } });
      return { liked: false };
    }
    await db.reflectionLike.create({ data: { userId, reflectionId } });
    return { liked: true };
  }

  async toggleSave(userId: string, reflectionId: string) {
    const existing = await db.savedReflection.findUnique({
      where: { userId_reflectionId: { userId, reflectionId } },
    });
    if (existing) {
      await db.savedReflection.delete({ where: { id: existing.id } });
      return { saved: false };
    }
    await db.savedReflection.create({ data: { userId, reflectionId } });
    return { saved: true };
  }

  async mySaved(userId: string) {
    return db.savedReflection.findMany({
      where: { userId },
      include: { reflection: true },
      orderBy: { savedAt: "desc" },
    });
  }
}
