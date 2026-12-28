import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getAuthorizationContext } from '@/lib/auth/authorization';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { rateLimitResponse } from '@/lib/auth/request-security';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };
const paramsSchema = z.object({ submissionId: z.string().uuid() }).strict();
type RouteContext = { params: Promise<{ submissionId: string }> };

export async function GET(request: NextRequest, route: RouteContext) {
  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Payment evidence is not configured.' }, { status: 503, headers: NO_STORE });
  }

  const auth = await getAuthorizationContext();
  if (!auth) return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });
  if (auth.role !== 'admin') return NextResponse.json({ error: 'Administrator access required.' }, { status: 403, headers: NO_STORE });
  if (auth.aal !== 'aal2') return NextResponse.json({ error: 'Multi-factor verification required.' }, { status: 403, headers: NO_STORE });

  const params = paramsSchema.safeParse(await route.params);
  if (!params.success) return NextResponse.json({ error: 'Invalid payment submission.' }, { status: 400, headers: NO_STORE });

  try {
    const supabase = await createClient();
    const { data: submission, error } = await supabase
      .from('manual_payment_submissions')
      .select('receipt_object_path')
      .eq('id', params.data.submissionId)
      .maybeSingle();

    if (error) {
      console.error('[admin.payment-receipt] lookup failed', { code: error.code });
      return NextResponse.json({ error: 'Unable to load payment evidence.' }, { status: 503, headers: NO_STORE });
    }
    if (!submission?.receipt_object_path) {
      return NextResponse.json({ error: 'No receipt is attached to this submission.' }, { status: 404, headers: NO_STORE });
    }

    const { data: signed, error: signError } = await supabase.storage
      .from('vortex-payment-evidence')
      .createSignedUrl(submission.receipt_object_path, 60);

    if (signError || !signed?.signedUrl) {
      console.error('[admin.payment-receipt] signed URL creation failed', { message: signError?.message });
      return NextResponse.json({ error: 'Unable to create a temporary receipt link.' }, { status: 503, headers: NO_STORE });
    }

    return NextResponse.json({ data: { signedUrl: signed.signedUrl, expiresIn: 60 } }, { headers: NO_STORE });
  } catch (error) {
    console.error('[admin.payment-receipt] request failed', {
      name: error instanceof Error ? error.name : 'UnknownError',
    });
    return NextResponse.json({ error: 'Unable to load payment evidence.' }, { status: 503, headers: NO_STORE });
  }
}
