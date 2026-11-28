'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface MarqueeProps {
  className?: string;
  reverse?: boolean;
  pauseOnHover?: boolean;
  children: React.ReactNode;
  repeat?: number;
  gap?: string;
}

export function Marquee({
  className,
  reverse = false,
  pauseOnHover = false,
  children,
  repeat = 4,
  gap = '3.5rem',
}: MarqueeProps) {
  return (
    <div
      style={{ '--gap': gap } as React.CSSProperties}
      className={cn('group flex overflow-hidden select-none gap-(--gap)', className)}
    >
      {Array.from({ length: repeat }).map((_, i) => (
        <div
          key={i}
          className={cn(
            'flex shrink-0 items-center justify-around gap-(--gap) min-w-full',
            reverse ? 'animate-marquee-reverse' : 'animate-marquee',
            pauseOnHover && 'group-hover:paused',
          )}
        >
          {children}
        </div>
      ))}
    </div>
  );
}

export default Marquee;
