'use client';

import React from 'react';
import { Heading, Section, SectionBadge } from '@/shared';
import { HowWeWorkCard, HowWeWorkStep } from './HowWeWorkCard';

const steps: HowWeWorkStep[] = [
  {
    number: '01',
    title: 'Strategy & Blueprint',
    tag: 'Week 1',
    description: 'We map your product roadmap, brand identity, and full-stack architecture.',
    imageSrc: '/home/how-work/image1.webp',
  },
  {
    number: '02',
    title: 'Build & AI Integration',
    tag: 'Weeks 2–3',
    description: 'High-performance frontend, robust backend APIs, and custom AI workflows.',
    imageSrc: '/home/how-work/image2.webp',
  },
  {
    number: '03',
    title: 'Deploy & Scale',
    tag: 'Launch',
    description: 'DevOps CI/CD setup, 90+ Lighthouse speed, and built-in SEO optimization.',
    imageSrc: '/home/how-work/image3.webp',
  },
];

export function HowWeWork() {
  return (
    <Section id="how-we-work" className="py-16 sm:py-24">
      {/* Section Header */}
      <div className="flex flex-col items-center text-center">
        <SectionBadge text="How it works" />
        <Heading>
          Fast execution.
          <br />
          Zero guesswork.
        </Heading>
      </div>

      {/* Modular Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-12 sm:gap-8 mt-12 sm:mt-16">
        {steps.map((step) => (
          <HowWeWorkCard key={step.number} step={step} />
        ))}
      </div>
    </Section>
  );
}

export default HowWeWork;
