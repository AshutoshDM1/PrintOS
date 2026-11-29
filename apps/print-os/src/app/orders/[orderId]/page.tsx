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
    <Suspense fallback={<div className="mx-auto max-w-4xl py-20 h-72 rounded-3xl bg-muted" />}>
      <RequireAuth>
        <OrderDetail orderId={orderId} />
      </RequireAuth>
    </Suspense>
  );
}
