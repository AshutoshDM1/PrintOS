'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Heading, Section, Sticker } from '@/shared';

export function Cta() {
  return (
    <Section className="py-16 sm:py-24">
      <div className="relative overflow-hidden rounded-3xl border border-border bg-secondary/40 px-6 py-20 sm:px-14 sm:py-28 text-center">
        {/* Corner Stick-It-Up Stickers */}
        <Sticker
          name="star-burst"
          size={64}
          rotate={-12}
          className="hidden sm:inline-flex absolute top-6 left-8"
        />
        <Sticker
          name="eye-splat"
          size={64}
          rotate={12}
          className="hidden sm:inline-flex absolute top-6 right-8"
        />
        <Sticker
          name="pink-cat"
          size={60}
          rotate={6}
          className="hidden sm:inline-flex absolute bottom-6 left-12"
        />
        <Sticker
          name="peace-hand"
          size={60}
          rotate={-12}
          className="hidden sm:inline-flex absolute bottom-6 right-12"
        />

        <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center gap-5">
          <Heading as="h2" className="font-medium tracking-tight text-foreground">
            Ready to give your brand some real-world personality?
          </Heading>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            Whatever you&apos;re imagining, configure your specs, approve your proof, and let&apos;s
            bring it into the real world.
          </p>
          <div className="pt-2">
            <Link
              href="#products"
              className="inline-flex h-11 sm:h-12 items-center justify-center gap-2 rounded-full bg-neutral-950 px-7 text-xs sm:text-sm font-medium text-white shadow-sm transition-all duration-200 hover:bg-neutral-800 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>Explore All Products</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </Section>
  );
}

export default Cta;
