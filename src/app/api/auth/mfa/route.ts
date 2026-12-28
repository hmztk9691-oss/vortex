import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getAuthorizationContext } from '@/lib/auth/authorization';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { rateLimitResponse, readJsonBody, rejectCrossOriginRequest } from '@/lib/auth/request-security';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

const noStore = { 'Cache-Control': 'no-store, max-age=0' };
const schema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('enroll') }).strict(),
  z.object({ action: z.literal('challenge'), factorId: z.string().uuid() }).strict(),
  z.object({ action: z.literal('verify'), factorId: z.string().uuid(), challengeId: z.string().uuid(), code: z.string().regex(/^\d{6,8}$/) }).strict(),
]);

function reply(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: noStore });
}

async function adminClient() {
  if (!isSupabaseConfigured()) return { response: reply({ error: 'Authentication is not configured.' }, 503) };
  const auth = await getAuthorizationContext();
  if (!auth) return { response: reply({ error: 'Authentication required.' }, 401) };
  if (auth.role !== 'admin') return { response: reply({ error: 'Administrator access required.' }, 403) };
  return { supabase: await createClient(), auth };
}

export async function GET(request: NextRequest) {
  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);
  try {
    const result = await adminClient();
    if (result.response) return result.response;
    const [factorResult, assuranceResult] = await Promise.all([
      result.supabase.auth.mfa.listFactors(),
      result.supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
    ]);
    if (factorResult.error || assuranceResult.error) return reply({ error: 'Unable to read multi-factor status.' }, 503);
    return reply({
      factors: (factorResult.data.totp ?? []).map((factor) => ({
        id: factor.id, status: factor.status, friendlyName: factor.friendly_name ?? null,
      })),
      currentLevel: assuranceResult.data.currentLevel,
      nextLevel: assuranceResult.data.nextLevel,
    });
  } catch (error) {
    console.error('[auth.mfa.status] failed', { name: error instanceof Error ? error.name : 'UnknownError' });
    return reply({ error: 'Unable to read multi-factor status.' }, 503);
  }
}

export async function POST(request: NextRequest) {
  const originError = rejectCrossOriginRequest(request);
  if (originError) return originError;
  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);
  const body = await readJsonBody(request);
  if (!body.ok) return body.response;
  const parsed = schema.safeParse(body.data);
  if (!parsed.success) return reply({ error: 'Invalid multi-factor request.' }, 400);

  try {
    const result = await adminClient();
    if (result.response) return result.response;
    const supabase = result.supabase;
    if (parsed.data.action === 'enroll') {
      if (result.auth.aal !== 'aal2') {
        const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors();
        if (factorsError) return reply({ error: 'Unable to verify existing authenticator status.' }, 503);
        const hasVerifiedFactor = (factors.totp ?? []).some((factor) => factor.status === 'verified');
        if (hasVerifiedFactor) {
          return reply({ error: 'Verify your existing authenticator before adding another factor.' }, 403);
        }
      }
      const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'VORTEX Admin' });
      if (error || !data?.id || !data.totp?.qr_code || !data.totp.secret) {
        console.error('[auth.mfa.enroll] failed', { code: error?.code });
        return reply({ error: 'Unable to start authenticator enrollment.' }, 503);
      }
      return reply({ factorId: data.id, qrCode: data.totp.qr_code, secret: data.totp.secret, uri: data.totp.uri });
    }
    if (parsed.data.action === 'challenge') {
      const { data, error } = await supabase.auth.mfa.challenge({ factorId: parsed.data.factorId });
      if (error || !data?.id) return reply({ error: 'Unable to start verification.' }, 400);
      return reply({ challengeId: data.id });
    }
    const { data, error } = await supabase.auth.mfa.verify({
      factorId: parsed.data.factorId, challengeId: parsed.data.challengeId, code: parsed.data.code,
    });
    if (error || !data) return reply({ error: 'The verification code is invalid or expired.' }, 400);
    return reply({ verified: true, currentLevel: 'aal2' });
  } catch (error) {
    console.error('[auth.mfa.action] failed', { name: error instanceof Error ? error.name : 'UnknownError' });
    return reply({ error: 'Multi-factor authentication is temporarily unavailable.' }, 503);
  }
}
