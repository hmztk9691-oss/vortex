import { NextResponse, type NextRequest } from 'next/server';
import { getAuthorizationContext } from '@/lib/auth/authorization';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { rateLimitResponse } from '@/lib/auth/request-security';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };

export async function GET(request: NextRequest) {
  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);
  if (!isSupabaseConfigured()) return NextResponse.json({ error: 'Admin operations are not configured.' }, { status: 503, headers: NO_STORE });

  const auth = await getAuthorizationContext();
  if (!auth) return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });
  if (auth.role !== 'admin') return NextResponse.json({ error: 'Administrator access required.' }, { status: 403, headers: NO_STORE });
  if (auth.aal !== 'aal2') return NextResponse.json({ error: 'Multi-factor verification required.' }, { status: 403, headers: NO_STORE });

  const values = request.nextUrl.searchParams.getAll('type');
  if (values.length !== 1 || !['payments', 'disputes', 'refunds'].includes(values[0])) {
    return NextResponse.json({ error: 'Choose payments, disputes or refunds.' }, { status: 400, headers: NO_STORE });
  }

  const type = values[0];
  try {
    const supabase = await createClient();
    let data: unknown[] | null = null;
    let errorCode: string | undefined;

    if (type === 'payments') {
      const result = await supabase
        .from('manual_payment_submissions')
        .select('id, order_id, buyer_id, transfer_reference, claimed_amount_minor, currency, status, buyer_message, submitted_at, reviewed_by, reviewed_at, updated_at')
        .order('submitted_at', { ascending: false })
        .limit(100);
      data = result.data;
      errorCode = result.error?.code;
    } else if (type === 'disputes') {
      const result = await supabase
        .from('order_disputes')
        .select('id, order_id, opened_by, reason, order_status_before_dispute, status, resolution, resolution_note, resolved_at, created_at, updated_at')
        .order('created_at', { ascending: false })
        .limit(100);
      data = result.data;
      errorCode = result.error?.code;
    } else {
      const result = await supabase
        .from('manual_refunds')
        .select('id, order_id, dispute_id, requested_by, amount_minor, currency, reason, status, external_transfer_reference, processed_at, created_at, updated_at')
        .order('created_at', { ascending: false })
        .limit(100);
      data = result.data;
      errorCode = result.error?.code;
    }

    if (errorCode) {
      console.error('[admin.operations.read] query failed', { type, code: errorCode });
      return NextResponse.json({ error: 'Unable to load this operations queue.' }, { status: 503, headers: NO_STORE });
    }
    return NextResponse.json({ data: data ?? [] }, { headers: NO_STORE });
  } catch (error) {
    console.error('[admin.operations.read] request failed', { type, name: error instanceof Error ? error.name : 'UnknownError' });
    return NextResponse.json({ error: 'Unable to load this operations queue.' }, { status: 503, headers: NO_STORE });
  }
}
