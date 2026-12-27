import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { StoreNavigation } from '@/components/layout/store-navigation';

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-vortex-bg">
      <Header />
      <StoreNavigation />
      <main className="min-w-0 flex-1 pb-24 lg:pb-0 lg:ps-60">
        {children}
      </main>
      <div className="pb-24 lg:pb-0 lg:ps-60">
        <Footer />
      </div>
    </div>
  );
}
