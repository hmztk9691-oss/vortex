import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { routing } from './i18n/routing';
import { updateSupabaseSession } from '@/lib/supabase/proxy';

const handleI18n = createMiddleware(routing);

export default async function proxy(request: NextRequest) {
  // Refresh the Supabase session first so downstream middleware and
  // Server Components receive the updated request cookies.
  const supabaseResponse = await updateSupabaseSession(request);
  const response = handleI18n(request);

  if (supabaseResponse) {
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      response.cookies.set(cookie);
    });

    for (const header of ['cache-control', 'expires', 'pragma']) {
      const value = supabaseResponse.headers.get(header);
      if (value) response.headers.set(header, value);
    }
  }

  return response;
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
