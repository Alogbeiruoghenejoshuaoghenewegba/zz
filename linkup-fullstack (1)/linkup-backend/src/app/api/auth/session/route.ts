import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AuthService } from "@/lib/services/auth.service";
import { ok, handleApiError } from "@/lib/utils/api-response";

/**
 * Returns the current session's user + profile, or `{ data: null }`
 * if signed out. Frontend calls this on load to hydrate auth state.
 */
export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const authService = new AuthService(supabase);
    const current = await authService.getCurrentUser();

    if (!current) return ok(null);

    return ok({
      id: current.authUser.id,
      email: current.authUser.email,
      emailVerified: Boolean(current.authUser.email_confirmed_at),
      profile: current.profile?.profile ?? null,
      role: current.profile?.role ?? "USER",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
