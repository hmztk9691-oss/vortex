import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getAuthorizationContext } from '@/lib/auth/authorization';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { rateLimitResponse, readJsonBody, rejectCrossOriginRequest } from '@/lib/auth/request-security';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

const schema = z.object({ isPublished: z.boolean() }).strict();
const NO_STORE = { 'Cache-Control': 'no-store' };

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ reviewId: string }> },
) {
  const originError = rejectCrossOriginRequest(request);
  if (originError) return originError;
  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);
  if (!isSupabaseConfigured()) return NextResponse.json({ error: 'Marketplace data is not configured.' }, { status: 503, headers: NO_STORE });

  const auth = await getAuthorizationContext();
  if (!auth) return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });
  if (auth.role !== 'admin') return NextResponse.json({ error: 'Administrator access required.' }, { status: 403, headers: NO_STORE });
  if (auth.aal !== 'aal2') return NextResponse.json({ error: 'Multi-factor verification required.' }, { status: 403, headers: NO_STORE });

  const { reviewId } = await context.params;
  if (!z.string().uuid().safeParse(reviewId).success) return NextResponse.json({ error: 'Invalid review.' }, { status: 400, headers: NO_STORE });
  const body = await readJsonBody(request, 2_048);
  if (!body.ok) return body.response;
  const parsed = schema.safeParse(body.data);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid review decision.' }, { status: 400, headers: NO_STORE });

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('reviews')
      .update({ is_published: parsed.data.isPublished })
      .eq('id', reviewId)
      .select('id, is_published')
      .maybeSingle();
    if (error || !data) {
      console.error('[admin.reviews.update] moderation rejected', { code: error?.code });
      return NextResponse.json({ error: 'This review could not be updated.' }, { status: 409, headers: NO_STORE });
    }
    return NextResponse.json({ data }, { headers: NO_STORE });
  } catch (error) {
    console.error('[admin.reviews.update] request failed', { name: error instanceof Error ? error.name : 'UnknownError' });
    return NextResponse.json({ error: 'Unable to update review.' }, { status: 503, headers: NO_STORE });
  }
}
