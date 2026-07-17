import { db } from "@/lib/db";
import { NotFoundError } from "@/lib/utils/errors";
import { NotificationService } from "./notification.service";

const notifications = new NotificationService();

const STREAK_BADGES = [
  { days: 3, slug: "streak-3" },
  { days: 7, slug: "streak-7" },
  { days: 14, slug: "streak-14" },
  { days: 30, slug: "streak-30" },
];

export class GameService {
  async list(userId: string) {
    const games = await db.game.findMany({ where: { isActive: true } });
    const progress = await db.gameProgress.findMany({ where: { userId } });
    const progressMap = new Map(progress.map((p) => [p.gameId, p]));

    return games.map((g) => ({
      ...g,
      progress: progressMap.get(g.id) ?? null,
    }));
  }

  async getBySlug(slug: string) {
    const game = await db.game.findUnique({ where: { slug } });
    if (!game) throw new NotFoundError("Game not found.");
    return game;
  }

  /**
   * Records a play for today. `data` is free-form per-game payload
   * (a gratitude entry, a journal entry, a trivia answer, etc.) —
   * stored as JSON so each game can shape it differently without
   * needing its own table.
   */
  async recordProgress(userId: string, slug: string, points: number, data?: unknown) {
    const game = await this.getBySlug(slug);
    const existing = await db.gameProgress.findUnique({
      where: { userId_gameId: { userId, gameId: game.id } },
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const lastPlayed = existing?.lastPlayedAt ? new Date(existing.lastPlayedAt) : null;
    if (lastPlayed) lastPlayed.setHours(0, 0, 0, 0);

    const alreadyPlayedToday = lastPlayed && lastPlayed.getTime() === today.getTime();
    const playedYesterday =
      lastPlayed && today.getTime() - lastPlayed.getTime() === 24 * 60 * 60 * 1000;

    const newStreak = alreadyPlayedToday
      ? existing!.streak
      : playedYesterday
      ? (existing?.streak ?? 0) + 1
      : 1;

    const history = Array.isArray((existing?.data as { history?: unknown[] })?.history)
      ? ((existing!.data as { history: unknown[] }).history)
      : [];
    if (data !== undefined) history.push({ date: new Date().toISOString(), entry: data });

    const updated = await db.gameProgress.upsert({
      where: { userId_gameId: { userId, gameId: game.id } },
      create: {
        userId,
        gameId: game.id,
        streak: newStreak,
        bestStreak: newStreak,
        totalPoints: points,
        lastPlayedAt: new Date(),
        data: { history: history.slice(-50) },
      },
      update: {
        streak: newStreak,
        bestStreak: Math.max(existing?.bestStreak ?? 0, newStreak),
        totalPoints: { increment: alreadyPlayedToday ? 0 : points },
        lastPlayedAt: new Date(),
        data: { history: history.slice(-50) },
      },
    });

    await this.checkStreakBadges(userId, newStreak);
    return updated;
  }

  private async checkStreakBadges(userId: string, streak: number) {
    for (const milestone of STREAK_BADGES) {
      if (streak < milestone.days) continue;
      const badge = await db.badge.findUnique({ where: { slug: milestone.slug } });
      if (!badge) continue;

      const existing = await db.userBadge.findUnique({
        where: { userId_badgeId: { userId, badgeId: badge.id } },
      });
      if (existing) continue;

      await db.userBadge.create({ data: { userId, badgeId: badge.id } });
      await notifications
        .create({
          userId,
          type: "BADGE_EARNED",
          title: `New badge: ${badge.label}`,
          body: badge.description ?? undefined,
        })
        .catch(() => {});
    }
  }

  async myBadges(userId: string) {
    return db.userBadge.findMany({
      where: { userId },
      include: { badge: true },
      orderBy: { earnedAt: "desc" },
    });
  }

  async leaderboard(slug: string, limit = 10) {
    const game = await this.getBySlug(slug);
    const top = await db.gameProgress.findMany({
      where: { gameId: game.id },
      orderBy: { totalPoints: "desc" },
      take: limit,
      include: { user: { include: { profile: true } } },
    });
    return top.map((t) => ({
      nickname: t.user.profile?.nickname ?? "Someone",
      totalPoints: t.totalPoints,
      bestStreak: t.bestStreak,
    }));
  }
}
