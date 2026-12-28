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

const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
}).strict();

const createOrderSchema = z.object({
  listingId: z.string().uuid(),
  quantity: z.number().int().min(1).max(10),
  idempotencyKey: z.string().uuid(),
}).strict();

const NO_STORE = { 'Cache-Control': 'no-store' };

export async function GET(request: NextRequest) {
  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: 'Marketplace data is not configured.' },
      { status: 503, headers: NO_STORE },
    );
  }

  const context = await getAuthorizationContext();
  if (!context) {
    return NextResponse.json(
      { error: 'Authentication required.' },
      { status: 401, headers: NO_STORE },
    );
  }

  const params = request.nextUrl.searchParams;
  for (const key of params.keys()) {
    if (params.getAll(key).length > 1) {
      return NextResponse.json(
        { error: 'Duplicate query parameters are not allowed.' },
        { status: 400, headers: NO_STORE },
      );
    }
  }

  const parsed = listQuerySchema.safeParse(Object.fromEntries(params.entries()));
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid order query.' },
      { status: 400, headers: NO_STORE },
    );
  }

  try {
    const supabase = await createClient();
    const from = (parsed.data.page - 1) * parsed.data.limit;
    const { data, error, count } = await supabase
      .from('orders')
      .select(
        'id, listing_id, quantity, unit_price_minor, total_price_minor, currency, status, created_at, updated_at',
        { count: 'exact' },
      )
      .order('created_at', { ascending: false })
      .range(from, from + parsed.data.limit - 1);

    if (error) {
      console.error('[orders.read] database query failed', { code: error.code });
      return NextResponse.json(
        { error: 'Unable to load orders right now.' },
        { status: 503, headers: NO_STORE },
      );
    }

    // RLS filters this result to the verified user's buyer/seller participation.
    return NextResponse.json(
      { data, page: parsed.data.page, limit: parsed.data.limit, total: count ?? 0 },
      { headers: NO_STORE },
    );
  } catch (error) {
    console.error('[orders.read] request failed', {
      name: error instanceof Error ? error.name : 'UnknownError',
    });
    return NextResponse.json(
      { error: 'Unable to load orders right now.' },
      { status: 503, headers: NO_STORE },
    );
  }
}

export async function POST(request: NextRequest) {
  const originError = rejectCrossOriginRequest(request);
  if (originError) return originError;

  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: 'Marketplace data is not configured.' },
      { status: 503, headers: NO_STORE },
    );
  }

  if (process.env.ORDER_CREATION_ENABLED !== 'true') {
    return NextResponse.json(
      { error: 'Order placement is not enabled yet.' },
      { status: 503, headers: NO_STORE },
    );
  }

  const context = await getAuthorizationContext();
  if (!context) {
    return NextResponse.json(
      { error: 'Authentication required.' },
      { status: 401, headers: NO_STORE },
    );
  }

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = createOrderSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid order details.' },
      { status: 400, headers: NO_STORE },
    );
  }

  try {
    const supabase = await createClient();
    const { data: orderId, error } = await supabase.rpc('create_order', {
      p_listing_id: parsed.data.listingId,
      p_quantity: parsed.data.quantity,
      p_idempotency_key: parsed.data.idempotencyKey,
    });

    if (error || !orderId) {
      console.error('[orders.create] atomic order function failed', { code: error?.code });
      return NextResponse.json(
        { error: 'This listing cannot be ordered right now.' },
        { status: 409, headers: NO_STORE },
      );
    }

    return NextResponse.json(
      { orderId },
      { status: 201, headers: NO_STORE },
    );
  } catch (error) {
    console.error('[orders.create] request failed', {
      name: error instanceof Error ? error.name : 'UnknownError',
    });
    return NextResponse.json(
      { error: 'Unable to create order right now.' },
      { status: 503, headers: NO_STORE },
    );
  }
}
