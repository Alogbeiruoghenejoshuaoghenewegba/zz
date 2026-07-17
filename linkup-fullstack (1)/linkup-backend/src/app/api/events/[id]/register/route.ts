import { NextRequest } from "next/server";
import { EventService } from "@/lib/services/event.service";
import { requireUser } from "@/lib/utils/auth-guard";
import { ok, created, handleApiError } from "@/lib/utils/api-response";

const eventService = new EventService();

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireUser();
    const registration = await eventService.register(user.id, id);
    return created(registration);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireUser();
    await eventService.cancelRegistration(user.id, id);
    return ok({ cancelled: true });
  } catch (error) {
    return handleApiError(error);
  }
}
