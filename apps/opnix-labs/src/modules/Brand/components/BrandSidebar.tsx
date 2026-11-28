'use client';

import { useEffect, useState } from 'react';
import { analytics } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import { Layers, Type, Sparkles, Download, Check, Loader2 } from 'lucide-react';
import { downloadBrandAssetsZip } from '@/shared/utils/downloadBrandKit';

const sections = [
  { id: 'overview', label: 'Overview', number: '01', icon: Layers },
  { id: 'logos', label: 'Logos & Marks', number: '02', icon: Layers },
  { id: 'typography', label: 'Typography', number: '03', icon: Type },
  { id: 'atmosphere', label: 'Atmosphere & Imagery', number: '04', icon: Sparkles },
];

export interface BrandSidebarProps {
  className?: string;
}

export function BrandSidebar({ className }: BrandSidebarProps) {
  const [activeSection, setActiveSection] = useState('overview');
  const [isDownloading, setIsDownloading] = useState(false);
  const [isDownloaded, setIsDownloaded] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 140;

      for (const section of sections) {
        const element = document.getElementById(section.id);
        if (element) {
          const top = element.offsetTop;
          const height = element.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section.id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 90;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
  };

  const handleDownloadAssets = async () => {
    if (isDownloading) return;
    try {
      setIsDownloading(true);
      await downloadBrandAssetsZip();
      analytics.trackBrandKitDownloaded('brand_sidebar');
      setIsDownloaded(true);
      setTimeout(() => setIsDownloaded(false), 2500);
    } catch (err) {
      console.error('Failed to download brand assets zip:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <aside
      className={cn(
        'w-full lg:w-64 shrink-0 lg:sticky lg:top-28 h-fit flex flex-col gap-6',
        className,
      )}
    >
      {/* Brand Navigation Header */}
      <div className="flex flex-col gap-1">
        <span className="text-xs font-mono uppercase tracking-widest text-neutral-400">
          Brand Book
        </span>
        <h2 className="text-sm font-semibold text-white tracking-tight">Guidelines & Assets</h2>
      </div>

      {/* Nav List */}
      <nav className="flex flex-col gap-1 border-l border-neutral-800/80 pl-3">
        {sections.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollTo(item.id)}
              className={cn(
                'group flex items-center justify-between text-left py-2 px-2.5 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer',
                isActive
                  ? 'bg-neutral-800/80 text-white font-semibold shadow-xs'
                  : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/50',
              )}
            >
              <span className="truncate">{item.label}</span>
              <span
                className={cn(
                  'text-[10px] font-mono transition-colors',
                  isActive ? 'text-neutral-300' : 'text-neutral-600 group-hover:text-neutral-400',
                )}
              >
                {item.number}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Quick Download Kit Card */}
      <div className="p-4 rounded-xl bg-neutral-950/70 border border-neutral-800/80 flex flex-col gap-2.5 shadow-sm">
        <div className="flex items-center gap-2 text-white text-xs font-medium">
          <Download className="size-3.5 text-neutral-400" />
          <span>Brand Assets Kit</span>
        </div>
        <p className="text-[11px] text-neutral-400 leading-relaxed">
          Vector logos, marks, and high-res atmosphere textures in one package.
        </p>
        <button
          type="button"
          onClick={handleDownloadAssets}
          disabled={isDownloading}
          className="mt-1 flex items-center justify-center gap-1.5 w-full py-1.5 px-3 rounded-lg text-xs font-medium bg-white text-neutral-950 hover:bg-neutral-200 transition-colors shadow-xs cursor-pointer active:scale-98 disabled:opacity-75"
        >
          {isDownloading ? (
            <>
              <Loader2 className="size-3.5 animate-spin text-neutral-950" />
              <span>Generating ZIP...</span>
            </>
          ) : isDownloaded ? (
            <>
              <Check className="size-3.5 text-emerald-600" />
              <span>Downloaded ZIP!</span>
            </>
          ) : (
            <>
              <Download className="size-3.5" />
              <span>Download Assets (.ZIP)</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}

export default BrandSidebar;
