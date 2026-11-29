'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Heading, Section, Sticker, type StickerName } from '@/shared';

const PRINT_CATEGORIES: ReadonlyArray<{
  id: string;
  title: string;
  tagline: string;
  description: string;
  href: string;
  specs: string;
  cardBg: string;
  pillBg: string;
  sticker: StickerName;
}> = [
  {
    id: 'labels-stickers',
    title: 'Labels & Stickers',
    tagline: 'Die-cut, vinyl & packaging',
    description:
      'Custom die-cut stickers, weatherproof vinyl decals, and roll or sheet packaging labels built to stick.',
    href: '/products/labels-stickers',
    specs: 'Matte, gloss & clear vinyl',
    cardBg: 'bg-[#FFE875]',
    pillBg: 'bg-neutral-950/10 text-neutral-950',
    sticker: 'star-burst',
  },
  {
    id: 'race-event-numbers',
    title: 'Race & Event Numbers',
    tagline: 'Marathon bibs & event IDs',
    description:
      'Tear-resistant marathon bibs, variable participant numbering, and custom sporting event identification.',
    href: '/products/race-event-numbers',
    specs: 'Tyvek & synthetic stock',
    cardBg: 'bg-[#FF8585]',
    pillBg: 'bg-neutral-950/10 text-neutral-950',
    sticker: 'flame',
  },
  {
    id: 'mtb-boards',
    title: 'MTB Boards',
    tagline: 'Handlebar & race plates',
    description:
      'Rigid mountain bike race number plates and zip-tie handlebar boards engineered for mud, trail, and speed.',
    href: '/products/mtb-boards',
    specs: 'Pre-punched & UV-resistant',
    cardBg: 'bg-[#C2F274]',
    pillBg: 'bg-neutral-950/10 text-neutral-950',
    sticker: 'peace-hand',
  },
  {
    id: 'stamps',
    title: 'Stamps',
    tagline: 'Rubber, logo & business',
    description:
      'Precision-engraved rubber stamps, self-inking office stamps, and custom logo marks for packaging and paper.',
    href: '/products/stamps',
    specs: 'Self-inking & wood-mounted',
    cardBg: 'bg-[#C9DDFF]',
    pillBg: 'bg-neutral-950/10 text-neutral-950',
    sticker: 'pink-cat',
  },
  {
    id: 'trophies',
    title: 'Trophies',
    tagline: 'Engraved & acrylic awards',
    description:
      'Custom-cut acrylic awards, laser-engraved plaques, and event recognition trophies crafted for winners.',
    href: '/products/trophies',
    specs: 'Cast acrylic & metal plates',
    cardBg: 'bg-[#FFD3A5]',
    pillBg: 'bg-neutral-950/10 text-neutral-950',
    sticker: 'sparkle-trio',
  },
  {
    id: 'laser-cut-work',
    title: 'Laser-cut Work',
    tagline: 'Wood, acrylic & signage',
    description:
      'Custom laser-cut wooden and acrylic signage, dimensional lettering, and branded display pieces.',
    href: '/products/laser-cut-work',
    specs: 'Birch, walnut & cast acrylic',
    cardBg: 'bg-[#DFCCFF]',
    pillBg: 'bg-neutral-950/10 text-neutral-950',
    sticker: 'flower',
  },
];

export function ProductCategories() {
  return (
    <Section id="products" className="py-16 sm:py-24">
      {/* Section Header */}
      <div className="flex flex-col items-center text-center max-w-2xl mx-auto">
        <Heading as="h2" className="font-medium tracking-tight text-foreground">
          Everything you need to print in color.
        </Heading>
        <p className="mt-4 text-sm sm:text-base text-muted-foreground leading-relaxed">
          Six specialized printing divisions — pick a category, customize your specs, and bring your
          physical products to life.
        </p>
      </div>

      {/* 6 Colorful Equal-Importance Cards */}
      <div className="mt-12 sm:mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {PRINT_CATEGORIES.map((category) => (
          <Link
            key={category.id}
            href={category.href}
            className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl ${category.cardBg} p-6 sm:p-7 text-neutral-950 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
          >
            <div>
              <div className="flex items-start justify-between gap-4">
                <span
                  className={`inline-block rounded-full px-3 py-1 text-[11px] font-medium ${category.pillBg}`}
                >
                  {category.tagline}
                </span>
                <div className="-mt-1 -mr-1 transition-transform duration-200 group-hover:scale-110 group-hover:rotate-6">
                  <Sticker name={category.sticker} size={64} />
                </div>
              </div>

              <h3 className="mt-5 font-heading text-2xl sm:text-3xl font-medium text-neutral-950 tracking-tight">
                {category.title}
              </h3>
              <p className="mt-2.5 text-xs sm:text-sm text-neutral-800 leading-relaxed">
                {category.description}
              </p>
            </div>

            <div className="mt-8 flex items-center justify-between text-xs font-medium text-neutral-900">
              <span>{category.specs}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-neutral-950 px-3 py-1.5 text-white transition-transform duration-200 group-hover:translate-x-0.5">
                Explore
                <ArrowUpRight className="size-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </Section>
  );
}

export default ProductCategories;
