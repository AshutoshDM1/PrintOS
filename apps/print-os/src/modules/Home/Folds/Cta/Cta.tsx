'use client';
import Link from 'next/link';
import Image from 'next/image';
import { Heading, Section } from '@/shared';

export function Cta() {
  return (
    <Section className="py-16 sm:py-20">
      {/* Explicit image container with text overlay on top */}
      <div className="relative w-full h-75 md:h-87.5 flex flex-col items-center justify-center text-center overflow-hidden">
        {/* Background Landscape Graphic */}
        <div className="absolute inset-0 select-none pointer-events-none">
          <Image
            src="/home/cta/image.webp"
            alt="CTA landscape background"
            fill
            priority
            quality={100}
            className="object-cover object-top opacity-60 "
          />

          {/* Top fade */}
          <div className="absolute inset-x-0 top-0 h-24 sm:h-36 bg-linear-to-b from-background via-background/60 to-transparent" />

          {/* Bottom fade */}
          <div className="absolute inset-x-0 bottom-0 h-24 sm:h-36 bg-linear-to-t from-background via-background/60 to-transparent" />

          {/* Left side fade */}
          <div className="absolute inset-y-0 left-0 w-20 sm:w-36 md:w-52 bg-linear-to-r from-background via-background/60 to-transparent" />

          {/* Right side fade */}
          <div className="absolute inset-y-0 right-0 w-20 sm:w-36 md:w-52 bg-linear-to-l from-background via-background/60 to-transparent" />
        </div>

        {/* Text Content overlay on top of the image */}
        <div className="relative z-10 flex max-w-3xl flex-col items-center gap-6 px-4 pb-20">
          <Heading as="h2" className="text-white leading-[1.12]">
            Let&apos;s build your next
            <br />
            big Product.
          </Heading>
          <div className="pt-1">
            <Link
              href="https://cal.com/opnixlabs"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-full bg-white text-neutral-900 hover:bg-neutral-100 px-6 sm:px-7 py-2.5 sm:py-3 text-xs sm:text-sm font-medium shadow-lg transition-all duration-200 active:scale-95"
            >
              Book a call
            </Link>
          </div>
        </div>
      </div>
    </Section>
  );
}

export default Cta;
