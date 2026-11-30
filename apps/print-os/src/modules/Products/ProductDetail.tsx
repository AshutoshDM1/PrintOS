'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowLeft, Clock, Info, Loader2, PackageX, RefreshCw } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useProductDetail } from '@/hooks/useCatalog';
import { useCreateQuote } from '@/hooks/useQuote';
import { CatalogRequestError, type QuoteSnapshot } from '@/services';
import { Breadcrumb, Heading, PageHeader, Section, type StickerName } from '@/shared';
import { ProductWireframe } from './components/ProductWireframe';

const PRODUCT_SHOWCASE_VISUALS: Record<string, { cardBg: string; sticker: StickerName }> = {
  'custom-die-cut-stickers': { cardBg: 'bg-[#FFE875]/60', sticker: 'star-burst' },
  'roll-packaging-labels': { cardBg: 'bg-[#FFD3A5]/60', sticker: 'berries' },
  'clear-vinyl-decals': { cardBg: 'bg-[#C9DDFF]/60', sticker: 'curious-globe' },
  'kiss-cut-sticker-sheets': { cardBg: 'bg-[#DCFCE7]/80', sticker: 'sparkle-trio' },
  'custom-marathon-bibs': { cardBg: 'bg-[#FF8585]/55', sticker: 'flame' },
  'triathlon-cycle-bibs': { cardBg: 'bg-[#DFCCFF]/65', sticker: 'cosmic-eye' },
  'event-vip-passes': { cardBg: 'bg-[#FEF08A]/70', sticker: 'badge-smiley' },
  'custom-mtb-number-plates': { cardBg: 'bg-[#C2F274]/60', sticker: 'peace-hand' },
  'enduro-fork-boards': { cardBg: 'bg-[#A7F3D0]/65', sticker: 'eye-splat' },
  'custom-rubber-stamps': { cardBg: 'bg-[#C9DDFF]/65', sticker: 'pink-cat' },
  'self-inking-office-stamps': { cardBg: 'bg-[#FCE7F3]/80', sticker: 'heart' },
  'large-packaging-stamps': { cardBg: 'bg-[#FED7AA]/70', sticker: 'flower' },
};

