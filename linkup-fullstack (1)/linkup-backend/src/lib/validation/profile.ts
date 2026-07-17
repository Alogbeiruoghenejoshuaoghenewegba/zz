import { z } from "zod";

export const updateProfileSchema = z.object({
  nickname: z
    .string()
    .min(2)
    .max(24)
    .regex(/^[a-zA-Z0-9 _-]+$/, "Nickname can only contain letters, numbers, spaces, - and _.")
    .optional(),
  bio: z.string().max(280).optional(),
  interests: z.array(z.string().max(30)).max(10).optional(),
});
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
