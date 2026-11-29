import type { Metadata } from 'next';
import { siteConfig } from '../site.config';

export const cookiePolicyMetadata: Metadata = {
  title: 'Cookie Policy | PrintOS',
  description:
    'Read the Cookie Policy of PrintOS. Learn what cookies and local storage technologies we use, why we use them, and how you can control your preferences.',
  alternates: {
    canonical: `${siteConfig.url}/cookie-policy`,
    languages: {
      en: `${siteConfig.url}/cookie-policy`,
      'en-US': `${siteConfig.url}/cookie-policy`,
      'x-default': `${siteConfig.url}/cookie-policy`,
    },
  },
  openGraph: {
    title: 'Cookie Policy | PrintOS',
    description: 'Understand how PrintOS uses essential cookies and local storage technologies.',
    url: `${siteConfig.url}/cookie-policy`,
    siteName: 'PrintOS',
    images: [
      {
        url: '/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'Cookie Policy — PrintOS',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    site: '@PrintOS',
    creator: '@PrintOS',
    title: 'Cookie Policy | PrintOS',
    description: 'Understand how PrintOS uses essential cookies and local storage technologies.',
    images: [
      {
        url: '/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'Cookie Policy — PrintOS',
      },
    ],
  },
};
