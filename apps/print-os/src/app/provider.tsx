// oxlint-disable no-unused-vars
'use client';

import type { ReactNode } from 'react';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { FontChanger, FontInitializer } from '@/components/font-changer';
import { Providers } from '@/components/providers';
import { SmoothScroll } from '@/components/smooth-scroll';
import { CookieConsent, Footer, Navbar } from '@/shared';
import { CompleteProfileDialog } from '@/modules/Profile/dialogs/CompleteProfileDialog';
import ThemeToggleBtn from '@/components/theme-toggle-btn';

export function AppProvider({ children }: { children: ReactNode }) {
  return (
    <>
      <FontInitializer />
      <FontChanger defaultFont="Space Grotesk" />
      <Providers>
        <SmoothScroll>
          {/* <div className="fixed bottom-6 right-4">
            <ThemeToggleBtn />
          </div> */}
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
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
