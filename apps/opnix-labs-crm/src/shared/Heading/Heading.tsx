import { cn } from 'cn';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';

export interface HeadingProps {
  title: string;
  description?: string;
  badge?: ReactNode;
  className?: string;
}

export function Heading({ title, description, badge, className }: HeadingProps) {
  const renderedBadge =
    typeof badge === 'string' || typeof badge === 'number' ? (
      <Badge
        variant="secondary"
        className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium tabular-nums text-white"
      >
        {badge}
      </Badge>
    ) : (
      badge
    );

  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex flex-wrap items-center gap-2.5">
        <h1 className="font-heading text-2xl tracking-tight text-foreground ">{title}</h1>
        {renderedBadge}
      </div>
      {description ? <p className="text-base text-muted-foreground">{description}</p> : null}
    </div>
  );
}
