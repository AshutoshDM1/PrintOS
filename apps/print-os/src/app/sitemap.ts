import type { MetadataRoute } from 'next';
import { siteConfig } from '@/metadata';

export const revalidate = 600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();

  return [
    {
      url: `${siteConfig.url}/`,
      lastModified,
      changeFrequency: 'daily',
      priority: 1.0,
      alternates: {
        languages: {
          en: `${siteConfig.url}/`,
          'en-US': `${siteConfig.url}/`,
          'x-default': `${siteConfig.url}/`,
        },
      },
    },
    {
      url: `${siteConfig.url}/products/labels-stickers`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
      alternates: {
        languages: {
          en: `${siteConfig.url}/products/labels-stickers`,
          'en-US': `${siteConfig.url}/products/labels-stickers`,
          'x-default': `${siteConfig.url}/products/labels-stickers`,
        },
      },
    },
    {
      url: `${siteConfig.url}/contact`,
      lastModified,
      changeFrequency: 'daily',
      priority: 0.8,
      alternates: {
        languages: {
          en: `${siteConfig.url}/contact`,
          'en-US': `${siteConfig.url}/contact`,
          'x-default': `${siteConfig.url}/contact`,
        },
      },
    },
    {
      url: `${siteConfig.url}/terms-and-conditions`,
      lastModified,
      changeFrequency: 'daily',
      priority: 0.5,
      alternates: {
        languages: {
          en: `${siteConfig.url}/terms-and-conditions`,
          'en-US': `${siteConfig.url}/terms-and-conditions`,
          'x-default': `${siteConfig.url}/terms-and-conditions`,
        },
      },
    },
    {
      url: `${siteConfig.url}/privacy-policy`,
      lastModified,
      changeFrequency: 'daily',
      priority: 0.5,
      alternates: {
        languages: {
          en: `${siteConfig.url}/privacy-policy`,
          'en-US': `${siteConfig.url}/privacy-policy`,
          'x-default': `${siteConfig.url}/privacy-policy`,
        },
      },
    },
    {
      url: `${siteConfig.url}/cookie-policy`,
      lastModified,
      changeFrequency: 'daily',
      priority: 0.5,
      alternates: {
        languages: {
          en: `${siteConfig.url}/cookie-policy`,
          'en-US': `${siteConfig.url}/cookie-policy`,
          'x-default': `${siteConfig.url}/cookie-policy`,
        },
      },
    },
  ];
}
