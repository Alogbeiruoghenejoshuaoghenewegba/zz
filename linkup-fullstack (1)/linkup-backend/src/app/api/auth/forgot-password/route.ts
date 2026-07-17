import { NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AuthService } from "@/lib/services/auth.service";
import { forgotPasswordSchema } from "@/lib/validation/auth";
import { ok, handleApiError } from "@/lib/utils/api-response";
import { rateLimit } from "@/lib/utils/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for") ?? "unknown";
    await rateLimit({ key: `forgot-password:${ip}`, limit: 5, windowMs: 15 * 60 * 1000 });

    const body = await request.json();
    const input = forgotPasswordSchema.parse(body);

    const supabase = await createSupabaseServerClient();
    const authService = new AuthService(supabase);
    await authService.forgotPassword(input);

    // Same response whether or not the email exists — prevents account enumeration.
    return ok({ message: "If an account exists for that email, a reset link has been sent." });
  } catch (error) {
    return handleApiError(error);
  }
}
