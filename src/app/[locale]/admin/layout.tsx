import { getTranslations } from 'next-intl/server';
import { StudioAdminShell } from '@/components/admin/studio-admin-shell';
import { requireAdminRole } from '@/lib/auth/authorization';

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  await requireAdminRole(locale);
  const t = await getTranslations('admin');

  return (
    <StudioAdminShell>
      <div className="mb-6 flex items-center gap-3">
        <span className="rounded-md bg-primary px-2.5 py-1 text-[10px] font-bold tracking-wider text-primary-foreground">
          {t('badge')}
        </span>
        <h1 className="text-xl font-bold tracking-tight text-foreground">{t('title')}</h1>
      </div>
      {children}
    </StudioAdminShell>
  );
}
