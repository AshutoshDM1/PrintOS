'use client';

import React from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export interface HeroImageBackgroundProps {
  className?: string;
  children?: React.ReactNode;
}

export function HeroImageBackground({ className, children }: HeroImageBackgroundProps) {
  return (
    <div
      className={cn('relative min-h-screen w-full z-20 overflow-hidden bg-background', className)}
    >
      {/* Hero Scenic Image Background pinned to bottom */}
      <div className="absolute inset-x-0 bottom-0 pointer-events-none select-none overflow-hidden w-full h-100 sm:h-125 md:h-150 lg:h-120">
        <div className="relative size-full mask-[linear-gradient(to_bottom,transparent_0%,black_35%,black_100%)]">
          {/* Crisp Original Image */}
          <Image
            src="/home/herosection/image1.webp"
            alt="Hero landscape background"
            fill
            priority
            quality={100}
            className="object-cover object-center bg-black opacity-60"
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-36 sm:h-48 bg-linear-to-b from-background via-background/70 to-transparent" />
        </div>
      </div>

      {/* Content wrapper */}
      <div className="relative z-10 flex min-h-screen flex-col w-full pointer-events-auto">
        {children}
      </div>
    </div>
  );
}

export default HeroImageBackground;