interface ProductDetailProps {
  categorySlug: string;
  productSlug: string;
}

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function ProductDetail({ categorySlug, productSlug }: ProductDetailProps) {
  const {
    data: product,
    isLoading,
    isError,
    error,
    refetch,
  } = useProductDetail(categorySlug, productSlug);
  const quoteMutation = useCreateQuote();

  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState<number>(50);
  const [quote, setQuote] = useState<QuoteSnapshot | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [useCustomSize, setUseCustomSize] = useState(false);
  const [customWidth, setCustomWidth] = useState(3);
  const [customHeight, setCustomHeight] = useState(3);
  const [customUnit, setCustomUnit] = useState<'in' | 'mm'>('in');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');

  // Initialize defaults from server catalog once product loads
  useEffect(() => {
    if (!product) return;

    const defaults: Record<string, string> = {};
    let defaultQty = product.minQuantity;

    for (const group of product.optionGroups) {
      const def = group.values.find((v) => v.isDefault) ?? group.values[0];
      if (!def) continue;

      if (group.key === 'quantity') {
        const parsed = Number.parseInt(def.value, 10);
        if (Number.isFinite(parsed)) defaultQty = parsed;
      } else {
        defaults[group.key] = def.value;
      }
    }

    setSelectedOptions(defaults);
    setQuantity(defaultQty);
  }, [product]);

  // Separate configuration groups from quantity preset tiers
  const configGroups = useMemo(
    () => product?.optionGroups.filter((g) => g.key !== 'quantity') ?? [],
    [product],
  );
  const quantityGroup = useMemo(
    () => product?.optionGroups.find((g) => g.key === 'quantity'),
    [product],
  );

  const requestQuote = useCallback(() => {
    if (product?.status !== 'active') return;
    if (Object.keys(selectedOptions).length < configGroups.length) return;

    quoteMutation.mutate(
      {
        categorySlug,
        productSlug,
        quantity,
        selectedOptions,
        ...(useCustomSize && customWidth > 0 && customHeight > 0
          ? { customDimensions: { width: customWidth, height: customHeight, unit: customUnit } }
          : {}),
        orientation,
      },
      {
        onSuccess: (snapshot) => {
          setQuote(snapshot);
          setNowMs(Date.now());
        },
      },
    );
  }, [
    categorySlug,
    configGroups.length,
    customHeight,
    customUnit,
    customWidth,
    orientation,
    product,
    productSlug,
    quantity,
    quoteMutation.mutate,
    selectedOptions,
    useCustomSize,
  ]);

  // Auto-refresh quote when configuration or quantity changes (debounced)
  useEffect(() => {
    if (product?.status !== 'active') return;
    if (Object.keys(selectedOptions).length < configGroups.length) return;

    const timer = setTimeout(() => {
      requestQuote();
    }, 220);

    return () => clearTimeout(timer);
  }, [configGroups.length, product, requestQuote, selectedOptions]);

  // Update clock every 15s to detect quote expiration visibly
  useEffect(() => {
    if (!quote) return;
    const interval = setInterval(() => setNowMs(Date.now()), 15_000);
    return () => clearInterval(interval);
  }, [quote]);

  const isQuoteExpired = quote ? new Date(quote.expiresAt).getTime() <= nowMs : false;

  if (isLoading) {
    return (
      <Section height="page">
        <div className="space-y-8 animate-pulse">
          <div className="h-5 w-48 rounded-full bg-muted" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 h-96 rounded-3xl bg-muted" />
            <div className="lg:col-span-7 space-y-4">
              <div className="h-10 w-72 rounded-xl bg-muted" />
              <div className="h-16 w-full rounded-xl bg-muted" />
              <div className="h-64 w-full rounded-2xl bg-muted" />
            </div>
          </div>
        </div>
      </Section>
    );
  }

  const isNotFound = error instanceof CatalogRequestError && error.status === 404;

  if (isNotFound) {
    return (
      <Section height="page">
        <div className="mx-auto max-w-xl rounded-3xl border border-border bg-card p-8 sm:p-12 text-center shadow-sm">
          <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-secondary text-foreground">
            <PackageX className="size-6" />
          </div>
          <Heading as="h1" className="text-2xl md:text-3xl tracking-tight">
            Product not found
          </Heading>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            We couldn&apos;t find &ldquo;{productSlug}&rdquo; in this category.
          </p>
          <div className="mt-7 flex justify-center gap-3">
            <Link
              href={`/products/${categorySlug}`}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-neutral-950 px-6 text-xs sm:text-sm font-medium text-white hover:bg-neutral-800 transition-colors"
            >
              <ArrowLeft className="size-4" />
              <span>Back to Category</span>
            </Link>
          </div>
        </div>
      </Section>
    );
  }

  if (isError || !product) {
    return (
      <Section height="page">
        <div className="mx-auto max-w-xl rounded-3xl border border-border bg-card p-8 sm:p-12 text-center shadow-sm">
          <Heading as="h1" className="text-2xl md:text-3xl tracking-tight">
            Unable to load product
          </Heading>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            {error instanceof Error
              ? error.message
              : 'Something went wrong while loading product details.'}
          </p>
          <div className="mt-7 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-neutral-950 px-6 text-xs sm:text-sm font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              <RefreshCw className="size-4" />
              <span>Try Again</span>
            </button>
          </div>
        </div>
      </Section>
    );
  }

  return (
    <Section height="none" className="py-4 sm:py-6 lg:h-full lg:overflow-hidden">
      <div className="lg:h-full lg:flex lg:flex-col lg:min-h-0">
        <Breadcrumb
          items={[
            { label: 'Home', href: '/' },
            { label: 'Products', href: '/products' },
            {
              label: categorySlug.replaceAll('-', ' '),
              href: `/products/${categorySlug}`,
            },
            { label: product.name },
          ]}
        />

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start lg:items-stretch lg:flex-1 lg:min-h-0">
          {/* Left Column: Visual Showcase + Authoritative Quote Summary */}
          <div className="lg:col-span-5 space-y-6 lg:h-full lg:flex lg:flex-col lg:min-h-0">
            <div
              className={`rounded-3xl border border-border ${
                PRODUCT_SHOWCASE_VISUALS[product.slug]?.cardBg ?? 'bg-[#FFE875]/55'
              } p-6 sm:p-8 flex flex-col items-center justify-center text-center text-neutral-900 min-h-64`}
            >
              <ProductWireframe
                categorySlug={categorySlug}
                productSlug={product.slug}
                shape={selectedOptions.shape}
                orientation={orientation}
                dimensionLabel={
                  useCustomSize
                    ? `${customWidth} × ${customHeight} ${customUnit}`
                    : selectedOptions.size
                }
              />
              <p className="mt-4 text-xs font-medium text-neutral-800">
                Selected:{' '}
                {Object.values(selectedOptions).length > 0
                  ? Object.values(selectedOptions).join(' · ')
                  : 'Default configuration'}
              </p>
            </div>

            {/* Authoritative Server Quote Card */}
            <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-4 lg:flex-1 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-heading text-lg font-medium text-foreground">
                  Authoritative Quote
                </h2>
                {quoteMutation.isPending && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Loader2 className="size-3.5 animate-spin" />
                    <span>Calculating...</span>
                  </span>
                )}
              </div>

              {quoteMutation.isError && (
                <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs text-destructive flex items-start gap-2.5">
                  <AlertCircle className="size-4 shrink-0 mt-0.5" />
                  <div className="space-y-2">
                    <p>
                      {quoteMutation.error instanceof Error
                        ? quoteMutation.error.message
                        : 'Unable to calculate quote.'}
                    </p>
                    <button
                      type="button"
                      onClick={requestQuote}
                      className="inline-flex items-center gap-1 font-medium underline cursor-pointer"
                    >
                      <RefreshCw className="size-3" />
                      <span>Retry quote</span>
                    </button>
                  </div>
                </div>
              )}

              {quote && !quoteMutation.isError && (
                <div className="space-y-3 text-xs sm:text-sm">
                  {isQuoteExpired && (
                    <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-900 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Clock className="size-3.5" />
                        <span>Quote expired</span>
                      </span>
                      <button
                        type="button"
                        onClick={requestQuote}
                        className="underline font-medium cursor-pointer"
                      >
                        Refresh
                      </button>
                    </div>
                  )}

                  <div className="flex justify-between text-muted-foreground">
                    <span>Unit price ({quote.quantity.toLocaleString()} pcs)</span>
                    <span className="text-foreground font-medium">
                      {formatMoney(quote.breakdown.unitPrice, quote.breakdown.currency)}
                    </span>
                  </div>

                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span className="text-foreground">
                      {formatMoney(quote.breakdown.subtotal, quote.breakdown.currency)}
                    </span>
                  </div>

                  {quote.breakdown.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>{quote.breakdown.discountLabel ?? 'Volume discount'}</span>
                      <span className="font-medium">
                        -{formatMoney(quote.breakdown.discountAmount, quote.breakdown.currency)}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between text-muted-foreground">
                    <span>GST ({Math.round(quote.breakdown.taxRate * 100)}%)</span>
                    <span className="text-foreground">
                      {formatMoney(quote.breakdown.taxAmount, quote.breakdown.currency)}
                    </span>
                  </div>

                  <div className="border-t border-border pt-3 flex items-baseline justify-between">
                    <span className="font-medium text-foreground">
                      Total ({quote.breakdown.currency})
                    </span>
                    <span className="font-heading text-2xl font-medium text-foreground">
                      {formatMoney(quote.breakdown.total, quote.breakdown.currency)}
                    </span>
                  </div>

                  <div className="pt-1 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>Ref: {quote.quoteId}</span>
                    <span>
                      Valid until{' '}
                      {new Date(quote.expiresAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
              )}

              <div className="pt-2">
                {quote && !isQuoteExpired && !quoteMutation.isPending ? (
                  <Link
                    href={`/orders/new?quoteId=${encodeURIComponent(quote.quoteId)}`}
                    className="inline-flex w-full h-11 items-center justify-center rounded-full bg-neutral-950 text-xs sm:text-sm font-medium text-white hover:bg-neutral-800 transition-colors"
                  >
                    Upload Artwork &amp; Continue
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full h-11 rounded-full bg-neutral-950 text-xs sm:text-sm font-medium text-white opacity-50 pointer-events-none"
                  >
                    Upload Artwork &amp; Continue
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Product Header & Scrollable Interactive Configurator */}
          <div className="lg:col-span-7 space-y-5 lg:h-full lg:flex lg:flex-col lg:min-h-0">
            <PageHeader
              title={product.name}
              description={product.description}
              className="mt-0"
              badge={
                product.isSampleData ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                    <Info className="size-3.5" />
                    <span>Sample Pricing &amp; Options</span>
                  </span>
                ) : null
              }
            />

            {product.status === 'coming_soon' ? (
              <div className="rounded-2xl border border-border bg-card p-6">
                <p className="text-sm font-medium text-foreground">
                  This product is currently marked as coming soon and cannot be configured yet.
                </p>
              </div>
            ) : (
              <ScrollArea
                data-lenis-prevent
                className="lg:flex-1 lg:min-h-0 overflow-hidden lg:pr-4 **:data-[slot=scroll-area-viewport]:overscroll-contain bg-muted p-4 rounded-3xl "
              >
                <div className="space-y-2 pb-4">
                  {configGroups.map((group) => {
                    const currentValue = selectedOptions[group.key];
                    return (
                      <div
                        key={group.id}
                        className="rounded-2xl border border-border bg-card p-4 sm:p-5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="font-heading text-sm sm:text-base font-medium text-foreground">
                            {group.label}
                          </h2>
                          {group.required && (
                            <span className="text-[11px] font-medium text-muted-foreground">
                              Required
                            </span>
                          )}
                        </div>
                        {group.description && (
                          <p className="mt-1 text-xs text-muted-foreground">{group.description}</p>
                        )}

                        <fieldset className="mt-3 flex flex-wrap gap-2 border-0 p-0 m-0">
                          <legend className="sr-only">{group.label}</legend>
                          {group.values.map((val) => {
                            const isSelected = currentValue === val.value;
                            return (
                              <button
                                key={val.id}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() =>
                                  setSelectedOptions((prev) => ({
                                    ...prev,
                                    [group.key]: val.value,
                                  }))
                                }
                                className={`inline-flex items-center rounded-full border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                  isSelected
                                    ? 'border-neutral-950 bg-neutral-950 text-white'
                                    : 'border-border bg-background text-foreground hover:bg-accent'
                                }`}
                              >
                                <span>{val.label}</span>
                              </button>
                            );
                          })}
                        </fieldset>
                      </div>
                    );
                  })}

                  {/* Custom Dimensions & Orientation */}
                  <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-heading text-sm sm:text-base font-medium text-foreground">
                        Dimensions & Orientation
                      </h2>
                      <button
                        type="button"
                        onClick={() => setUseCustomSize((prev) => !prev)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                          useCustomSize
                            ? 'border-neutral-950 bg-neutral-950 text-white'
                            : 'border-border bg-background text-foreground hover:bg-accent'
                        }`}
                      >
                        {useCustomSize ? 'Using Custom Size' : '+ Custom Size'}
                      </button>
                    </div>

                    {useCustomSize && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <div>
                          <label
                            htmlFor="custom-width"
                            className="block text-[11px] text-muted-foreground mb-1"
                          >
                            Width
                          </label>
                          <input
                            id="custom-width"
                            type="number"
                            min={0.5}
                            max={2000}
                            step={0.1}
                            value={customWidth}
                            onChange={(e) => setCustomWidth(Number(e.target.value) || 1)}
                            className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-xs sm:text-sm"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="custom-height"
                            className="block text-[11px] text-muted-foreground mb-1"
                          >
                            Height
                          </label>
                          <input
                            id="custom-height"
                            type="number"
                            min={0.5}
                            max={2000}
                            step={0.1}
                            value={customHeight}
                            onChange={(e) => setCustomHeight(Number(e.target.value) || 1)}
                            className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-xs sm:text-sm"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="custom-unit"
                            className="block text-[11px] text-muted-foreground mb-1"
                          >
                            Unit
                          </label>
                          <div className="flex gap-1">
                            {(['in', 'mm'] as const).map((unit) => (
                              <button
                                key={unit}
                                type="button"
                                onClick={() => setCustomUnit(unit)}
                                className={`h-9 flex-1 rounded-lg border text-xs font-medium cursor-pointer ${
                                  customUnit === unit
                                    ? 'border-neutral-950 bg-neutral-950 text-white'
                                    : 'border-border bg-background text-foreground hover:bg-accent'
                                }`}
                              >
                                {unit}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground mr-1">Orientation:</span>
                      {(['portrait', 'landscape'] as const).map((dir) => (
                        <button
                          key={dir}
                          type="button"
                          onClick={() => setOrientation(dir)}
                          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer ${
                            orientation === dir
                              ? 'border-neutral-950 bg-neutral-950 text-white'
                              : 'border-border bg-background text-foreground hover:bg-accent'
                          }`}
                        >
                          {dir}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quantity Selector */}
                  <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-heading text-sm sm:text-base font-medium text-foreground">
                        Quantity
                      </h2>
                      <span className="text-xs text-muted-foreground">
                        Min {product.minQuantity.toLocaleString()} · Max{' '}
                        {product.maxQuantity.toLocaleString()}
                      </span>
                    </div>

                    {quantityGroup && (
                      <fieldset className="flex flex-wrap gap-2 border-0 p-0 m-0">
                        <legend className="sr-only">Quantity tiers</legend>
                        {quantityGroup.values.map((tier) => {
                          const tierQty = Number.parseInt(tier.value, 10);
                          const isSelected = quantity === tierQty;
                          return (
                            <button
                              key={tier.id}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => setQuantity(tierQty)}
                              className={`inline-flex items-center rounded-full border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                                isSelected
                                  ? 'border-neutral-950 bg-neutral-950 text-white'
                                  : 'border-border bg-background text-foreground hover:bg-accent'
                              }`}
                            >
                              <span>{tier.label}</span>
                            </button>
                          );
                        })}
                      </fieldset>
                    )}

                    <div className="pt-1 flex items-center gap-3">
                      <label
                        htmlFor="custom-quantity"
                        className="text-xs font-medium text-muted-foreground"
                      >
                        Custom quantity:
                      </label>
                      <input
                        id="custom-quantity"
                        type="number"
                        min={product.minQuantity}
                        max={product.maxQuantity}
                        value={quantity}
                        onChange={(e) => {
                          const next = Number.parseInt(e.target.value, 10);
                          setQuantity(Number.isFinite(next) ? next : product.minQuantity);
                        }}
                        className="w-28 rounded-xl border border-input bg-background px-3 py-1.5 text-xs sm:text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </div>
                  </div>

                  {product.constraintsNote && (
                    <p className="text-xs text-muted-foreground leading-relaxed px-1">
                      {product.constraintsNote}
                    </p>
                  )}
                </div>
              </ScrollArea>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}

export default ProductDetail;
