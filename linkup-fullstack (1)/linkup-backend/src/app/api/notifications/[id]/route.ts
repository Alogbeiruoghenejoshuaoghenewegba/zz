import { NextRequest } from "next/server";
import { NotificationService } from "@/lib/services/notification.service";
import { requireUser } from "@/lib/utils/auth-guard";
import { ok, handleApiError } from "@/lib/utils/api-response";

const notificationService = new NotificationService();

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireUser();
    await notificationService.markRead(user.id, id);
    return ok({ read: true });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireUser();
    await notificationService.remove(user.id, id);
    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
