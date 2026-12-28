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
  gameId: z.string().uuid().optional(),
  categoryId: z.string().uuid().optional(),
}).strict();

const createListingSchema = z.object({
  gameId: z.string().uuid(),
  categoryId: z.string().uuid(),
  title: z.string().trim().min(4).max(140),
  description: z.string().trim().min(10).max(5_000),
  priceMinor: z.number().int().positive().max(100_000_000),
  listingType: z.enum(['GAME_TOPUP', 'DIGITAL_ITEM', 'SERVICE']),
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
      { error: 'Invalid listing query.' },
      { status: 400, headers: NO_STORE },
    );
  }

  try {
    const supabase = await createClient();
    const { page, limit, gameId, categoryId } = parsed.data;
    let query = supabase
      .from('listings')
      .select(
        'id, game_id, category_id, listing_type, title, description, price_minor, currency, status, created_at, games!inner(is_active), categories!inner(is_active)',
        { count: 'exact' },
      )
      .eq('status', 'ACTIVE')
      .eq('games.is_active', true)
      .eq('categories.is_active', true)
      .order('created_at', { ascending: false });

    if (gameId) query = query.eq('game_id', gameId);
    if (categoryId) query = query.eq('category_id', categoryId);

    const from = (page - 1) * limit;
    const { data, error, count } = await query.range(from, from + limit - 1);

    if (error) {
      console.error('[listings.read] database query failed', { code: error.code });
      return NextResponse.json(
        { error: 'Unable to load listings right now.' },
        { status: 503, headers: NO_STORE },
      );
    }

    return NextResponse.json(
      { data, page, limit, total: count ?? 0 },
      { headers: NO_STORE },
    );
  } catch (error) {
    console.error('[listings.read] request failed', {
      name: error instanceof Error ? error.name : 'UnknownError',
    });
    return NextResponse.json(
      { error: 'Unable to load listings right now.' },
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

  const context = await getAuthorizationContext();
  if (!context) {
    return NextResponse.json(
      { error: 'Authentication required.' },
      { status: 401, headers: NO_STORE },
    );
  }

  if (context.role !== 'seller') {
    return NextResponse.json(
      { error: 'Seller access is required.' },
      { status: 403, headers: NO_STORE },
    );
  }

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = createListingSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid listing details.' },
      { status: 400, headers: NO_STORE },
    );
  }

  try {
    const supabase = await createClient();

    const { data: game, error: gameError } = await supabase
      .from('games')
      .select('id')
      .eq('id', parsed.data.gameId)
      .eq('is_active', true)
      .maybeSingle();

    if (gameError) {
      console.error('[listings.create] game validation failed', { code: gameError.code });
      return NextResponse.json(
        { error: 'Unable to validate the selected game right now.' },
        { status: 503, headers: NO_STORE },
      );
    }
    if (!game) {
      return NextResponse.json(
        { error: 'Select an active game.' },
        { status: 400, headers: NO_STORE },
      );
    }

    const { data: category, error: categoryError } = await supabase
      .from('categories')
      .select('id, slug')
      .eq('id', parsed.data.categoryId)
      .eq('game_id', parsed.data.gameId)
      .eq('is_active', true)
      .maybeSingle();

    if (categoryError) {
      console.error('[listings.create] category validation failed', { code: categoryError.code });
      return NextResponse.json(
        { error: 'Unable to validate the selected category right now.' },
        { status: 503, headers: NO_STORE },
      );
    }
    if (!category) {
      return NextResponse.json(
        { error: 'Select an active category belonging to the chosen game.' },
        { status: 400, headers: NO_STORE },
      );
    }

    const categoryListingTypes: Record<string, 'GAME_TOPUP' | 'DIGITAL_ITEM' | 'SERVICE'> = {
      'digital-accounts': 'DIGITAL_ITEM',
      'top-ups': 'GAME_TOPUP',
      'gaming-services': 'SERVICE',
      items: 'DIGITAL_ITEM',
    };
    const expectedListingType = categoryListingTypes[category.slug];
    if (!expectedListingType || parsed.data.listingType !== expectedListingType) {
      return NextResponse.json(
        { error: 'Listing type must match the selected category.' },
        { status: 400, headers: NO_STORE },
      );
    }

    const { data, error } = await supabase
      .from('listings')
      .insert({
        seller_id: context.userId,
        game_id: parsed.data.gameId,
        category_id: parsed.data.categoryId,
        title: parsed.data.title,
        description: parsed.data.description,
        price_minor: parsed.data.priceMinor,
        listing_type: parsed.data.listingType,
      })
      .select('id, title, status, price_minor, currency, created_at')
      .single();

    if (error || !data) {
      console.error('[listings.create] database insert failed', { code: error?.code });
      return NextResponse.json(
        { error: 'Unable to create listing. Check seller approval and listing details.' },
        { status: 500, headers: NO_STORE },
      );
    }

    return NextResponse.json({ data }, { status: 201, headers: NO_STORE });
  } catch (error) {
    console.error('[listings.create] request failed', {
      name: error instanceof Error ? error.name : 'UnknownError',
    });
    return NextResponse.json(
      { error: 'Unable to create listing right now.' },
      { status: 503, headers: NO_STORE },
    );
  }
}
