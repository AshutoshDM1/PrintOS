'use client';

import { MagnifyingGlassIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import type { SearchTriggerProps } from './types';

export function SearchTrigger({
  className,
  showText = true,
  modifierKey,
  onClick,
}: SearchTriggerProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group inline-flex items-center gap-2 px-2.5 py-1.5 rounded-sm text-xs',
        'text-foreground bg-muted/35 hover:bg-muted/65 transition-colors border border-border/60 hover:border-border cursor-pointer select-none',
        className,
      )}
      title={`Search (${modifierKey} + K)`}
      aria-label="Open search dialog"
    >
      <MagnifyingGlassIcon
        size={13}
        weight="bold"
        className="shrink-0 text-muted-foreground/70 group-hover:text-foreground transition-colors"
      />
      {showText && (
        <span className="hidden md:inline-block text-xs text-muted-foreground mr-0.5">Search</span>
      )}
      <span className="inline-flex items-center gap-1 select-none pointer-events-none">
        <kbd className="inline-flex h-5 min-w-4 items-center justify-center rounded-[4px] dark:bg-zinc-800/90 border border-border/60 dark:border-border/40 px-1.5 font-sans text-[9px] font-medium text-muted-foreground">
          {modifierKey}
        </kbd>
        <kbd className="inline-flex h-5 min-w-4 items-center justify-center rounded-[4px] dark:bg-zinc-800/90 border border-border/60 dark:border-border/40 px-1.5 font-sans text-[9px] font-medium text-muted-foreground">
          K
        </kbd>
      </span>
    </button>
  );
}

export default SearchTrigger;
