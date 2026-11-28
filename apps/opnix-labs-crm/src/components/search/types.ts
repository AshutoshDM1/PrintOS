import * as React from 'react';

export interface ModifierKey {
  key: string;
  symbol: string;
}

/** Utility to detect OS modifier key (Ctrl on Windows/Linux, ⌘ on macOS) */
export const getModifierKey = (): ModifierKey => {
  if (typeof navigator === 'undefined') return { key: 'Ctrl', symbol: 'Ctrl' };

  const isMac =
    navigator.platform?.toUpperCase().indexOf('MAC') >= 0 ||
    navigator.userAgent?.toUpperCase().indexOf('MAC') >= 0;

  return isMac ? { key: 'cmd', symbol: '⌘' } : { key: 'ctrl', symbol: 'Ctrl' };
};

export interface CommandMenuContextType {
  value: string;
  setValue: (value: string) => void;
  selectedIndex: number;
  setSelectedIndex: React.Dispatch<React.SetStateAction<number>>;
  scrollType?: 'auto' | 'always' | 'scroll' | 'hover';
  scrollHideDelay?: number;
  itemCount: number;
  setItemCount: React.Dispatch<React.SetStateAction<number>>;
}

export interface SearchComponentProps {
  className?: string;
  showText?: boolean;
  children?: React.ReactNode;
}

export interface SearchTriggerProps {
  className?: string;
  showText?: boolean;
  modifierKey: string;
  onClick: () => void;
}
