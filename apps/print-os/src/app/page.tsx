import type { Metadata } from 'next';
import Home from '@/modules/Home/Home';
import { homeMetadata } from '@/metadata';

export const metadata: Metadata = homeMetadata;
export const revalidate = 600;

export default function Page() {
  return <Home />;
}
