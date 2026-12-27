import { NextResponse, type NextRequest } from 'next/server';
import {
  authUnavailableResponse,
  rateLimitResponse,
  rejectCrossOriginRequest,
} from '@/lib/auth/request-security';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  const originError = rejectCrossOriginRequest(request);
  if (originError) return originError;

  const rate = await checkRateLimit(request, 'auth');
  if (!rate.allowed) return rateLimitResponse(rate.reason);

  if (!isSupabaseConfigured()) return authUnavailableResponse();

  try {
    const supabase = await createClient();
    const { data, error: claimsError } = await supabase.auth.getClaims();

    if (claimsError || !data?.claims?.sub) {
      return NextResponse.json(
        { error: 'Authentication required.' },
        { status: 401, headers: { 'Cache-Control': 'no-store' } },
      );
    }

    const { error } = await supabase.auth.signOut({ scope: 'local' });
    if (error) {
      console.error('[auth.sign-out] provider rejected sign-out', { name: error.name });
      return NextResponse.json(
        { error: 'Unable to sign out right now.' },
        { status: 503, headers: { 'Cache-Control': 'no-store' } },
      );
    }

    return NextResponse.json(
      { success: true },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    console.error('[auth.sign-out] request failed', {
      name: error instanceof Error ? error.name : 'UnknownError',
    });
    return NextResponse.json(
      { error: 'Unable to sign out right now.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
