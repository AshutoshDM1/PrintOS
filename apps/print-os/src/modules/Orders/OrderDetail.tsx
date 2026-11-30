'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Info,
  Loader2,
  Printer,
  RefreshCw,
  RotateCcw,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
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
  const [showInvoice, setShowInvoice] = useState(false);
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

        <TooltipProvider delay={150}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between gap-6">
              <div className="space-y-6">
                {/* Payment / Fulfillment Status Banner */}
                {order.status === 'paid' ? (
                  <div className="rounded-3xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="size-5 text-emerald-700 shrink-0" />
                      <p className="text-sm font-medium text-emerald-950">Payment Confirmed</p>
                    </div>
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            aria-label="Payment confirmation info"
                            className="text-emerald-800 shrink-0"
                          >
                            <Info className="size-3.5" />
                          </Button>
                        }
                      />
                      <TooltipContent side="left" className="max-w-xs">
                        Verified via signed payment webhook on{' '}
                        {order.paidAt ? new Date(order.paidAt).toLocaleString() : 'record'}. Queued
                        for production.
                      </TooltipContent>
                    </Tooltip>
                  </div>
                ) : order.status === 'payment_failed' ? (
                  <div className="rounded-3xl border border-destructive/30 bg-destructive/10 px-5 py-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <AlertCircle className="size-5 text-destructive shrink-0" />
                      <p className="text-sm font-medium text-destructive">Payment Failed</p>
                    </div>
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            aria-label="Payment failure info"
                            className="text-destructive shrink-0"
                          >
                            <Info className="size-3.5" />
                          </Button>
                        }
                      />
                      <TooltipContent side="left" className="max-w-xs">
                        Payment was not completed. You can retry checkout from your approved draft.
                      </TooltipContent>
                    </Tooltip>
                  </div>
                ) : (
                  <div className="rounded-3xl border border-border bg-[#C9DDFF]/35 px-5 py-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Clock className="size-5 text-foreground shrink-0" />
                      <p className="text-sm font-medium text-foreground">
                        Awaiting Payment Confirmation
                      </p>
                    </div>
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            aria-label="Payment status info"
                            className="text-muted-foreground shrink-0"
                          >
                            <Info className="size-3.5" />
                          </Button>
                        }
                      />
                      <TooltipContent side="left" className="max-w-xs">
                        Status updates to Paid once the signed payment webhook is verified (Ref:{' '}
                        {order.providerOrderId ?? 'pending'}).
                      </TooltipContent>
                    </Tooltip>
                  </div>
                )}

                {/* Shipping Details */}
                <div className="rounded-3xl border border-border bg-card p-6 space-y-2 shadow-sm">
                  <h2 className="font-heading text-lg font-medium text-foreground">
                    Delivery Details
                  </h2>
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

                <div className="flex flex-wrap gap-3 print:hidden">
                  {(order.status === 'awaiting_payment' || order.status === 'payment_failed') && (
                    <Link
                      href={`/orders/checkout?draftId=${encodeURIComponent(order.draftOrderId)}`}
                      className="inline-flex h-10 items-center gap-2 rounded-full bg-emerald-700 px-6 text-xs sm:text-sm font-medium text-white hover:bg-emerald-800 transition-colors"
                    >
                      <CreditCard className="size-4" />
                      <span>
                        {order.status === 'payment_failed' ? 'Retry Payment' : 'Complete Payment'}
                      </span>
                    </Link>
                  )}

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

                  <button
                    type="button"
                    onClick={() => setShowInvoice(true)}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-background px-6 text-xs sm:text-sm font-medium text-foreground hover:bg-accent transition-colors cursor-pointer"
                  >
                    <Printer className="size-4" />
                    <span>View / Print Invoice</span>
                  </button>

                  <Link
                    href="/orders"
                    className="inline-flex h-10 items-center rounded-full border border-border bg-background px-6 text-xs sm:text-sm font-medium text-foreground hover:bg-accent transition-colors"
                  >
                    All Orders
                  </Link>
                </div>
              </div>
            </div>

            {/* Right: Immutable Snapshot */}
            <div className="lg:col-span-5 rounded-3xl border border-border bg-card p-6 sm:p-8 flex flex-col justify-between gap-4 shadow-sm">
              <div className="space-y-4">
                <h2 className="font-heading text-lg font-medium text-foreground">Order Snapshot</h2>
                <div className="rounded-xl border border-border bg-background p-3 flex items-center gap-2.5 text-xs">
                  <FileText className="size-4 shrink-0 text-foreground" />
                  <span className="truncate font-medium text-foreground">
                    {order.artworkFileName}
                  </span>
                </div>
                <ul className="space-y-2 text-xs sm:text-sm">
                  {order.selectedOptions.map((opt) => (
                    <li key={opt.groupKey} className="flex justify-between gap-2">
                      <span className="text-muted-foreground">{opt.groupLabel}</span>
                      <span className="font-medium text-foreground">{opt.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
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
        </TooltipProvider>
      </div>

      {showInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:static print:bg-transparent print:p-0">
          <div className="w-full max-w-2xl rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xl space-y-6 print:border-0 print:shadow-none print:rounded-none">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-heading text-2xl font-medium text-foreground">Tax Invoice</h2>
                <p className="text-xs text-muted-foreground mt-1">
                  PrintOS · Order {order.orderNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowInvoice(false)}
                aria-label="Close invoice"
                className="rounded-full p-2 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors print:hidden cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl border border-border bg-background p-4 text-xs sm:text-sm">
              <div>
                <p className="text-muted-foreground">Billed To</p>
                <p className="font-medium text-foreground mt-0.5">
                  {order.shippingAddress.fullName}
                </p>
                <p className="text-muted-foreground">
                  {order.shippingAddress.line1}
                  {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}
                </p>
                <p className="text-muted-foreground">
                  {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                  {order.shippingAddress.postalCode}
                </p>
              </div>
              <div className="sm:text-right">
                <p className="text-muted-foreground">Invoice Date</p>
                <p className="font-medium text-foreground mt-0.5">
                  {new Date(order.createdAt).toLocaleDateString('en-IN')}
                </p>
                <p className="text-muted-foreground mt-2">Payment Status</p>
                <p className="font-medium text-foreground capitalize">
                  {order.status.replaceAll('_', ' ')}
                </p>
              </div>
            </div>

            <div className="space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between gap-4 py-2 border-b border-border font-medium text-foreground">
                <span>
                  {order.productName} × {order.quantity.toLocaleString()} pcs
                </span>
                <span>{formatMoney(order.breakdown.subtotal, order.breakdown.currency)}</span>
              </div>
              {order.breakdown.discountAmount > 0 && (
                <div className="flex justify-between gap-4 py-1 text-emerald-700">
                  <span>{order.breakdown.discountLabel ?? 'Volume Discount'}</span>
                  <span>
                    -{formatMoney(order.breakdown.discountAmount, order.breakdown.currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-4 py-1 text-muted-foreground">
                <span>GST ({Math.round(order.breakdown.taxRate * 100)}%)</span>
                <span>{formatMoney(order.breakdown.taxAmount, order.breakdown.currency)}</span>
              </div>
              <div className="flex justify-between gap-4 pt-3 border-t border-border text-base font-medium text-foreground">
                <span>Total ({order.breakdown.currency})</span>
                <span>{formatMoney(order.breakdown.total, order.breakdown.currency)}</span>
              </div>
            </div>

            <div className="flex justify-end gap-3 print:hidden">
              <button
                type="button"
                onClick={() => setShowInvoice(false)}
                className="inline-flex h-10 items-center rounded-full border border-border bg-background px-5 text-xs sm:text-sm font-medium text-foreground hover:bg-accent transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-neutral-950 px-6 text-xs sm:text-sm font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <Printer className="size-4" />
                <span>Print Invoice</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </Section>
  );
}

export default OrderDetail;
