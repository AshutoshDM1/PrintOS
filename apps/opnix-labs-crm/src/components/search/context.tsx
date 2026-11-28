'use client';

import * as React from 'react';
import type { CommandMenuContextType } from './types';

const CommandMenuContext = React.createContext<CommandMenuContextType | undefined>(undefined);

export const CommandMenuProvider: React.FC<{
  children: React.ReactNode;
  value: string;
  setValue: (value: string) => void;
  selectedIndex: number;
  setSelectedIndex: React.Dispatch<React.SetStateAction<number>>;
  scrollType?: 'auto' | 'always' | 'scroll' | 'hover';
  scrollHideDelay?: number;
}> = ({
  children,
  value,
  setValue,
  selectedIndex,
  setSelectedIndex,
  scrollType,
  scrollHideDelay,
}) => {
  const [itemCount, setItemCount] = React.useState(0);

  return (
    <CommandMenuContext.Provider
      value={{
        value,
        setValue,
        selectedIndex,
        setSelectedIndex,
        scrollType,
        scrollHideDelay,
        itemCount,
        setItemCount,
      }}
    >
      {children}
    </CommandMenuContext.Provider>
  );
};

export const useCommandMenu = () => {
  const context = React.useContext(CommandMenuContext);
  if (!context) {
    throw new Error('useCommandMenu must be used within CommandMenuProvider');
  }
  return context;
};
