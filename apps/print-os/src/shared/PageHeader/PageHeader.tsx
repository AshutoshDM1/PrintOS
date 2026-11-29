import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Heading } from '../Heading/Heading';

export interface PageHeaderProps {
  title: string;
  description?: string;
  badge?: ReactNode;
  className?: string;
}

export function PageHeader({ title, description, badge, className }: PageHeaderProps) {
  return (
    <div
      className={cn(
        'mt-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between',
        className,
      )}
    >
      <div className="max-w-2xl">
        <Heading as="h1" className="text-2xl md:text-3xl tracking-tight">
          {title}
        </Heading>
        {description ? (
          <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
            {description}
          </p>
        ) : null}
      </div>

      {badge ? <div className="flex flex-wrap items-center gap-2 shrink-0">{badge}</div> : null}
    </div>
  );
}

export default PageHeader;
