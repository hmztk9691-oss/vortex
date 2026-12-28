import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getAuthorizationContext } from '@/lib/auth/authorization';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { rateLimitResponse, rejectCrossOriginRequest } from '@/lib/auth/request-security';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };
const paramsSchema = z.object({ orderId: z.string().uuid() }).strict();
const submissionSchema = z.string().uuid();
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'application/pdf': 'pdf',
};
type RouteContext = { params: Promise<{ orderId: string }> };

export async function POST(request: NextRequest, route: RouteContext) {
  const originError = rejectCrossOriginRequest(request);
  if (originError) return originError;
  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Receipt upload is not configured.' }, { status: 503, headers: NO_STORE });
  }

  const auth = await getAuthorizationContext();
  if (!auth) return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });
  if (auth.role !== 'buyer') return NextResponse.json({ error: 'Buyer access required.' }, { status: 403, headers: NO_STORE });

  const params = paramsSchema.safeParse(await route.params);
  if (!params.success) return NextResponse.json({ error: 'Invalid order.' }, { status: 400, headers: NO_STORE });

  const contentLength = Number(request.headers.get('content-length') ?? 0);
  if (contentLength > MAX_FILE_SIZE + 64 * 1024) {
    return NextResponse.json({ error: 'Receipt must be 5 MB or smaller.' }, { status: 413, headers: NO_STORE });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Invalid upload form.' }, { status: 400, headers: NO_STORE });
  }

  const submissionId = submissionSchema.safeParse(form.get('submissionId'));
  const file = form.get('file');
  if (!submissionId.success || !(file instanceof File)) {
    return NextResponse.json({ error: 'A payment submission and receipt file are required.' }, { status: 400, headers: NO_STORE });
  }
  if (file.size < 1 || file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: 'Receipt must be between 1 byte and 5 MB.' }, { status: 413, headers: NO_STORE });
  }
  const extension = MIME_EXTENSIONS[file.type];
  if (!extension) {
    return NextResponse.json({ error: 'Only JPEG, PNG, WebP or PDF receipts are accepted.' }, { status: 415, headers: NO_STORE });
  }

  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const validSignature =
    (file.type === 'image/jpeg' && header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) ||
    (file.type === 'image/png' && header.length >= 8 && header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4e && header[3] === 0x47 && header[4] === 0x0d && header[5] === 0x0a && header[6] === 0x1a && header[7] === 0x0a) ||
    (file.type === 'image/webp' && header.length >= 12 && String.fromCharCode(...header.slice(0, 4)) === 'RIFF' && String.fromCharCode(...header.slice(8, 12)) === 'WEBP') ||
    (file.type === 'application/pdf' && String.fromCharCode(...header.slice(0, 5)) === '%PDF-');
  if (!validSignature) {
    return NextResponse.json({ error: 'The file content does not match its declared receipt type.' }, { status: 415, headers: NO_STORE });
  }

  try {
    const supabase = await createClient();
    const { data: submission, error: lookupError } = await supabase
      .from('manual_payment_submissions')
      .select('id, order_id, buyer_id, status, receipt_object_path')
      .eq('id', submissionId.data)
      .eq('order_id', params.data.orderId)
      .eq('buyer_id', auth.userId)
      .maybeSingle();

    if (lookupError || !submission) {
      return NextResponse.json({ error: 'Payment submission not found.' }, { status: 404, headers: NO_STORE });
    }
    if (!['SUBMITTED', 'UNDER_REVIEW'].includes(submission.status) || submission.receipt_object_path) {
      return NextResponse.json({ error: 'This payment submission cannot accept another receipt.' }, { status: 409, headers: NO_STORE });
    }

    const objectPath = [
      auth.userId,
      params.data.orderId,
      submissionId.data,
      crypto.randomUUID() + '.' + extension,
    ].join('/');

    const { error: uploadError } = await supabase.storage
      .from('vortex-payment-evidence')
      .upload(objectPath, file, {
        cacheControl: '3600',
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error('[manual-payment.receipt] storage upload failed', { message: uploadError.message });
      return NextResponse.json({ error: 'Receipt upload was rejected. Check the file and try again.' }, { status: 400, headers: NO_STORE });
    }

    const { data, error } = await supabase.rpc('attach_manual_payment_receipt', {
      p_submission_id: submissionId.data,
      p_object_path: objectPath,
    });
    if (error || !data) {
      console.error('[manual-payment.receipt] attachment failed', { code: error?.code });
      return NextResponse.json({ error: 'The file was uploaded but could not be attached. Contact support before retrying.' }, { status: 409, headers: NO_STORE });
    }

    return NextResponse.json({ data: { attached: true } }, { status: 201, headers: NO_STORE });
  } catch (error) {
    console.error('[manual-payment.receipt] request failed', {
      name: error instanceof Error ? error.name : 'UnknownError',
    });
    return NextResponse.json({ error: 'Unable to upload this receipt right now.' }, { status: 503, headers: NO_STORE });
  }
}
