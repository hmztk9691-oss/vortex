import { NextResponse, type NextRequest } from 'next/server';
import { getAuthorizationContext } from '@/lib/auth/authorization';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { rateLimitResponse } from '@/lib/auth/request-security';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);
  if (!isSupabaseConfigured()) return NextResponse.json({ error: 'Marketplace data is not configured.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });

  const auth = await getAuthorizationContext();
  if (!auth) return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  if (auth.role !== 'admin') return NextResponse.json({ error: 'Administrator access required.' }, { status: 403, headers: { 'Cache-Control': 'no-store' } });
  if (auth.aal !== 'aal2') return NextResponse.json({ error: 'Multi-factor verification required.' }, { status: 403, headers: { 'Cache-Control': 'no-store' } });

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('seller_applications')
      .select('id, user_id, business_name, about, status, submitted_at, reviewed_at')
      .order('submitted_at', { ascending: false })
      .limit(100);

    if (error) {
      console.error('[admin.seller-applications.read] query failed', { code: error.code });
      return NextResponse.json({ error: 'Unable to load seller applications.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
    }
    return NextResponse.json({ data: data ?? [] }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('[admin.seller-applications.read] request failed', { name: error instanceof Error ? error.name : 'UnknownError' });
    return NextResponse.json({ error: 'Unable to load seller applications.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
