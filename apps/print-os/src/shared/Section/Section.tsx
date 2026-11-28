import React from 'react';
import { cn } from '@/lib/utils';

export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  children?: React.ReactNode;
  className?: string;
}

export function Section({ children, className, ...props }: SectionProps) {
  return (
    <section
      className={cn('w-full max-w-7xl mx-auto px-6 sm:px-10 md:px-14 lg:px-20', className)}
      {...props}
    >
      {children}
    </section>
  );
}

export default Section;
