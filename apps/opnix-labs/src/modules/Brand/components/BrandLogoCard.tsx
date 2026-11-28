'use client';

import React from 'react';
import Image from 'next/image';
import { Download, Maximize2 } from 'lucide-react';
import type { LogoAssetItem } from './BrandLogoModal';

export interface BrandLogoCardProps {
  asset: LogoAssetItem;
  onSelect: (asset: LogoAssetItem) => void;
  onDownload: (fileUrl: string, filename: string) => void;
}

export function BrandLogoCard({ asset, onSelect, onDownload }: BrandLogoCardProps) {
  return (
    <div className="group flex flex-col rounded-xl border border-neutral-800/80 overflow-hidden bg-neutral-950 transition-all hover:border-neutral-700">
      {/* Clickable Logo Preview Canvas */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(asset)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            onSelect(asset);
          }
        }}
        aria-label={`Open ${asset.name} in full view`}
        className={`relative h-44 sm:h-48 w-full flex items-center justify-center p-6 transition-colors cursor-pointer ${asset.bgClass}`}
      >
        <div className="relative size-20 sm:size-24 flex items-center justify-center transition-transform duration-200 group-hover:scale-108">
          <Image
            src={asset.imgSrc}
            alt={asset.name}
            width={96}
            height={96}
            className="size-full object-contain"
          />
        </div>

        {/* Hover Expand Icon */}
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg bg-black/40 backdrop-blur-md text-white/80">
          <Maximize2 className="size-3.5" />
        </div>
      </div>

      {/* Logo Card Footer / Actions */}
      <div className="flex items-center justify-between p-3.5 border-t border-neutral-800/80 bg-neutral-900/90 text-xs">
        <div className="flex flex-col">
          <span className="font-medium text-white tracking-tight">{asset.name}</span>
          <span className="text-[10px] text-neutral-400 font-mono">{asset.format}</span>
        </div>

        <button
          type="button"
          onClick={() => onDownload(asset.downloadSrc, asset.downloadName)}
          className="flex items-center gap-1 py-1 px-2.5 rounded-md text-[11px] font-medium bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          title="Download File"
        >
          <Download className="size-3" />
          <span>Download</span>
        </button>
      </div>
    </div>
  );
}

export default BrandLogoCard;
