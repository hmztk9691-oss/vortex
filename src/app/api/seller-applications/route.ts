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

const applicationSchema = z.object({
  businessName: z.string().trim().min(2).max(120),
  about: z.string().trim().min(20).max(3_000),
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

  const context = await getAuthorizationContext();
  if (!context) {
    return NextResponse.json(
      { error: 'Authentication required.' },
      { status: 401, headers: NO_STORE },
    );
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('seller_applications')
      .select('id, business_name, about, status, submitted_at, reviewed_at')
      .eq('user_id', context.userId)
      .maybeSingle();

    if (error) {
      console.error('[seller-applications.read] database query failed', { code: error.code });
      return NextResponse.json(
        { error: 'Unable to load seller application.' },
        { status: 503, headers: NO_STORE },
      );
    }

    return NextResponse.json({ data }, { headers: NO_STORE });
  } catch (error) {
    console.error('[seller-applications.read] request failed', {
      name: error instanceof Error ? error.name : 'UnknownError',
    });
    return NextResponse.json(
      { error: 'Unable to load seller application.' },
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

  if (process.env.SELLER_APPLICATIONS_ENABLED !== 'true') {
    return NextResponse.json(
      { error: 'Seller applications are not open yet.' },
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

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = applicationSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid seller application.' },
      { status: 400, headers: NO_STORE },
    );
  }

  try {
    const supabase = await createClient();
    const { data: applicationId, error } = await supabase.rpc('submit_seller_application', {
      p_business_name: parsed.data.businessName,
      p_about: parsed.data.about,
    });

    if (error || !applicationId) {
      if (error?.code === '23505') {
        return NextResponse.json(
          { error: 'A seller application already exists for this account.' },
          { status: 409, headers: NO_STORE },
        );
      }
      if (error?.code === '55000') {
        return NextResponse.json(
          { error: 'Seller applications are not open yet.' },
          { status: 503, headers: NO_STORE },
        );
      }

      console.error('[seller-applications.create] secure submission function failed', { code: error?.code });
      return NextResponse.json(
        { error: 'Unable to submit seller application.' },
        { status: 400, headers: NO_STORE },
      );
    }

    return NextResponse.json({ data: { id: applicationId, status: 'PENDING' } }, { status: 201, headers: NO_STORE });
  } catch (error) {
    console.error('[seller-applications.create] request failed', {
      name: error instanceof Error ? error.name : 'UnknownError',
    });
    return NextResponse.json(
      { error: 'Unable to submit seller application.' },
      { status: 503, headers: NO_STORE },
    );
  }
}
