import { NextResponse, type NextRequest } from 'next/server';

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };

export function rejectCrossOriginRequest(request: NextRequest): NextResponse | null {
  const origin = request.headers.get('origin');
  const configuredOrigin = process.env.APP_ORIGIN ?? process.env.NEXT_PUBLIC_APP_URL;

  if (!origin || !configuredOrigin) {
    return NextResponse.json(
      { error: 'A trusted same-origin request is required.' },
      { status: 403, headers: NO_STORE },
    );
  }

  try {
    const expected = new URL(configuredOrigin);
    const received = new URL(origin);

    if (
      expected.origin !== received.origin ||
      (process.env.NODE_ENV === 'production' && expected.protocol !== 'https:')
    ) {
      return NextResponse.json(
        { error: 'A trusted same-origin request is required.' },
        { status: 403, headers: NO_STORE },
      );
    }
  } catch {
    return NextResponse.json(
      { error: 'Invalid request origin.' },
      { status: 403, headers: NO_STORE },
    );
  }

  return null;
}

export async function readJsonBody(
  request: NextRequest,
  maxBytes = 8_192,
): Promise<{ ok: true; data: unknown } | { ok: false; response: NextResponse }> {
  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().startsWith('application/json')) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Content-Type must be application/json.' },
        { status: 415, headers: NO_STORE },
      ),
    };
  }

  const declaredLength = Number(request.headers.get('content-length') ?? 0);
  if (declaredLength > maxBytes) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Request body is too large.' },
        { status: 413, headers: NO_STORE },
      ),
    };
  }

  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > maxBytes) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: 'Request body is too large.' },
          { status: 413, headers: NO_STORE },
        ),
      };
    }

    return { ok: true, data: JSON.parse(raw) as unknown };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Invalid JSON request body.' },
        { status: 400, headers: NO_STORE },
      ),
    };
  }
}

export function rateLimitResponse(reason: 'limited' | 'unavailable'): NextResponse {
  if (reason === 'limited') {
    return NextResponse.json(
      { error: 'Too many requests. Try again later.' },
      { status: 429, headers: { ...NO_STORE, 'Retry-After': '60' } },
    );
  }

  return NextResponse.json(
    { error: 'This endpoint is temporarily unavailable.' },
    { status: 503, headers: NO_STORE },
  );
}

export function authUnavailableResponse(): NextResponse {
  return NextResponse.json(
    { error: 'Authentication is not configured for this environment.' },
    { status: 503, headers: NO_STORE },
  );
}
