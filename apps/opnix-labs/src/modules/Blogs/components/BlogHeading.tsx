import { cn } from '@/lib/utils';

export interface BlogHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  className?: string;
}

export function BlogHeading({ eyebrow, title, description, className }: BlogHeadingProps) {
  return (
    <div className={cn('space-y-2', className)}>
      {eyebrow ? (
        <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="font-heading text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
        {title}
      </h1>
      {description ? (
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">{description}</p>
      ) : null}
    </div>
  );
}
