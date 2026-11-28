'use client';

import React, { useEffect } from 'react';
import Image from 'next/image';
import { Download, X } from 'lucide-react';

export interface LogoAssetItem {
  id: string;
  name: string;
  type: string;
  bgClass: string;
  textColor: string;
  imgSrc: string;
  format: string;
  downloadSrc: string;
  downloadName: string;
}

export interface BrandLogoModalProps {
  asset: LogoAssetItem | null;
  onClose: () => void;
  onDownload: (fileUrl: string, filename: string) => void;
}

export function BrandLogoModal({ asset, onClose, onDownload }: BrandLogoModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (asset) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [asset, onClose]);

  if (!asset) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={asset.name}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl rounded-2xl border border-neutral-800 bg-neutral-950 shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 border-b border-neutral-800/80 bg-neutral-900/90">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-white tracking-tight">{asset.name}</span>
            <span className="text-[10px] text-neutral-400 font-mono px-2 py-0.5 rounded-full bg-neutral-800">
              {asset.format}
            </span>
          </div>

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Modal Large Canvas */}
        <div
          className={`relative h-64 sm:h-90 w-full flex items-center justify-center p-8 transition-colors ${asset.bgClass}`}
        >
          <div className="relative size-40 sm:size-70 flex items-center justify-center">
            <Image
              src={asset.imgSrc}
              alt={asset.name}
              width={280}
              height={280}
              priority
              className="size-full object-contain"
            />
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="flex items-center justify-between p-4 border-t border-neutral-800/80 bg-neutral-900/90">
          <span className="text-xs text-neutral-400">
            Surface: <strong className="text-white font-medium">{asset.type}</strong>
          </span>

          <button
            type="button"
            onClick={() => onDownload(asset.downloadSrc, asset.downloadName)}
            className="flex items-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-medium bg-white text-neutral-950 hover:bg-neutral-200 transition-colors cursor-pointer shadow-sm"
          >
            <Download className="size-3.5" />
            <span>Download</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default BrandLogoModal;
