import type { Metadata } from 'next';
import { siteConfig } from '../site.config';

export const contactMetadata: Metadata = {
  title: 'Contact Us | OpnixLabs',
  description:
    'Get in touch with the OpnixLabs team to discuss your project, explore collaborations, or answer any technical inquiries.',
  alternates: {
    canonical: `${siteConfig.url}/contact`,
    languages: {
      en: `${siteConfig.url}/contact`,
      'en-US': `${siteConfig.url}/contact`,
      'x-default': `${siteConfig.url}/contact`,
    },
  },
  openGraph: {
    title: 'Contact OpnixLabs — Start Your Next Project',
    description:
      "Get in touch with OpnixLabs. Let's discuss your next digital engineering project.",
    url: `${siteConfig.url}/contact`,
    siteName: 'OpnixLabs',
    images: [
      {
        url: '/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'Contact OpnixLabs',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    site: '@opnixlabs',
    creator: '@opnixlabs',
    title: 'Contact OpnixLabs — Start Your Next Project',
    description:
      "Get in touch with OpnixLabs. Let's discuss your next digital engineering project.",
    images: [
      {
        url: '/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'Contact OpnixLabs',
      },
    ],
  },
};
