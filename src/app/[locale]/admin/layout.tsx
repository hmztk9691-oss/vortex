import { getTranslations } from 'next-intl/server';
import { AdminSidebar } from '@/components/admin/sidebar';
import { Header } from '@/components/layout/header';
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
    <div className="min-h-screen bg-vortex-black">
      <Header />
      <AdminSidebar />
      <div className="pb-24 pt-6 lg:pb-0 lg:ps-64">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-12">
          <div className="flex items-center gap-2 mb-6">
            <span className="px-2 py-0.5 bg-vortex-red text-white text-[10px] font-bold tracking-wider rounded">
              {t('badge')}
            </span>
            <h1 className="font-display font-black text-white text-xl">
              {t('title')}
            </h1>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
