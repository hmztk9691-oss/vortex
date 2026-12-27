import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getAuthorizationContext } from '@/lib/auth/authorization';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import {
  rateLimitResponse,
  readJsonBody,
  rejectCrossOriginRequest,
} from '@/lib/auth/request-security';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

const schema = z.object({
  action: z.enum(['CANCEL', 'START_WORK', 'CONFIRM_COMPLETION', 'OPEN_DISPUTE']),
}).strict();

const NO_STORE = { 'Cache-Control': 'no-store' };

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ orderId: string }> },
) {
  const originError = rejectCrossOriginRequest(request);
  if (originError) return originError;

  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Marketplace data is not configured.' }, { status: 503, headers: NO_STORE });
  }

  const auth = await getAuthorizationContext();
  if (!auth) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });
  }

  const { orderId } = await context.params;
  if (!z.string().uuid().safeParse(orderId).success) {
    return NextResponse.json({ error: 'Invalid order identifier.' }, { status: 400, headers: NO_STORE });
  }

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = schema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid order action.' }, { status: 400, headers: NO_STORE });
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc('transition_order', {
      p_order_id: orderId,
      p_action: parsed.data.action,
    });

    if (error || !data) {
      console.error('[orders.transition] state transition rejected', { code: error?.code });
      return NextResponse.json(
        { error: 'This order cannot be changed with that action.' },
        { status: 409, headers: NO_STORE },
      );
    }

    return NextResponse.json({ orderId, status: data }, { headers: NO_STORE });
  } catch (error) {
    console.error('[orders.transition] request failed', {
      name: error instanceof Error ? error.name : 'UnknownError',
    });
    return NextResponse.json({ error: 'Unable to update this order right now.' }, { status: 503, headers: NO_STORE });
  }
}
