'use client';

import React from 'react';
import Image from 'next/image';
import { Rocket, Sparkles, Layers, TrendingUp, ShieldCheck, X, LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ComparisonItem {
  text: string;
  icon?: LucideIcon;
}

export interface ComparisonCardProps {
  withTitle?: string;
  withFeatures?: ComparisonItem[];
  withoutTitle?: string;
  withoutFeatures?: ComparisonItem[];
  imageSrc?: string;
  className?: string;
}

export const defaultWithFeatures: ComparisonItem[] = [
  { text: 'Full-Stack + AI Under One Roof', icon: Sparkles },
  { text: 'Bespoke UI & Brand Presence', icon: Layers },
  { text: '90+ Lighthouse & Built-In SEO', icon: TrendingUp },
  { text: 'DevOps Automated Fast Shipping', icon: Rocket },
  { text: 'Fixed Scope & Direct Ownership', icon: ShieldCheck },
];

export const defaultWithoutFeatures: ComparisonItem[] = [
  { text: 'Juggling 4 Different Freelancers', icon: X },
  { text: 'Generic Cookie-Cutter Templates', icon: X },
  { text: 'Slow Page Speeds & Ignored SEO', icon: X },
  { text: 'Clunky Builds & Fragile Deployments', icon: X },
  { text: 'Hidden Fees & Endless Delays', icon: X },
];

export function ComparisonCard({
  withTitle = 'With OpnixLabs',
  withFeatures = defaultWithFeatures,
  withoutTitle = 'Without OpnixLabs',
  withoutFeatures = defaultWithoutFeatures,
  imageSrc = '/home/why-choose/image.webp',
  className,
}: ComparisonCardProps) {
  return (
    <div
      className={cn(
        'relative w-full rounded-3xl border border-neutral-800/80 bg-[#121214] overflow-hidden grid grid-cols-1 md:grid-cols-2 shadow-2xl',
        className,
      )}
    >
      {/* Left Column ("Without OpnixLabs") */}
      <div className="relative p-8 sm:p-10 md:p-12 flex flex-col justify-between gap-8 sm:gap-10 bg-[#121214] min-h-95 sm:min-h-110">
        {/* Foreground Title */}
        <div>
          <h3 className="font-serif italic text-2xl sm:text-3xl text-neutral-200 font-normal tracking-tight">
            {withoutTitle}
          </h3>
        </div>

        {/* Negative Feature List */}
        <ul className="flex flex-col gap-4 sm:gap-5">
          {withoutFeatures.map((item, index) => (
            <li
              key={index}
              className="flex items-center gap-3 sm:gap-3.5 text-sm sm:text-base font-normal text-neutral-400 tracking-tight"
            >
              <span className="flex size-6 items-center justify-center shrink-0">
                <X className="size-4 text-neutral-500 stroke-[2.5]" />
              </span>
              <span>{item.text}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Floating Center "VS" Badge on Desktop */}
      <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 items-center justify-center">
        <span className="rounded-full bg-white text-neutral-900 font-bold text-xs uppercase px-3.5 py-1.5 shadow-xl ring-4 ring-[#121214] select-none tracking-wider">
          VS
        </span>
      </div>

      {/* Mobile VS divider */}
      <div className="flex md:hidden items-center justify-center -my-3 z-20">
        <span className="rounded-full bg-white text-neutral-900 font-bold text-xs uppercase px-3 py-1 shadow-lg ring-4 ring-[#121214] select-none">
          VS
        </span>
      </div>

      {/* Right Column ("With OpnixLabs") */}
      <div className="relative p-8 sm:p-10 md:p-12 flex flex-col justify-between gap-8 sm:gap-10 overflow-hidden min-h-95 sm:min-h-110">
        {/* Background Image with Ambient Glow */}
        <div className="absolute inset-0 z-0 select-none">
          <Image
            src={imageSrc}
            alt={withTitle}
            fill
            className="object-cover object-center opacity-75"
          />
          {/* Ambient tint overlay */}
          <div className="absolute inset-0 bg-linear-to-l from-teal-950/50 via-emerald-950/40 to-neutral-950/80 backdrop-blur-[1px]" />
          <div className="absolute inset-0 bg-radial-[at_100%_0%] from-cyan-500/15 via-transparent to-black/60" />
        </div>

        {/* Foreground Title */}
        <div className="relative z-10">
          <h3 className="font-serif italic text-2xl sm:text-3xl text-white font-normal tracking-tight">
            {withTitle}
          </h3>
        </div>

        {/* Positive Feature List */}
        <ul className="relative z-10 flex flex-col gap-4 sm:gap-5">
          {withFeatures.map((item, index) => {
            const Icon = item.icon ?? Rocket;
            return (
              <li
                key={index}
                className="flex items-center gap-3 sm:gap-3.5 text-sm sm:text-base font-medium text-white tracking-tight"
              >
                <span className="flex size-6 items-center justify-center shrink-0">
                  <Icon className="size-4.5 text-white" strokeWidth={2.2} />
                </span>
                <span>{item.text}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export default ComparisonCard;
