'use client';

import * as React from 'react';
import { Dialog as DialogPrimitive, VisuallyHidden } from 'radix-ui';
import { motion } from 'motion/react';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCommandMenu, CommandMenuProvider } from './context';
import { getModifierKey } from './types';

export const CommandMenu = DialogPrimitive.Root;
export const CommandMenuTrigger = DialogPrimitive.Trigger;
export const CommandMenuPortal = DialogPrimitive.Portal;
export const CommandMenuClose = DialogPrimitive.Close;

export const CommandMenuTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn('text-lg font-semibold leading-none tracking-tight text-foreground', className)}
    {...props}
  />
));
CommandMenuTitle.displayName = 'CommandMenuTitle';

export const CommandMenuDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn('text-sm text-muted-foreground', className)}
    {...props}
  />
));
CommandMenuDescription.displayName = 'CommandMenuDescription';

export const CommandMenuOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      'fixed inset-0 z-50 bg-black/60 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
      className,
    )}
    {...props}
  />
));
CommandMenuOverlay.displayName = 'CommandMenuOverlay';

export const CommandMenuContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
    showShortcut?: boolean;
    scrollType?: 'auto' | 'always' | 'scroll' | 'hover';
    scrollHideDelay?: number;
  }
>(
  (
    {
      className,
      children,
      showShortcut = true,
      scrollType = 'auto',
      scrollHideDelay = 600,
      ...props
    },
    ref,
  ) => {
    const [value, setValue] = React.useState('');
    const [selectedIndex, setSelectedIndex] = React.useState(0);

    return (
      <CommandMenuPortal>
        <CommandMenuOverlay />
        <DialogPrimitive.Content ref={ref} asChild {...props}>
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -16 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            data-lenis-prevent
            className={cn(
              'fixed left-[50%] top-[30%] z-50 w-[95%] max-w-xl translate-x-[-50%] translate-y-[-30%]',
              'bg-popover text-popover-foreground border border-border rounded-xl shadow-2xl',
              'overflow-hidden focus:outline-none flex flex-col',
              className,
            )}
          >
            <CommandMenuProvider
              value={value}
              setValue={setValue}
              selectedIndex={selectedIndex}
              setSelectedIndex={setSelectedIndex}
              scrollType={scrollType}
              scrollHideDelay={scrollHideDelay}
            >
              <VisuallyHidden.Root>
                <CommandMenuTitle>Command Menu</CommandMenuTitle>
                <CommandMenuDescription>Search commands, pages, and themes</CommandMenuDescription>
              </VisuallyHidden.Root>

              {children}

              <CommandMenuClose className="absolute right-3 top-3.5 rounded-md p-1 text-muted-foreground hover:text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring transition-colors">
                <X size={15} />
                <span className="sr-only">Close</span>
              </CommandMenuClose>

              {showShortcut && (
                <div className="absolute right-10 top-3.5 flex items-center justify-center gap-1 select-none pointer-events-none">
                  <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-[4px] bg-background dark:bg-zinc-800/90 border border-border/60 dark:border-border/40 px-1.5 font-sans text-[10px] font-medium text-muted-foreground shadow-2xs">
                    {getModifierKey().symbol}
                  </kbd>
                  <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-[4px] bg-background dark:bg-zinc-800/90 border border-border/60 dark:border-border/40 px-1.5 font-sans text-[10px] font-medium text-muted-foreground shadow-2xs">
                    K
                  </kbd>
                </div>
              )}
            </CommandMenuProvider>
          </motion.div>
        </DialogPrimitive.Content>
      </CommandMenuPortal>
    );
  },
);
CommandMenuContent.displayName = 'CommandMenuContent';

export const CommandMenuInput = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & {
    placeholder?: string;
  }
>(({ className, placeholder = 'Type a command or search...', ...props }, ref) => {
  const { value, setValue, setSelectedIndex } = useCommandMenu();

  return (
    <div className="flex items-center border-b border-border px-3.5 py-0">
      <Search className="mr-3 h-4 w-4 shrink-0 text-muted-foreground" />
      <input
        ref={ref}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setSelectedIndex(0);
        }}
        className={cn(
          'flex h-12 w-full rounded-none border-0 bg-transparent py-3 pr-16 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
        placeholder={placeholder}
        autoFocus
        {...props}
      />
    </div>
  );
});
CommandMenuInput.displayName = 'CommandMenuInput';

export const CommandMenuList = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    maxHeight?: string;
  }
