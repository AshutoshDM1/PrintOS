'use client';

import * as React from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Sun02Icon, MoonIcon } from '@hugeicons/core-free-icons';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';
import { motion } from 'motion/react';

export interface ThemeToggleBtnProps {
  className?: string;
  variant?: 'outline' | 'ghost' | 'default' | 'secondary';
}

export function ThemeToggleBtn({ className, variant = 'outline' }: ThemeToggleBtnProps) {
  const { setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted ? resolvedTheme === 'dark' : false;

  return (
    <Button
      variant={variant}
      size="icon"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className={cn('cursor-pointer relative rounded-full size-8', className)}
      aria-label="Toggle theme"
    >
      <motion.div
        className="flex items-center justify-center"
        initial={false}
        animate={{
          scale: isDark ? 0 : 1,
          rotate: isDark ? -30 : 0,
        }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
      >
        <HugeiconsIcon icon={Sun02Icon} className="size-[1.1rem]" />
      </motion.div>
      <motion.div
        className="absolute flex items-center justify-center"
        initial={false}
        animate={{
          scale: isDark ? 1 : 0,
          rotate: isDark ? 0 : 30,
        }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
      >
        <HugeiconsIcon icon={MoonIcon} className="size-[1.1rem]" />
      </motion.div>
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}

export { ThemeToggleBtn as ThemeToggle };
export default ThemeToggleBtn;
