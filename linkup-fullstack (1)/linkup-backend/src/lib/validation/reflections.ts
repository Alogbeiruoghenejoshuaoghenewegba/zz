import { z } from "zod";

export const createReflectionSchema = z.object({
  tag: z.string().min(1).max(60),
  content: z.string().min(1).max(1000),
  scheduledAt: z.coerce.date(),
  publishNow: z.boolean().optional(),
});
export type CreateReflectionInput = z.infer<typeof createReflectionSchema>;

export const updateReflectionSchema = z.object({
  tag: z.string().min(1).max(60).optional(),
  content: z.string().min(1).max(1000).optional(),
  scheduledAt: z.coerce.date().optional(),
  publishedAt: z.coerce.date().nullable().optional(),
});
export type UpdateReflectionInput = z.infer<typeof updateReflectionSchema>;
