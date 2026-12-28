import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getAuthorizationContext } from '@/lib/auth/authorization';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { rateLimitResponse, readJsonBody, rejectCrossOriginRequest } from '@/lib/auth/request-security';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };
const paramsSchema = z.object({ orderId: z.string().uuid() }).strict();
const bodySchema = z.object({
  disputeId: z.string().uuid(),
  amountMinor: z.number().int().positive().max(100_000_000_000),
  reason: z.string().trim().min(5).max(2000),
}).strict();
type RouteContext = { params: Promise<{ orderId: string }> };

export async function POST(request: NextRequest, route: RouteContext) {
  const originError = rejectCrossOriginRequest(request);
  if (originError) return originError;
  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);
  if (!isSupabaseConfigured()) return NextResponse.json({ error: 'Refund requests are not configured.' }, { status: 503, headers: NO_STORE });
  const auth = await getAuthorizationContext();
  if (!auth) return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });
  if (auth.role !== 'buyer') return NextResponse.json({ error: 'Buyer access required.' }, { status: 403, headers: NO_STORE });

  const params = paramsSchema.safeParse(await route.params);
  if (!params.success) return NextResponse.json({ error: 'Invalid order.' }, { status: 400, headers: NO_STORE });
  const body = await readJsonBody(request, 8192);
  if (!body.ok) return body.response;
  const parsed = bodySchema.safeParse(body.data);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid refund request.' }, { status: 400, headers: NO_STORE });

  try {
    const supabase = await createClient();
    const { data: dispute, error: lookupError } = await supabase
      .from('order_disputes')
      .select('id')
      .eq('id', parsed.data.disputeId)
      .eq('order_id', params.data.orderId)
      .maybeSingle();
    if (lookupError || !dispute) return NextResponse.json({ error: 'Dispute not found.' }, { status: 404, headers: NO_STORE });

    const { data, error } = await supabase.rpc('request_manual_refund', {
      p_dispute_id: parsed.data.disputeId,
      p_amount_minor: parsed.data.amountMinor,
      p_reason: parsed.data.reason,
    });
    if (error || !data) {
      console.error('[manual-refund.request] request rejected', { code: error?.code });
      return NextResponse.json({ error: 'A refund request could not be created for this dispute.' }, { status: 409, headers: NO_STORE });
    }
    return NextResponse.json({ data: { refundId: data, status: 'REQUESTED' } }, { status: 201, headers: NO_STORE });
  } catch (error) {
    console.error('[manual-refund.request] request failed', { name: error instanceof Error ? error.name : 'UnknownError' });
    return NextResponse.json({ error: 'Unable to request a refund right now.' }, { status: 503, headers: NO_STORE });
  }
}

export async function GET(request: NextRequest, route: RouteContext) {
  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);
  if (!isSupabaseConfigured()) return NextResponse.json({ error: 'Refund status is not configured.' }, { status: 503, headers: NO_STORE });
  const auth = await getAuthorizationContext();
  if (!auth) return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });
  if (auth.role !== 'buyer') return NextResponse.json({ error: 'Buyer access required.' }, { status: 403, headers: NO_STORE });

  const params = paramsSchema.safeParse(await route.params);
  if (!params.success) return NextResponse.json({ error: 'Invalid order.' }, { status: 400, headers: NO_STORE });

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('manual_refunds')
      .select('id, order_id, dispute_id, amount_minor, currency, reason, status, created_at, updated_at, processed_at')
      .eq('order_id', params.data.orderId)
      .eq('requested_by', auth.userId)
      .order('created_at', { ascending: false })
      .limit(5);
    if (error) {
      console.error('[manual-refund.read] query failed', { code: error.code });
      return NextResponse.json({ error: 'Unable to load refund status.' }, { status: 503, headers: NO_STORE });
    }
    return NextResponse.json({ data: data ?? [] }, { headers: NO_STORE });
  } catch (error) {
    console.error('[manual-refund.read] request failed', { name: error instanceof Error ? error.name : 'UnknownError' });
    return NextResponse.json({ error: 'Unable to load refund status.' }, { status: 503, headers: NO_STORE });
  }
}
