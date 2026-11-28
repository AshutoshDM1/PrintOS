import type { Metadata } from 'next';
import { siteConfig } from '../site.config';

export const termsAndConditionsMetadata: Metadata = {
  title: 'Terms and Conditions | OpnixLabs',
  description:
    'Read the Terms and Conditions of OpnixLabs. Understand your rights and obligations when using our digital engineering services and website.',
  alternates: {
    canonical: `${siteConfig.url}/terms-and-conditions`,
    languages: {
      en: `${siteConfig.url}/terms-and-conditions`,
      'en-US': `${siteConfig.url}/terms-and-conditions`,
      'x-default': `${siteConfig.url}/terms-and-conditions`,
    },
  },
  openGraph: {
    title: 'Terms and Conditions | OpnixLabs',
    description:
      'Terms and conditions governing the use of OpnixLabs digital engineering services.',
    url: `${siteConfig.url}/terms-and-conditions`,
    siteName: 'OpnixLabs',
    images: [
      {
        url: '/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'Terms and Conditions — OpnixLabs',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    site: '@opnixlabs',
    creator: '@opnixlabs',
    title: 'Terms and Conditions | OpnixLabs',
    description:
      'Terms and conditions governing the use of OpnixLabs digital engineering services.',
    images: [
      {
        url: '/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'Terms and Conditions — OpnixLabs',
      },
    ],
  },
};
