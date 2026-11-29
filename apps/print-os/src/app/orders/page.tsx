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
    <Suspense fallback={null}>
      <RequireAuth>
        <OrderHistory />
      </RequireAuth>
    </Suspense>
  );
}
