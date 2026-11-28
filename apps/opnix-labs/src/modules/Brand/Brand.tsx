'use client';

import React from 'react';
import { Section } from '@/shared';
import { BrandSidebar } from './components/BrandSidebar';
import { BrandOverview } from './components/BrandOverview';
import { BrandLogos } from './components/BrandLogos';
import { BrandTypography } from './components/BrandTypography';
import { BrandAtmosphere } from './components/BrandAtmosphere';

export function Brand() {
  return (
    <main className="flex-1 py-10 sm:py-16">
      <Section>
        <div className="flex flex-col lg:flex-row items-start gap-10 lg:gap-14">
          {/* Sticky Doc-style Navigation (Left) */}
          <BrandSidebar />

          {/* Documentation Content Sections (Right) with border-l separation */}
          <div className="flex-1 w-full flex flex-col gap-12 sm:gap-16 min-w-0 lg:border-l lg:border-neutral-800/80 lg:pl-12">
            <BrandOverview />
            <BrandLogos />
            <BrandTypography />
            <BrandAtmosphere />
          </div>
        </div>
      </Section>
    </main>
  );
}

export default Brand;
