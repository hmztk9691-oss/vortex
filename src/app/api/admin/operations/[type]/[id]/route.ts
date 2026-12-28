import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getAuthorizationContext } from '@/lib/auth/authorization';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { rateLimitResponse, readJsonBody, rejectCrossOriginRequest } from '@/lib/auth/request-security';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };
const paramsSchema = z.object({
  type: z.enum(['payments', 'disputes', 'refunds']),
  id: z.string().uuid(),
}).strict();
const paymentSchema = z.object({
  decision: z.enum(['UNDER_REVIEW', 'CONFIRMED', 'REJECTED']),
  receivedAmountMinor: z.number().int().positive().optional(),
  internalNote: z.string().trim().max(2000).optional(),
  buyerMessage: z.string().trim().max(1000).optional(),
}).strict();
const disputeSchema = z.object({
  action: z.enum(['UNDER_REVIEW', 'RESOLVE', 'REJECT']),
  resolution: z.enum(['BUYER_FAVOR', 'SELLER_FAVOR', 'NO_ACTION']).optional(),
  resolutionNote: z.string().trim().max(3000).optional(),
}).strict().superRefine((value, ctx) => {
  if (value.action === 'RESOLVE' && !value.resolution) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'A resolution is required.', path: ['resolution'] });
  }
});
const refundSchema = z.object({
  action: z.enum(['UNDER_REVIEW', 'APPROVE', 'REJECT', 'MARK_PAID']),
  externalTransferReference: z.string().trim().min(5).max(128).optional(),
}).strict().superRefine((value, ctx) => {
  if (value.action === 'MARK_PAID' && !value.externalTransferReference) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'A verified outgoing transfer reference is required.', path: ['externalTransferReference'] });
  }
});
type RouteContext = { params: Promise<{ type: string; id: string }> };

export async function PATCH(request: NextRequest, route: RouteContext) {
  const originError = rejectCrossOriginRequest(request);
  if (originError) return originError;
  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);
  if (!isSupabaseConfigured()) return NextResponse.json({ error: 'Admin operations are not configured.' }, { status: 503, headers: NO_STORE });

  const auth = await getAuthorizationContext();
  if (!auth) return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });
  if (auth.role !== 'admin') return NextResponse.json({ error: 'Administrator access required.' }, { status: 403, headers: NO_STORE });
  if (auth.aal !== 'aal2') return NextResponse.json({ error: 'Multi-factor verification required.' }, { status: 403, headers: NO_STORE });

  const params = paramsSchema.safeParse(await route.params);
  if (!params.success) return NextResponse.json({ error: 'Invalid operations record.' }, { status: 400, headers: NO_STORE });
  const body = await readJsonBody(request, 8192);
  if (!body.ok) return body.response;

  try {
    const supabase = await createClient();
    let data: unknown = null;
    let error: { code?: string } | null = null;

    if (params.data.type === 'payments') {
      const parsed = paymentSchema.safeParse(body.data);
      if (!parsed.success) return NextResponse.json({ error: 'Invalid payment review decision.' }, { status: 400, headers: NO_STORE });
      const result = await supabase.rpc('review_manual_payment', {
        p_submission_id: params.data.id,
        p_decision: parsed.data.decision,
        p_received_amount_minor: parsed.data.receivedAmountMinor ?? null,
        p_internal_note: parsed.data.internalNote ?? null,
        p_buyer_message: parsed.data.buyerMessage ?? null,
      });
      data = result.data;
      error = result.error;
    } else if (params.data.type === 'disputes') {
      const parsed = disputeSchema.safeParse(body.data);
      if (!parsed.success) return NextResponse.json({ error: 'Invalid dispute decision.' }, { status: 400, headers: NO_STORE });
      const result = await supabase.rpc('review_order_dispute', {
        p_dispute_id: params.data.id,
        p_action: parsed.data.action,
        p_resolution: parsed.data.resolution ?? null,
        p_resolution_note: parsed.data.resolutionNote ?? null,
      });
      data = result.data;
      error = result.error;
    } else {
      const parsed = refundSchema.safeParse(body.data);
      if (!parsed.success) return NextResponse.json({ error: 'Invalid refund decision.' }, { status: 400, headers: NO_STORE });
      const result = await supabase.rpc('review_manual_refund', {
        p_refund_id: params.data.id,
        p_action: parsed.data.action,
        p_external_transfer_reference: parsed.data.externalTransferReference ?? null,
      });
      data = result.data;
      error = result.error;
    }

    if (error || !data) {
      console.error('[admin.operations.update] decision rejected', { type: params.data.type, code: error?.code });
      return NextResponse.json({ error: 'This decision is not allowed for the current record state.' }, { status: 409, headers: NO_STORE });
    }
    return NextResponse.json({ data }, { headers: NO_STORE });
  } catch (error) {
    console.error('[admin.operations.update] request failed', { name: error instanceof Error ? error.name : 'UnknownError' });
    return NextResponse.json({ error: 'Unable to update this operations record.' }, { status: 503, headers: NO_STORE });
  }
}
