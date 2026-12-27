import { NextResponse, type NextRequest } from 'next/server';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { rateLimitResponse } from '@/lib/auth/request-security';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: 'Catalog data is not configured.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('games')
      .select('id, slug, name, categories(id, slug, name)')
      .eq('is_active', true)
      .order('name', { ascending: true });

    if (error) {
      console.error('[catalog.read] database query failed', { code: error.code });
      return NextResponse.json(
        { error: 'Unable to load the catalog right now.' },
        { status: 503, headers: { 'Cache-Control': 'no-store' } },
      );
    }

    return NextResponse.json(
      { data: data ?? [] },
      { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=600' } },
    );
  } catch (error) {
    console.error('[catalog.read] request failed', {
      name: error instanceof Error ? error.name : 'UnknownError',
    });
    return NextResponse.json(
      { error: 'Unable to load the catalog right now.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
