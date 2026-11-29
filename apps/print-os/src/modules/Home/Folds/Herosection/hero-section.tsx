'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { FlameSticker } from 'stick-it-up';
import { Section, Sticker, type StickerName } from '@/shared';

const FLOATING_STICKERS: ReadonlyArray<{
  name: StickerName;
  size: number;
  rotate: number;
  position: string;
}> = [
  {
    name: 'berries',
    size: 76,
    rotate: -12,
    position: 'top-10 left-4 sm:left-10 lg:left-16',
  },
  {
    name: 'eye-splat',
    size: 72,
    rotate: -6,
    position: 'top-1/2 -translate-y-1/2 left-2 sm:left-6 lg:left-12 hidden md:block',
  },
  {
    name: 'star-burst',
    size: 82,
    rotate: 12,
    position: 'bottom-12 left-6 sm:left-16 lg:left-24',
  },
  {
    name: 'cat',
    size: 78,
    rotate: 12,
    position: 'top-14 right-4 sm:right-10 lg:right-16',
  },
  {
    name: 'sparkle-trio',
    size: 80,
    rotate: -6,
    position: 'bottom-10 right-6 sm:right-16 lg:right-24',
  },
];

export function HeroSection() {
  return (
    <Section className="relative flex min-h-[calc(100vh-5.5rem)] flex-col items-center justify-center overflow-hidden py-20 sm:py-28 text-center">
      {/* Floating Colorful Die-Cut Stickers */}
      {FLOATING_STICKERS.map((item, idx) => (
        <motion.div
          key={item.name}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.1 + idx * 0.06 }}
          className={`hidden sm:block absolute z-10 ${item.position}`}
        >
          <Sticker
            name={item.name}
            size={item.size}
            rotate={item.rotate}
            className="drop-shadow-sm"
          />
        </motion.div>
      ))}

      {/* Floating FlameSticker */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, delay: 0.34 }}
        className="hidden md:block absolute z-10 top-1/2 -translate-y-1/2 right-3 sm:right-8 lg:right-16 -rotate-12"
      >
        <FlameSticker size={72} peel className="drop-shadow-sm" />
      </motion.div>

      {/* Center Editorial Headline with Inline Stickers */}
      <div className="relative z-20 mx-auto flex max-w-4xl flex-col items-center gap-6 sm:gap-8">
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="font-heading text-4xl sm:text-6xl md:text-7xl font-normal tracking-tight text-foreground leading-[1.12]"
        >
          Give your ideas{' '}
          <Sticker name="curious-globe" size={52} rotate={-6} inline className="mx-1" /> the kind of{' '}
          <Sticker name="flame" size={52} rotate={6} inline className="mx-1" /> custom prints that
          stick around. <Sticker name="peace-hand" size={52} rotate={12} inline className="mx-1" />
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.12 }}
          className="max-w-2xl text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed"
        >
          Custom stickers, labels, race numbers, MTB boards, stamps, trophies &amp; laser-cut work.
          Configure your specs, approve your proof, and bring your ideas into the real world.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 pt-2"
        >
          <Link
            href="#products"
            className="inline-flex h-11 sm:h-12 items-center justify-center gap-2 rounded-full bg-neutral-950 px-7 text-xs sm:text-sm font-medium text-white shadow-sm transition-all hover:bg-neutral-800 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>Explore Products</span>
            <ArrowRight className="size-4" />
          </Link>

          <Link
            href="#how-it-works"
            className="inline-flex h-11 sm:h-12 items-center justify-center rounded-full border border-border bg-background px-7 text-xs sm:text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            How It Works
          </Link>
        </motion.div>
      </div>
    </Section>
  );
}

export default HeroSection;
