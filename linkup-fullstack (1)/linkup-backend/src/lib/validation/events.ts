import { z } from "zod";

export const createEventSchema = z.object({
  title: z.string().min(2).max(120),
  description: z.string().min(1).max(2000),
  location: z.string().max(200).optional(),
  bannerUrl: z.string().url().optional(),
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date().optional(),
  capacity: z.coerce.number().int().positive().optional(),
});
export type CreateEventInput = z.infer<typeof createEventSchema>;

export const updateEventSchema = createEventSchema.partial().extend({
  isArchived: z.boolean().optional(),
});
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
