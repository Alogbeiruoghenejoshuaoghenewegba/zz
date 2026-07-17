import { NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { openai, LINK_SYSTEM_PROMPT } from "@/lib/openai";
import { ChatService } from "@/lib/services/chat.service";
import { sendMessageSchema } from "@/lib/validation/chat";
import { handleApiError } from "@/lib/utils/api-response";
import { UnauthorizedError } from "@/lib/utils/errors";
import { rateLimit } from "@/lib/utils/rate-limit";

const chatService = new ChatService();

/**
 * POST /api/chat
 * Body: { sessionId?: string, content: string, mood?: "great"|"okay"|"low"|"struggling" }
 *
 * Streams the assistant's reply back as plain text chunks (Server-Sent-Events
 * style, but a raw stream is enough for a simple `fetch` + reader on the
 * client — see the frontend integration note in README.md). Persists both
 * the user's message and the full assistant reply once streaming completes,
 * so conversation history + restoration work without any extra calls.
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new UnauthorizedError();

    await rateLimit({ key: `chat:${user.id}`, limit: 30, windowMs: 60 * 1000 });

    const body = await request.json();
    const input = sendMessageSchema.parse(body);

    const session = await chatService.getOrCreateSession(user.id, input.sessionId, input.mood);
    await chatService.saveUserMessage(session.id, user.id, input.content);

    const profile = await db.profile.findUnique({ where: { userId: user.id } });
    const history = await chatService.loadHistoryForModel(session.id);

    const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";

    const completionStream = await openai.chat.completions.create({
      model,
      stream: true,
      max_tokens: 400,
      messages: [
        { role: "system", content: LINK_SYSTEM_PROMPT(profile?.nickname ?? null, input.mood ?? null) },
        ...history,
      ],
    });

    let fullReply = "";
    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of completionStream) {
            const delta = chunk.choices[0]?.delta?.content ?? "";
            if (delta) {
              fullReply += delta;
              controller.enqueue(encoder.encode(delta));
            }
          }
        } catch (err) {
          console.error("[CHAT_STREAM_ERROR]", err);
          controller.enqueue(
            encoder.encode("\n\n[Link had trouble finishing that thought — please try again.]")
          );
        } finally {
          controller.close();
          // Persist the assistant's full reply once the stream ends, even
          // though the client already has it — this is what makes session
          // memory and conversation restoration actually work.
          if (fullReply.trim()) {
            await chatService.saveAssistantMessage(session.id, fullReply.trim());
          }
        }
      },
      cancel() {
        completionStream.controller.abort();
      },
    });

    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Session-Id": session.id,
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * GET /api/chat — list the user's AI Companion sessions (for a "past
 * conversations" picker in the UI).
 */
export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new UnauthorizedError();

    const sessions = await chatService.listSessions(user.id);
    return Response.json({ data: sessions });
  } catch (error) {
    return handleApiError(error);
  }
}
