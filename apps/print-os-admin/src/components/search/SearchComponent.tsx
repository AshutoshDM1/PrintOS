'use client';

import * as React from 'react';
import { AnimatePresence } from 'motion/react';
import { getModifierKey, type SearchComponentProps } from './types';
import { SearchTrigger } from './SearchTrigger';
import {
  CommandMenu,
  CommandMenuContent,
  CommandMenuInput,
  CommandMenuList,
  CommandMenuEmpty,
} from './CommandPrimitives';
import { SearchItems } from './SearchItems';

export function SearchComponent({ className, showText = true, children }: SearchComponentProps) {
  const [open, setOpen] = React.useState(false);
  const [modifierKey, setModifierKey] = React.useState('Ctrl');

  React.useEffect(() => {
    setModifierKey(getModifierKey().symbol);
  }, []);

  React.useEffect(() => {
    if (open) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [open]);

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const runCommand = React.useCallback((command: () => void) => {
    setOpen(false);
    command();
  }, []);

  return (
    <>
      {/* Search Trigger Button */}
      <SearchTrigger
        className={className}
        showText={showText}
        modifierKey={modifierKey}
        onClick={() => setOpen(true)}
      />

      {/* Command Palette Dialog with Smooth Motion Animation */}
      <AnimatePresence>
        {open && (
          <CommandMenu open={open} onOpenChange={setOpen}>
            <CommandMenuContent>
              <CommandMenuInput placeholder="Type a command or search..." />
              <CommandMenuList maxHeight="340px">
                <CommandMenuEmpty>No results found.</CommandMenuEmpty>
                {children ?? <SearchItems runCommand={runCommand} />}
              </CommandMenuList>
            </CommandMenuContent>
          </CommandMenu>
        )}
      </AnimatePresence>
    </>
  );
}

export default SearchComponent;

// Re-export modular primitives and utilities
export * from './types';
export * from './context';
export * from './CommandPrimitives';
export * from './SearchTrigger';
export * from './SearchItems';
