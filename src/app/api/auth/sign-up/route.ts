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

const signUpSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(12).max(72).refine((value) => new TextEncoder().encode(value).byteLength <= 72),
  locale: z.enum(['ar', 'en']).default('en'),
}).strict();

export async function POST(request: NextRequest) {
  const originError = rejectCrossOriginRequest(request);
  if (originError) return originError;

  const rate = await checkRateLimit(request, 'auth');
  if (!rate.allowed) return rateLimitResponse(rate.reason);

  if (!isSupabaseConfigured()) return authUnavailableResponse();

  // Keep public signup disabled until production email confirmation, SMTP,
  // redirect URLs, and the complete signup/session flow have been verified.
  if (process.env.AUTH_SIGNUP_ENABLED !== 'true') {
    return NextResponse.json(
      { error: 'Account registration is not enabled yet.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = signUpSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Enter a valid email and a password of at least 12 characters.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  try {
    const supabase = await createClient();
    const origin = process.env.APP_ORIGIN || request.nextUrl.origin;
    const redirectTo = new URL('/auth/callback?next=' + encodeURIComponent('/' + parsed.data.locale + '/'), origin).toString();
    const { error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: { emailRedirectTo: redirectTo },
    });

    if (error) {
      console.error('[auth.sign-up] provider rejected registration', { name: error.name });
    }

    // Generic response prevents account enumeration.
    return NextResponse.json(
      { message: 'If registration is available for this address, check your email.' },
      { status: 202, headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    console.error('[auth.sign-up] request failed', {
      name: error instanceof Error ? error.name : 'UnknownError',
    });
    return NextResponse.json(
      { error: 'Registration is temporarily unavailable.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
