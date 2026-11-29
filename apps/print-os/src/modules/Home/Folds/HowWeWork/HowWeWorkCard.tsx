'use client';

import React from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export interface HowWeWorkStep {
  number: string;
  title: string;
  tag: string;
  description: string;
  imageSrc: string;
  imageAlt?: string;
}

export interface HowWeWorkCardProps {
  step: HowWeWorkStep;
  className?: string;
}

export function HowWeWorkCard({ step, className }: HowWeWorkCardProps) {
  return (
    <div className={cn('flex flex-col gap-5 sm:gap-6 group', className)}>
      {/* Top Visual Card Box */}
      <div className="relative aspect-square w-full rounded-2xl sm:rounded-3xl border border-neutral-800/80 bg-muted/50 flex items-center justify-center overflow-hidden transition-all duration-300 group-hover:border-neutral-700">
        {/* Perfect Circular Masked Orb */}
        <div className="relative size-24 sm:size-28 md:size-32  rounded-full overflow-hidden flex items-center justify-center select-none shadow-2xl transition-transform duration-500 group-hover:scale-105">
          <Image
            src={step.imageSrc}
            alt={step.imageAlt ?? step.title}
            fill
            className="object-cover"
          />

          {/* Centered Serif Italic Number */}
          <span className="relative z-10 font-serif italic text-4xl sm:text-5xl md:text-6xl text-white/85 tracking-tight select-none">
            {step.number}
          </span>
        </div>
      </div>

      {/* Bottom Metadata & Description */}
      <div className="flex flex-col text-center gap-2 pt-1">
        {/* Title + Tag */}
        <div className="flex items-center justify-center gap-2.5 flex-wrap">
          <h3 className="text-base sm:text-lg font-semibold text-white tracking-tight">
            {step.title}
          </h3>
          <span className="inline-flex items-center rounded-md bg-[#222225] px-2.5 py-0.5 text-[11px] sm:text-xs font-medium text-neutral-400 border border-neutral-700/40">
            {step.tag}
          </span>
        </div>

        {/* Description */}
        <p className="text-xs sm:text-sm text-neutral-400 font-normal leading-relaxed">
          {step.description}
        </p>
      </div>
    </div>
  );
}

export default HowWeWorkCard;
