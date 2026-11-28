'use client';

import * as React from 'react';
import Link from 'next/link';
import { analytics } from '@/lib/analytics';
import { cn } from '@/lib/utils';

export interface BrandButtonProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  'onClick'
> {
  href?: string;
  onClick?: (event: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => void;
  isExternal?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  xs: 'h-6 gap-1 rounded-md px-2 text-xs [&_svg:not([class*="size-"])]:size-3',
  sm: 'h-8 gap-1.5 rounded-md px-3 text-xs [&_svg:not([class*="size-"])]:size-3.5',
  md: 'h-10 gap-2 rounded-xl px-5 text-sm [&_svg:not([class*="size-"])]:size-4',
  lg: 'h-11 gap-2.5 rounded-lg px-5 text-base [&_svg:not([class*="size-"])]:size-5',
};

export const BrandButton = React.forwardRef<HTMLButtonElement, BrandButtonProps>(
  (
    {
      className,
      children,
      href,
      isExternal,
      icon,
      iconPosition = 'right',
      size = 'md',
      type = 'button',
      disabled,
      onClick,
      ...props
    },
    ref,
  ) => {
    const baseClasses = cn(
      'group/button inline-flex shrink-0 items-center justify-center bg-clip-padding font-medium whitespace-nowrap outline-none select-none cursor-pointer',
      'bg-linear-to-b from-neutral-800 to-neutral-900 text-white',
      'shadow-[inset_0_0_0_1px_rgba(0,0,0,1),inset_0_2px_0_0_rgba(255,255,255,0.3),0_2px_4px_0_rgba(0,0,0,0.1),0px_4px_8px_0_rgba(0,0,0,0.05)]',
      'hover:brightness-110 active:translate-y-px transition-all duration-150',
      'focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50',
      'disabled:pointer-events-none disabled:opacity-50',
      '[&_svg]:pointer-events-none [&_svg]:shrink-0',
      sizeClasses[size],
      className,
    );

    const content = (
      <>
        {icon && iconPosition === 'left' && icon}
        {children}
        {icon && iconPosition === 'right' && icon}
      </>
    );

    if (href) {
      const external = isExternal ?? href.startsWith('http');
      const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
        if (href === 'https://cal.com/opnixlabs') {
          analytics.trackCallBooking();
        }
        onClick?.(event);
      };

      return (
        <Link
          href={href}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener noreferrer' : undefined}
          className={baseClasses}
          onClick={handleClick}
        >
          {content}
        </Link>
      );
    }

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        className={baseClasses}
        onClick={onClick}
        {...props}
      >
        {content}
      </button>
    );
  },
);

BrandButton.displayName = 'BrandButton';

export default BrandButton;
