'use client';

import React from 'react';
import { Section } from '@/shared/Section/Section';
import { TermsAndConditionsContent } from './components/TermsAndConditionsContent';

export function TermsAndConditions() {
  return (
    <main className="flex-1 py-12 sm:py-16 md:py-20 selection:bg-neutral-800 selection:text-white">
      <Section className="w-full">
        <TermsAndConditionsContent />
      </Section>
    </main>
  );
}

export default TermsAndConditions;
