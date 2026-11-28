// oxlint-disable no-unused-vars
import type { Metadata } from 'next';
import {
  Geist,
  Geist_Mono,
  Instrument_Serif,
  Inter,
  Lexend,
  Montserrat,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import { Providers } from '@/components/providers';
import { Navbar } from '@/shared/Navbar/Navbar';
import { Footer } from '@/shared/Footer/Footer';
import { SmoothScroll } from '@/components/smooth-scroll';
import { ThemeToggle } from '@/components/theme-toogle';
import { FontInitializer, default as FontChanger } from '@/shared/FontChanger/FontChanger';
import { ltRemark } from './font/fonts';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

const lexend = Lexend({
  subsets: ['latin'],
  variable: '--font-lexend',
});

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
});

const instrumentSerif = Instrument_Serif({
  variable: '--font-serif',
  weight: ['400'],
  subsets: ['latin'],
});

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

import { rootMetadata, organizationJsonLd, websiteJsonLd } from '@/metadata';
import { CookieConsent } from '@/shared';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';

export const metadata: Metadata = rootMetadata;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        'dark',
        'h-full',
        'antialiased',
        geistSans.variable,
        geistMono.variable,
        instrumentSerif.variable,
        ltRemark.variable,
        inter.variable,
        lexend.variable,
        montserrat.variable,
        plusJakartaSans.variable,
      )}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        {/* <FontInitializer /> */}
        {/* <FontChanger /> */}
        <Providers>
          <SmoothScroll>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            {/* <ThemeToggle /> */}
          </SmoothScroll>
          <CookieConsent />
        </Providers>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
