import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  authUnavailableResponse,
  rateLimitResponse,
  readJsonBody,
  rejectCrossOriginRequest,
} from '@/lib/auth/request-security';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

const signInSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(72).refine((value) => new TextEncoder().encode(value).byteLength <= 72),
}).strict();

export async function POST(request: NextRequest) {
  const originError = rejectCrossOriginRequest(request);
  if (originError) return originError;

  const rate = await checkRateLimit(request, 'auth');
  if (!rate.allowed) return rateLimitResponse(rate.reason);

  if (!isSupabaseConfigured()) return authUnavailableResponse();

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = signInSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Enter a valid email and password.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

    if (error || !data.user) {
      return NextResponse.json(
        { error: 'Email or password is incorrect.' },
        { status: 401, headers: { 'Cache-Control': 'no-store' } },
      );
    }

    return NextResponse.json(
      { user: { id: data.user.id, email: data.user.email ?? null } },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    console.error('[auth.sign-in] request failed', {
      name: error instanceof Error ? error.name : 'UnknownError',
    });
    return NextResponse.json(
      { error: 'Unable to sign in right now.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
