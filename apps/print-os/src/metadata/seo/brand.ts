import type { Metadata } from 'next';
import { siteConfig } from '../site.config';

export const brandMetadata: Metadata = {
  title: 'Brand Guidelines | OpnixLabs',
  description:
    'Explore the official OpnixLabs brand guidelines, including logo assets, typography rules, color palettes, and digital engineering identity.',
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: `${siteConfig.url}/brand`,
    languages: {
      en: `${siteConfig.url}/brand`,
      'en-US': `${siteConfig.url}/brand`,
      'x-default': `${siteConfig.url}/brand`,
    },
  },
  openGraph: {
    title: 'Brand Guidelines | OpnixLabs',
    description:
      'Official OpnixLabs brand guidelines, logo assets, color palettes, and typography.',
    url: `${siteConfig.url}/brand`,
    siteName: 'OpnixLabs',
    images: [
      {
        url: '/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'Brand Guidelines — OpnixLabs',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    site: '@opnixlabs',
    creator: '@opnixlabs',
    title: 'Brand Guidelines | OpnixLabs',
    description:
      'Official OpnixLabs brand guidelines, logo assets, color palettes, and typography.',
    images: [
      {
        url: '/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'Brand Guidelines — OpnixLabs',
      },
    ],
  },
};