>(({ className, children, maxHeight = '360px', ...props }, ref) => {
  const { selectedIndex, setSelectedIndex, setItemCount, value } = useCommandMenu();

  // Keyboard navigation & Enter selection
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const items = Array.from(document.querySelectorAll<HTMLElement>('[data-command-item]'));
      if (items.length === 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => {
          const next = prev < items.length - 1 ? prev + 1 : 0;
          items[next]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          return next;
        });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev: number) => {
          const next = prev > 0 ? prev - 1 : items.length - 1;
          items[next]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          return next;
        });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const activeItem = items[selectedIndex];
        if (activeItem) {
          activeItem.click();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, setSelectedIndex]);

  // Track visible items count
  React.useEffect(() => {
    const timer = setTimeout(() => {
      const items = document.querySelectorAll('[data-command-item]');
      setItemCount(items.length);
    }, 0);
    return () => clearTimeout(timer);
  }, [value, setItemCount]);

  return (
    <div ref={ref} className="p-1 min-h-0 flex-1 overflow-hidden" data-lenis-prevent {...props}>
      <ScrollArea
        className={cn('w-full max-h-[360px]', className)}
        style={{ maxHeight }}
        data-lenis-prevent
      >
        <div className="space-y-1 p-1" data-lenis-prevent>
          {children}
        </div>
      </ScrollArea>
    </div>
  );
});
CommandMenuList.displayName = 'CommandMenuList';

export const CommandMenuGroup = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    heading?: string;
  }
>(({ className, children, heading, ...props }, ref) => {
  const groupRef = React.useRef<HTMLDivElement | null>(null);
  const [hasVisibleItems, setHasVisibleItems] = React.useState(true);
  const { value } = useCommandMenu();

  React.useEffect(() => {
    if (groupRef.current) {
      const items = groupRef.current.querySelectorAll('[data-command-item]');
      setHasVisibleItems(items.length > 0);
    }
  }, [value, children]);

  if (!hasVisibleItems) return null;

  return (
    <div
      ref={(node) => {
        groupRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }}
      className={cn('px-1 py-1', className)}
      {...props}
    >
      {heading && (
        <div className="px-2 py-1.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
          {heading}
        </div>
      )}
      {children}
    </div>
  );
});
CommandMenuGroup.displayName = 'CommandMenuGroup';

export const CommandMenuItem = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    onSelect?: () => void;
    disabled?: boolean;
    shortcut?: string;
    icon?: React.ReactNode;
    value?: string;
  }
>(
  (
    { className, children, onSelect, disabled = false, shortcut, icon, value: itemValue, ...props },
    ref,
  ) => {
    const itemRef = React.useRef<HTMLDivElement | null>(null);
    const { value: searchQuery, selectedIndex, setSelectedIndex } = useCommandMenu();

    const isVisible = React.useMemo(() => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      const text = (itemValue || (typeof children === 'string' ? children : '')).toLowerCase();
      return text.includes(q);
    }, [searchQuery, itemValue, children]);

    const [isCurrentSelected, setIsCurrentSelected] = React.useState(false);

    React.useEffect(() => {
      if (!itemRef.current || !isVisible) {
        setIsCurrentSelected(false);
        return;
      }
      const items = Array.from(document.querySelectorAll('[data-command-item]'));
      const myIndex = items.indexOf(itemRef.current);
      setIsCurrentSelected(myIndex === selectedIndex);
    }, [selectedIndex, isVisible]);

    const handleSelect = React.useCallback(() => {
      if (!disabled && onSelect) {
        onSelect();
      }
    }, [disabled, onSelect]);

    if (!isVisible) return null;

    return (
      <div
        ref={(node) => {
          itemRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        data-command-item
        className={cn(
          'relative flex cursor-pointer select-none items-center rounded-lg px-2.5 py-2 text-xs md:text-sm outline-none transition-colors gap-2.5',
          'hover:bg-accent hover:text-accent-foreground',
          isCurrentSelected && 'bg-accent text-accent-foreground',
          disabled && 'pointer-events-none opacity-50',
          className,
        )}
        onClick={handleSelect}
        onMouseEnter={(e) => {
          const items = Array.from(document.querySelectorAll('[data-command-item]'));
          const idx = items.indexOf(e.currentTarget);
          if (idx !== -1) setSelectedIndex(idx);
        }}
        {...props}
      >
        {icon && (
          <div className="size-4 shrink-0 flex items-center justify-center text-muted-foreground">
            {icon}
          </div>
        )}

        <div className="flex-1 min-w-0 flex items-center justify-between gap-2">{children}</div>

        {shortcut && (
          <div className="ml-auto flex items-center gap-1 shrink-0">
            <kbd className="pointer-events-none font-mono text-[10px] text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded border border-border/40">
              {shortcut}
            </kbd>
          </div>
        )}
      </div>
    );
  },
);
CommandMenuItem.displayName = 'CommandMenuItem';

export const CommandMenuSeparator = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('-mx-1 my-1 h-px bg-border/60', className)} {...props} />
));
CommandMenuSeparator.displayName = 'CommandMenuSeparator';

export const CommandMenuEmpty = ({
  children = 'No results found.',
}: {
  children?: React.ReactNode;
}) => {
  const { itemCount } = useCommandMenu();
  if (itemCount > 0) return null;

  return <div className="py-8 text-center text-xs text-muted-foreground font-mono">{children}</div>;
};
