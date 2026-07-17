import { z } from "zod";

export const sendMessageSchema = z.object({
  sessionId: z.string().uuid().optional(), // omit to start a new session
  content: z.string().min(1, "Message can't be empty.").max(4000, "Message is too long."),
  mood: z.enum(["great", "okay", "low", "struggling"]).optional(),
});
export type SendMessageInput = z.infer<typeof sendMessageSchema>;

export const listMessagesQuerySchema = z.object({
  cursor: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(30),
});
export type ListMessagesQuery = z.infer<typeof listMessagesQuerySchema>;
