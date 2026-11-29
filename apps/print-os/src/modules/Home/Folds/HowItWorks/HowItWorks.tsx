'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Heading, Section, Sticker, type StickerName } from '@/shared';

const HOW_IT_WORKS_STEPS: ReadonlyArray<{
  step: string;
  title: string;
  description: string;
  accent: string;
  sticker: StickerName;
}> = [
  {
    step: '01',
    title: 'Pick it.',
    description:
      'Choose your product across stickers, race numbers, MTB boards, stamps, trophies, or laser-cut work.',
    accent: 'bg-[#E0F2FE] text-neutral-950',
    sticker: 'berries',
  },
  {
    step: '02',
    title: 'Make it yours.',
    description:
      'Set dimensions, materials, and quantities, then customize online or upload print-ready artwork.',
    accent: 'bg-[#FCE7F3] text-neutral-950',
    sticker: 'badge-smiley',
  },
  {
    step: '03',
    title: 'Proof it.',
    description:
      'Inspect and approve your digital print proof so every cut line, color, and margin is exact.',
    accent: 'bg-[#FEF9C3] text-neutral-950',
    sticker: 'cosmic-eye',
  },
  {
    step: '04',
    title: 'Print it.',
    description:
      'Place your order, track physical manufacturing in real time, and reorder anytime in one click.',
    accent: 'bg-[#DCFCE7] text-neutral-950',
    sticker: 'heart',
  },
];

export function HowItWorks() {
  return (
    <Section id="how-it-works" className="py-16 sm:py-24">
      <div className="flex flex-col items-center text-center max-w-2xl mx-auto">
        <Heading as="h2" className="font-medium tracking-tight text-foreground">
          From your screen to the real world.
        </Heading>
        <p className="mt-4 text-sm sm:text-base text-muted-foreground leading-relaxed">
          Configure dimensions and materials, customize online or upload your artwork, approve your
          proof, and track production.
        </p>
      </div>

      {/* 4-Step CMYK-Inspired Cards */}
      <div className="mt-12 sm:mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {HOW_IT_WORKS_STEPS.map((item) => (
          <div
            key={item.step}
            className={`flex flex-col justify-between rounded-3xl ${item.accent} p-6 shadow-sm transition-transform duration-200 hover:-translate-y-1`}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-neutral-950 px-2.5 text-xs font-medium text-white">
                  {item.step}
                </span>
                <Sticker name={item.sticker} size={44} />
              </div>
              <h3 className="mt-5 font-heading text-xl font-medium text-neutral-950 tracking-tight">
                {item.title}
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-neutral-800 leading-relaxed">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 flex justify-center">
        <Link
          href="#products"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-foreground hover:text-muted-foreground transition-colors"
        >
          <span>Browse all six print divisions</span>
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </Section>
  );
}

export default HowItWorks;
