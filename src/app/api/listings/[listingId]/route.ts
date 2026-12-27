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

const updateSchema = z.object({
  priceMinor: z.number().int().min(1).max(100_000_000),
}).strict();

const NO_STORE = { 'Cache-Control': 'no-store' };

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ listingId: string }> },
) {
  const originError = rejectCrossOriginRequest(request);
  if (originError) return originError;

  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Marketplace data is not configured.' }, { status: 503, headers: NO_STORE });
  }

  const context = await getAuthorizationContext();
  if (!context) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });
  }
  if (context.role !== 'seller' && context.role !== 'admin') {
    return NextResponse.json({ error: 'Seller access is required.' }, { status: 403, headers: NO_STORE });
  }

  const { listingId } = await params;
  if (!z.string().uuid().safeParse(listingId).success) {
    return NextResponse.json({ error: 'Invalid listing.' }, { status: 400, headers: NO_STORE });
  }

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;
  const parsed = updateSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Enter a valid listing price.' }, { status: 400, headers: NO_STORE });
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('listings')
      .update({ price_minor: parsed.data.priceMinor, updated_at: new Date().toISOString() })
      .eq('id', listingId)
      .eq('seller_id', context.userId)
      .in('status', ['DRAFT', 'ACTIVE', 'PAUSED'])
      .select('id, price_minor, currency, status, updated_at')
      .maybeSingle();

    if (error) {
      console.error('[listings.update] database update failed', { code: error.code });
      return NextResponse.json({ error: 'Unable to update this listing right now.' }, { status: 503, headers: NO_STORE });
    }
    if (!data) {
      return NextResponse.json({ error: 'Listing not found or no longer editable.' }, { status: 404, headers: NO_STORE });
    }

    return NextResponse.json({ data }, { headers: NO_STORE });
  } catch (error) {
    console.error('[listings.update] request failed', {
      name: error instanceof Error ? error.name : 'UnknownError',
    });
    return NextResponse.json({ error: 'Unable to update this listing right now.' }, { status: 503, headers: NO_STORE });
  }
}
