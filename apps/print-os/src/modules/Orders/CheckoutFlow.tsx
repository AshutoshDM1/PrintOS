'use client';

import { type FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, Loader2, Lock } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useDraftDetail } from '@/hooks/useDraft';
import { useStartCheckout } from '@/hooks/useOrders';
import type { ShippingAddress } from '@/services';
import { Breadcrumb, FormInput, Heading, PageHeader, Section } from '@/shared';

interface CheckoutFlowProps {
  draftId?: string;
}

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function CheckoutFlow({ draftId }: CheckoutFlowProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { data: draft, isLoading, isError, error } = useDraftDetail(draftId ?? '');
  const checkoutMutation = useStartCheckout();

  const [address, setAddress] = useState<ShippingAddress>({
    fullName: (user?.user_metadata?.full_name as string) || '',
    email: user?.email || '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });

  if (!draftId) {
    return (
      <Section height="page">
        <div className="mx-auto max-w-xl rounded-3xl border border-border bg-card p-8 sm:p-12 text-center shadow-sm">
          <Heading as="h1" className="text-2xl md:text-3xl tracking-tight">
            No draft selected
          </Heading>
          <p className="mt-3 text-sm text-muted-foreground">
            Please configure a product, upload artwork, and approve your proof before checkout.
          </p>
          <div className="mt-6">
            <Link
              href="/products"
              className="inline-flex h-10 items-center rounded-full bg-neutral-950 px-6 text-xs sm:text-sm font-medium text-white hover:bg-neutral-800 transition-colors"
            >
              Browse Products
            </Link>
          </div>
        </div>
      </Section>
    );
  }

  if (isLoading) {
    return (
      <Section height="page">
        <div className="h-80 rounded-3xl bg-muted animate-pulse" />
      </Section>
    );
  }

  if (isError || !draft) {
    return (
      <Section height="page">
        <div className="mx-auto max-w-xl rounded-3xl border border-border bg-card p-8 sm:p-12 text-center shadow-sm">
          <Heading as="h1" className="text-2xl md:text-3xl tracking-tight">
            Unable to load draft
          </Heading>
          <p className="mt-3 text-sm text-muted-foreground">
            {error instanceof Error ? error.message : 'Draft order could not be loaded.'}
          </p>
        </div>
      </Section>
    );
  }

  if (!draft.checkoutAllowed) {
    return (
      <Section height="page">
        <div className="mx-auto max-w-xl rounded-3xl border border-border bg-card p-8 sm:p-12 text-center shadow-sm">
          <Heading as="h1" className="text-2xl md:text-3xl tracking-tight">
            Proof approval required
          </Heading>
          <p className="mt-3 text-sm text-muted-foreground">
            Checkout is blocked until the latest prepress proof version is approved.
          </p>
          <div className="mt-6">
            <Link
              href={`/orders/drafts/${encodeURIComponent(draft.id)}`}
              className="inline-flex h-10 items-center rounded-full bg-neutral-950 px-6 text-xs sm:text-sm font-medium text-white hover:bg-neutral-800 transition-colors"
            >
              Return to Proof Review
            </Link>
          </div>
        </div>
      </Section>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const session = await checkoutMutation.mutateAsync({
      draftId: draft.id,
      shippingAddress: address,
    });
    router.push(`/orders/${encodeURIComponent(session.order.id)}`);
  };

  return (
    <Section height="page">
      <div className="space-y-8">
        <div>
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Orders', href: '/orders' },
              { label: 'Draft', href: `/orders/drafts/${draft.id}` },
              { label: 'Checkout' },
            ]}
          />
          <PageHeader
            title="Checkout & Delivery"
            description="Confirm your shipping details and submit your approved print job for payment."
            badge={
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="size-3.5" />
                <span>Proof Approved</span>
              </span>
            }
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Delivery Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 rounded-3xl border border-border bg-card p-6 sm:p-8 space-y-4 shadow-sm"
          >
            <h2 className="font-heading text-lg font-medium text-foreground">
              Contact &amp; Delivery Address
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput
                id="ship-name"
                label="Full Name"
                required
                value={address.fullName}
                onChange={(e) => setAddress((p) => ({ ...p, fullName: e.target.value }))}
              />
              <FormInput
                id="ship-email"
                label="Email"
                type="email"
                required
                value={address.email}
                onChange={(e) => setAddress((p) => ({ ...p, email: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput
                id="ship-phone"
                label="Phone"
                type="tel"
                required
                placeholder="+91 00000 00000"
                value={address.phone}
                onChange={(e) => setAddress((p) => ({ ...p, phone: e.target.value }))}
              />
              <FormInput
                id="ship-country"
                label="Country"
                required
                value={address.country}
                onChange={(e) => setAddress((p) => ({ ...p, country: e.target.value }))}
              />
            </div>

            <FormInput
              id="ship-line1"
              label="Address Line 1"
              required
              placeholder="Street, building, floor"
              value={address.line1}
              onChange={(e) => setAddress((p) => ({ ...p, line1: e.target.value }))}
            />

            <FormInput
              id="ship-line2"
              label="Address Line 2 (Optional)"
              placeholder="Landmark, suite"
              value={address.line2 ?? ''}
              onChange={(e) => setAddress((p) => ({ ...p, line2: e.target.value }))}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormInput
                id="ship-city"
                label="City"
                required
                value={address.city}
                onChange={(e) => setAddress((p) => ({ ...p, city: e.target.value }))}
              />
              <FormInput
                id="ship-state"
                label="State"
                required
                value={address.state}
                onChange={(e) => setAddress((p) => ({ ...p, state: e.target.value }))}
              />
              <FormInput
                id="ship-postal"
                label="Postal Code"
                required
                value={address.postalCode}
                onChange={(e) => setAddress((p) => ({ ...p, postalCode: e.target.value }))}
              />
            </div>

            {checkoutMutation.isError && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs text-destructive flex items-center gap-2">
                <AlertCircle className="size-4 shrink-0" />
                <span>
                  {checkoutMutation.error instanceof Error
                    ? checkoutMutation.error.message
                    : 'Checkout failed.'}
                </span>
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={checkoutMutation.isPending}
                className="w-full h-11 rounded-full bg-neutral-950 text-xs sm:text-sm font-medium text-white hover:bg-neutral-800 transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {checkoutMutation.isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Creating Order...</span>
                  </>
                ) : (
                  <>
                    <Lock className="size-4" />
                    <span>
                      Place Order · {formatMoney(draft.breakdown.total, draft.breakdown.currency)}
                    </span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Right: Order Review Summary */}
          <div className="lg:col-span-5 rounded-3xl border border-border bg-card p-6 space-y-4 shadow-sm">
            <h2 className="font-heading text-lg font-medium text-foreground">Final Order Review</h2>
            <p className="text-xs text-muted-foreground">
              {draft.productName} · {draft.quantity.toLocaleString()} pcs · {draft.artworkFileName}
            </p>
            <ul className="space-y-2 text-xs sm:text-sm">
              {draft.selectedOptions.map((opt) => (
                <li key={opt.groupKey} className="flex justify-between gap-2">
                  <span className="text-muted-foreground">{opt.groupLabel}</span>
                  <span className="font-medium text-foreground">{opt.label}</span>
                </li>
              ))}
            </ul>
            <div className="border-t border-border pt-3 space-y-1.5 text-xs sm:text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatMoney(draft.breakdown.subtotal, draft.breakdown.currency)}</span>
              </div>
              {draft.breakdown.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>{draft.breakdown.discountLabel ?? 'Discount'}</span>
                  <span>
                    -{formatMoney(draft.breakdown.discountAmount, draft.breakdown.currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <span>GST ({Math.round(draft.breakdown.taxRate * 100)}%)</span>
                <span>{formatMoney(draft.breakdown.taxAmount, draft.breakdown.currency)}</span>
              </div>
              <div className="border-t border-border pt-2 flex items-baseline justify-between">
                <span className="font-medium text-foreground">
                  Total ({draft.breakdown.currency})
                </span>
                <span className="font-heading text-xl font-medium text-foreground">
                  {formatMoney(draft.breakdown.total, draft.breakdown.currency)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}

export default CheckoutFlow;
