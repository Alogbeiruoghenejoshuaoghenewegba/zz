import { NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ChatService } from "@/lib/services/chat.service";
import { listMessagesQuerySchema } from "@/lib/validation/chat";
import { ok, handleApiError } from "@/lib/utils/api-response";
import { UnauthorizedError } from "@/lib/utils/errors";

const chatService = new ChatService();

export async function GET(request: NextRequest, { params }: { params: Promise<{ sessionId: string }> }) {
  try {
    const { sessionId } = await params;
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new UnauthorizedError();

    const { searchParams } = new URL(request.url);
    const query = listMessagesQuerySchema.parse({
      cursor: searchParams.get("cursor") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });

    const result = await chatService.restoreConversation(
      user.id,
      sessionId,
      query.cursor,
      query.limit
    );
    return ok(result);
  } catch (error) {
    return handleApiError(error);
  }
}
