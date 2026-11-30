'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Clock, PackageX, RefreshCw } from 'lucide-react';
import { useCategoryDetail } from '@/hooks/useCatalog';
import { CatalogRequestError } from '@/services';
import { Breadcrumb, Heading, PageHeader, Section, Sticker, type StickerName } from '@/shared';
import { ProductWireframe } from './components/ProductWireframe';

const PRODUCT_VISUALS: Record<string, { cardBg: string; sticker: StickerName }> = {
  'custom-die-cut-stickers': { cardBg: 'bg-[#FFE875]', sticker: 'star-burst' },
  'roll-packaging-labels': { cardBg: 'bg-[#FFD3A5]', sticker: 'berries' },
  'clear-vinyl-decals': { cardBg: 'bg-[#C9DDFF]', sticker: 'curious-globe' },
  'kiss-cut-sticker-sheets': { cardBg: 'bg-[#DCFCE7]', sticker: 'sparkle-trio' },
  'custom-marathon-bibs': { cardBg: 'bg-[#FF8585]', sticker: 'flame' },
  'triathlon-cycle-bibs': { cardBg: 'bg-[#DFCCFF]', sticker: 'cosmic-eye' },
  'event-vip-passes': { cardBg: 'bg-[#FEF08A]', sticker: 'badge-smiley' },
  'custom-mtb-number-plates': { cardBg: 'bg-[#C2F274]', sticker: 'peace-hand' },
  'enduro-fork-boards': { cardBg: 'bg-[#A7F3D0]', sticker: 'eye-splat' },
  'custom-rubber-stamps': { cardBg: 'bg-[#C9DDFF]', sticker: 'pink-cat' },
  'self-inking-office-stamps': { cardBg: 'bg-[#FCE7F3]', sticker: 'heart' },
  'large-packaging-stamps': { cardBg: 'bg-[#FED7AA]', sticker: 'flower' },
};

const CATEGORY_CARD_VISUALS: Record<string, { cardBg: string; sticker: StickerName }> = {
  'labels-stickers': { cardBg: 'bg-[#FFE875]/70', sticker: 'star-burst' },
  'race-event-numbers': { cardBg: 'bg-[#FF8585]/70', sticker: 'flame' },
  'mtb-boards': { cardBg: 'bg-[#C2F274]/70', sticker: 'peace-hand' },
  stamps: { cardBg: 'bg-[#C9DDFF]/70', sticker: 'pink-cat' },
};

interface CategoryProductsProps {
  categorySlug: string;
}

