import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface SectionProps {
  children?: ReactNode;
  className?: string;
}

export function Section({ children, className }: SectionProps) {
  return (
    <section
      className={cn('w-full max-w-7xl mx-auto min-w-0 space-y-6 overflow-x-clip px-2', className)}
    >
      {children}
    </section>
  );
}
