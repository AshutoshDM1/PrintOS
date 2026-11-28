import React from 'react';
import { SectionBadge } from '@/shared/SectionBadge/SectionBadge';
import { Marquee } from '@/shared/Marquee/Marquee';
import {
  VercelLogo,
  CursorLogo,
  OpenAILogo,
  VercelAiSdkLogo,
  ReactIcon,
  NextjsIcon,
  TailwindIcon,
  DockerIcon,
} from '@/shared/Icons/Icons';

interface TechTool {
  name: string;
  icon?: React.ReactNode;
  logo?: React.ReactNode;
}

const techTools: TechTool[] = [
  {
    name: 'Vercel',
    logo: <VercelLogo className="h-4 sm:h-4 w-auto" />,
  },
  {
    name: 'Cursor',
    logo: <CursorLogo className="h-5 sm:h-5.5 w-auto" />,
  },
  {
    name: 'OpenAI',
    logo: <OpenAILogo className="h-4 sm:h-6 w-auto" />,
  },
  {
    name: 'Vercel AI SDK',
    logo: <VercelAiSdkLogo className="h-3.5 sm:h-4 w-auto" />,
  },
  {
    name: 'Next.js',
    icon: <NextjsIcon className="size-5" />,
  },
  {
    name: 'React',
    icon: <ReactIcon className="size-5" />,
  },
  {
    name: 'Tailwind CSS',
    icon: <TailwindIcon className="size-5" />,
  },
  {
    name: 'Docker',
    icon: <DockerIcon className="size-5" />,
  },
];

export function TechStack() {
  return (
    <section id="tech-stack" className="w-full py-10 sm:py-14">
      <div className="w-full max-w-7xl mx-auto px-6 sm:px-10 md:px-14 lg:px-20 flex flex-col items-center gap-6">
        <SectionBadge
          text="Technologies powering our builds"
          textClassName="text-base sm:text-lg text-neutral-400/90 font-normal"
        />

        <div className="w-full relative mask-[linear-gradient(to_right,transparent,black_15%,black_85%,transparent)] overflow-hidden">
          <Marquee gap="3.5rem">
            {techTools.map((tool) => (
              <div
                key={tool.name}
                className="flex items-center text-neutral-400 hover:text-white transition-colors duration-200 select-none group shrink-0"
              >
                {tool.logo ? (
                  <div className="flex h-5 items-center justify-center shrink-0 opacity-75 group-hover:opacity-100 transition-opacity">
                    {tool.logo}
                  </div>
                ) : (
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-5 items-center justify-center shrink-0 opacity-75 group-hover:opacity-100 transition-opacity">
                      {tool.icon}
                    </span>
                    <span className="text-sm sm:text-base font-medium tracking-tight whitespace-nowrap">
                      {tool.name}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </Marquee>
        </div>
      </div>
    </section>
  );
}

export default TechStack;
