import { MetadataRoute } from 'next';
import { siteConfig } from '@/metadata';
import blogService from '@/services/Blogs/blog.service';

export const revalidate = 600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();

  let blogEntries: MetadataRoute.Sitemap = [];
  try {
    const PAGE_SIZE = 100;
    let offset = 0;
    let total = Infinity;

    while (offset < total) {
      const data = await blogService.list({
        status: 'published',
        limit: PAGE_SIZE,
        offset,
      });
      total = data.total;
      blogEntries.push(
        ...data.items.map((post) => {
          const blogUrl = `${siteConfig.url}/blogs/${post.slug}`;
          return {
            url: blogUrl,
            lastModified: new Date(post.updatedAt || post.publishedAt || post.createdAt),
            changeFrequency: 'daily' as const,
            priority: 0.7,
            alternates: {
              languages: {
                en: blogUrl,
                'en-US': blogUrl,
                'x-default': blogUrl,
              },
            },
          };
        }),
      );
      offset += PAGE_SIZE;
      if (data.items.length < PAGE_SIZE) break;
    }
  } catch {
    blogEntries = [];
  }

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
      url: `${siteConfig.url}/blogs`,
      lastModified,
      changeFrequency: 'daily',
      priority: 0.9,
      alternates: {
        languages: {
          en: `${siteConfig.url}/blogs`,
          'en-US': `${siteConfig.url}/blogs`,
          'x-default': `${siteConfig.url}/blogs`,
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
    ...blogEntries,
  ];
}
