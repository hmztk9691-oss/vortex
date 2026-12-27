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

const reviewSchema = z.object({
  applicationId: z.string().uuid(),
  decision: z.enum(['APPROVE', 'REJECT']),
}).strict();

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };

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

  if (context.role !== 'admin') {
    return NextResponse.json(
      { error: 'Administrator access required.' },
      { status: 403, headers: NO_STORE },
    );
  }

  const body = await readJsonBody(request, 4_096);
  if (!body.ok) return body.response;

  const parsed = reviewSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid seller application review.' },
      { status: 400, headers: NO_STORE },
    );
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc('review_seller_application', {
      p_application_id: parsed.data.applicationId,
      p_decision: parsed.data.decision,
    });

    if (error || !data) {
      console.error('[admin.seller-applications.review] review failed', {
        code: error?.code,
      });
      return NextResponse.json(
        { error: 'The application could not be reviewed. It may already have a decision.' },
        { status: 409, headers: NO_STORE },
      );
    }

    return NextResponse.json(
      { data: { applicationId: parsed.data.applicationId, status: data } },
      { headers: NO_STORE },
    );
  } catch (error) {
    console.error('[admin.seller-applications.review] request failed', {
      name: error instanceof Error ? error.name : 'UnknownError',
    });
    return NextResponse.json(
      { error: 'Unable to review this application right now.' },
      { status: 503, headers: NO_STORE },
    );
  }
}
