import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getAuthorizationContext } from '@/lib/auth/authorization';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { rateLimitResponse, readJsonBody, rejectCrossOriginRequest } from '@/lib/auth/request-security';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };
const paramsSchema = z.object({ orderId: z.string().uuid() }).strict();
const bodySchema = z.object({ reason: z.string().trim().min(10).max(3000) }).strict();
type RouteContext = { params: Promise<{ orderId: string }> };

export async function GET(request: NextRequest, route: RouteContext) {
  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);
  if (!isSupabaseConfigured()) return NextResponse.json({ error: 'Disputes are not configured.' }, { status: 503, headers: NO_STORE });
  const auth = await getAuthorizationContext();
  if (!auth) return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });
  const params = paramsSchema.safeParse(await route.params);
  if (!params.success) return NextResponse.json({ error: 'Invalid order.' }, { status: 400, headers: NO_STORE });

  try {
    const supabase = await createClient();
    const { data: dispute, error } = await supabase
      .from('order_disputes')
      .select('id, order_id, opened_by, reason, order_status_before_dispute, status, resolution, resolution_note, resolved_by, resolved_at, created_at, updated_at')
      .eq('order_id', params.data.orderId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) {
      console.error('[order-disputes.read] query failed', { code: error.code });
      return NextResponse.json({ error: 'Unable to load the dispute.' }, { status: 503, headers: NO_STORE });
    }
    if (!dispute) return NextResponse.json({ data: { dispute: null, events: [] } }, { headers: NO_STORE });

    const { data: events, error: eventsError } = await supabase
      .from('order_dispute_events')
      .select('id, event_type, visibility, actor_id, body, metadata, created_at')
      .eq('order_id', params.data.orderId)
      .eq('dispute_id', dispute.id)
      .order('created_at', { ascending: false })
      .limit(100);
    if (eventsError) {
      console.error('[order-disputes.events] query failed', { code: eventsError.code });
      return NextResponse.json({ error: 'Unable to load dispute activity.' }, { status: 503, headers: NO_STORE });
    }
    // Fetch the newest 100 events, then reverse them for chronological display.
    return NextResponse.json({ data: { dispute, events: (events ?? []).reverse() } }, { headers: NO_STORE });
  } catch (error) {
    console.error('[order-disputes.read] request failed', { name: error instanceof Error ? error.name : 'UnknownError' });
    return NextResponse.json({ error: 'Unable to load the dispute.' }, { status: 503, headers: NO_STORE });
  }
}

export async function POST(request: NextRequest, route: RouteContext) {
  const originError = rejectCrossOriginRequest(request);
  if (originError) return originError;
  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);
  if (!isSupabaseConfigured()) return NextResponse.json({ error: 'Disputes are not configured.' }, { status: 503, headers: NO_STORE });
  const auth = await getAuthorizationContext();
  if (!auth) return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });
  if (auth.role !== 'buyer' && auth.role !== 'seller') return NextResponse.json({ error: 'Order participant access required.' }, { status: 403, headers: NO_STORE });

  const params = paramsSchema.safeParse(await route.params);
  if (!params.success) return NextResponse.json({ error: 'Invalid order.' }, { status: 400, headers: NO_STORE });
  const body = await readJsonBody(request, 8192);
  if (!body.ok) return body.response;
  const parsed = bodySchema.safeParse(body.data);
  if (!parsed.success) return NextResponse.json({ error: 'A dispute reason of 10–3000 characters is required.' }, { status: 400, headers: NO_STORE });

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc('open_order_dispute', {
      p_order_id: params.data.orderId,
      p_reason: parsed.data.reason,
    });
    if (error || !data) {
      console.error('[order-disputes.open] request rejected', { code: error?.code });
      return NextResponse.json({ error: 'A dispute could not be opened for this order.' }, { status: 409, headers: NO_STORE });
    }
    return NextResponse.json({ data: { disputeId: data, status: 'OPEN' } }, { status: 201, headers: NO_STORE });
  } catch (error) {
    console.error('[order-disputes.open] request failed', { name: error instanceof Error ? error.name : 'UnknownError' });
    return NextResponse.json({ error: 'Unable to open a dispute right now.' }, { status: 503, headers: NO_STORE });
  }
}
