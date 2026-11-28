import type { Metadata } from 'next';
import { siteConfig } from '../site.config';

export const homeMetadata: Metadata = {
  title: 'OpnixLabs — Modern Digital Engineering & Design Studio',
  description:
    'OpnixLabs is a digital engineering studio crafting high-performance web applications, scalable cloud solutions, and modern digital experiences.',
  alternates: {
    canonical: `${siteConfig.url}/`,
    languages: {
      en: `${siteConfig.url}/`,
      'en-US': `${siteConfig.url}/`,
      'x-default': `${siteConfig.url}/`,
    },
  },
  openGraph: {
    title: 'OpnixLabs — Modern Digital Engineering & Design Studio',
    description:
      'Digital engineering studio building high-performance web applications and cloud systems.',
    url: `${siteConfig.url}/`,
    siteName: 'OpnixLabs',
    images: [
      {
        url: '/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'OpnixLabs — Modern Digital Engineering & Design Studio',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    site: '@opnixlabs',
    creator: '@opnixlabs',
    title: 'OpnixLabs — Modern Digital Engineering & Design Studio',
    description:
      'Digital engineering studio building high-performance web applications and cloud systems.',
    images: [
      {
        url: '/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'OpnixLabs — Modern Digital Engineering & Design Studio',
      },
    ],
  },
};
