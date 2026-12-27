import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getAuthorizationContext } from '@/lib/auth/authorization';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { rateLimitResponse, readJsonBody, rejectCrossOriginRequest } from '@/lib/auth/request-security';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

const querySchema = z.object({
  sellerId: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
}).strict();
const bodySchema = z.object({
  orderId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  body: z.string().trim().min(5).max(2000),
}).strict();
const NO_STORE = { 'Cache-Control': 'no-store' };

export async function GET(request: NextRequest) {
  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);
  if (!isSupabaseConfigured()) return NextResponse.json({ error: 'Reviews are not configured.' }, { status: 503, headers: NO_STORE });

  const query = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams.entries()));
  if (!query.success) return NextResponse.json({ error: 'Invalid review query.' }, { status: 400, headers: NO_STORE });

  try {
    const supabase = await createClient();
    let requestQuery = supabase
      .from('reviews')
      .select('id, seller_id, buyer_id, rating, body, created_at')
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .limit(query.data.limit);
    if (query.data.sellerId) requestQuery = requestQuery.eq('seller_id', query.data.sellerId);

    const { data, error } = await requestQuery;
    if (error) {
      console.error('[reviews.read] query failed', { code: error.code });
      return NextResponse.json({ error: 'Unable to load reviews.' }, { status: 503, headers: NO_STORE });
    }
    return NextResponse.json({ data: data ?? [] }, { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=300' } });
  } catch (error) {
    console.error('[reviews.read] request failed', { name: error instanceof Error ? error.name : 'UnknownError' });
    return NextResponse.json({ error: 'Unable to load reviews.' }, { status: 503, headers: NO_STORE });
  }
}

export async function POST(request: NextRequest) {
  const originError = rejectCrossOriginRequest(request);
  if (originError) return originError;
  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);
  if (!isSupabaseConfigured()) return NextResponse.json({ error: 'Reviews are not configured.' }, { status: 503, headers: NO_STORE });

  const auth = await getAuthorizationContext();
  if (!auth) return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });

  const body = await readJsonBody(request, 8_192);
  if (!body.ok) return body.response;
  const parsed = bodySchema.safeParse(body.data);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid review details.' }, { status: 400, headers: NO_STORE });

  try {
    const supabase = await createClient();
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('seller_id, status')
      .eq('id', parsed.data.orderId)
      .eq('buyer_id', auth.userId)
      .maybeSingle();

    if (orderError || !order || order.status !== 'COMPLETED') {
      return NextResponse.json({ error: 'Only a completed order you purchased can be reviewed.' }, { status: 403, headers: NO_STORE });
    }

    const { data, error } = await supabase
      .from('reviews')
      .insert({
        order_id: parsed.data.orderId,
        buyer_id: auth.userId,
        seller_id: order.seller_id,
        rating: parsed.data.rating,
        body: parsed.data.body,
      })
      .select('id, order_id, rating, body, created_at')
      .single();

    if (error || !data) {
      console.error('[reviews.create] insert rejected', { code: error?.code });
      return NextResponse.json({ error: 'This order may already have a review.' }, { status: 409, headers: NO_STORE });
    }
    return NextResponse.json({ data }, { status: 201, headers: NO_STORE });
  } catch (error) {
    console.error('[reviews.create] request failed', { name: error instanceof Error ? error.name : 'UnknownError' });
    return NextResponse.json({ error: 'Unable to submit review.' }, { status: 503, headers: NO_STORE });
  }
}
