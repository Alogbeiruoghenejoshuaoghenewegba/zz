import { z } from "zod";

export const sendRoomMessageSchema = z.object({
  content: z.string().min(1, "Message can't be empty.").max(2000, "Message is too long."),
  replyToId: z.string().uuid().optional(),
  imageUrl: z.string().url().optional(),
});
export type SendRoomMessageInput = z.infer<typeof sendRoomMessageSchema>;

export const reactSchema = z.object({
  emoji: z.string().min(1).max(8),
});
export type ReactInput = z.infer<typeof reactSchema>;
