import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import {
  Geist,
  Geist_Mono,
  Instrument_Serif,
  Inter,
  Lexend,
  Montserrat,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import { organizationJsonLd, rootMetadata, websiteJsonLd } from '@/metadata';
import { ltRemark } from './font/fonts';
import { AppProvider } from './provider';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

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

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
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
        spaceGrotesk.variable,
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
        <AppProvider>{children}</AppProvider>
        <Analytics />
      </body>
    </html>
  );
}
