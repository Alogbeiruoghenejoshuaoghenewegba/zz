import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AuthService } from "@/lib/services/auth.service";
import { ok, handleApiError } from "@/lib/utils/api-response";

export async function POST() {
  try {
    const supabase = await createSupabaseServerClient();
    const authService = new AuthService(supabase);
    await authService.logout();
    return ok({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
