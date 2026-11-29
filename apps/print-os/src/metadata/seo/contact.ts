import type { Metadata } from 'next';
import { siteConfig } from '../site.config';

export const contactMetadata: Metadata = {
  title: 'Contact Us | PrintOS',
  description:
    'Get in touch with the PrintOS team to discuss your project, explore collaborations, or answer any technical inquiries.',
  alternates: {
    canonical: `${siteConfig.url}/contact`,
    languages: {
      en: `${siteConfig.url}/contact`,
      'en-US': `${siteConfig.url}/contact`,
      'x-default': `${siteConfig.url}/contact`,
    },
  },
  openGraph: {
    title: 'Contact PrintOS — Start Your Next Project',
    description: "Get in touch with PrintOS. Let's discuss your next digital engineering project.",
    url: `${siteConfig.url}/contact`,
    siteName: 'PrintOS',
    images: [
      {
        url: '/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'Contact PrintOS',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    site: '@PrintOS',
    creator: '@PrintOS',
    title: 'Contact PrintOS — Start Your Next Project',
    description: "Get in touch with PrintOS. Let's discuss your next digital engineering project.",
    images: [
      {
        url: '/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'Contact PrintOS',
      },
    ],
  },
};
