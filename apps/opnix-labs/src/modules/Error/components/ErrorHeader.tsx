'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface ErrorHeaderProps {
  title?: string;
  className?: string;
}

export function ErrorHeader({ title = 'PAGE NOT FOUND', className }: ErrorHeaderProps) {
  const words = title.trim().split(/\s+/);

  return (
    <h1
      className={cn(
        'w-full uppercase select-none text-foreground',
        // Responsive typography: clean geometric sans on mobile, elegant editorial serif on desktop
        'font-sans font-semibold sm:font-serif sm:font-normal',
        // Scale seamlessly from mobile to ultrawide displays
        'text-5xl sm:text-7xl md:text-8xl lg:text-9xl xl:text-[9.5rem] 2xl:text-[11rem]',
        // Tight display leading matching editorial mock
        'leading-[0.88] sm:leading-none',
        // Responsive letter spacing: compact on mobile, open tracking on desktop
        'tracking-tight sm:tracking-normal md:tracking-wide',
        // Text alignment: left aligned on mobile, centered on desktop
        'text-left sm:text-center',
        className,
      )}
    >
      {words.map((word, index) => (
        <span key={index} className="block sm:inline sm:mr-[0.25em] last:mr-0">
          {word}{' '}
        </span>
      ))}
    </h1>
  );
}

export default ErrorHeader;
