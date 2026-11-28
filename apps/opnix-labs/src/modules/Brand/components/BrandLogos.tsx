'use client';

import React, { useState } from 'react';
import { analytics } from '@/lib/analytics';
import { Logo } from '@/shared/Logo/Logo';
import { BrandLogoCard } from './BrandLogoCard';
import { BrandLogoModal, type LogoAssetItem } from './BrandLogoModal';

export function BrandLogos() {
  const [activeModalAsset, setActiveModalAsset] = useState<LogoAssetItem | null>(null);

  const handleDownload = (fileUrl: string, filename: string) => {
    analytics.trackBrandAssetDownloaded('logo');

    const a = document.createElement('a');
    a.href = fileUrl;
    a.download = filename;
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const logoAssets: LogoAssetItem[] = [
    {
      id: 'mark-dark',
      name: 'Primary Mark — Dark Mode',
      type: 'Dark Surface',
      bgClass: 'bg-neutral-950',
      textColor: 'text-white',
      imgSrc: '/logo/opnixlabs-logo-light.webp',
      format: 'WEBP',
      downloadSrc: '/logo/opnixlabs-logo-light.webp',
      downloadName: 'opnixlabs-logo-light.webp',
    },
    {
      id: 'mark-light',
      name: 'Primary Mark — Light Mode',
      type: 'Light Surface',
      bgClass: 'bg-white',
      textColor: 'text-neutral-950',
      imgSrc: '/logo/opnixlabs-logo-dark.webp',
      format: 'WEBP',
      downloadSrc: '/logo/opnixlabs-logo-dark.webp',
      downloadName: 'opnixlabs-logo-dark.webp',
    },
    {
      id: 'mark-blue',
      name: 'Electric Blue Mark',
      type: 'Gradient Accent',
      bgClass: 'bg-neutral-950',
      textColor: 'text-white',
      imgSrc: '/logo/logo-blue.webp',
      format: 'WEBP',
      downloadSrc: '/logo/logo-blue.webp',
      downloadName: 'opnixlabs-logo-blue.webp',
    },
    {
      id: 'mark-app-icon',
      name: 'App Icon / Container',
      type: 'Square Container',
      bgClass: 'bg-neutral-900',
      textColor: 'text-white',
      imgSrc: '/logo/logo-with-bg.webp',
      format: 'WEBP',
      downloadSrc: '/logo/logo-with-bg.webp',
      downloadName: 'opnixlabs-app-icon.webp',
    },
  ];

  return (
    <section id="logos" className="flex flex-col gap-6 scroll-mt-28">
      {/* Section Header */}
      <div className="flex items-center justify-between border-b border-neutral-800/80 pb-4">
        <div>
          <h3 className="text-xl font-semibold text-white tracking-tight">Logos & Marks</h3>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Official symbols and wordmarks for dark and light surfaces. Click any logo to view in
            full size.
          </p>
        </div>
        <span className="text-xs font-mono text-neutral-500 font-medium">02</span>
      </div>

      {/* Rules Notice */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-neutral-900/40 border border-neutral-800/60 flex flex-col gap-1">
          <span className="text-xs font-semibold text-white">Minimum Size & Clearspace</span>
          <p className="text-xs text-neutral-400 leading-relaxed font-normal">
            Display at <strong className="text-white font-medium">24px minimum</strong> with 50%
            clearspace on all sides.
          </p>
        </div>
        <div className="p-4 rounded-xl bg-neutral-900/40 border border-neutral-800/60 flex flex-col gap-1">
          <span className="text-xs font-semibold text-white">Wordmark Lockup</span>
          <p className="text-xs text-neutral-400 leading-relaxed font-normal">
            Use the paired wordmark on external platforms and partner assets.
          </p>
        </div>
      </div>

      {/* Logo Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {logoAssets.map((asset) => (
          <BrandLogoCard
            key={asset.id}
            asset={asset}
            onSelect={setActiveModalAsset}
            onDownload={handleDownload}
          />
        ))}
      </div>

      {/* Full Wordmark Hero Banner */}
      <div className="flex flex-col rounded-xl border border-neutral-800/80 overflow-hidden bg-neutral-950 mt-2">
        <div className="relative h-44 sm:h-52 w-full flex items-center justify-center p-6 bg-radial from-neutral-900 to-black">
          <div className="flex items-center gap-4 select-none">
            <Logo className="size-12 sm:size-14" />
            <span className="font-remark text-3xl sm:text-5xl text-white tracking-tight">
              OpnixLabs
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between p-3.5 border-t border-neutral-800/80 bg-neutral-900/90 text-xs">
          <div className="flex flex-col">
            <span className="font-medium text-white tracking-tight">Full Wordmark Lockup</span>
            <span className="text-[10px] text-neutral-400 font-mono">
              LTRemark Typography + Mark
            </span>
          </div>
          <span className="text-[11px] text-neutral-500 font-mono">Official Brand Asset</span>
        </div>
      </div>

      {/* Full-size Lightbox Modal Component */}
      <BrandLogoModal
        asset={activeModalAsset}
        onClose={() => setActiveModalAsset(null)}
        onDownload={handleDownload}
      />
    </section>
  );
}

export default BrandLogos;
