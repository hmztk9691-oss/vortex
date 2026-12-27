import { NextResponse, type NextRequest } from 'next/server';

export function rejectCrossOriginRequest(request: NextRequest): NextResponse | null {
  const origin = request.headers.get('origin');

  if (!origin) {
    return NextResponse.json(
      { error: 'A same-origin request is required.' },
      { status: 403, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  try {
    if (new URL(origin).origin !== new URL(request.url).origin) {
      return NextResponse.json(
        { error: 'A same-origin request is required.' },
        { status: 403, headers: { 'Cache-Control': 'no-store' } },
      );
    }
  } catch {
    return NextResponse.json(
      { error: 'Invalid request origin.' },
      { status: 403, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  return null;
}

export function authUnavailableResponse(): NextResponse {
  return NextResponse.json(
    { error: 'Authentication is not configured for this environment.' },
    { status: 503, headers: { 'Cache-Control': 'no-store' } },
  );
}
