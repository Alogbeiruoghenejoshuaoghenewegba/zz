import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/utils/auth-guard";
import { ok, handleApiError } from "@/lib/utils/api-response";

export async function GET() {
  try {
    await requireAdmin();

    const [
      userCount,
      activeUserCount,
      messageCount,
      eventCount,
      upcomingEventCount,
      reflectionCount,
      openReports,
      recentUsers,
    ] = await Promise.all([
      db.user.count({ where: { deletedAt: null } }),
      db.user.count({ where: { deletedAt: null, isActive: true } }),
      db.message.count({ where: { deletedAt: null } }),
      db.event.count({ where: { deletedAt: null } }),
      db.event.count({ where: { deletedAt: null, startsAt: { gte: new Date() } } }),
      db.dailyReflection.count({ where: { deletedAt: null } }),
      db.report.count({ where: { status: "OPEN" } }),
      db.user.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { profile: true },
      }),
    ]);

    return ok({
      userCount,
      activeUserCount,
      messageCount,
      eventCount,
      upcomingEventCount,
      reflectionCount,
      openReports,
      recentUsers,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
