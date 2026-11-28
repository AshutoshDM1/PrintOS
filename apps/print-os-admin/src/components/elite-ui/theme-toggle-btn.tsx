import { MoonIcon, Sun02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { motion } from 'motion/react';
import { useTheme } from '@/components/theme-provider';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface ThemeToggleBtnProps {
  className?: string;
  variant?: 'outline' | 'ghost' | 'default' | 'secondary';
}

export function ThemeToggleBtn({ className, variant = 'outline' }: ThemeToggleBtnProps) {
  const { setTheme, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <Button
      variant={variant}
      size="icon"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className={cn(
        'cursor-pointer bg-primary text-secondary-foreground hover:text-secondary-foreground hover:bg-bg-primary dark:bg-primary dark:hover:bg-primary relative rounded-full size-8 border-none dark:border-none',
        className,
      )}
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
