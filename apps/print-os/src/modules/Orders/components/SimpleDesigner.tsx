'use client';

import { type ChangeEvent, useEffect, useRef, useState } from 'react';
import { Check, Loader2, Save, UploadCloud } from 'lucide-react';
import { useSaveDesign, useSavedDesigns } from '@/hooks/useDesigns';
import type { DesignJson, SavedDesign } from '@/services';

interface SimpleDesignerProps {
  productId: string;
  productName: string;
  defaultOrientation?: 'portrait' | 'landscape';
  onExportPng: (file: File) => void;
}

const DEFAULT_DESIGN: DesignJson = {
  backgroundColor: '#111111',
  text: 'PrintOS Custom',
  textColor: '#ffffff',
  fontSize: 42,
  textX: 50,
  textY: 50,
  orientation: 'portrait',
  logoDataUrl: null,
  logoScale: 35,
};

export function SimpleDesigner({
  productId,
  productName,
  defaultOrientation = 'portrait',
  onExportPng,
}: SimpleDesignerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { data: savedDesignsData } = useSavedDesigns();
  const saveDesignMutation = useSaveDesign();

  const [editingDesignId, setEditingDesignId] = useState<string | undefined>(undefined);
  const [designName, setDesignName] = useState(`${productName} Design`);
  const [design, setDesign] = useState<DesignJson>({
    ...DEFAULT_DESIGN,
    orientation: defaultOrientation,
  });
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const canvasWidth = design.orientation === 'landscape' ? 720 : 540;
  const canvasHeight = design.orientation === 'landscape' ? 540 : 720;

  const drawCanvas = (
    ctx: CanvasRenderingContext2D,
    logoImg: HTMLImageElement | null,
    showGuides: boolean,
  ) => {
    ctx.fillStyle = design.backgroundColor;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    if (logoImg) {
      const scale = (design.logoScale ?? 35) / 100;
      const targetW = canvasWidth * scale;
      const ratio = logoImg.height / logoImg.width || 1;
      const targetH = targetW * ratio;
      ctx.drawImage(
        logoImg,
        (canvasWidth - targetW) / 2,
        canvasHeight * 0.24 - targetH / 2,
        targetW,
        targetH,
      );
    }

    if (design.text.trim()) {
      ctx.fillStyle = design.textColor;
      ctx.font = `600 ${design.fontSize}px Inter, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        design.text,
        (design.textX / 100) * canvasWidth,
        (design.textY / 100) * canvasHeight,
      );
    }

    if (showGuides) {
      const marginX = canvasWidth * 0.08;
      const marginY = canvasHeight * 0.08;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(marginX, marginY, canvasWidth - marginX * 2, canvasHeight - marginY * 2);
      ctx.font = '500 11px Inter, system-ui, sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('SAFE PRINT AREA', marginX + 6, marginY + 6);
      ctx.restore();
    }
  };

  // Render canvas preview whenever design state changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (design.logoDataUrl) {
      const img = new Image();
      img.onload = () => drawCanvas(ctx, img, true);
      img.src = design.logoDataUrl;
    } else {
      drawCanvas(ctx, null, true);
    }
  });

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setDesign((prev) => ({ ...prev, logoDataUrl: String(reader.result ?? '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setSavedToast(null);
    const saved = await saveDesignMutation.mutateAsync({
      ...(editingDesignId ? { id: editingDesignId } : {}),
      productId,
      name: designName.trim() || `${productName} Design`,
      designJson: design,
    });
    setEditingDesignId(saved.id);
    setSavedToast(`Saved "${saved.name}"`);
  };

  const handleLoadDesign = (item: SavedDesign) => {
    setEditingDesignId(item.id);
    setDesignName(item.name);
    setDesign(item.designJson);
    setSavedToast(`Loaded "${item.name}" for editing`);
  };

  const handleUseDesign = () => {
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = canvasWidth;
    exportCanvas.height = canvasHeight;
    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return;

    const finishExport = (logoImg: HTMLImageElement | null) => {
      drawCanvas(ctx, logoImg, false);
      exportCanvas.toBlob((blob) => {
        if (!blob) return;
        const safeName = (designName.trim() || 'custom-design')
          .toLowerCase()
          .replace(/[^a-z0-9-_]+/g, '-');
        const file = new File([blob], `${safeName}.png`, { type: 'image/png' });
        onExportPng(file);
      }, 'image/png');
    };

    if (design.logoDataUrl) {
      const img = new Image();
      img.onload = () => finishExport(img);
      img.src = design.logoDataUrl;
    } else {
      finishExport(null);
    }
  };

  const savedItems = savedDesignsData?.items ?? [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <div className="md:col-span-7 flex flex-col items-center rounded-2xl border border-border bg-secondary/30 p-4">
          <canvas
            ref={canvasRef}
            width={canvasWidth}
            height={canvasHeight}
            className="max-w-full max-h-80 sm:max-h-96 w-auto rounded-xl border border-border shadow-sm bg-white"
          />
        </div>

        <div className="md:col-span-5 space-y-3 text-xs sm:text-sm">
          <div>
            <label htmlFor="design-name" className="block text-xs font-medium text-foreground mb-1">
              Design Name
            </label>
            <input
              id="design-name"
              type="text"
              value={designName}
              onChange={(e) => setDesignName(e.target.value)}
              className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="design-bg" className="block text-xs font-medium text-foreground mb-1">
                Background
              </label>
              <input
                id="design-bg"
                type="color"
                value={design.backgroundColor}
                onChange={(e) =>
                  setDesign((prev) => ({ ...prev, backgroundColor: e.target.value }))
                }
                className="h-9 w-full rounded-lg border border-input bg-background p-1 cursor-pointer"
              />
            </div>
            <div>
              <label
                htmlFor="design-text-color"
                className="block text-xs font-medium text-foreground mb-1"
              >
                Text Color
              </label>
              <input
                id="design-text-color"
                type="color"
                value={design.textColor}
                onChange={(e) => setDesign((prev) => ({ ...prev, textColor: e.target.value }))}
                className="h-9 w-full rounded-lg border border-input bg-background p-1 cursor-pointer"
              />
            </div>
          </div>

          <div>
            <label htmlFor="design-text" className="block text-xs font-medium text-foreground mb-1">
              Headline Text
            </label>
            <input
              id="design-text"
              type="text"
              value={design.text}
              onChange={(e) => setDesign((prev) => ({ ...prev, text: e.target.value }))}
              className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="design-font-size"
                className="block text-xs font-medium text-foreground mb-1"
              >
                Font Size ({design.fontSize}px)
              </label>
              <input
                id="design-font-size"
                type="range"
                min={16}
                max={96}
                value={design.fontSize}
                onChange={(e) =>
                  setDesign((prev) => ({ ...prev, fontSize: Number(e.target.value) }))
                }
                className="w-full"
              />
            </div>
            <div>
              <label
                htmlFor="design-text-y"
                className="block text-xs font-medium text-foreground mb-1"
              >
                Vertical Pos ({design.textY}%)
              </label>
              <input
                id="design-text-y"
                type="range"
                min={15}
                max={85}
                value={design.textY}
                onChange={(e) => setDesign((prev) => ({ ...prev, textY: Number(e.target.value) }))}
                className="w-full"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-foreground mb-1">Orientation</span>
            <div className="flex gap-2">
              {(['portrait', 'landscape'] as const).map((dir) => (
                <button
                  key={dir}
                  type="button"
                  onClick={() => setDesign((prev) => ({ ...prev, orientation: dir }))}
                  className={`flex-1 rounded-full border py-1.5 text-xs font-medium capitalize cursor-pointer ${
                    design.orientation === dir
                      ? 'border-neutral-950 bg-neutral-950 text-white'
                      : 'border-border bg-background text-foreground'
                  }`}
                >
                  {dir}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-foreground hover:bg-accent cursor-pointer">
              <UploadCloud className="size-3.5" />
              <span>{design.logoDataUrl ? 'Replace Logo / Image' : 'Add Logo / Image'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={handleLogoUpload}
                className="sr-only"
              />
            </label>
          </div>

          {savedToast && <p className="text-xs text-emerald-700 font-medium">{savedToast}</p>}

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              disabled={saveDesignMutation.isPending}
              onClick={handleSave}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground hover:bg-accent cursor-pointer disabled:opacity-50"
            >
              {saveDesignMutation.isPending ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Save className="size-3.5" />
              )}
              <span>{editingDesignId ? 'Update Saved Design' : 'Save Design'}</span>
            </button>

            <button
              type="button"
              onClick={handleUseDesign}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-neutral-950 px-4 text-xs font-medium text-white hover:bg-neutral-800 cursor-pointer"
            >
              <Check className="size-3.5" />
              <span>Use This Design</span>
            </button>
          </div>
        </div>
      </div>

      {savedItems.length > 0 && (
        <div className="rounded-2xl border border-border bg-background p-4 space-y-2.5">
          <p className="text-xs font-medium text-foreground">
            My Saved Designs ({savedItems.length}) — click to reload & edit
          </p>
          <div className="flex flex-wrap gap-2">
            {savedItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLoadDesign(item)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  editingDesignId === item.id
                    ? 'border-neutral-950 bg-neutral-950 text-white'
                    : 'border-border bg-card text-foreground hover:bg-accent'
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
