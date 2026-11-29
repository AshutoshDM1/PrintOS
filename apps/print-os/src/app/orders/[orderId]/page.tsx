import { Suspense } from 'react';
import type { Metadata } from 'next';
import { RequireAuth } from '@/modules/Auth/components/RequireAuth';
import { OrderDetail } from '@/modules/Orders/OrderDetail';

export const metadata: Metadata = {
  title: 'Order Details',
  description: 'View order status, shipping details, and reorder on PrintOS.',
};

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  return (
    <Suspense fallback={null}>
      <RequireAuth>
        <OrderDetail orderId={orderId} />
      </RequireAuth>
    </Suspense>
  );
}
