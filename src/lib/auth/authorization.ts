import { redirect } from 'next/navigation';
import { ROLES, type Role } from '@/config/roles';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export type AuthorizationContext = {
  userId: string;
  role: Role;
  aal: 'aal1' | 'aal2';
};

function isRole(value: unknown): value is Role {
  return typeof value === 'string' && ROLES.includes(value as Role);
}

/**
 * Returns role and assurance only from verified Supabase JWT claims.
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
      // Fail closed if an unexpected or missing AAL claim is ever returned.
      aal: claims.aal === 'aal2' ? 'aal2' : 'aal1',
    };
  } catch {
    return null;
  }
}

export async function requireAdminRole(locale: string): Promise<AuthorizationContext> {
  const context = await getAuthorizationContext();

  if (!context) {
    redirect(`/${locale}?auth=required`);
  }

  if (context.role !== 'admin') {
    redirect(`/${locale}?access=denied`);
  }

  return context;
}

export async function requireAdmin(locale: string): Promise<AuthorizationContext> {
  const context = await requireAdminRole(locale);

  if (context.aal !== 'aal2') {
    redirect(`/${locale}/admin/security/mfa?aal=required`);
  }

  return context;
}
