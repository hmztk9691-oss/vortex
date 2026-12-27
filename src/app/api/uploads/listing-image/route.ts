import { NextResponse, type NextRequest } from 'next/server';
import { getAuthorizationContext } from '@/lib/auth/authorization';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import {
  rateLimitResponse,
  rejectCrossOriginRequest,
} from '@/lib/auth/request-security';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

const BUCKET = 'vortex-listing-media';
const MAX_BYTES = 5 * 1024 * 1024;
const NO_STORE = { 'Cache-Control': 'no-store' };

type ImageType = {
  mime: 'image/jpeg' | 'image/png' | 'image/webp';
  extension: 'jpg' | 'png' | 'webp';
};

async function detectImage(file: File): Promise<ImageType | null> {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());

  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: 'image/jpeg', extension: 'jpg' };
  }

  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e &&
    bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a &&
    bytes[6] === 0x1a && bytes[7] === 0x0a
  ) {
    return { mime: 'image/png', extension: 'png' };
  }

  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
    String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
  ) {
    return { mime: 'image/webp', extension: 'webp' };
  }

  return null;
}

export async function POST(request: NextRequest) {
  const originError = rejectCrossOriginRequest(request);
  if (originError) return originError;

  const rate = await checkRateLimit(request, 'api');
  if (!rate.allowed) return rateLimitResponse(rate.reason);

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Storage is not configured.' }, { status: 503, headers: NO_STORE });
  }

  const auth = await getAuthorizationContext();
  if (!auth) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });
  }
  if (auth.role !== 'seller' && auth.role !== 'admin') {
    return NextResponse.json({ error: 'Seller access is required.' }, { status: 403, headers: NO_STORE });
  }

  const contentLength = Number(request.headers.get('content-length') ?? 0);
  if (contentLength > MAX_BYTES + 64 * 1024) {
    return NextResponse.json({ error: 'Image exceeds the 5 MB limit.' }, { status: 413, headers: NO_STORE });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Invalid upload form.' }, { status: 400, headers: NO_STORE });
  }

  const file = form.get('file');
  if (!(file instanceof File) || file.size < 1 || file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'Choose an image up to 5 MB.' }, { status: 400, headers: NO_STORE });
  }

  const image = await detectImage(file);
  if (!image || file.type !== image.mime) {
    return NextResponse.json({ error: 'Only valid JPEG, PNG, and WebP images are accepted.' }, { status: 415, headers: NO_STORE });
  }

  const path = `${auth.userId}/${crypto.randomUUID()}.${image.extension}`;

  try {
    const supabase = await createClient();
    const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
      contentType: image.mime,
      cacheControl: '31536000',
      upsert: false,
    });

    if (error) {
      console.error('[uploads.listing-image] storage rejected upload', { name: error.name });
      return NextResponse.json({ error: 'Unable to upload this image.' }, { status: 400, headers: NO_STORE });
    }

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    return NextResponse.json({ path, url: data.publicUrl }, { status: 201, headers: NO_STORE });
  } catch (error) {
    console.error('[uploads.listing-image] request failed', {
      name: error instanceof Error ? error.name : 'UnknownError',
    });
    return NextResponse.json({ error: 'Image upload is temporarily unavailable.' }, { status: 503, headers: NO_STORE });
  }
}
