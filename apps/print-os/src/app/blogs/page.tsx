import type { Metadata } from 'next';
import { blogsMetadata } from '@/metadata/seo/blogs';
import { Blogs } from '@/modules/Blogs/Blogs';
import blogService from '@/services/Blogs/blog.service';
import type { BlogDTO } from '@/services/Blogs/blog.type';

export const revalidate = 600;
export const metadata: Metadata = blogsMetadata;

export default async function BlogsPage() {
  let items: BlogDTO[] = [];

  try {
    const data = await blogService.list({
      status: 'published',
      limit: 24,
      offset: 0,
    });
    items = data.items;
  } catch {
    items = [];
  }

  return <Blogs initialItems={items} />;
}
