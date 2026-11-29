import type { Metadata } from 'next';
import Error from '@/modules/Error/Error';
import { notFoundMetadata } from '@/metadata';

export const metadata: Metadata = notFoundMetadata;

export default function NotFound() {
  return <Error />;
}
