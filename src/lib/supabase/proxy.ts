import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { getSupabasePublicConfig } from './config';

export async function updateSupabaseSession(
  request: NextRequest,
): Promise<NextResponse | null> {
  const config = getSupabasePublicConfig();

  // Keep the public Preview usable without wiring it to a live Auth project.
  if (!config) return null;

  let response = NextResponse.next({ request });

  const supabase = createServerClient(config.url, config.key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });

        response = NextResponse.next({ request });

        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });

        Object.entries(headers).forEach(([name, value]) => {
          response.headers.set(name, value);
        });
      },
    },
  });

  // A transient Auth outage must not take down public storefront pages.
  // Protected routes independently fail closed when claims cannot be verified.
  try {
    await supabase.auth.getClaims();
  } catch {
    // Leave the request unauthenticated for this pass.
  }

  return response;
}
