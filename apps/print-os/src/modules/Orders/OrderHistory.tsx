'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  FileText,
  Loader2,
  Package,
  Palette,
  Printer,
  RefreshCw,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { isFabricDesignJson } from '@/services';
import { useDeleteDesign, useSavedDesigns } from '@/hooks/useDesigns';
import { useDraftsList } from '@/hooks/useDraft';
import { useOrdersList, useReorder } from '@/hooks/useOrders';
import { Breadcrumb, Heading, PageHeader, Section } from '@/shared';

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function OrderHistory() {
  const router = useRouter();
  const { data, isLoading, isError, error, refetch } = useOrdersList();
  const { data: draftsData, isLoading: draftsLoading } = useDraftsList();
  const { data: designsData } = useSavedDesigns();
  const deleteDesignMutation = useDeleteDesign();
  const reorderMutation = useReorder();

  if (isLoading || draftsLoading) {
    return (
      <Section height="page">
        <div className="space-y-4 animate-pulse">
          <div className="h-10 w-64 rounded-xl bg-muted" />
          <div className="h-32 rounded-3xl bg-muted" />
          <div className="h-32 rounded-3xl bg-muted" />
        </div>
      </Section>
    );
  }

  if (isError || !data) {
    return (
      <Section height="page">
        <div className="mx-auto max-w-xl rounded-3xl border border-border bg-card p-8 sm:p-12 text-center shadow-sm">
          <Heading as="h1" className="text-2xl md:text-3xl tracking-tight">
            Unable to load orders
          </Heading>
          <p className="mt-3 text-sm text-muted-foreground">
            {error instanceof Error ? error.message : 'Could not fetch your order history.'}
          </p>
          <div className="mt-6">
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-neutral-950 px-6 text-xs sm:text-sm font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              <RefreshCw className="size-4" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      </Section>
    );
  }

  const drafts = draftsData?.items ?? [];

  const handleReorder = async (orderId: string) => {
    const draft = await reorderMutation.mutateAsync(orderId);
    router.push(`/orders/drafts/${encodeURIComponent(draft.id)}`);
  };

  return (
    <Section height="page">
      <div className="space-y-10">
        <div>
          <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'My Orders' }]} />
          <PageHeader
            title="My Drafts & Orders"
            description="Review in-progress drafts and proofs, track placed orders, and reorder in one click."
            badge={
              <span className="inline-flex items-center rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                {drafts.length} {drafts.length === 1 ? 'Draft' : 'Drafts'} · {data.items.length}{' '}
                {data.items.length === 1 ? 'Order' : 'Orders'}
              </span>
            }
          />
        </div>

        {/* Active Drafts & Proofs */}
        {drafts.length > 0 && (
          <div className="space-y-4">
            <h2 className="font-heading text-lg font-medium text-foreground">
              In-Progress Drafts &amp; Proofs
            </h2>
            <div className="space-y-3">
              {drafts.map((drf) => (
                <div
                  key={drf.id}
                  className="rounded-3xl border border-border bg-card p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-sm"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center gap-1.5 font-heading text-base sm:text-lg font-medium text-foreground">
                        <FileText className="size-4 text-muted-foreground" />
                        <span>{drf.productName}</span>
                      </span>
                      <span className="rounded-full border border-border bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-secondary-foreground capitalize">
                        {drf.status.replaceAll('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      {drf.quantity.toLocaleString()} pcs ·{' '}
                      {formatMoney(drf.breakdown.total, drf.breakdown.currency)} · Artwork:{' '}
                      {drf.artworkFileName}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      href={`/orders/drafts/${encodeURIComponent(drf.id)}`}
                      className="inline-flex h-9 items-center gap-1 rounded-full bg-neutral-950 px-4 text-xs font-medium text-white hover:bg-neutral-800 transition-colors"
                    >
                      <span>{drf.checkoutAllowed ? 'Proceed to Checkout' : 'Review Proof'}</span>
                      <ArrowUpRight className="size-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Placed Orders */}
        <div className="space-y-4">
          <h2 className="font-heading text-lg font-medium text-foreground">Placed Orders</h2>

          {data.items.length === 0 ? (
            <div className="rounded-3xl border border-border bg-card p-10 text-center space-y-4">
              <Package className="size-8 mx-auto text-muted-foreground" />
              <h3 className="font-heading text-xl font-medium text-foreground">
                No placed orders yet
              </h3>
              <p className="text-sm text-muted-foreground">
                Configure a product, approve your proof, and place your first print order.
              </p>
              <Link
                href="/products"
                className="inline-flex h-10 items-center rounded-full bg-neutral-950 px-6 text-xs sm:text-sm font-medium text-white hover:bg-neutral-800 transition-colors"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {data.items.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-3xl border border-border bg-card p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-sm"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-heading text-base sm:text-lg font-medium text-foreground">
                        {ord.orderNumber}
                      </span>
                      <span className="rounded-full border border-border bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-secondary-foreground capitalize">
                        {ord.status.replaceAll('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      {ord.productName} · {ord.quantity.toLocaleString()} pcs ·{' '}
                      {formatMoney(ord.breakdown.total, ord.breakdown.currency)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Placed on {new Date(ord.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={reorderMutation.isPending}
                      onClick={() => handleReorder(ord.id)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground hover:bg-accent transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {reorderMutation.isPending ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <RotateCcw className="size-3.5" />
                      )}
                      <span>Reorder</span>
                    </button>
                    <Link
                      href={`/orders/${encodeURIComponent(ord.id)}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground hover:bg-accent transition-colors"
                    >
                      <Printer className="size-3.5" />
                      <span>Invoice</span>
                    </Link>
                    <Link
                      href={`/orders/${encodeURIComponent(ord.id)}`}
                      className="inline-flex h-9 items-center gap-1 rounded-full bg-neutral-950 px-4 text-xs font-medium text-white hover:bg-neutral-800 transition-colors"
                    >
                      <span>View Order</span>
                      <ArrowUpRight className="size-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* My Saved Designs Library */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading text-lg font-medium text-foreground">My Saved Designs</h2>
            <div className="flex items-center gap-4">
              <Link
                href="/designs"
                className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                View All
              </Link>
              <Link
                href="/editor"
                className="text-xs font-medium text-foreground underline underline-offset-4"
              >
                Create New Design
              </Link>
            </div>
          </div>

          {!designsData?.items.length ? (
            <div className="rounded-3xl border border-border bg-card p-8 text-center space-y-2">
              <Palette className="size-7 mx-auto text-muted-foreground" />
              <p className="text-sm font-medium text-foreground">No saved designs yet</p>
              <p className="text-xs text-muted-foreground">
                Open the{' '}
                <Link href="/editor" className="text-foreground underline underline-offset-4">
                  Design Studio
                </Link>{' '}
                or configure any product and use &ldquo;Design in Browser&rdquo; to save reusable
                artwork.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {designsData.items.map((dsn) => (
                <div
                  key={dsn.id}
                  className="rounded-3xl border border-border bg-card p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-sm"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {isFabricDesignJson(dsn.designJson) ? (
                      <div className="size-12 shrink-0 rounded-xl border border-border bg-muted/40 flex items-center justify-center overflow-hidden">
                        {dsn.designJson.thumbnailDataUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={dsn.designJson.thumbnailDataUrl}
                            alt={dsn.name}
                            className="size-full object-cover"
                          />
                        ) : (
                          <Palette className="size-4 text-muted-foreground" />
                        )}
                      </div>
                    ) : (
                      <div
                        className="size-12 shrink-0 rounded-xl border border-border flex items-center justify-center text-[10px] font-medium px-1 text-center overflow-hidden"
                        style={{
                          backgroundColor: dsn.designJson.backgroundColor,
                          color: dsn.designJson.textColor,
                        }}
                      >
                        <span className="truncate">{dsn.designJson.text || 'Design'}</span>
                      </div>
                    )}
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-sm font-medium text-foreground truncate">{dsn.name}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {dsn.designJson.orientation} · Updated{' '}
                        {new Date(dsn.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={deleteDesignMutation.isPending}
                      onClick={() => deleteDesignMutation.mutate(dsn.id)}
                      aria-label={`Delete ${dsn.name}`}
                      className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-background text-muted-foreground hover:text-destructive hover:border-destructive/40 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                    <Link
                      href={`/editor?designId=${encodeURIComponent(dsn.id)}`}
                      className="inline-flex h-9 items-center gap-1 rounded-full border border-border bg-background px-3.5 text-xs font-medium text-foreground hover:bg-accent transition-colors"
                    >
                      <span>Edit</span>
                    </Link>
                    <Link
                      href={`/products?designId=${encodeURIComponent(dsn.id)}`}
                      onClick={() => {
                        if (typeof window !== 'undefined') {
                          window.sessionStorage.setItem('printos_pending_design_id', dsn.id);
                        }
                      }}
                      className="inline-flex h-9 items-center gap-1 rounded-full bg-neutral-950 px-4 text-xs font-medium text-white hover:bg-neutral-800 transition-colors"
                    >
                      <span>Start Order</span>
                      <ArrowUpRight className="size-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}

export default OrderHistory;
