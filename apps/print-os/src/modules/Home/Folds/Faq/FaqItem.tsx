'use client';

import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

export interface FaqItemProps {
  question: string;
  answer: string;
  defaultOpen?: boolean;
  className?: string;
}

export function FaqItem({ question, answer, defaultOpen = false, className }: FaqItemProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div
      className={cn(
        'w-full rounded-2xl border border-neutral-800/80 bg-[#121214] transition-colors duration-200 overflow-hidden',
        className,
      )}
    >
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-4 px-6 py-5 sm:px-7 sm:py-5.5 text-left cursor-pointer select-none group"
      >
        <span className="text-sm sm:text-base font-medium text-white tracking-tight group-hover:text-neutral-200 transition-colors">
          {question}
        </span>
        <motion.span
          animate={{ rotate: isOpen ? 45 : 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="flex size-6 items-center justify-center shrink-0"
        >
          <Plus
            className={cn(
              'size-4.5 sm:size-5 text-neutral-400 transition-colors duration-200',
              isOpen && 'text-white',
            )}
          />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{
              height: 'auto',
              opacity: 1,
              transition: {
                height: { duration: 0.32, ease: [0.16, 1, 0.3, 1] },
                opacity: { duration: 0.25, delay: 0.05 },
              },
            }}
            exit={{
              height: 0,
              opacity: 0,
              transition: {
                height: { duration: 0.22, ease: [0.16, 1, 0.3, 1] },
                opacity: { duration: 0.15 },
              },
            }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-5 sm:px-7 sm:pb-6 pt-1 text-xs sm:text-sm text-neutral-400 font-normal leading-relaxed border-t border-neutral-800/60">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default FaqItem;
