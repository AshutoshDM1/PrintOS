import type { Metadata } from 'next';
import { ProductDetail } from '@/modules/Products/ProductDetail';
import { catalogService } from '@/services';

export const revalidate = 600;
export const dynamicParams = true;

export const metadata: Metadata = {
  title: 'Product Details',
  description: 'Inspect sample options and specifications for customizable Print OS products.',
};

export async function generateStaticParams(): Promise<
  Array<{ categorySlug: string; productSlug: string }>
> {
  try {
    const categoriesRes = await catalogService.listCategories();
    const pairs = await Promise.all(
      categoriesRes.items.map(async (cat) => {
        try {
          const detail = await catalogService.getCategoryWithProducts(cat.slug);
          return detail.products.map((prod) => ({
            categorySlug: cat.slug,
            productSlug: prod.slug,
          }));
        } catch {
          return [];
        }
      }),
    );
    return pairs.flat();
  } catch {
    return [];
  }
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ categorySlug: string; productSlug: string }>;
}) {
  const { categorySlug, productSlug } = await params;
  return <ProductDetail categorySlug={categorySlug} productSlug={productSlug} />;
}
