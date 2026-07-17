import { NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { ok, handleApiError } from "@/lib/utils/api-response";
import { UnauthorizedError } from "@/lib/utils/errors";
import { rateLimit } from "@/lib/utils/rate-limit";

/**
 * GET checks whether the current session's email is verified and syncs
 * that status into our `users` table (Supabase itself sends and validates
 * the actual confirmation link — that flow needs no custom route, it hits
 * Supabase's hosted endpoint directly and redirects to NEXT_PUBLIC_SITE_URL).
 */
export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) throw new UnauthorizedError();

    const verified = Boolean(user.email_confirmed_at);
    await db.user.update({
      where: { id: user.id },
      data: { emailVerified: verified ? new Date(user.email_confirmed_at!) : null },
    });

    return ok({ verified });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * POST resends the verification email.
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user?.email) throw new UnauthorizedError();

    await rateLimit({ key: `resend-verify:${user.id}`, limit: 3, windowMs: 15 * 60 * 1000 });

    const { error } = await supabase.auth.resend({ type: "signup", email: user.email });
    if (error) throw error;

    return ok({ message: "Verification email sent." });
  } catch (error) {
    return handleApiError(error);
  }
}
