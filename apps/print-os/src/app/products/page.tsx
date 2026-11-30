import type { Metadata } from 'next';
import { AllProducts } from '@/modules/Products/AllProducts';

export const metadata: Metadata = {
  title: 'Products',
  description:
    'Explore all six PrintOS printing divisions: Labels & Stickers, Race & Event Numbers, MTB Boards, Stamps, Trophies, and Laser-cut Work.',
};
export const revalidate = 600;

export default function ProductsPage() {
  return <AllProducts />;
}
