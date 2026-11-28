'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Heading, Section, SectionBadge } from '@/shared';
import { FaqItem, FaqItemProps } from './FaqItem';
import { FaqBanner } from './FaqBanner';

const faqList: Omit<FaqItemProps, 'className'>[] = [
  {
    question: 'What services does OpnixLabs provide?',
    answer:
      'We handle full-stack web development (React, Next.js, Node, Python), UI/UX design, brand presence, technical SEO, cloud DevOps, and custom AI integrations.',
  },
  {
    question: 'How long does a typical build take?',
    answer:
      'Most custom websites and web applications are designed, built, and launched in 2 to 4 weeks. Advanced platforms with complex AI workflows typically take 4 to 6 weeks.',
  },
  {
    question: 'Can you integrate AI into our existing web app?',
    answer:
      'Yes. We integrate LLM APIs, intelligent search, autonomous agents, and automated data pipelines directly into your existing infrastructure.',
  },
  {
    question: 'How do you guarantee fast load times & high SEO?',
    answer:
      'Every project is engineered for 90+ Lighthouse performance scores, instant page transitions, semantic markup, and search-engine indexation from day one.',
  },
  {
    question: 'How does project pricing work?',
    answer:
      'We provide transparent, fixed-scope milestone quotes. You get clear deliverables, direct engineer communication, and zero hidden retainers.',
  },
  {
    question: 'What happens after we launch?',
    answer:
      'We provide post-launch maintenance, cloud monitoring, DevOps CI/CD support, and continuous feature scaling as your business expands.',
  },
];

export function Faq() {
  return (
    <Section id="faq" className="py-16 sm:py-24">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center text-center max-w-4xl mx-auto"
      >
        <SectionBadge text="FAQ" />
        <Heading>
          Frequently Asked
          <br />
          Questions.
        </Heading>
      </motion.div>

      {/* Accordion List & Bottom Banner */}
      <div className="flex flex-col gap-3.5 sm:gap-4 max-w-4xl mx-auto mt-12 sm:mt-16">
        {faqList.map((item, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{
              duration: 0.5,
              delay: index * 0.08,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <FaqItem question={item.question} answer={item.answer} />
          </motion.div>
        ))}

        {/* Bottom Banner with object-bottom image */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="pt-3 sm:pt-4"
        >
          <FaqBanner />
        </motion.div>
      </div>
    </Section>
  );
}

export default Faq;
