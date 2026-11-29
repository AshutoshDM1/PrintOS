'use client';

import React from 'react';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { ErrorHeader } from './components/ErrorHeader';
import { ErrorContent } from './components/ErrorContent';

export interface ErrorProps {
  title?: string;
  description?: string;
  linkText?: string;
  linkHref?: string;
  className?: string;
}

export function Error({
  title = 'PAGE NOT FOUND',
  description = "Looks like this page took a wrong turn somewhere. Don't worry though - let's get you back on track and find what you're looking for instead.",
  linkText = 'Go back to home',
  linkHref = '/',
  className,
}: ErrorProps) {
  return (
    <div
      className={cn(
        'relative min-h-screen w-full bg-background text-foreground flex flex-col justify-center selection:bg-neutral-800 selection:text-white',
        className,
      )}
    >
      <main className="flex-1 flex flex-col justify-center w-full py-12 sm:py-20 md:py-24">
        {/* Top Display Headline Area */}
        <div className="w-full px-6 sm:px-12 md:px-16 pb-8 sm:pb-12 md:pb-16 flex flex-col items-start sm:items-center">
          <ErrorHeader title={title} />
        </div>

        {/* Edge-to-Edge Divider Line with shadcn theme separator */}
        <Separator className="w-full bg-border" />

        {/* Bottom Editorial Content Area */}
        <div className="w-full px-6 sm:px-12 md:px-16 pt-8 sm:pt-12 md:pt-14 flex flex-col items-start sm:items-center">
          <ErrorContent description={description} linkText={linkText} linkHref={linkHref} />
        </div>
      </main>
    </div>
  );
}

export default Error;
