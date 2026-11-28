import type { Metadata } from 'next';
import { siteConfig } from '../site.config';

export const blogsMetadata: Metadata = {
  title: 'Blogs | OpnixLabs',
  description:
    'Notes, deep dives, and case studies on engineering, design, and architecture from the OpnixLabs team.',
  alternates: {
    canonical: `${siteConfig.url}/blogs`,
    languages: {
      en: `${siteConfig.url}/blogs`,
      'en-US': `${siteConfig.url}/blogs`,
      'x-default': `${siteConfig.url}/blogs`,
    },
  },
  openGraph: {
    title: 'Blogs | OpnixLabs — Engineering, Design & Architecture',
    description: 'Notes, deep dives, and case studies from the OpnixLabs team.',
    url: `${siteConfig.url}/blogs`,
    siteName: 'OpnixLabs',
    images: [
      {
        url: '/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'OpnixLabs Blogs',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    site: '@opnixlabs',
    creator: '@opnixlabs',
    title: 'Blogs | OpnixLabs',
    description: 'Notes, deep dives, and case studies from the OpnixLabs team.',
    images: ['/og-image.webp'],
  },
};
