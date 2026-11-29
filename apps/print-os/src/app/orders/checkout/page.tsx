import { Suspense } from 'react';
import type { Metadata } from 'next';
import { RequireAuth } from '@/modules/Auth/components/RequireAuth';
import { CheckoutFlow } from '@/modules/Orders/CheckoutFlow';

export const metadata: Metadata = {
  title: 'Checkout',
  description: 'Confirm delivery details and pay for your approved PrintOS order.',
};

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ draftId?: string }>;
}) {
  const { draftId } = await searchParams;
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl py-20 h-72 rounded-3xl bg-muted" />}>
      <RequireAuth>
        <CheckoutFlow draftId={draftId} />
      </RequireAuth>
    </Suspense>
  );
}
