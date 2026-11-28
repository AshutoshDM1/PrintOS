'use client';

import React from 'react';
import { Section } from '@/shared/Section/Section';
import { CookiePolicyContent } from './components/CookiePolicyContent';

export function CookiePolicy() {
  return (
    <main className="flex-1 py-12 sm:py-16 md:py-20 selection:bg-neutral-800 selection:text-white">
      <Section className="w-full">
        <CookiePolicyContent />
      </Section>
    </main>
  );
}

export default CookiePolicy;
