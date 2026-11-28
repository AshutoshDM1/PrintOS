import type { Metadata } from 'next';
import { siteConfig } from '../site.config';

export const rootMetadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: 'OpnixLabs — Modern Digital Engineering & Design Studio',
    template: '%s | OpnixLabs',
  },
  description:
    'OpnixLabs is a digital engineering studio crafting high-performance web applications, scalable cloud solutions, and modern digital experiences.',
  keywords: [
    'OpnixLabs',
    'Software Development',
    'Web Development',
    'Full Stack Engineering',
    'Next.js',
    'React',
    'Cloud Architecture',
    'UI/UX Design',
    'Digital Studio',
  ],
  authors: [{ name: 'OpnixLabs Team', url: siteConfig.url }],
  creator: 'OpnixLabs',
  publisher: 'OpnixLabs',
  alternates: {
    canonical: `${siteConfig.url}/`,
    languages: {
      en: `${siteConfig.url}/`,
      'en-US': `${siteConfig.url}/`,
      'x-default': `${siteConfig.url}/`,
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteConfig.url,
    siteName: 'OpnixLabs',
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
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon/favicon.ico',
    apple: '/favicon/apple-icon.webp',
  },
  manifest: '/favicon/manifest.json',
};
