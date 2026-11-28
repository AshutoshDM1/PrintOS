import React from 'react';
import { cn } from '@/lib/utils';

export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  children?: React.ReactNode;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
}

export function Heading({ children, className, as: Component = 'h2', ...props }: HeadingProps) {
  return (
    <Component
      className={cn(
        'font-heading text-3xl sm:text-4xl md:text-5xl text-foreground leading-[1.1]',
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  );
}

export default Heading;
