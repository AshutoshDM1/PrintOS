'use client';

import React from 'react';
import { Section } from '@/shared/Section/Section';
import { PrivacyPolicyContent } from './components/PrivacyPolicyContent';

export function PrivacyPolicy() {
  return (
    <main className="flex-1 py-12 sm:py-16 md:py-20 selection:bg-neutral-800 selection:text-white">
      <Section className="w-full">
        <PrivacyPolicyContent />
      </Section>
    </main>
  );
}

export default PrivacyPolicy;
