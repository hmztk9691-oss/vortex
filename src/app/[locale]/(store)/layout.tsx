import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { StoreNavigation, StoreSidebarProvider } from '@/components/layout/store-navigation';
import { SidebarInset } from '@/components/ui/sidebar';

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <StoreSidebarProvider>
      <div className="flex min-h-screen w-full bg-vortex-bg">
        <StoreNavigation />
        <SidebarInset className="min-w-0 overflow-x-clip bg-background">
          <Header />
          <main className="min-w-0 flex-1 pb-24 lg:pb-0">
            {children}
          </main>
          <div className="pb-24 lg:pb-0">
            <Footer />
          </div>
        </SidebarInset>
      </div>
    </StoreSidebarProvider>
  );
}
