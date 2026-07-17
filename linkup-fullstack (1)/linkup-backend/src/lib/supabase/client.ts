import { createBrowserClient } from "@supabase/ssr";

/**
 * Supabase client for use inside Client Components (browser).
 * Safe to use the anon key here — RLS policies protect the data.
 */
export function createSupabaseBrowserClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
