'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Clock, Palette, RefreshCw, X } from 'lucide-react';
import { useCatalogCategories } from '@/hooks/useCatalog';
import { Breadcrumb, Heading, PageHeader, Section, Sticker, type StickerName } from '@/shared';
import { ProductWireframe } from './components/ProductWireframe';

const GALLERY_SAMPLES = [
  {
    id: 'gal-sticker',
    categorySlug: 'labels-stickers',
    categoryLabel: 'Labels & Stickers',
    productSlug: 'custom-die-cut-stickers',
    title: 'Die-Cut Brand Stickers',
    spec: '3" × 3" · Matte UV Vinyl',
    cardBg: 'bg-[#FFE875]/65',
  },
  {
    id: 'gal-roll',
    categorySlug: 'labels-stickers',
    categoryLabel: 'Labels & Stickers',
    productSlug: 'roll-packaging-labels',
    title: 'Botanical Jar Roll Labels',
    spec: '3" × 2" · BOPP Roll',
    cardBg: 'bg-[#FFD3A5]/65',
  },
  {
    id: 'gal-bib',
    categorySlug: 'race-event-numbers',
    categoryLabel: 'Race & Event Numbers',
    productSlug: 'custom-marathon-bibs',
    title: 'City Marathon Bibs',
    spec: '8" × 6" · Variable Tyvek',
    cardBg: 'bg-[#FF8585]/60',
  },
  {
    id: 'gal-mtb',
    categorySlug: 'mtb-boards',
    categoryLabel: 'MTB Boards',
    productSlug: 'custom-mtb-number-plates',
    title: 'Enduro Trail Plates',
    spec: 'Standard · HDPE Plastic',
    cardBg: 'bg-[#C2F274]/65',
  },
  {
    id: 'gal-stamp',
    categorySlug: 'stamps',
    categoryLabel: 'Stamps',
    productSlug: 'self-inking-office-stamps',
    title: 'Self-Inking Studio Stamp',
    spec: '58 × 22 mm · Black Pad',
    cardBg: 'bg-[#C9DDFF]/65',
  },
  {
    id: 'gal-trophy',
    categorySlug: 'trophies',
    categoryLabel: 'Trophies',
    productSlug: 'custom-acrylic-trophies',
    title: 'Championship Acrylic Award',
    spec: '8" Tall · 10mm Clear Acrylic',
    cardBg: 'bg-[#FFD3A5]/65',
  },
  {
    id: 'gal-laser',
    categorySlug: 'laser-cut-work',
    categoryLabel: 'Laser-cut Work',
    productSlug: 'custom-laser-cut-signage',
    title: 'Storefront Birch Signage',
    spec: '18" × 12" · 6mm Birch',
    cardBg: 'bg-[#DFCCFF]/65',
  },
] as const;

const DIVISION_VISUALS: Record<string, { cardBg: string; sticker: StickerName }> = {
  'labels-stickers': { cardBg: 'bg-[#FFE875]', sticker: 'star-burst' },
  'race-event-numbers': { cardBg: 'bg-[#FF8585]', sticker: 'flame' },
  'mtb-boards': { cardBg: 'bg-[#C2F274]', sticker: 'peace-hand' },
  stamps: { cardBg: 'bg-[#C9DDFF]', sticker: 'pink-cat' },
  trophies: { cardBg: 'bg-[#FFD3A5]', sticker: 'sparkle-trio' },
  'laser-cut-work': { cardBg: 'bg-[#DFCCFF]', sticker: 'flower' },
};

