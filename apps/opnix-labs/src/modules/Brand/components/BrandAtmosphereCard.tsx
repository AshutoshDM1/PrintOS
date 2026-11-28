'use client';

import React from 'react';
import Image from 'next/image';
import { Maximize2 } from 'lucide-react';
import type { AtmosphereAssetItem } from './BrandAtmosphereModal';

export interface BrandAtmosphereCardProps {
  asset: AtmosphereAssetItem;
  overlayClass?: string;
  imgClass?: string;
  onSelect: (asset: AtmosphereAssetItem) => void;
}

export function BrandAtmosphereCard({
  asset,
  overlayClass = 'bg-linear-to-r from-black/50 via-transparent to-black/50',
  imgClass = 'object-cover object-center',
  onSelect,
}: BrandAtmosphereCardProps) {
  return (
    <div className="group flex flex-col rounded-xl border border-neutral-800/80 bg-neutral-950 overflow-hidden transition-all hover:border-neutral-700">
      {/* Clickable Image Preview */}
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
        className="relative h-44 sm:h-52 w-full overflow-hidden cursor-pointer"
      >
        <Image
          src={asset.imgSrc}
          alt={asset.name}
          fill
          className={`${imgClass} transition-transform duration-300 group-hover:scale-105`}
        />
        <div className={`absolute inset-0 ${overlayClass}`} />

        <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-black/60 backdrop-blur-md text-[11px] font-mono text-white">
          {asset.tag}
        </div>

        {/* Hover Expand Icon */}
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg bg-black/40 backdrop-blur-md text-white/80">
          <Maximize2 className="size-3.5" />
        </div>
      </div>

      {/* Card Details */}
      <div className="p-4 flex flex-col gap-1 bg-neutral-900/90 text-xs">
        <span className="font-semibold text-white">{asset.name}</span>
        <p className="text-neutral-400 leading-relaxed">{asset.description}</p>
      </div>
    </div>
  );
}

export default BrandAtmosphereCard;
