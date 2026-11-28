import type { Metadata } from 'next';
import { siteConfig } from '../site.config';

export const privacyPolicyMetadata: Metadata = {
  title: 'Privacy Policy | OpnixLabs',
  description:
    'Learn how OpnixLabs collects, protects, and uses your personal information and project data. We prioritize privacy, security, and transparency.',
  alternates: {
    canonical: `${siteConfig.url}/privacy-policy`,
    languages: {
      en: `${siteConfig.url}/privacy-policy`,
      'en-US': `${siteConfig.url}/privacy-policy`,
      'x-default': `${siteConfig.url}/privacy-policy`,
    },
  },
  openGraph: {
    title: 'Privacy Policy | OpnixLabs',
    description: 'Learn how OpnixLabs protects and securely manages your data and project details.',
    url: `${siteConfig.url}/privacy-policy`,
    siteName: 'OpnixLabs',
    images: [
      {
        url: '/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'Privacy Policy — OpnixLabs',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    site: '@opnixlabs',
    creator: '@opnixlabs',
    title: 'Privacy Policy | OpnixLabs',
    description: 'Learn how OpnixLabs protects and securely manages your data and project details.',
    images: [
      {
        url: '/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'Privacy Policy — OpnixLabs',
      },
    ],
  },
};
