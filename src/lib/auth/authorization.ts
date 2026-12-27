import { redirect } from 'next/navigation';
import { ROLES, type Role } from '@/config/roles';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export type AuthorizationContext = {
  userId: string;
  role: Role;
};

function isRole(value: unknown): value is Role {
  return typeof value === 'string' && ROLES.includes(value as Role);
}

/**
 * Returns a role only from verified Supabase JWT app_metadata.
 * user_metadata is intentionally ignored because users can edit it.
 */
export async function getAuthorizationContext(): Promise<AuthorizationContext | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();

    if (error || !data?.claims) return null;

    const claims = data.claims as Record<string, unknown>;
    const appMetadata =
      typeof claims.app_metadata === 'object' && claims.app_metadata !== null
        ? (claims.app_metadata as Record<string, unknown>)
        : {};
    const role = 'role' in appMetadata ? appMetadata.role : 'buyer';

    if (typeof claims.sub !== 'string' || !claims.sub || !isRole(role)) {
      return null;
    }

    return {
      userId: claims.sub,
      role,
    };
  } catch {
    return null;
  }
}

export async function requireAdmin(locale: string): Promise<AuthorizationContext> {
  const context = await getAuthorizationContext();

  if (!context) {
    redirect(`/${locale}?auth=required`);
  }

  if (context.role !== 'admin') {
    redirect(`/${locale}?access=denied`);
  }

  return context;
}
