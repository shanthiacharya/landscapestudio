import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

/**
 * Returns null (rather than throwing) when Supabase env vars aren't configured yet,
 * so API routes can return a clear error instead of crashing.
 */
export async function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;

  const cookieStore = await cookies();

  return createServerClient(
    url,
    key,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // setAll called from a Server Component — safe to ignore since
            // middleware is responsible for refreshing the session cookie.
          }
        },
      },
    }
  );
}
