import type { Metadata } from 'next';
import { ProductDetail } from '@/modules/Products/ProductDetail';

export const metadata: Metadata = {
  title: 'Product Details',
  description: 'Inspect sample options and specifications for customizable Print OS products.',
};

export default async function ProductPage({
  params,
}: {
  params: Promise<{ categorySlug: string; productSlug: string }>;
}) {
  const { categorySlug, productSlug } = await params;
  return <ProductDetail categorySlug={categorySlug} productSlug={productSlug} />;
}
