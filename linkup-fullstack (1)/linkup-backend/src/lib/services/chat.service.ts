import { db } from "@/lib/db";
import { NotFoundError, ForbiddenError } from "@/lib/utils/errors";
import type { ChatCompletionMessageParam } from "openai/resources/index";

const HISTORY_WINDOW = 20; // messages of context sent to the model
const RESTORE_LIMIT = 30; // messages returned when restoring a conversation

export class ChatService {
  /**
   * Returns the user's most recent open AI Companion session, or creates
   * one if none exists / an explicit sessionId wasn't passed. This is what
   * gives "remembers previous conversations for logged-in users".
   */
  async getOrCreateSession(userId: string, sessionId?: string, mood?: string) {
    if (sessionId) {
      const session = await db.chatSession.findUnique({ where: { id: sessionId } });
      if (!session) throw new NotFoundError("Chat session not found.");
      if (session.userId !== userId) throw new ForbiddenError();
      return session;
    }

    const existing = await db.chatSession.findFirst({
      where: { userId, type: "AI_COMPANION", archivedAt: null },
      orderBy: { updatedAt: "desc" },
    });
    if (existing) return existing;

    return db.chatSession.create({
      data: { userId, type: "AI_COMPANION", moodAtStart: mood },
    });
  }

  async listSessions(userId: string) {
    return db.chatSession.findMany({
      where: { userId, type: "AI_COMPANION" },
      orderBy: { updatedAt: "desc" },
      select: { id: true, title: true, createdAt: true, updatedAt: true, moodAtStart: true },
    });
  }

  /**
   * Loads history in chronological order, formatted for the OpenAI API.
   * Used to build the request context (bounded window) and to restore
   * a conversation in the UI (fuller page).
   */
  async loadHistoryForModel(sessionId: string): Promise<ChatCompletionMessageParam[]> {
    const messages = await db.message.findMany({
      where: { chatSessionId: sessionId, deletedAt: null },
      orderBy: { createdAt: "asc" },
      take: -HISTORY_WINDOW, // last N, oldest-first
    });

    return messages.map((m) => ({
      role: m.role === "ASSISTANT" ? "assistant" : "user",
      content: m.content,
    }));
  }

  async restoreConversation(userId: string, sessionId: string, cursor?: string, limit = RESTORE_LIMIT) {
    const session = await db.chatSession.findUnique({ where: { id: sessionId } });
    if (!session) throw new NotFoundError("Chat session not found.");
    if (session.userId !== userId) throw new ForbiddenError();

    const messages = await db.message.findMany({
      where: { chatSessionId: sessionId, deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: limit,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });

    return {
      session,
      messages: messages.reverse(),
      nextCursor: messages.length === limit ? messages[0]?.id : null,
    };
  }

  async saveUserMessage(sessionId: string, userId: string, content: string) {
    const message = await db.message.create({
      data: { chatSessionId: sessionId, userId, role: "USER", content },
    });
    await db.chatSession.update({ where: { id: sessionId }, data: { updatedAt: new Date() } });
    return message;
  }

  async saveAssistantMessage(sessionId: string, content: string) {
    return db.message.create({
      data: { chatSessionId: sessionId, userId: null, role: "ASSISTANT", content },
    });
  }
}
