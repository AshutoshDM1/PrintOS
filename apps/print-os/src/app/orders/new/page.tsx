import { Suspense } from 'react';
import type { Metadata } from 'next';
import { RequireAuth } from '@/modules/Auth/components/RequireAuth';
import { ArtworkDraftFlow } from '@/modules/Orders/ArtworkDraftFlow';

export const metadata: Metadata = {
  title: 'Upload Artwork',
  description: 'Upload print artwork privately and create a draft order on Print OS.',
};

export default async function NewOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ quoteId?: string }>;
}) {
  const { quoteId } = await searchParams;
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl py-20 h-72 rounded-3xl bg-muted" />}>
      <RequireAuth>
        <ArtworkDraftFlow quoteId={quoteId} />
      </RequireAuth>
    </Suspense>
  );
}
