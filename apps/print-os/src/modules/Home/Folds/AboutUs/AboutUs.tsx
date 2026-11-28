'use client';

import React from 'react';
import Image from 'next/image';
import { BrandButton, Heading, Section, SectionBadge } from '@/shared';

const stats = [
  { label: 'Lighthouse Score', value: '90+' },
  { label: 'Launch Velocity', value: '3 Weeks' },
  { label: 'SEO & Traffic Growth', value: '+45%' },
  { label: 'Client Satisfaction', value: '98%' },
];

export function AboutUs() {
  return (
    <Section id="about" className="py-16 sm:py-24">
      {/* Section Header */}
      <div className="flex flex-col">
        <SectionBadge text="About Us" />
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <Heading>
            We design, build,
            <br />
            and scale modern web.
          </Heading>
          <div className="shrink-0 pt-2 md:pt-0">
            <BrandButton href="/contact" size="md">
              Start a Project
            </BrandButton>
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 mt-10 sm:mt-12">
        {/* Left Highlight Graphic Card */}
        <div className="relative lg:col-span-7 xl:col-span-8 rounded-3xl border border-border/80 overflow-hidden min-h-95 sm:min-h-115 flex flex-col justify-end p-6 sm:p-8 md:p-10 shadow-lg group">
          {/* Background Image */}
          <div className="absolute inset-0 z-0 select-none">
            <Image
              src="/home/about-us/image.webp"
              alt="Engineering modern web solutions"
              fill
              className="object-cover object-center transition-transform duration-700 group-hover:scale-105 filter-[hue-rotate(100deg)_saturate(1.2)]"
            />
            {/* Blue color tone overlay */}
            <div className="absolute inset-0 bg-blue-500/20 mix-blend-color" />
            {/* Ambient vignette overlay */}
            <div className="absolute inset-0 bg-linear-to-t from-black/95 via-black/50 to-black/20" />
          </div>

          {/* Stat Overlay Content */}
          <div className="relative z-10 flex flex-col">
            <span className="font-light text-5xl sm:text-6xl md:text-7xl text-white tracking-tight leading-none">
              10+
            </span>
            <span className="text-base sm:text-lg font-semibold text-white tracking-tight mt-3">
              Products Delivered
            </span>
            <p className="text-xs sm:text-sm text-neutral-300 font-normal leading-relaxed mt-1 max-w-sm">
              Bespoke websites, full-stack apps, and intelligent AI workflows.
            </p>
          </div>
        </div>

        {/* Right Stats & Detail Card */}
        <div className="lg:col-span-5 xl:col-span-4 rounded-3xl border border-border/80 bg-card/70 backdrop-blur-md p-6 sm:p-8 flex flex-col justify-between gap-8 shadow-lg">
          {/* Top Description */}
          <p className="text-sm sm:text-base text-muted-foreground font-normal leading-relaxed">
            We build fast, bespoke digital experiences that elevate your brand and drive measurable
            growth.
          </p>

          {/* Stats List */}
          <div className="flex flex-col divide-y divide-border/60">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex items-center justify-between py-4.5 first:pt-0 last:pb-0 text-sm sm:text-base"
              >
                <span className="text-muted-foreground font-medium">{stat.label}</span>
                <span className="font-semibold text-foreground tracking-tight text-right">
                  {stat.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}

export default AboutUs;
