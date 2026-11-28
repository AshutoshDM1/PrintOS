'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

interface TableOfContentsProps {
  items: TocItem[];
  variant: 'mobile' | 'desktop';
}

export function TableOfContents({ items, variant }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? '');

  useEffect(() => {
    if (items.length === 0) return;
    setActiveId(items[0].id);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target.id) {
          setActiveId(visible.target.id);
        }
      },
      { rootMargin: '-96px 0px -65% 0px', threshold: 0.1 },
    );

    for (const item of items) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  if (variant === 'mobile') {
    return (
      <nav
        aria-label="Table of contents"
        className="mb-10 rounded-xl border border-border/60 bg-card/40 p-4 lg:hidden"
      >
        <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          On this page
        </p>
        <ul className="mt-3 space-y-2 text-sm">
          {items.map((item) => (
            <li key={item.id} className={cn(item.level === 3 && 'pl-3')}>
              <a
                href={`#${item.id}`}
                className="block text-muted-foreground transition-colors hover:text-foreground"
              >
                {item.text}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  return (
    <aside className="hidden lg:block">
      <nav aria-label="Table of contents" className="sticky top-24 border-l border-border/60 pl-4">
        <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          On this page
        </p>
        <ul className="mt-3 space-y-2 text-sm">
          {items.map((item) => {
            const isActive = activeId === item.id;
            return (
              <li key={item.id} className={cn(item.level === 3 && 'pl-3')}>
                <a
                  href={`#${item.id}`}
                  className={cn(
                    'block transition-colors',
                    isActive
                      ? 'font-medium text-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {item.text}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
