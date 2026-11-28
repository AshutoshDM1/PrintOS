'use client';

import React from 'react';
import { SectionBadge } from '@/shared';

export function BrandOverview() {
  return (
    <section id="overview" className="flex flex-col gap-5 scroll-mt-28">
      <div>
        <SectionBadge text="Identity" />
        <h1 className="text-base sm:text-lg md:text-xl font-semibold tracking-tight text-white mb-1.5 sm:mb-2">
          Brand Guidelines & Assets
        </h1>
        <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed max-w-xl">
          Official design system and visual assets for OpnixLabs digital engineering.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
        <div className="p-3.5 rounded-xl bg-neutral-900/40 border border-neutral-800/60 flex flex-col gap-1">
          <span className="text-[10px] text-neutral-500 uppercase font-mono">Founding</span>
          <span className="text-sm font-semibold text-white">OpnixLabs Inc.</span>
        </div>
        <div className="p-3.5 rounded-xl bg-neutral-900/40 border border-neutral-800/60 flex flex-col gap-1">
          <span className="text-[10px] text-neutral-500 uppercase font-mono">Focus</span>
          <span className="text-sm font-semibold text-white">Digital Engineering</span>
        </div>
        <div className="p-3.5 rounded-xl bg-neutral-900/40 border border-neutral-800/60 flex flex-col gap-1 col-span-2 sm:col-span-1">
          <span className="text-[10px] text-neutral-500 uppercase font-mono">Theme</span>
          <span className="text-sm font-semibold text-white">Obsidian Dark Core</span>
        </div>
      </div>
    </section>
  );
}

export default BrandOverview;
