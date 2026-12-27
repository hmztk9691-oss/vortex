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

const paramsSchema = z.object({ orderId: z.string().uuid() }).strict();
const querySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(30),
  before: z.string().datetime({ offset: true }).optional(),
}).strict();
const messageSchema = z.object({
  body: z.string().trim().min(1).max(4_000),
}).strict();

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };

type RouteContext = { params: Promise<{ orderId: string }> };

export async function GET(request: NextRequest, route: RouteContext) {
  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Messaging is not configured.' }, { status: 503, headers: NO_STORE });
  }

  const context = await getAuthorizationContext();
  if (!context) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });
  }

  const params = paramsSchema.safeParse(await route.params);
  if (!params.success) {
    return NextResponse.json({ error: 'Invalid order.' }, { status: 400, headers: NO_STORE });
  }

  const search = request.nextUrl.searchParams;
  for (const key of search.keys()) {
    if (search.getAll(key).length > 1) {
      return NextResponse.json({ error: 'Duplicate query parameters are not allowed.' }, { status: 400, headers: NO_STORE });
    }
  }
  const query = querySchema.safeParse(Object.fromEntries(search.entries()));
  if (!query.success) {
    return NextResponse.json({ error: 'Invalid message query.' }, { status: 400, headers: NO_STORE });
  }

  try {
    const supabase = await createClient();
    let requestQuery = supabase
      .from('order_messages')
      .select('id, order_id, sender_id, body, created_at')
      .eq('order_id', params.data.orderId)
      .order('created_at', { ascending: false })
      .limit(query.data.limit);

    if (query.data.before) requestQuery = requestQuery.lt('created_at', query.data.before);

    const { data, error } = await requestQuery;
    if (error) {
      console.error('[order-messages.read] query failed', { code: error.code });
      return NextResponse.json({ error: 'Unable to load messages.' }, { status: 403, headers: NO_STORE });
    }

    return NextResponse.json({ data: (data ?? []).reverse() }, { headers: NO_STORE });
  } catch (error) {
    console.error('[order-messages.read] request failed', {
      name: error instanceof Error ? error.name : 'UnknownError',
    });
    return NextResponse.json({ error: 'Unable to load messages.' }, { status: 503, headers: NO_STORE });
  }
}

export async function POST(request: NextRequest, route: RouteContext) {
  const originError = rejectCrossOriginRequest(request);
  if (originError) return originError;

  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Messaging is not configured.' }, { status: 503, headers: NO_STORE });
  }

  const context = await getAuthorizationContext();
  if (!context) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });
  }

  const params = paramsSchema.safeParse(await route.params);
  if (!params.success) {
    return NextResponse.json({ error: 'Invalid order.' }, { status: 400, headers: NO_STORE });
  }

  const body = await readJsonBody(request, 8_192);
  if (!body.ok) return body.response;
  const parsed = messageSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Message must contain 1–4000 characters.' }, { status: 400, headers: NO_STORE });
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('order_messages')
      .insert({
        order_id: params.data.orderId,
        sender_id: context.userId,
        body: parsed.data.body,
      })
      .select('id, order_id, sender_id, body, created_at')
      .single();

    if (error || !data) {
      console.error('[order-messages.create] insert denied or failed', { code: error?.code });
      return NextResponse.json({ error: 'You cannot send a message in this order.' }, { status: 403, headers: NO_STORE });
    }

    return NextResponse.json({ data }, { status: 201, headers: NO_STORE });
  } catch (error) {
    console.error('[order-messages.create] request failed', {
      name: error instanceof Error ? error.name : 'UnknownError',
    });
    return NextResponse.json({ error: 'Unable to send message right now.' }, { status: 503, headers: NO_STORE });
  }
}
