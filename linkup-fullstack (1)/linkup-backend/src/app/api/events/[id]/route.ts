import { NextRequest } from "next/server";
import { EventService } from "@/lib/services/event.service";
import { requireAdmin } from "@/lib/utils/auth-guard";
import { updateEventSchema } from "@/lib/validation/events";
import { ok, handleApiError } from "@/lib/utils/api-response";

const eventService = new EventService();

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const event = await eventService.get(id);
    return ok(event);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await requireAdmin();
    const body = await request.json();
    const input = updateEventSchema.parse(body);
    const event = await eventService.update(id, input);
    return ok(event);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await requireAdmin();
    await eventService.remove(id);
    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
