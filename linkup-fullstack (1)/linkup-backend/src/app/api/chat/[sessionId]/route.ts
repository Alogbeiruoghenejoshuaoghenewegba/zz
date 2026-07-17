import { NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ChatService } from "@/lib/services/chat.service";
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

    const result = await chatService.restoreConversation(user.id, sessionId);
    return ok(result);
  } catch (error) {
    return handleApiError(error);
  }
}
