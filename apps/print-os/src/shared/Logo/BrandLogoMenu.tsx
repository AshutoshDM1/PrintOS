'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { analytics } from '@/lib/analytics';
import { useRouter } from 'next/navigation';
import {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
} from '@/components/ui/context-menu';
import { Download, Palette, Loader2 } from 'lucide-react';
import { Logo } from './Logo';
import { cn } from '@/lib/utils';
import { downloadBrandAssetsZip } from '@/shared/utils/downloadBrandKit';

export interface BrandLogoMenuProps {
  className?: string;
  logoClassName?: string;
  textClassName?: string;
}

export function BrandLogoMenu({
  className,
  logoClassName = 'size-9',
  textClassName = 'font-remark text-2xl sm:text-3xl',
}: BrandLogoMenuProps) {
  const router = useRouter();
  const [isDownloading, setIsDownloading] = useState(false);

  const downloadAssets = async () => {
    if (isDownloading) return;
    try {
      setIsDownloading(true);
      await downloadBrandAssetsZip();
      analytics.trackBrandKitDownloaded('logo_context_menu');
    } catch (err) {
      console.error('Failed to download brand assets zip:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <ContextMenu>
      <ContextMenuTrigger className="inline-flex items-center">
        <Link
          href="/"
          className={cn('group inline-flex items-center gap-3 select-none', className)}
          aria-label="OpnixLabs Home"
        >
          <Logo className={logoClassName} />
          <span className={cn('text-white tracking-tight', textClassName)}>OpnixLabs</span>
        </Link>
      </ContextMenuTrigger>

      <ContextMenuContent
        sideOffset={14}
        alignOffset={34}
        className="min-w-52 bg-neutral-950/95 backdrop-blur-xl border border-neutral-800/90 text-foreground p-2 shadow-2xl rounded-lg"
      >
        <ContextMenuItem
          onClick={downloadAssets}
          disabled={isDownloading}
          className="flex items-center gap-2.5 px-2.5 py-1.5 text-xs text-neutral-300 hover:text-white hover:bg-neutral-800/80 rounded-md cursor-pointer transition-colors"
        >
          {isDownloading ? (
            <Loader2 className="size-3.5 text-neutral-400 animate-spin" />
          ) : (
            <Download className="size-3.5 text-neutral-400" />
          )}
          <span>{isDownloading ? 'Downloading ZIP...' : 'Download Brand Assets'}</span>
        </ContextMenuItem>

        <ContextMenuSeparator className="my-1 -mx-1 h-px bg-neutral-800/80" />

        <ContextMenuItem
          onClick={() => router.push('/brand')}
          className="flex items-center gap-2.5 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-neutral-800/80 rounded-md cursor-pointer transition-colors"
        >
          <Palette className="size-3.5 text-neutral-300" />
          <span>Visit Brand Guidelines</span>
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

export default BrandLogoMenu;
