import type { Metadata } from 'next';
import { CategoryProducts } from '@/modules/Products/CategoryProducts';

export const metadata: Metadata = {
  title: 'Print Division',
  description: 'Explore customizable physical print products by division on Print OS.',
};

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ categorySlug: string }>;
}) {
  const { categorySlug } = await params;
  return <CategoryProducts categorySlug={categorySlug} />;
}
