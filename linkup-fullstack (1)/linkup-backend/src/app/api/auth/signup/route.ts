import { NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AuthService } from "@/lib/services/auth.service";
import { signUpSchema } from "@/lib/validation/auth";
import { created, handleApiError } from "@/lib/utils/api-response";
import { rateLimit } from "@/lib/utils/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for") ?? "unknown";
    await rateLimit({ key: `signup:${ip}`, limit: 5, windowMs: 15 * 60 * 1000 });

    const body = await request.json();
    const input = signUpSchema.parse(body);

    const supabase = await createSupabaseServerClient();
    const authService = new AuthService(supabase);
    const result = await authService.signUp(input);

    return created(result);
  } catch (error) {
    return handleApiError(error);
  }
}
