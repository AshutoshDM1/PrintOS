import { Suspense } from 'react';
import type { Metadata } from 'next';
import { RequireAuth } from '@/modules/Auth/components/RequireAuth';
import { OrderHistory } from '@/modules/Orders/OrderHistory';

export const metadata: Metadata = {
  title: 'My Orders',
  description: 'View your PrintOS order history, status, and reorder past print jobs.',
};

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl py-20 h-72 rounded-3xl bg-muted" />}>
      <RequireAuth>
        <OrderHistory />
      </RequireAuth>
    </Suspense>
  );
}
