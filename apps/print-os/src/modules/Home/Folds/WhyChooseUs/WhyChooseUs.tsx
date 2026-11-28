'use client';

import React from 'react';
import { Heading, Section, SectionBadge } from '@/shared';
import { ComparisonCard } from './ComparisonCard';

export function WhyChooseUs() {
  return (
    <Section id="why-choose" className="py-16 sm:py-24">
      {/* Section Header */}
      <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
        <SectionBadge text="Why Choose Us" />
        <Heading>
          Built for founders
          <br />
          who refuse to settle.
        </Heading>
      </div>

      {/* Comparison Card */}
      <div className="mt-12 sm:mt-16">
        <ComparisonCard />
      </div>
    </Section>
  );
}

export default WhyChooseUs;
