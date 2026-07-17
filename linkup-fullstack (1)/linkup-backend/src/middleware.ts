import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Routes that require a signed-in user, checked at the edge before the
// route handler even runs. Routes with dynamic segments in the middle
// of the path (e.g. /api/events/:id/register, /api/reflections/:id/like)
// can't be reliably prefix-matched here, so those self-enforce auth via
// requireUser()/requireAdmin() inside the handler instead — see
// src/lib/utils/auth-guard.ts. Both layers throw the same 401/403 shape.
const PROTECTED_PREFIXES = [
  "/api/chat",
  "/api/users/me",
  "/api/notifications",
  "/api/upload",
  "/api/communities", // listing requires a user for isJoined/membership context
];

const ADMIN_PREFIXES = ["/api/admin"];

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request: { headers: request.headers } });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          response.cookies.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          response.cookies.set({ name, value: "", ...options, maxAge: 0 });
        },
      },
    }
  );

  // Refresh the session if it's expired — required for Server Components
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const needsAuth = PROTECTED_PREFIXES.some((p) => path.startsWith(p));
  const needsAdmin = ADMIN_PREFIXES.some((p) => path.startsWith(p));

  if ((needsAuth || needsAdmin) && !user) {
    return NextResponse.json(
      { error: { code: "UNAUTHENTICATED", message: "Sign in required." } },
      { status: 401 }
    );
  }

  if (needsAdmin && user) {
    const { data: admin } = await supabase
      .from("admins")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!admin) {
      return NextResponse.json(
        { error: { code: "FORBIDDEN", message: "Admin access required." } },
        { status: 403 }
      );
    }
  }

  return response;
}

export const config = {
  matcher: ["/api/:path*"],
};
