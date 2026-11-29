import type React from 'react';
import { cn } from '@/lib/utils';

export const SECTION_HEIGHT = {
  none: '',
  compact: 'py-8 sm:py-12',
  page: 'py-4 sm:py-6 min-h-[calc(100vh-4rem)]',
  relaxed: 'py-16 sm:py-24',
  hero: 'min-h-[calc(100vh-5.5rem)] py-20 sm:py-28',
} as const;

export type SectionHeight = keyof typeof SECTION_HEIGHT;

export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  children?: React.ReactNode;
  height?: SectionHeight;
  className?: string;
}

export function Section({ children, height = 'none', className, ...props }: SectionProps) {
  return (
    <section
      className={cn(
        'w-full max-w-7xl mx-auto px-6 sm:px-10 md:px-14 lg:px-20',
        SECTION_HEIGHT[height],
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
}

export default Section;
