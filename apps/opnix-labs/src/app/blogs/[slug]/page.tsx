import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { siteConfig } from '@/metadata';
import { generateBlogPostingJsonLd } from '@/metadata/structuredData/blogPosting';
import { generateBreadcrumbsJsonLd } from '@/metadata/structuredData/breadcrumbs';
import { SingleBlog } from '@/modules/Blogs/SingleBlog';
import blogService from '@/services/Blogs/blog.service';

export const revalidate = 600;

interface SingleBlogPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  try {
    const data = await blogService.list({
      status: 'published',
      limit: 100,
      offset: 0,
    });
    return data.items.map((item) => ({ slug: item.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: SingleBlogPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const blog = await blogService.getBySlug(slug);
    const url = `${siteConfig.url}/blogs/${blog.slug}`;

    return {
      title: `${blog.title} | Opnix Labs`,
      description: blog.summary || undefined,
      alternates: {
        canonical: url,
        languages: {
          en: url,
          'en-US': url,
          'x-default': url,
        },
      },
      openGraph: {
        title: blog.title,
        description: blog.summary || undefined,
        url,
        images: blog.coverImage ? [{ url: blog.coverImage }] : undefined,
      },
    };
  } catch {
    return {
      title: 'Blog | Opnix Labs',
    };
  }
}

export default async function SingleBlogPage({ params }: SingleBlogPageProps) {
  const { slug } = await params;

  try {
    const blog = await blogService.getBySlug(slug);
    const jsonLd = [
      generateBlogPostingJsonLd(blog),
      generateBreadcrumbsJsonLd([
        { name: 'Home', url: `${siteConfig.url}/` },
        { name: 'Blogs', url: `${siteConfig.url}/blogs` },
        { name: blog.title, url: `${siteConfig.url}/blogs/${blog.slug}` },
      ]),
    ];

    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <SingleBlog blog={blog} />
      </>
    );
  } catch {
    notFound();
  }
}
