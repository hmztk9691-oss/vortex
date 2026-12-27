import { NextResponse, type NextRequest } from 'next/server';
import { rejectCrossOriginRequest, authUnavailableResponse } from '@/lib/auth/request-security';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  const originError = rejectCrossOriginRequest(request);
  if (originError) return originError;

  if (!isSupabaseConfigured()) return authUnavailableResponse();

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut({ scope: 'local' });

    if (error) {
      return NextResponse.json(
        { error: 'Unable to sign out right now.' },
        { status: 503, headers: { 'Cache-Control': 'no-store' } },
      );
    }

    return NextResponse.json(
      { success: true },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch {
    return NextResponse.json(
      { error: 'Unable to sign out right now.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
