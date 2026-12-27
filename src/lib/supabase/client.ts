'use client';

/**
 * VORTEX keeps Supabase Auth sessions in HttpOnly cookies.
 * A browser Supabase client cannot read those cookies and must not be used
 * for authentication or privileged data access. Use the same-origin /api/*
 * routes; the server attaches the verified cookie session and RLS applies.
 */
export function createClient(): never {
  throw new Error(
    'Browser Supabase Auth is disabled. Use the server-side VORTEX API so HttpOnly session cookies remain inaccessible to JavaScript.',
  );
}