export function CategoryProducts({ categorySlug }: CategoryProductsProps) {
  const { data, isLoading, isError, error, refetch } = useCategoryDetail(categorySlug);

  if (isLoading) {
    return (
      <Section height="page">
        <div className="space-y-8 animate-pulse">
          <div className="h-5 w-32 rounded-full bg-muted" />
          <div className="space-y-3">
            <div className="h-10 w-72 rounded-xl bg-muted" />
            <div className="h-5 w-96 max-w-full rounded-lg bg-muted" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-4">
            <div className="h-64 rounded-3xl bg-muted" />
            <div className="h-64 rounded-3xl bg-muted" />
            <div className="h-64 rounded-3xl bg-muted" />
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
            Category not found
          </Heading>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            We couldn&apos;t find a print division matching &ldquo;{categorySlug}&rdquo;. Browse our
            six print divisions from the homepage.
          </p>
          <div className="mt-7 flex justify-center">
            <Link
              href="/#products"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-neutral-950 px-6 text-xs sm:text-sm font-medium text-white hover:bg-neutral-800 transition-colors"
            >
              <ArrowLeft className="size-4" />
              <span>Back to Print Divisions</span>
            </Link>
          </div>
        </div>
      </Section>
    );
  }

  if (isError || !data) {
    return (
      <Section height="page">
        <div className="mx-auto max-w-xl rounded-3xl border border-border bg-card p-8 sm:p-12 text-center shadow-sm">
          <Heading as="h1" className="text-2xl md:text-3xl tracking-tight">
            Unable to load category
          </Heading>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            {error instanceof Error
              ? error.message
              : 'Something went wrong while fetching this print division.'}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-neutral-950 px-6 text-xs sm:text-sm font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              <RefreshCw className="size-4" />
              <span>Try Again</span>
            </button>
            <Link
              href="/#products"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-background px-6 text-xs sm:text-sm font-medium text-foreground hover:bg-accent transition-colors"
            >
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </Section>
    );
  }

  const { category, products } = data;

  return (
    <Section height="page">
      <div>
        <Breadcrumb
          items={[
            { label: 'Home', href: '/' },
            { label: 'Products', href: '/products' },
            { label: category.name },
          ]}
        />

        <PageHeader
          title={category.name}
          description={category.description}
          badge={
            <>
              <span className="inline-block rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                {category.tagline}
              </span>
              <span className="inline-flex items-center rounded-full border border-border bg-card px-3.5 py-1 text-xs font-medium text-muted-foreground">
                {category.specs}
              </span>
            </>
          }
        />

        {/* Coming Soon Division State */}
        {category.status === 'coming_soon' ? (
          <div className="mt-12 rounded-3xl border border-border bg-[#C9DDFF]/35 p-8 sm:p-12 text-center">
            <div className="mx-auto mb-4 flex justify-center">
              <Sticker name="badge-smiley" size={64} />
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-950 px-3 py-1 text-xs font-medium text-white">
              <Clock className="size-3.5" />
              <span>Coming Soon</span>
            </span>
            <h2 className="mt-4 font-heading text-2xl sm:text-3xl font-medium text-foreground">
              {category.name} is opening soon.
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm text-muted-foreground leading-relaxed">
              We are currently rolling out our online catalog starting with custom stickers.{' '}
              {category.name} is not yet open for online ordering, or you can request a custom quote
              through our contact page.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/products/labels-stickers"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-neutral-950 px-6 text-xs sm:text-sm font-medium text-white hover:bg-neutral-800 transition-colors"
              >
                <span>Browse Labels &amp; Stickers</span>
                <ArrowUpRight className="size-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-background px-6 text-xs sm:text-sm font-medium text-foreground hover:bg-accent transition-colors"
              >
                <span>Contact Us</span>
              </Link>
            </div>
          </div>
        ) : products.length === 0 ? (
          /* Empty Active Category State */
          <div className="mt-12 rounded-3xl border border-border bg-card p-8 sm:p-12 text-center">
            <h2 className="font-heading text-xl sm:text-2xl font-medium text-foreground">
              No products available yet
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Products for {category.name} are being prepared and will appear here shortly.
            </p>
          </div>
        ) : (
          /* Active Product Listing */
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => {
              const visual = PRODUCT_VISUALS[product.slug] ??
                CATEGORY_CARD_VISUALS[category.slug] ?? {
                  cardBg: 'bg-[#FFE875]',
                  sticker: 'star-burst' as StickerName,
                };
              return (
                <Link
                  key={product.id}
                  href={`/products/${category.slug}/${product.slug}`}
                  className={`group flex flex-col justify-between rounded-3xl border border-border ${visual.cardBg} p-6 sm:p-7 text-neutral-950 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="inline-block rounded-full bg-neutral-950/10 px-3 py-1 text-[11px] font-medium text-neutral-950">
                        {product.isSampleData ? 'Sample Product' : product.tagline}
                      </span>
                    </div>

                    <div className="mt-4 flex justify-center rounded-2xl bg-white/45 py-3 text-neutral-900">
                      <ProductWireframe
                        categorySlug={category.slug}
                        productSlug={product.slug}
                        compact
                      />
                    </div>

                    <h2 className="mt-4 font-heading text-xl sm:text-2xl font-medium text-neutral-950 tracking-tight">
                      {product.name}
                    </h2>
                    <p className="mt-1.5 text-xs sm:text-sm text-neutral-800 leading-relaxed line-clamp-2">
                      {product.description}
                    </p>
                  </div>

                  <div className="mt-8 flex items-center justify-between text-xs font-medium text-neutral-900">
                    <span>
                      Qty {product.minQuantity}–{product.maxQuantity.toLocaleString()}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-neutral-950 px-3.5 py-1.5 text-white transition-transform duration-200 group-hover:translate-x-0.5">
                      <span>View Options</span>
                      <ArrowUpRight className="size-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </Section>
  );
}

export default CategoryProducts;
