'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export type ArrowDirection = 'up-right' | 'down-right' | 'up-left' | 'down-left';
export type ArrowPosition =
  'top' | 'bottom' | 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'right' | 'left';

export interface ArrowTextProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Text content or React node to display */
  text?: React.ReactNode;
  children?: React.ReactNode;
  /** Arrow direction / flip orientation */
  arrowDirection?: ArrowDirection;
  /** Placement of arrow relative to the text: "top" or "bottom" (with corner variants) */
  arrowPosition?: ArrowPosition;
  /** Arrow size in pixels (default: 32) */
  arrowSize?: number;
  /** Custom text class names */
  textClassName?: string;
  /** Custom arrow SVG class names */
  arrowClassName?: string;
  /** Animate arrow on hover (subtle wiggle/bounce in arrow direction) */
  animate?: boolean;
}

export const ArrowIcon: React.FC<{
  size?: number;
  className?: string;
  direction?: ArrowDirection;
}> = ({ size = 32, className, direction = 'up-right' }) => {
  const directionClasses = {
    'up-right': '',
    'down-right': 'scale-y-[-1]',
    'up-left': 'scale-x-[-1]',
    'down-left': 'scale-[-1]',
  }[direction];

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 31"
      fill="none"
      className={cn('shrink-0 transition-transform duration-300', directionClasses, className)}
      style={{ width: size, height: (size * 31) / 32 }}
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M27.933 3.426c.218.018.43.18.42.42-.01.21-.186.44-.42.42a24.734 24.734 0 0 0-8.242.68 26.07 26.07 0 0 0-3.922 1.337 25.717 25.717 0 0 0-3.667 1.97 23.484 23.484 0 0 0-3.274 2.537 24.172 24.172 0 0 0-2.754 3.014 25.55 25.55 0 0 0-2.252 3.506 24.685 24.685 0 0 0-1.633 3.765 25.822 25.822 0 0 0-1.099 4.543l-.03.218-.005.033-.004.03-.023.175A25.017 25.017 0 0 0 .84 29.2c.001.339.01.677.025 1.015.01.22-.2.43-.42.42a.429.429 0 0 1-.42-.42 25.585 25.585 0 0 1 1.06-8.437 26.292 26.292 0 0 1 3.69-7.615 25.21 25.21 0 0 1 6.023-6.04 26.186 26.186 0 0 1 7.645-3.704 25.76 25.76 0 0 1 8.473-1.06c.34.015.679.037 1.018.067Z"
      />
      <path
        fill="currentColor"
        d="M25.647.12c.168.163.343.317.525.463l.097.076a9.09 9.09 0 0 0 .38.275c.377.26.77.495 1.168.722.798.455 1.617.876 2.381 1.387.446.297.874.625 1.262.994.241.23.102.603-.186.702a56.01 56.01 0 0 0-3.338 1.274l-.074.03-.017.008a56.949 56.949 0 0 0-2.95 1.351c-.197.097-.464.06-.575-.15-.1-.19-.06-.471.15-.575a56.92 56.92 0 0 1 5.876-2.499l-.009-.006-.052-.042a8.97 8.97 0 0 0-.427-.307 17.025 17.025 0 0 0-1.171-.718c-.799-.454-1.617-.876-2.38-1.39A9.16 9.16 0 0 1 25.053.714c-.158-.153-.165-.442 0-.594a.428.428 0 0 1 .594 0Z"
      />
    </svg>
  );
};

export function ArrowText({
  text,
  children,
  arrowDirection,
  arrowPosition = 'top',
  arrowSize = 32,
  className,
  textClassName,
  arrowClassName,
  animate = true,
  ...props
}: ArrowTextProps) {
  const content = text ?? children ?? 'Give a Star';

  const isBottom =
    arrowPosition === 'bottom' ||
    arrowPosition === 'bottom-right' ||
    arrowPosition === 'bottom-left' ||
    (!arrowPosition && (arrowDirection === 'down-right' || arrowDirection === 'down-left'));

  const isLeft =
    arrowPosition === 'top-left' ||
    arrowPosition === 'bottom-left' ||
    arrowPosition === 'left' ||
    arrowDirection === 'up-left' ||
    arrowDirection === 'down-left';

  const resolvedDirection: ArrowDirection =
    arrowDirection ??
    (isBottom ? (isLeft ? 'down-left' : 'down-right') : isLeft ? 'up-left' : 'up-right');

  const hoverClasses = animate
    ? isBottom
      ? isLeft
        ? 'group-hover:translate-y-0.5 group-hover:-translate-x-0.5'
        : 'group-hover:translate-y-0.5 group-hover:translate-x-0.5'
      : isLeft
        ? 'group-hover:-translate-y-0.5 group-hover:-translate-x-0.5'
        : 'group-hover:-translate-y-0.5 group-hover:translate-x-0.5'
    : '';

  return (
    <div
      className={cn(
        'inline-flex flex-col text-foreground select-none group',
        isLeft ? 'items-start' : 'items-end',
        isBottom ? 'gap-1' : 'gap-0.5',
        className,
      )}
      {...props}
    >
      {!isBottom && (
        <ArrowIcon
          size={arrowSize}
          direction={resolvedDirection}
          className={cn('transition-transform duration-200', hoverClasses, arrowClassName)}
        />
      )}

      <span
        className={cn(
          'font-caveat text-xl sm:text-2xl font-medium tracking-wide text-nowrap leading-none',
          textClassName,
        )}
      >
        {content}
      </span>

      {isBottom && (
        <ArrowIcon
          size={arrowSize}
          direction={resolvedDirection}
          className={cn('transition-transform duration-200', hoverClasses, arrowClassName)}
        />
      )}
    </div>
  );
}

export default ArrowText;
