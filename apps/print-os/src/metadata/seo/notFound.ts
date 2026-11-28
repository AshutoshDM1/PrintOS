import type { Metadata } from 'next';
import { siteConfig } from '../site.config';

export const notFoundMetadata: Metadata = {
  title: '404 — Page Not Found | OpnixLabs',
  description:
    "Looks like this page took a wrong turn somewhere. Don't worry though — let's get you back on track and find what you're looking for instead.",
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    title: '404 — Page Not Found | OpnixLabs',
    description:
      "Looks like this page took a wrong turn somewhere. Don't worry though — let's get you back on track.",
    url: `${siteConfig.url}/404`,
    siteName: 'OpnixLabs',
    images: [
      {
        url: '/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'Page Not Found',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    site: '@opnixlabs',
    creator: '@opnixlabs',
    title: '404 — Page Not Found | OpnixLabs',
    description:
      "Looks like this page took a wrong turn somewhere. Don't worry though — let's get you back on track.",
    images: [
      {
        url: '/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'Page Not Found',
      },
    ],
  },
};