export function AllProducts() {
  const { data, isLoading, isError, error, refetch } = useCatalogCategories();
  const [activeGalleryDivision, setActiveGalleryDivision] = useState<string>('all');
  const [pendingDesignId, setPendingDesignId] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get('designId');
    if (fromUrl) {
      window.sessionStorage.setItem('printos_pending_design_id', fromUrl);
      setPendingDesignId(fromUrl);
      return;
    }
    const fromStorage = window.sessionStorage.getItem('printos_pending_design_id');
    if (fromStorage) {
      setPendingDesignId(fromStorage);
    }
  }, []);

  if (isLoading) {
    return (
      <Section height="page">
        <div className="space-y-8 animate-pulse">
          <div className="space-y-3 text-center">
            <div className="mx-auto h-10 w-72 rounded-xl bg-muted" />
            <div className="mx-auto h-5 w-96 max-w-full rounded-lg bg-muted" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {['s1', 's2', 's3', 's4', 's5', 's6'].map((id) => (
              <div key={id} className="h-64 rounded-3xl bg-muted" />
            ))}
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
            Unable to load products
          </Heading>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            {error instanceof Error ? error.message : 'Could not fetch print divisions.'}
          </p>
          <div className="mt-6 flex justify-center">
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
    <Section height="page">
      <div>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Products' }]} />
        <PageHeader
          title="All Print Divisions"
          description="Browse our six physical printing divisions. Start configuring custom stickers today or preview upcoming product lines."
          badge={
            <span className="inline-flex items-center rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
              6 Divisions
            </span>
          }
        />

        {pendingDesignId ? (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-secondary/60 px-4 py-3 text-xs sm:text-sm">
            <div className="flex items-center gap-2 text-foreground">
              <Palette className="size-4 shrink-0" />
              <span>
                Starting order with your saved design — choose a product below to configure specs.
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                window.sessionStorage.removeItem('printos_pending_design_id');
                setPendingDesignId(null);
              }}
              className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground hover:bg-accent cursor-pointer"
            >
              <X className="size-3.5" />
              <span>Clear</span>
            </button>
          </div>
        ) : null}

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {data.items.map((category) => {
            const visual = DIVISION_VISUALS[category.slug] ?? {
              cardBg: 'bg-card',
              sticker: 'star-burst' as StickerName,
            };
            const isActive = category.status === 'active';

            return (
              <Link
                key={category.id}
                href={`/products/${category.slug}`}
                className={`group flex flex-col justify-between rounded-3xl ${visual.cardBg} p-6 sm:p-7 text-neutral-950 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex items-center gap-1 rounded-full bg-neutral-950/10 px-3 py-1 text-[11px] font-medium text-neutral-950">
                      {!isActive && <Clock className="size-3" />}
                      <span>{isActive ? category.tagline : 'Coming Soon'}</span>
                    </span>
                    <Sticker name={visual.sticker} size={60} />
                  </div>

                  <h2 className="mt-5 font-heading text-2xl sm:text-3xl font-medium text-neutral-950 tracking-tight">
                    {category.name}
                  </h2>
                  <p className="mt-2.5 text-xs sm:text-sm text-neutral-800 leading-relaxed">
                    {category.description}
                  </p>
                </div>

                <div className="mt-8 flex items-center justify-between text-xs font-medium text-neutral-900">
                  <span>{category.specs}</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-neutral-950 px-3 py-1.5 text-white transition-transform duration-200 group-hover:translate-x-0.5">
                    <span>{isActive ? 'Explore' : 'Preview'}</span>
                    <ArrowUpRight className="size-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Print Work Gallery by Division */}
        <div className="pt-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-medium tracking-tight text-foreground">
                Print Work Gallery
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
                Filter sample production specs and templates across all 6 print divisions.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveGalleryDivision('all')}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                activeGalleryDivision === 'all'
                  ? 'border-neutral-950 bg-neutral-950 text-white'
                  : 'border-border bg-background text-foreground hover:bg-accent'
              }`}
            >
              All Divisions
            </button>
            {data.items.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveGalleryDivision(cat.slug)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  activeGalleryDivision === cat.slug
                    ? 'border-neutral-950 bg-neutral-950 text-white'
                    : 'border-border bg-background text-foreground hover:bg-accent'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {GALLERY_SAMPLES.filter(
              (item) =>
                activeGalleryDivision === 'all' || item.categorySlug === activeGalleryDivision,
            ).map((item) => (
              <Link
                key={item.id}
                href={`/products/${item.categorySlug}/${item.productSlug}`}
                className={`group rounded-3xl border border-border ${item.cardBg} p-5 text-neutral-950 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-neutral-950/10 px-2.5 py-0.5 text-[11px] font-medium">
                    {item.categoryLabel}
                  </span>
                  <ArrowUpRight className="size-4 opacity-70 group-hover:opacity-100" />
                </div>
                <div className="my-4 rounded-2xl bg-white/55 py-2">
                  <ProductWireframe
                    categorySlug={item.categorySlug}
                    productSlug={item.productSlug}
                    compact
                  />
                </div>
                <h3 className="font-heading text-lg font-medium text-neutral-950">{item.title}</h3>
                <p className="mt-0.5 text-xs text-neutral-800">{item.spec}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}

export default AllProducts;
