import { z } from "zod";

export const recordProgressSchema = z.object({
  points: z.coerce.number().int().min(0).max(1000).default(10),
  data: z.unknown().optional(),
});
export type RecordProgressInput = z.infer<typeof recordProgressSchema>;
