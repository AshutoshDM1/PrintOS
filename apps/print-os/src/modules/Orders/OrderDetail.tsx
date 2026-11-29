'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { useOrderDetail, useReorder } from '@/hooks/useOrders';
import { Breadcrumb, Heading, PageHeader, Section } from '@/shared';

interface OrderDetailProps {
  orderId: string;
}

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function OrderDetail({ orderId }: OrderDetailProps) {
  const router = useRouter();
  const { data: order, isLoading, isError, error, refetch } = useOrderDetail(orderId);
  const reorderMutation = useReorder();

  if (isLoading) {
    return (
      <Section height="page">
        <div className="h-80 rounded-3xl bg-muted animate-pulse" />
      </Section>
    );
  }

  if (isError || !order) {
    return (
      <Section height="page">
        <div className="mx-auto max-w-xl rounded-3xl border border-border bg-card p-8 sm:p-12 text-center shadow-sm">
          <Heading as="h1" className="text-2xl md:text-3xl tracking-tight">
            Order not found
          </Heading>
          <p className="mt-3 text-sm text-muted-foreground">
            {error instanceof Error ? error.message : 'We could not find this order.'}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-neutral-950 px-6 text-xs sm:text-sm font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              <RefreshCw className="size-4" />
              <span>Retry</span>
            </button>
            <Link
              href="/orders"
              className="inline-flex h-10 items-center rounded-full border border-border bg-background px-6 text-xs sm:text-sm font-medium text-foreground hover:bg-accent transition-colors"
            >
              My Orders
            </Link>
          </div>
        </div>
      </Section>
    );
  }

  const handleReorder = async () => {
    const newDraft = await reorderMutation.mutateAsync(order.id);
    router.push(`/orders/drafts/${encodeURIComponent(newDraft.id)}`);
  };

  return (
    <Section height="page">
      <div className="space-y-8">
        <div>
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Orders', href: '/orders' },
              { label: order.orderNumber },
            ]}
          />
          <PageHeader
            title={`Order ${order.orderNumber}`}
            description={`${order.productName} · ${order.quantity.toLocaleString()} pcs`}
            badge={
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground capitalize">
                {order.status.replaceAll('_', ' ')}
              </span>
            }
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            {/* Payment / Fulfillment Status Banner */}
            {order.status === 'paid' ? (
              <div className="rounded-3xl border border-emerald-500/30 bg-emerald-500/10 p-6 flex items-start gap-3">
                <CheckCircle2 className="size-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-emerald-950">Payment Confirmed</p>
                  <p className="text-xs text-emerald-900 mt-1">
                    Verified via signed payment webhook on{' '}
                    {order.paidAt ? new Date(order.paidAt).toLocaleString() : 'record'}. Your job is
                    queued for production.
                  </p>
                </div>
              </div>
            ) : order.status === 'payment_failed' ? (
              <div className="rounded-3xl border border-destructive/30 bg-destructive/10 p-6 flex items-start gap-3">
                <AlertCircle className="size-5 text-destructive shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-destructive">Payment Failed</p>
                  <p className="text-xs text-destructive/90 mt-1">
                    Payment was not completed. You can retry checkout from your approved draft.
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-3xl border border-border bg-[#C9DDFF]/35 p-6 flex items-start gap-3">
                <Clock className="size-5 text-foreground shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Awaiting Verified Payment Confirmation
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    Order status updates to Paid only when the signed payment provider webhook is
                    verified by the server (Provider Ref: {order.providerOrderId ?? 'pending'}).
                  </p>
                </div>
              </div>
            )}

            {/* Shipping Details */}
            <div className="rounded-3xl border border-border bg-card p-6 space-y-2 shadow-sm">
              <h2 className="font-heading text-lg font-medium text-foreground">Delivery Details</h2>
              <p className="text-sm font-medium text-foreground">
                {order.shippingAddress.fullName}
              </p>
              <p className="text-xs sm:text-sm text-muted-foreground">
                {order.shippingAddress.line1}
                {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}
              </p>
              <p className="text-xs sm:text-sm text-muted-foreground">
                {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                {order.shippingAddress.postalCode}, {order.shippingAddress.country}
              </p>
              <p className="text-xs text-muted-foreground pt-1">
                {order.shippingAddress.email} · {order.shippingAddress.phone}
              </p>
            </div>

            {reorderMutation.isError && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs text-destructive">
                {reorderMutation.error instanceof Error
                  ? reorderMutation.error.message
                  : 'Unable to start reorder.'}
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={reorderMutation.isPending}
                onClick={handleReorder}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-neutral-950 px-6 text-xs sm:text-sm font-medium text-white hover:bg-neutral-800 transition-colors disabled:opacity-50 cursor-pointer"
              >
                {reorderMutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <RotateCcw className="size-4" />
                )}
                <span>Reorder as New Draft</span>
              </button>

              <Link
                href="/orders"
                className="inline-flex h-10 items-center rounded-full border border-border bg-background px-6 text-xs sm:text-sm font-medium text-foreground hover:bg-accent transition-colors"
              >
                All Orders
              </Link>
            </div>
          </div>

          {/* Right: Immutable Snapshot */}
          <div className="lg:col-span-5 rounded-3xl border border-border bg-card p-6 space-y-4 shadow-sm">
            <h2 className="font-heading text-lg font-medium text-foreground">Order Snapshot</h2>
            <div className="rounded-xl border border-border bg-background p-3 flex items-center gap-2.5 text-xs">
              <FileText className="size-4 shrink-0 text-foreground" />
              <span className="truncate font-medium text-foreground">{order.artworkFileName}</span>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm">
              {order.selectedOptions.map((opt) => (
                <li key={opt.groupKey} className="flex justify-between gap-2">
                  <span className="text-muted-foreground">{opt.groupLabel}</span>
                  <span className="font-medium text-foreground">{opt.label}</span>
                </li>
              ))}
            </ul>
            <div className="border-t border-border pt-3 flex items-baseline justify-between">
              <span className="text-sm font-medium text-foreground">
                Total ({order.breakdown.currency})
              </span>
              <span className="font-heading text-xl font-medium text-foreground">
                {formatMoney(order.breakdown.total, order.breakdown.currency)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}

export default OrderDetail;
