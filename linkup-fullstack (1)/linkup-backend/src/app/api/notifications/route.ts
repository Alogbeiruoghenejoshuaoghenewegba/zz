import { NextRequest } from "next/server";
import { NotificationService } from "@/lib/services/notification.service";
import { requireUser } from "@/lib/utils/auth-guard";
import { ok, handleApiError } from "@/lib/utils/api-response";

const notificationService = new NotificationService();

export async function GET(request: NextRequest) {
  try {
    const user = await requireUser();
    const { searchParams } = new URL(request.url);
    const unreadOnly = searchParams.get("unreadOnly") === "true";

    const [items, unreadCount] = await Promise.all([
      notificationService.list(user.id, unreadOnly),
      notificationService.unreadCount(user.id),
    ]);
    return ok({ items, unreadCount });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH() {
  try {
    const user = await requireUser();
    await notificationService.markAllRead(user.id);
    return ok({ markedAllRead: true });
  } catch (error) {
    return handleApiError(error);
  }
}
