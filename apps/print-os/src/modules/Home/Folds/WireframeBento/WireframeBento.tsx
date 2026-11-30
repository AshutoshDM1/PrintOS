'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { ProductWireframe } from '@/modules/Products/components/ProductWireframe';
import { Heading, Section } from '@/shared';

interface BentoItem {
  title: string;
  subtitle: string;
  specBadge: string;
  href: string;
  categorySlug: string;
  productSlug: string;
  shape?: string;
  orientation?: 'portrait' | 'landscape';
  dimensionLabel: string;
  cardBg: string;
  colSpan: string;
}

const BENTO_ITEMS: readonly BentoItem[] = [
  {
    title: 'Roll Packaging Labels',
    subtitle: '3" core rolls wound for bottles, jars, and machine applicators.',
    specBadge: 'Die-cut · BOPP / Kraft',
    href: '/products/labels-stickers/roll-packaging-labels',
    categorySlug: 'labels-stickers',
    productSlug: 'roll-packaging-labels',
    dimensionLabel: '3" × 2"',
    cardBg: 'bg-[#FFD3A5]/80',
    colSpan: 'md:col-span-6',
  },
  {
    title: 'Custom Die-Cut Stickers',
    subtitle: 'Contour-trimmed waterproof vinyl with safe-margin bleed guides.',
    specBadge: 'Contour Cut · UV Vinyl',
    href: '/products/labels-stickers/custom-die-cut-stickers',
    categorySlug: 'labels-stickers',
    productSlug: 'custom-die-cut-stickers',
    shape: 'die-cut',
    dimensionLabel: '3" × 3"',
    cardBg: 'bg-[#FFE875]/80',
    colSpan: 'md:col-span-6',
  },
  {
    title: 'Marathon & Event Bibs',
    subtitle: 'Corner-punched Tyvek with variable race numbering.',
    specBadge: 'Variable Data · Tyvek',
    href: '/products/race-event-numbers/custom-marathon-bibs',
    categorySlug: 'race-event-numbers',
    productSlug: 'custom-marathon-bibs',
    dimensionLabel: '8" × 6"',
    cardBg: 'bg-[#FF8585]/70',
    colSpan: 'md:col-span-4',
  },
  {
    title: 'MTB Number Plates',
    subtitle: 'Pre-punched zip-tie handlebar plates built for trail mud.',
    specBadge: 'HDPE / Polycarbonate',
    href: '/products/mtb-boards/custom-mtb-number-plates',
    categorySlug: 'mtb-boards',
    productSlug: 'custom-mtb-number-plates',
    dimensionLabel: 'Standard',
    cardBg: 'bg-[#C2F274]/75',
    colSpan: 'md:col-span-4',
  },
  {
    title: 'Custom Acrylic Trophies',
    subtitle: 'Laser-cut cast acrylic awards on weighted pedestal bases.',
    specBadge: '10mm Acrylic · UV Print',
    href: '/products/trophies/custom-acrylic-trophies',
    categorySlug: 'trophies',
    productSlug: 'custom-acrylic-trophies',
    dimensionLabel: '8" Tall',
    cardBg: 'bg-[#E9D5FF]/80',
    colSpan: 'md:col-span-4',
  },
];

export function WireframeBento() {
  return (
    <Section id="specs-bento">
      <div className="space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <span className="inline-block rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
              Interactive Print Blueprints
            </span>
            <Heading as="h2" className="text-3xl md:text-4xl tracking-tight">
              Precision die-lines before you upload
            </Heading>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Every product maps to a real production template with cut contours, safe margins, and
              custom dimensions.
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-border bg-background px-5 text-xs sm:text-sm font-medium text-foreground hover:bg-accent transition-colors"
          >
            <span>Explore All Products</span>
            <ArrowUpRight className="size-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {BENTO_ITEMS.map((item) => (
            <Link
              key={item.productSlug}
              href={item.href}
              className={`group ${item.colSpan} flex flex-col justify-between rounded-3xl border border-border ${item.cardBg} p-6 text-neutral-950 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-block rounded-full bg-neutral-950/10 px-3 py-1 text-[11px] font-medium text-neutral-950">
                  {item.specBadge}
                </span>
                <span className="inline-flex size-8 items-center justify-center rounded-full bg-neutral-950 text-white transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="size-4" />
                </span>
              </div>

              <div className="my-5 flex items-center justify-center">
                <ProductWireframe
                  categorySlug={item.categorySlug}
                  productSlug={item.productSlug}
                  shape={item.shape}
                  orientation={item.orientation}
                  dimensionLabel={item.dimensionLabel}
                />
              </div>

              <div>
                <h3 className="font-heading text-xl sm:text-2xl font-medium tracking-tight text-neutral-950">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-neutral-800 leading-relaxed">
                  {item.subtitle}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </Section>
  );
}
