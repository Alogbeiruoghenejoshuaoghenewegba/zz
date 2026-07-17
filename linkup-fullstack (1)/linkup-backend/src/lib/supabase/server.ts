import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

/**
 * Supabase client for use inside Route Handlers / Server Components.
 * Reads and writes the auth cookie so sessions persist across requests.
 *
 * Next.js 15: `cookies()` from "next/headers" is now asynchronous, so this
 * factory is async too — every call site must `await createSupabaseServerClient()`.
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value, ...options });
          } catch {
            // Called from a Server Component with no request context — safe to ignore,
            // middleware.ts refreshes the session cookie on the next request instead.
          }
        },
        remove(name: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value: "", ...options, maxAge: 0 });
          } catch {
            // see note above
          }
        },
      },
    }
  );
}

/**
 * Supabase client with the service-role key. Bypasses Row Level Security —
 * use ONLY in trusted server-side code that has already authorized the
 * request itself (e.g. admin routes, background jobs). Never expose this
 * client or its key to the browser.
 */
export function createSupabaseAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
