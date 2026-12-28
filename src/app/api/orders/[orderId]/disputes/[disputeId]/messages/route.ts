import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getAuthorizationContext } from '@/lib/auth/authorization';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { rateLimitResponse, readJsonBody, rejectCrossOriginRequest } from '@/lib/auth/request-security';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };
const paramsSchema = z.object({ orderId: z.string().uuid(), disputeId: z.string().uuid() }).strict();
const bodySchema = z.object({ body: z.string().trim().min(1).max(4000) }).strict();
type RouteContext = { params: Promise<{ orderId: string; disputeId: string }> };

export async function POST(request: NextRequest, route: RouteContext) {
  const originError = rejectCrossOriginRequest(request);
  if (originError) return originError;
  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);
  if (!isSupabaseConfigured()) return NextResponse.json({ error: 'Dispute messaging is not configured.' }, { status: 503, headers: NO_STORE });
  const auth = await getAuthorizationContext();
  if (!auth) return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });
  if (auth.role !== 'buyer' && auth.role !== 'seller') return NextResponse.json({ error: 'Order participant access required.' }, { status: 403, headers: NO_STORE });

  const params = paramsSchema.safeParse(await route.params);
  if (!params.success) return NextResponse.json({ error: 'Invalid dispute.' }, { status: 400, headers: NO_STORE });
  const body = await readJsonBody(request, 8192);
  if (!body.ok) return body.response;
  const parsed = bodySchema.safeParse(body.data);
  if (!parsed.success) return NextResponse.json({ error: 'Message must contain 1–4000 characters.' }, { status: 400, headers: NO_STORE });

  try {
    const supabase = await createClient();
    const { data: dispute, error: lookupError } = await supabase
      .from('order_disputes')
      .select('id')
      .eq('id', params.data.disputeId)
      .eq('order_id', params.data.orderId)
      .maybeSingle();
    if (lookupError || !dispute) return NextResponse.json({ error: 'Dispute not found.' }, { status: 404, headers: NO_STORE });

    const { data, error } = await supabase.rpc('add_order_dispute_message', {
      p_dispute_id: params.data.disputeId,
      p_body: parsed.data.body,
    });
    if (error || !data) {
      console.error('[order-disputes.message] request rejected', { code: error?.code });
      return NextResponse.json({ error: 'Message could not be added to this dispute.' }, { status: 409, headers: NO_STORE });
    }
    return NextResponse.json({ data: { eventId: data } }, { status: 201, headers: NO_STORE });
  } catch (error) {
    console.error('[order-disputes.message] request failed', { name: error instanceof Error ? error.name : 'UnknownError' });
    return NextResponse.json({ error: 'Unable to send this dispute message.' }, { status: 503, headers: NO_STORE });
  }
}
