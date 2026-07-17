import { NextRequest } from "next/server";
import { EventService } from "@/lib/services/event.service";
import { requireAdmin } from "@/lib/utils/auth-guard";
import { createEventSchema } from "@/lib/validation/events";
import { ok, created, handleApiError } from "@/lib/utils/api-response";

const eventService = new EventService();

export async function GET() {
  try {
    const events = await eventService.list();
    return ok(events);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await request.json();
    const input = createEventSchema.parse(body);

    const event = await eventService.create({ ...input, createdBy: admin.id });
    return created(event);
  } catch (error) {
    return handleApiError(error);
  }
}
