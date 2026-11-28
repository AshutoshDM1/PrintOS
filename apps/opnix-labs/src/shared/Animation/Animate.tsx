'use client';

import React from 'react';
import {
  motion,
  HTMLMotionProps,
  Variants,
  TargetAndTransition,
  VariantLabels,
  Easing,
} from 'motion/react';
import { cn } from '@/lib/utils';

export type AnimationDirection = 'up' | 'down' | 'left' | 'right' | 'none';

export interface AnimateProps extends HTMLMotionProps<'div'> {
  children?: React.ReactNode;
  /** Direction from which element translates in. Default: 'up' */
  direction?: AnimationDirection;
  /** Distance to translate in pixels. Default: 20 */
  distance?: number;
  /** Delay in seconds before animation begins. Default: 0 */
  delay?: number;
  /** Duration in seconds of the transition. Default: 0.5 */
  duration?: number;
  /** Easing curve or preset. Default: [0.21, 0.47, 0.32, 0.98] */
  ease?: Easing | Easing[];
  /** Whether to animate on viewport entry (whileInView) or on mount (animate). Default: true */
  inView?: boolean;
  /** Viewport trigger settings when inView is true. Default: { once: true, margin: '-50px' } */
  viewport?: {
    once?: boolean;
    amount?: number | 'some' | 'all';
    margin?: string;
  };
  /** Optional scale starting value (e.g. 0.95 for subtle zoom-in). Default: 1 */
  scale?: number;
  /** Optional blur filter starting value in px (e.g. 6). Default: 0 */
  blur?: number;
  /** Render as a specific HTML tag via motion (e.g. 'div', 'span', 'p', 'section'). Default: 'div' */
  as?: 'div' | 'span' | 'section' | 'article' | 'p' | 'ul' | 'li' | 'header' | 'footer';
  className?: string;
}

/**
 * Universal Animate / Fade-In Component with Viewport, Directional offsets, and Blur/Scale support.
 */
export function Animate({
  children,
  direction = 'up',
  distance = 20,
  delay = 0,
  duration = 0.5,
  ease = [0.21, 0.47, 0.32, 0.98],
  inView = true,
  viewport = { once: true, amount: 0.2 },
  scale = 1,
  blur = 0,
  as = 'div',
  className,
  ...props
}: AnimateProps) {
  const getOffset = () => {
    switch (direction) {
      case 'up':
        return { y: distance, x: 0 };
      case 'down':
        return { y: -distance, x: 0 };
      case 'left':
        return { x: distance, y: 0 };
      case 'right':
        return { x: -distance, y: 0 };
      case 'none':
      default:
        return { x: 0, y: 0 };
    }
  };

  const offset = getOffset();

  const initialProps: TargetAndTransition = {
    opacity: 0,
    ...offset,
    ...(scale !== 1 ? { scale } : {}),
    ...(blur > 0 ? { filter: `blur(${blur}px)` } : {}),
  };

  const targetProps: TargetAndTransition = {
    opacity: 1,
    x: 0,
    y: 0,
    ...(scale !== 1 ? { scale: 1 } : {}),
    ...(blur > 0 ? { filter: 'blur(0px)' } : {}),
  };

  const transitionProps = {
    duration,
    delay,
    ease,
  };

  const MotionComponent = motion[as] as React.ElementType;

  return (
    <MotionComponent
      initial={initialProps}
      {...(inView ? { whileInView: targetProps, viewport } : { animate: targetProps })}
      transition={transitionProps}
      className={cn(className)}
      {...props}
    >
      {children}
    </MotionComponent>
  );
}

export interface AnimateStaggerProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  /** Stagger interval in seconds between each child. Default: 0.1 */
  stagger?: number;
  /** Initial delay before stagger starts. Default: 0 */
  delayChildren?: number;
  /** Whether to trigger in viewport or on mount. Default: true */
  inView?: boolean;
  viewport?: {
    once?: boolean;
    amount?: number | 'some' | 'all';
    margin?: string;
  };
  as?: 'div' | 'ul' | 'section';
  className?: string;
}

const staggerContainerVariants = (stagger: number, delayChildren: number): Variants => ({
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: stagger,
      delayChildren,
    },
  },
});

/**
 * Container component for staggering child animations in grids, lists, or card groups.
 */
export function AnimateStagger({
  children,
  stagger = 0.1,
  delayChildren = 0,
  inView = true,
  viewport = { once: true, amount: 0.2 },
  as = 'div',
  className,
  ...props
}: AnimateStaggerProps) {
  const MotionComponent = motion[as] as React.ElementType;

  return (
    <MotionComponent
      variants={staggerContainerVariants(stagger, delayChildren)}
      initial="hidden"
      {...(inView ? { whileInView: 'show', viewport } : { animate: 'show' })}
      className={cn(className)}
      {...props}
    >
      {children}
    </MotionComponent>
  );
}

export interface AnimateStaggerItemProps extends HTMLMotionProps<'div'> {
  children?: React.ReactNode;
  direction?: AnimationDirection;
  distance?: number;
  duration?: number;
  ease?: Easing | Easing[];
  as?: 'div' | 'li' | 'span';
  className?: string;
}

/**
 * Child item to be used inside <AnimateStagger>.
 */
export function AnimateStaggerItem({
  children,
  direction = 'up',
  distance = 20,
  duration = 0.5,
  ease = [0.21, 0.47, 0.32, 0.98],
  as = 'div',
  className,
  ...props
}: AnimateStaggerItemProps) {
  const getOffset = () => {
    switch (direction) {
      case 'up':
        return { y: distance, x: 0 };
      case 'down':
        return { y: -distance, x: 0 };
      case 'left':
        return { x: distance, y: 0 };
      case 'right':
        return { x: -distance, y: 0 };
      case 'none':
      default:
        return { x: 0, y: 0 };
    }
  };

  const offset = getOffset();

  const itemVariants: Variants = {
    hidden: {
      opacity: 0,
      ...offset,
    },
    show: {
      opacity: 1,
      x: 0,
      y: 0,
      transition: {
        duration,
        ease,
      },
    },
  };

  const MotionComponent = motion[as] as React.ElementType;

  return (
    <MotionComponent variants={itemVariants} className={cn(className)} {...props}>
      {children}
    </MotionComponent>
  );
}

export const FadeIn = Animate;
export default Animate;
