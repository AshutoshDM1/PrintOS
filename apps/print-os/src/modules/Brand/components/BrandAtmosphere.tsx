'use client';

import { useState } from 'react';
import { analytics } from '@/lib/analytics';
import { BrandAtmosphereCard } from './BrandAtmosphereCard';
import { BrandAtmosphereModal, type AtmosphereAssetItem } from './BrandAtmosphereModal';

export function BrandAtmosphere() {
  const [activeModalAsset, setActiveModalAsset] = useState<AtmosphereAssetItem | null>(null);

  const handleDownload = (fileUrl: string, filename: string) => {
    analytics.trackBrandAssetDownloaded('atmosphere');

    const a = document.createElement('a');
    a.href = fileUrl;
    a.download = filename;
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const atmosphereAssets: AtmosphereAssetItem[] = [
    {
      id: 'aurora-gradient',
      name: 'Warm Ambient Mesh (FAQ & Discovery)',
      tag: 'Aurora Gradient Mesh',
      imgSrc: '/home/faq/image1.webp',
      description: 'Sunset amber and teal blur mesh for discovery cards and FAQs.',
      downloadName: 'opnixlabs-aurora-mesh.webp',
    },
    {
      id: 'midnight-cloudscape',
      name: 'Night Sky & Elevation (Hero & CTA)',
      tag: 'Midnight Cloudscape',
      imgSrc: '/home/cta/image.webp',
      description: 'Deep obsidian cloud horizon for hero folds and callouts.',
      downloadName: 'opnixlabs-midnight-cloudscape.webp',
    },
  ];

  return (
    <section id="atmosphere" className="flex flex-col gap-6 scroll-mt-28">
      {/* Section Header */}
      <div className="flex items-center justify-between border-b border-neutral-800/80 pb-4">
        <div>
          <h3 className="text-xl font-semibold text-white tracking-tight">Atmosphere & Imagery</h3>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Atmospheric gradient meshes and cloudscape textures. Click any preview to view in full
            size.
          </p>
        </div>
        <span className="text-xs font-mono text-neutral-500 font-medium">04</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <BrandAtmosphereCard
          asset={atmosphereAssets[0]}
          overlayClass="bg-linear-to-r from-black/50 via-transparent to-black/50"
          imgClass="object-cover object-center"
          onSelect={setActiveModalAsset}
        />

        <BrandAtmosphereCard
          asset={atmosphereAssets[1]}
          overlayClass="bg-linear-to-t from-neutral-950 via-transparent to-neutral-950/40"
          imgClass="object-cover object-top opacity-80"
          onSelect={setActiveModalAsset}
        />
      </div>

      {/* Full-size Lightbox Modal */}
      <BrandAtmosphereModal
        asset={activeModalAsset}
        onClose={() => setActiveModalAsset(null)}
        onDownload={handleDownload}
      />
    </section>
  );
}

export default BrandAtmosphere;
