import { NextResponse, type NextRequest } from 'next/server';
import { getAuthorizationContext } from '@/lib/auth/authorization';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { rateLimitResponse } from '@/lib/auth/request-security';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

const NO_STORE = { 'Cache-Control': 'no-store' };

export async function GET(request: NextRequest) {
  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);
  if (!isSupabaseConfigured()) return NextResponse.json({ error: 'Marketplace data is not configured.' }, { status: 503, headers: NO_STORE });

  const auth = await getAuthorizationContext();
  if (!auth) return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });
  if (auth.role !== 'admin') return NextResponse.json({ error: 'Administrator access required.' }, { status: 403, headers: NO_STORE });
  if (auth.aal !== 'aal2') return NextResponse.json({ error: 'Multi-factor verification required.' }, { status: 403, headers: NO_STORE });

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('listings')
      .select('id, seller_id, title, description, listing_type, price_minor, currency, status, created_at, games(name), categories(name)')
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) {
      console.error('[admin.listings.read] query failed', { code: error.code });
      return NextResponse.json({ error: 'Unable to load listings.' }, { status: 503, headers: NO_STORE });
    }
    return NextResponse.json({ data: data ?? [] }, { headers: NO_STORE });
  } catch (error) {
    console.error('[admin.listings.read] request failed', { name: error instanceof Error ? error.name : 'UnknownError' });
    return NextResponse.json({ error: 'Unable to load listings.' }, { status: 503, headers: NO_STORE });
  }
}
