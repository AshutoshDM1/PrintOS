'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export interface FaqBannerProps {
  title?: string;
  description?: string;
  ctaText?: string;
  ctaHref?: string;
  imageSrc?: string;
  className?: string;
}

export function FaqBanner({
  title = 'Still have questions?',
  description = 'Schedule a quick discovery call to discuss your roadmap with our engineers.',
  ctaText = 'Book a Call',
  ctaHref = 'https://cal.com/opnixlabs',
  imageSrc = '/home/faq/image1.webp',
  className,
}: FaqBannerProps) {
  const isExternal = ctaHref.startsWith('http');

  return (
    <div
      className={cn(
        'relative w-full rounded-2xl border border-neutral-800/80 overflow-hidden p-6 sm:p-8 md:p-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 shadow-xl',
        className,
      )}
    >
      {/* Background Graphic with object-bottom */}
      <div className="absolute inset-0 z-0 select-none pointer-events-none">
        <Image
          src={imageSrc}
          alt={title}
          fill
          priority={false}
          className="object-cover object-center"
        />
        {/* Subtle dark gradient overlay for optimal readability */}
        <div className="absolute inset-0 bg-linear-to-r from-black/60 via-black/35 to-black/60" />
      </div>

      {/* Foreground Content (Left) */}
      <div className="relative z-10 flex flex-col gap-1.5 max-w-lg">
        <h3 className="font-serif italic text-2xl sm:text-3xl text-white font-normal tracking-tight">
          {title}
        </h3>
        <p className="text-xs sm:text-sm text-neutral-200/90 font-normal leading-relaxed">
          {description}
        </p>
      </div>

      {/* Action Button (Right) */}
      <div className="relative z-10 shrink-0">
        <Link
          href={ctaHref}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          className="inline-flex items-center justify-center rounded-full bg-white text-neutral-900 hover:bg-neutral-100 px-6 sm:px-7 py-2.5 sm:py-3 text-xs sm:text-sm font-medium shadow-sm transition-colors duration-200 active:scale-95"
        >
          {ctaText}
        </Link>
      </div>
    </div>
  );
}

export default FaqBanner;
