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

const schema = z.object({ decision: z.enum(['APPROVE', 'REJECT']) }).strict();
const NO_STORE = { 'Cache-Control': 'no-store' };

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ applicationId: string }> },
) {
  const originError = rejectCrossOriginRequest(request);
  if (originError) return originError;

  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Marketplace data is not configured.' }, { status: 503, headers: NO_STORE });
  }

  const auth = await getAuthorizationContext();
  if (!auth) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });
  }
  if (auth.role !== 'admin') {
    return NextResponse.json({ error: 'Administrator access required.' }, { status: 403, headers: NO_STORE });
  }
  if (auth.aal !== 'aal2') return NextResponse.json({ error: 'Multi-factor verification required.' }, { status: 403, headers: NO_STORE });

  const { applicationId } = await context.params;
  if (!z.string().uuid().safeParse(applicationId).success) {
    return NextResponse.json({ error: 'Invalid application identifier.' }, { status: 400, headers: NO_STORE });
  }

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = schema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid review decision.' }, { status: 400, headers: NO_STORE });
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc('review_seller_application', {
      p_application_id: applicationId,
      p_decision: parsed.data.decision,
    });

    if (error || !data) {
      console.error('[seller-applications.review] review rejected', { code: error?.code });
      return NextResponse.json({ error: 'Unable to review this application.' }, { status: 409, headers: NO_STORE });
    }

    return NextResponse.json({ applicationId, status: data }, { headers: NO_STORE });
  } catch (error) {
    console.error('[seller-applications.review] request failed', {
      name: error instanceof Error ? error.name : 'UnknownError',
    });
    return NextResponse.json({ error: 'Unable to review this application right now.' }, { status: 503, headers: NO_STORE });
  }
}
