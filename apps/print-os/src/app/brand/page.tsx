import type { Metadata } from 'next';
import { brandMetadata } from '@/metadata/seo/brand';
import Brand from '@/modules/Brand/Brand';

export const metadata: Metadata = brandMetadata;

export default function BrandPage() {
  return <Brand />;
}
