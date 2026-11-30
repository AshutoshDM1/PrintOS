'use client';

import { type FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, Info, Loader2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useAuth } from '@/hooks/useAuth';
import { useDraftDetail } from '@/hooks/useDraft';
import { useStartCheckout, useVerifyOrderPayment } from '@/hooks/useOrders';
import type { ShippingAddress } from '@/services';
import { Breadcrumb, FormInput, Heading, PageHeader, Section } from '@/shared';

interface RazorpaySuccessResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: {
    color?: string;
  };
  handler: (response: RazorpaySuccessResponse) => void | Promise<void>;
  modal?: {
    ondismiss?: () => void;
  };
}

interface RazorpayInstance {
  open: () => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => RazorpayInstance;
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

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
  const verifyPaymentMutation = useVerifyOrderPayment();
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [isOpeningGateway, setIsOpeningGateway] = useState(false);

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
    setPaymentError(null);

    const session = await checkoutMutation.mutateAsync({
      draftId: draft.id,
      shippingAddress: address,
    });

    if (session.paymentMode === 'razorpay_test' && session.razorpayKeyId) {
      setIsOpeningGateway(true);
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setIsOpeningGateway(false);
        setPaymentError(
          'Unable to load Razorpay Checkout. Please disable any script blocker and try again.',
        );
        return;
      }

      const rzp = new window.Razorpay({
        key: session.razorpayKeyId,
        amount: Math.round(session.amount * 100),
        currency: session.currency,
        name: 'PrintOS',
        description: `${draft.productName} (${draft.quantity} pcs)`,
        order_id: session.providerOrderId,
        prefill: {
          name: address.fullName,
          email: address.email,
          contact: address.phone,
        },
        theme: {
          color: '#0a0a0a',
        },
        handler: async (response) => {
          try {
            await verifyPaymentMutation.mutateAsync({
              orderId: session.order.id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            router.push(`/orders/${encodeURIComponent(session.order.id)}`);
          } catch (err) {
            setIsOpeningGateway(false);
            setPaymentError(err instanceof Error ? err.message : 'Payment verification failed.');
          }
        },
        modal: {
          ondismiss: () => {
            setIsOpeningGateway(false);
            router.push(`/orders/${encodeURIComponent(session.order.id)}`);
          },
        },
      });

      rzp.open();
      return;
    }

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
            badge={
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="size-3.5" />
                <span>Proof Approved</span>
              </span>
            }
          />
        </div>

        <TooltipProvider delay={150}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left: Delivery Form */}
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-7 rounded-3xl border border-border bg-card p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-sm"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-heading text-lg font-medium text-foreground">
                    Contact &amp; Delivery Address
                  </h2>
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          aria-label="Shipping details info"
                          className="text-muted-foreground"
                        >
                          <Info className="size-3.5" />
                        </Button>
                      }
                    />
                    <TooltipContent side="left" className="max-w-xs">
                      Confirm your shipping details and submit your approved print job for payment.
                    </TooltipContent>
                  </Tooltip>
                </div>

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

                {(checkoutMutation.isError || paymentError) && (
                  <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs text-destructive flex items-center gap-2">
                    <AlertCircle className="size-4 shrink-0" />
                    <span>
                      {paymentError ||
                        (checkoutMutation.error instanceof Error
                          ? checkoutMutation.error.message
                          : 'Checkout failed.')}
                    </span>
                  </div>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={
                    checkoutMutation.isPending ||
                    verifyPaymentMutation.isPending ||
                    isOpeningGateway
                  }
                  className="w-full h-11 rounded-full bg-neutral-950 text-xs sm:text-sm font-medium text-white hover:bg-neutral-800 transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {checkoutMutation.isPending ||
                  verifyPaymentMutation.isPending ||
                  isOpeningGateway ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      <span>
                        {verifyPaymentMutation.isPending
                          ? 'Verifying Payment...'
                          : isOpeningGateway
                            ? 'Opening Razorpay...'
                            : 'Creating Order...'}
                      </span>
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
            <div className="lg:col-span-5 rounded-3xl border border-border bg-card p-6 sm:p-8 flex flex-col justify-between gap-4 shadow-sm">
              <div className="space-y-4">
                <h2 className="font-heading text-lg font-medium text-foreground">
                  Final Order Review
                </h2>
                <p className="text-xs text-muted-foreground">
                  {draft.productName} · {draft.quantity.toLocaleString()} pcs ·{' '}
                  {draft.artworkFileName}
                </p>
                <ul className="space-y-2 text-xs sm:text-sm">
                  {draft.selectedOptions.map((opt) => (
                    <li key={opt.groupKey} className="flex justify-between gap-2">
                      <span className="text-muted-foreground">{opt.groupLabel}</span>
                      <span className="font-medium text-foreground">{opt.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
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
        </TooltipProvider>
      </div>
    </Section>
  );
}

export default CheckoutFlow;
