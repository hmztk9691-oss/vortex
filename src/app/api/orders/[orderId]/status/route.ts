import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getAuthorizationContext } from '@/lib/auth/authorization';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { rateLimitResponse, readJsonBody, rejectCrossOriginRequest } from '@/lib/auth/request-security';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

const paramsSchema = z.object({ orderId: z.string().uuid() }).strict();
const bodySchema = z.object({
  action: z.enum(['CANCEL', 'START_WORK', 'CONFIRM_COMPLETION', 'OPEN_DISPUTE']),
}).strict();
const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };

type RouteContext = { params: Promise<{ orderId: string }> };

export async function POST(request: NextRequest, route: RouteContext) {
  const originError = rejectCrossOriginRequest(request);
  if (originError) return originError;

  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Order management is not configured.' }, { status: 503, headers: NO_STORE });
  }

  if (process.env.ORDER_CREATION_ENABLED !== 'true') {
    return NextResponse.json({ error: 'Order management is not enabled yet.' }, { status: 503, headers: NO_STORE });
  }

  const context = await getAuthorizationContext();
  if (!context) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });
  }

  if (context.role === 'admin' && context.aal !== 'aal2') {
    return NextResponse.json({ error: 'Multi-factor verification required.' }, { status: 403, headers: NO_STORE });
  }

  const params = paramsSchema.safeParse(await route.params);
  if (!params.success) {
    return NextResponse.json({ error: 'Invalid order.' }, { status: 400, headers: NO_STORE });
  }

  const body = await readJsonBody(request, 4_096);
  if (!body.ok) return body.response;
  const parsed = bodySchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid order action.' }, { status: 400, headers: NO_STORE });
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc('transition_order', {
      p_order_id: params.data.orderId,
      p_action: parsed.data.action,
    });

    if (error || !data) {
      console.error('[orders.transition] transition denied or failed', { code: error?.code });
      return NextResponse.json({ error: 'Order action is not allowed in its current state.' }, { status: 409, headers: NO_STORE });
    }

    return NextResponse.json({ data: { orderId: params.data.orderId, status: data } }, { headers: NO_STORE });
  } catch (error) {
    console.error('[orders.transition] request failed', {
      name: error instanceof Error ? error.name : 'UnknownError',
    });
    return NextResponse.json({ error: 'Unable to update this order right now.' }, { status: 503, headers: NO_STORE });
  }
}
