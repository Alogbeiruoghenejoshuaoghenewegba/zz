import { createSupabaseServerClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { UnauthorizedError, ForbiddenError } from "@/lib/utils/errors";

/**
 * Returns the authenticated user's id, or throws UnauthorizedError.
 * Use in every route that requires a signed-in user.
 */
export async function requireUser(): Promise<{ id: string; email: string }> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new UnauthorizedError();
  return { id: user.id, email: user.email! };
}

/**
 * Returns the authenticated user's id and confirms they hold ADMIN role
 * in our `users` table, or throws. Middleware already blocks `/api/admin/*`
 * for non-admins at the edge; this is the belt-and-suspenders check inside
 * route handlers that live outside that prefix (e.g. POST /api/events).
 */
export async function requireAdmin(): Promise<{ id: string; email: string }> {
  const user = await requireUser();
  const record = await db.user.findUnique({ where: { id: user.id }, select: { role: true } });
  if (!record || record.role === "USER") throw new ForbiddenError("Admin access required.");
  return user;
}
