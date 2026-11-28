'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ErrorContentProps {
  description?: string;
  linkText?: string;
  linkHref?: string;
  className?: string;
}

export function ErrorContent({
  description = "Looks like this page took a wrong turn somewhere. Don't worry though - let's get you back on track and find what you're looking for instead.",
  linkText = 'Go back to home',
  linkHref = '/',
  className,
}: ErrorContentProps) {
  return (
    <div
      className={cn(
        'w-full flex flex-col items-start sm:items-center text-left sm:text-center',
        className,
      )}
    >
      {/* Editorial Descriptive Copy */}
      <p className="max-w-xs sm:max-w-md md:max-w-lg font-sans text-xs sm:text-sm md:text-base leading-relaxed text-foreground select-none">
        {description}
      </p>

      {/* Interactive Back to Home Link */}
      <div className="mt-8 sm:mt-12 md:mt-14">
        <Link
          href={linkHref}
          className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-normal text-foreground hover:opacity-70 transition-opacity focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <span>{linkText}</span>
          <ArrowRight
            aria-hidden="true"
            className="size-3.5 sm:size-4 transition-transform duration-200 group-hover:translate-x-1"
          />
        </Link>
      </div>
    </div>
  );
}

export default ErrorContent;
