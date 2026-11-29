import { Suspense } from 'react';
import type { Metadata } from 'next';
import { RequireAuth } from '@/modules/Auth/components/RequireAuth';
import { ProofReview } from '@/modules/Orders/ProofReview';

export const metadata: Metadata = {
  title: 'Proof Review',
  description: 'Review and approve your prepress proof before checkout on Print OS.',
};

export default async function DraftProofPage({ params }: { params: Promise<{ draftId: string }> }) {
  const { draftId } = await params;
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl py-20 h-72 rounded-3xl bg-muted" />}>
      <RequireAuth>
        <ProofReview draftId={draftId} />
      </RequireAuth>
    </Suspense>
  );
}
