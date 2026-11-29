'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { cn } from '@/lib/utils';

const PatternWaves = dynamic(() => import('@/components/PatternWaves'), {
  ssr: false,
});

interface HeroBackgroundProps {
  className?: string;
  children?: React.ReactNode;
}

export function HeroBackground({ className, children }: HeroBackgroundProps) {
  return (
    <div className={cn('relative min-h-screen w-full overflow-hidden bg-background', className)}>
      {/* Interactive WebGL Pattern Waves Background pinned to bottom */}
      <div className="absolute inset-x-0 bottom-0 h-[45vh] sm:h-[50vh] md:h-[55vh] lg:h-[40vh] select-none overflow-hidden pointer-events-none">
        <div className="relative size-full mask-[linear-gradient(to_bottom,transparent_0%,black_30%,black_100%)] pointer-events-auto ">
          <PatternWaves
            preset="silk"
            color="#106984"
            backgroundColor="#120f17"
            fade="none"
            interactive={false}
            cursorSize={40}
            cursorStrength={0.45}
            pattern="dot"
            wave="ripple"
            spacing={9}
            markSize={0.9}
            depth={0.2}
            light={0}
            shine={0.25}
            contrast={0.8}
            speed={0.35}
            scale={1}
            direction={270}
            opacity={1}
            fadeSize={0.75}
            characters=".:-=+*#%@"
            intro
            paused={false}
            className="size-full pointer-events-none"
          />

          {/* Top smooth blending gradient */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-32 sm:h-44 bg-linear-to-b from-background via-background/70 to-transparent" />
        </div>
      </div>

      {/* Content wrapper */}
      <div className="relative z-10 flex min-h-screen flex-col w-full pointer-events-none">
        {children}
      </div>
    </div>
  );
}

export default HeroBackground;
