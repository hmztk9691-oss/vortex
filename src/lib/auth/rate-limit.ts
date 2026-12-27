import 'server-only';

import { getCloudflareContext } from '@opennextjs/cloudflare';

type RateLimitResult = { success: boolean };
type RateLimitBinding = {
  limit(input: { key: string }): Promise<RateLimitResult>;
};
type RuntimeEnv = {
  AUTH_RATE_LIMITER?: RateLimitBinding;
  API_RATE_LIMITER?: RateLimitBinding;
};

export type RateLimitScope = 'auth' | 'api';

export type RateLimitDecision =
  | { allowed: true }
  | { allowed: false; reason: 'limited' | 'unavailable' };

async function digest(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
}

/**
 * Cloudflare's built-in limiter is intentionally used instead of process
 * memory, which is not shared between serverless isolates. Counters are
 * location-scoped, so this is a first layer, not a global abuse-control system.
 */
export async function checkRateLimit(
  request: Request,
  scope: RateLimitScope,
): Promise<RateLimitDecision> {
  try {
    const { env } = getCloudflareContext();
    const runtime = env as typeof env & RuntimeEnv;
    const binding =
      scope === 'auth' ? runtime.AUTH_RATE_LIMITER : runtime.API_RATE_LIMITER;

    if (!binding) return { allowed: false, reason: 'unavailable' };

    const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
    const key = await digest(`vortex:${scope}:${ip}`);
    const result = await binding.limit({ key });

    return result.success
      ? { allowed: true }
      : { allowed: false, reason: 'limited' };
  } catch {
    // Fail closed: sensitive endpoints must not silently lose rate limiting.
    return { allowed: false, reason: 'unavailable' };
  }
}
