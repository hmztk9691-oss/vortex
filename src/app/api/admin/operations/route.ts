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
        .select('id, order_id, buyer_id, transfer_reference, claimed_amount_minor, currency, status, buyer_message, receipt_object_path, submitted_at, reviewed_by, reviewed_at, updated_at')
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

    const records = data ?? [];
    if (type === 'payments' && records.length > 0) {
      const ids = records.map((item) => (item as { id: string }).id);
      const { data: events, error: eventsError } = await supabase
        .from('payment_verification_events')
        .select('id, submission_id, reviewer_id, decision, received_amount_minor, currency, internal_note, created_at')
        .in('submission_id', ids)
        .order('created_at', { ascending: false })
        .limit(500);
      if (eventsError) {
        console.error('[admin.operations.payment_events] query failed', { code: eventsError.code });
        return NextResponse.json({ error: 'Unable to load payment verification history.' }, { status: 503, headers: NO_STORE });
      }
      const bySubmission = new Map<string, typeof events>();
      for (const event of events ?? []) {
        const current = bySubmission.get(event.submission_id) ?? [];
        current.push(event);
        bySubmission.set(event.submission_id, current);
      }
      return NextResponse.json({
        data: records.map((item) => {
          const record = item as Record<string, unknown>;
          const { receipt_object_path, ...safeRecord } = record;
          return {
            ...safeRecord,
            receipt_available: Boolean(receipt_object_path),
            verification_events: (bySubmission.get(String(record.id)) ?? []).reverse(),
          };
        }),
      }, { headers: NO_STORE });
    }

    if (type === 'disputes' && records.length > 0) {
      const ids = records.map((item) => (item as { id: string }).id);
      const { data: events, error: eventsError } = await supabase
        .from('order_dispute_events')
        .select('id, dispute_id, event_type, visibility, actor_id, body, metadata, created_at')
        .in('dispute_id', ids)
        .order('created_at', { ascending: false })
        .limit(1000);
      if (eventsError) {
        console.error('[admin.operations.dispute_events] query failed', { code: eventsError.code });
        return NextResponse.json({ error: 'Unable to load dispute history.' }, { status: 503, headers: NO_STORE });
      }
      const byDispute = new Map<string, typeof events>();
      for (const event of events ?? []) {
        const current = byDispute.get(event.dispute_id) ?? [];
        current.push(event);
        byDispute.set(event.dispute_id, current);
      }
      return NextResponse.json({
        data: records.map((item) => {
          const record = item as Record<string, unknown>;
          return {
            ...record,
            events: (byDispute.get(String(record.id)) ?? []).reverse(),
          };
        }),
      }, { headers: NO_STORE });
    }

    return NextResponse.json({ data: records }, { headers: NO_STORE });
  } catch (error) {
    console.error('[admin.operations.read] request failed', { type, name: error instanceof Error ? error.name : 'UnknownError' });
    return NextResponse.json({ error: 'Unable to load this operations queue.' }, { status: 503, headers: NO_STORE });
  }
}
