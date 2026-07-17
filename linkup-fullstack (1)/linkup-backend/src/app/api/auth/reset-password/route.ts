import { NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AuthService } from "@/lib/services/auth.service";
import { resetPasswordSchema } from "@/lib/validation/auth";
import { ok, handleApiError } from "@/lib/utils/api-response";
import { UnauthorizedError } from "@/lib/utils/errors";

/**
 * Expects the client to already hold a Supabase "recovery" session —
 * established automatically when the user lands on NEXT_PUBLIC_SITE_URL
 * /auth/reset-password from the emailed link (Supabase sets the session
 * cookie via the URL hash on that page). This route just applies the
 * new password to that authenticated session.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { password } = resetPasswordSchema.parse(body);

    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      throw new UnauthorizedError("Reset link expired or invalid. Request a new one.");
    }

    const authService = new AuthService(supabase);
    await authService.resetPassword(password);

    return ok({ message: "Password updated. You can now log in with your new password." });
  } catch (error) {
    return handleApiError(error);
  }
}
