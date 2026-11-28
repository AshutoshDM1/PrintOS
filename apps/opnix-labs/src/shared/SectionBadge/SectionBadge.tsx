'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface SectionBadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  text?: string;
  className?: string;
  textClassName?: string;
  lineClassName?: string;
}

export function SectionBadge({
  children,
  text,
  className,
  textClassName,
  lineClassName,
  ...props
}: SectionBadgeProps) {
  const content = text ?? children;

  return (
    <div
      role="presentation"
      className={cn(
        'inline-flex items-center justify-center gap-4 sm:gap-6 select-none pb-10 ',
        className,
      )}
      {...props}
    >
      {/* Left fading rule */}
      <span
        aria-hidden="true"
        className={cn(
          'h-px w-20 sm:w-28 md:w-36 bg-linear-to-r from-transparent via-border/50 to-border',
          lineClassName,
        )}
      />

      {/* Italic Serif Badge Text */}
      <span
        className={cn(
          'font-serif italic text-xl md:text-2xl font-normal text-muted-foreground/90 tracking-normal leading-none',
          textClassName,
        )}
      >
        {content}
      </span>

      {/* Right fading rule */}
      <span
        aria-hidden="true"
        className={cn(
          'h-px w-20 sm:w-28 md:w-36 bg-linear-to-l from-transparent via-border/50 to-border',
          lineClassName,
        )}
      />
    </div>
  );
}

export default SectionBadge;
