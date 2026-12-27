import { NextResponse } from 'next/server';
import { getAuthorizationContext } from '@/lib/auth/authorization';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: 'Authentication is not configured for this environment.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const context = await getAuthorizationContext();
  if (!context) {
    return NextResponse.json(
      { error: 'Authentication required.' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  return NextResponse.json(
    { user: { id: context.userId, role: context.role } },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
