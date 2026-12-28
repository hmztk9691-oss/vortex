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
  transferReference: z.string().trim().min(5).max(128),
  claimedAmountMinor: z.number().int().positive().max(100_000_000_000),
  buyerMessage: z.string().trim().max(1000).optional(),
}).strict();

type RouteContext = { params: Promise<{ orderId: string }> };

export async function POST(request: NextRequest, route: RouteContext) {
  const originError = rejectCrossOriginRequest(request);
  if (originError) return originError;
  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);
  if (!isSupabaseConfigured()) return NextResponse.json({ error: 'Payment submission is not configured.' }, { status: 503, headers: NO_STORE });

  const auth = await getAuthorizationContext();
  if (!auth) return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });
  if (auth.role !== 'buyer') return NextResponse.json({ error: 'Buyer access required.' }, { status: 403, headers: NO_STORE });

  const params = paramsSchema.safeParse(await route.params);
  if (!params.success) return NextResponse.json({ error: 'Invalid order.' }, { status: 400, headers: NO_STORE });
  const body = await readJsonBody(request, 4096);
  if (!body.ok) return body.response;
  const parsed = bodySchema.safeParse(body.data);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid transfer details.' }, { status: 400, headers: NO_STORE });

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc('submit_manual_payment', {
      p_order_id: params.data.orderId,
      p_transfer_reference: parsed.data.transferReference,
      p_claimed_amount_minor: parsed.data.claimedAmountMinor,
      p_buyer_message: parsed.data.buyerMessage ?? null,
    });
    if (error || !data) {
      console.error('[manual-payment.submit] request rejected', { code: error?.code });
      return NextResponse.json({ error: 'Payment details could not be submitted. Check the order state and transfer details.' }, { status: 409, headers: NO_STORE });
    }
    return NextResponse.json({ data: { submissionId: data } }, { status: 201, headers: NO_STORE });
  } catch (error) {
    console.error('[manual-payment.submit] request failed', { name: error instanceof Error ? error.name : 'UnknownError' });
    return NextResponse.json({ error: 'Unable to submit payment details right now.' }, { status: 503, headers: NO_STORE });
  }
}
