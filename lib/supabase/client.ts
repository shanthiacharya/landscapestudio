import { createBrowserClient } from '@supabase/ssr';

/**
 * Returns null (rather than throwing) when Supabase env vars aren't configured yet,
 * so the app degrades gracefully instead of crashing every page during setup.
 */
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createBrowserClient(url, key);
}
