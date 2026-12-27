import 'server-only';

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { getSupabasePublicConfig } from './config';

const authCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 60 * 60 * 24 * 30,
};

export async function createClient() {
  const config = getSupabasePublicConfig();

  if (!config) {
    throw new Error('Supabase Auth is not configured');
  }

  const cookieStore = await cookies();

  return createServerClient(config.url, config.key, {
    cookieOptions: authCookieOptions,
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, { ...authCookieOptions, ...options });
          });
        } catch {
          // Server Components cannot write cookies. The root proxy persists
          // refreshed cookies on the response.
        }
      },
    },
  });
}
