import { NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AuthService } from "@/lib/services/auth.service";
import { loginSchema } from "@/lib/validation/auth";
import { ok, handleApiError } from "@/lib/utils/api-response";
import { rateLimit } from "@/lib/utils/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for") ?? "unknown";
    await rateLimit({ key: `login:${ip}`, limit: 10, windowMs: 15 * 60 * 1000 });

    const body = await request.json();
    const input = loginSchema.parse(body);

    const supabase = await createSupabaseServerClient();
    const authService = new AuthService(supabase);
    const result = await authService.login(input);

    return ok(result);
  } catch (error) {
    return handleApiError(error);
  }
}
