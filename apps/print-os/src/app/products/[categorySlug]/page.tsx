import type { Metadata } from 'next';
import { CategoryProducts } from '@/modules/Products/CategoryProducts';
import { catalogService } from '@/services';

export const revalidate = 600;
export const dynamicParams = true;

export const metadata: Metadata = {
  title: 'Print Division',
  description: 'Explore customizable physical print products by division on Print OS.',
};

export async function generateStaticParams(): Promise<Array<{ categorySlug: string }>> {
  try {
    const res = await catalogService.listCategories();
    return res.items.map((cat) => ({ categorySlug: cat.slug }));
  } catch {
    return [];
  }
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ categorySlug: string }>;
}) {
  const { categorySlug } = await params;
  return <CategoryProducts categorySlug={categorySlug} />;
}
