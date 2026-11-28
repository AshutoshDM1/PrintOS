import type { BlogDTO } from '@/services/Blogs/blog.type';
import { siteConfig } from '../site.config';

export function generateBlogPostingJsonLd(blog: BlogDTO) {
  const url = `${siteConfig.url}/blogs/${blog.slug}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: blog.title,
    description: blog.summary || undefined,
    image: blog.coverImage ? [blog.coverImage] : undefined,
    datePublished: blog.publishedAt ?? blog.createdAt,
    dateModified: blog.updatedAt ?? blog.publishedAt ?? blog.createdAt,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    publisher: {
      '@type': 'Organization',
      name: siteConfig.name,
      url: siteConfig.url,
    },
    keywords: blog.tags.length > 0 ? blog.tags.join(', ') : undefined,
    articleSection: blog.category || 'General',
  };
}
