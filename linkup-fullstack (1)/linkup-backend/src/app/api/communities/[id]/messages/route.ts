import { NextRequest } from "next/server";
import { CommunityService } from "@/lib/services/community.service";
import { requireUser } from "@/lib/utils/auth-guard";
import { sendRoomMessageSchema } from "@/lib/validation/community";
import { ok, created, handleApiError } from "@/lib/utils/api-response";
import { rateLimit } from "@/lib/utils/rate-limit";

const communityService = new CommunityService();

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await requireUser();
    const { searchParams } = new URL(request.url);
    const cursor = searchParams.get("cursor") ?? undefined;
    const limit = Number(searchParams.get("limit") ?? 40);

    const result = await communityService.listMessages(id, cursor, limit);
    return ok(result);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireUser();
    await rateLimit({ key: `room-msg:${user.id}`, limit: 30, windowMs: 60 * 1000 });

    const body = await request.json();
    const input = sendRoomMessageSchema.parse(body);

    const message = await communityService.sendMessage(
      user.id,
      id,
      input.content,
      input.replyToId,
      input.imageUrl
    );
    return created(message);
  } catch (error) {
    return handleApiError(error);
  }
}
