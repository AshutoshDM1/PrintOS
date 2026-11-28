'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import SplitText from '@/components/SplitText';
import { BrandButton, Animate } from '@/shared';

export function HeroSection() {
  return (
    <section
      className={cn(
        'relative flex flex-1 w-full flex-col items-center justify-center pb-32 text-center my-auto px-4 md:px-8',
      )}
    >
      {/* Hero Core Content */}
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-6 sm:gap-8 my-auto">
        {/* Large Display Title with SplitText Animation */}
        <SplitText
          text={'Turn bold ideas into software.\nBuilt to give you an edge.'}
          tag="h1"
          splitType="words, chars"
          delay={35}
          duration={0.8}
          ease="power3.out"
          className="font-remark text-4xl sm:text-5xl md:text-6xl max-w-4xl mx-auto font-normal tracking-normal text-foreground select-none leading-[1.15] whitespace-pre-line"
          textAlign="center"
        />

        {/* Subtitle & CTA Buttons with Opacity Animation */}
        <Animate
          direction="up"
          distance={12}
          delay={1.8}
          duration={0.6}
          className="flex flex-col items-center gap-6 sm:gap-8 w-full"
        >
          {/* Subtitle / Paragraph */}
          <p className="max-w-4xl text-sm sm:text-base md:text-lg text-muted-foreground font-normal leading-relaxed">
            <span className="sm:hidden">
              We build high-performance web apps, AI workflows, and cloud systems that give you a
              competitive edge.
            </span>
            <span className="hidden sm:inline">
              We engineer high-performance web applications, AI workflows, and modern cloud
              architecture that turn your vision into an unfair competitive advantage.
            </span>
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 pt-2">
            {/* Primary Pill Button */}
            <Link
              href="https://cal.com/opnixlabs"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 sm:h-12 items-center justify-center rounded-full bg-primary text-primary-foreground hover:bg-primary/90 px-6 sm:px-7 text-xs sm:text-sm font-medium shadow-sm transition-colors duration-200"
            >
              Book a Call
            </Link>

            {/* Secondary BrandButton with Arrow */}
            <BrandButton
              href="/contact"
              size="lg"
              className="h-11 sm:h-12 rounded-full text-xs sm:text-sm"
              icon={
                <ArrowRight className="size-4 transition-transform duration-200 group-hover/button:translate-x-0.5" />
              }
            >
              Contact Us
            </BrandButton>
          </div>
        </Animate>
      </div>
    </section>
  );
}

export default HeroSection;
