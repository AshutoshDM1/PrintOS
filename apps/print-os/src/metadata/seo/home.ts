import type { Metadata } from 'next';
import { siteConfig } from '../site.config';

const homeTitle = 'Print OS — Your Ideas, Printed Into Reality';

export const homeMetadata: Metadata = {
  title: homeTitle,
  description: siteConfig.description,
  alternates: {
    canonical: `${siteConfig.url}/`,
    languages: {
      en: `${siteConfig.url}/`,
      'en-US': `${siteConfig.url}/`,
      'x-default': `${siteConfig.url}/`,
    },
  },
  openGraph: {
    title: homeTitle,
    description: siteConfig.ogDescription,
    url: `${siteConfig.url}/`,
    siteName: siteConfig.name,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: homeTitle,
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    site: siteConfig.social.twitter,
    creator: siteConfig.social.twitter,
    title: homeTitle,
    description: siteConfig.ogDescription,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: homeTitle,
      },
    ],
  },
};
