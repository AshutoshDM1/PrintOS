// oxlint-disable no-unused-vars
'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { FontChanger, FontInitializer } from '@/components/font-changer';
import { Providers } from '@/components/providers';
import { SmoothScroll } from '@/components/smooth-scroll';
import { CookieConsent, Footer, Navbar } from '@/shared';
import { CompleteProfileDialog } from '@/modules/Profile/dialogs/CompleteProfileDialog';
import ThemeToggleBtn from '@/components/theme-toggle-btn';

export function AppProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isProductDetailPage = /^\/products\/[^/]+\/[^/]+$/.test(pathname ?? '');
  const isEditorPage = pathname === '/editor';
  const hideFooter = isProductDetailPage || isEditorPage;

  return (
    <>
      <FontInitializer />
      <FontChanger defaultFont="Space Grotesk" />
      <Providers>
        <SmoothScroll>
          <div
            className={isProductDetailPage ? 'lg:h-dvh lg:flex lg:flex-col lg:overflow-hidden' : ''}
          >
            {/* <div className="fixed bottom-6 right-4">
              <ThemeToggleBtn />
            </div> */}
            {!isEditorPage && <Navbar />}
            <main
              className={`flex-1 ${isProductDetailPage ? 'lg:min-h-0 lg:overflow-hidden' : ''}`}
            >
              {children}
            </main>
            {!hideFooter && <Footer />}
          </div>
        </SmoothScroll>
        <CookieConsent />
        <CompleteProfileDialog />
      </Providers>
      <Analytics />
      <SpeedInsights />
    </>
  );
}

export default AppProvider;
