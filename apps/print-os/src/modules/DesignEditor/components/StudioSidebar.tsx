'use client';

import type { ChangeEvent, RefObject } from 'react';
import {
  Circle as CircleIcon,
  Eye,
  EyeOff,
  ImagePlus,
  Layers,
  LayoutTemplate,
  Minus,
  Palette,
  QrCode,
  Shapes,
  Square,
  Triangle as TriangleIcon,
  Type,
} from 'lucide-react';
import { HexColorPicker } from 'react-colorful';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { type LayerItem, PRINT_PALETTE, type SidebarTab } from '../types';
import { CANVAS_PRESETS, STARTER_TEMPLATES, type StarterTemplate } from '../utils/templates';

const RAIL_ITEMS: Array<{ id: SidebarTab; label: string; icon: typeof LayoutTemplate }> = [
  { id: 'templates', label: 'Templates', icon: LayoutTemplate },
  { id: 'text', label: 'Text', icon: Type },
  { id: 'elements', label: 'Shapes', icon: Shapes },
  { id: 'qrcode', label: 'QR Code', icon: QrCode },
  { id: 'uploads', label: 'Uploads', icon: ImagePlus },
  { id: 'background', label: 'Canvas', icon: Palette },
  { id: 'layers', label: 'Layers', icon: Layers },
];

interface StudioSidebarProps {
  activeTab: SidebarTab;
  onTabChange: (tab: SidebarTab) => void;
  onApplyTemplate: (template: StarterTemplate) => void;
  onAddText: (text: string, fontSize: number, fontWeight: 'bold' | '600' | 'normal') => void;
  onAddShape: (kind: 'rect' | 'rounded' | 'circle' | 'triangle' | 'line') => void;
  qrInput: string;
  onQrInputChange: (val: string) => void;
  onAddQrCode: () => void;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onImageUpload: (e: ChangeEvent<HTMLInputElement>) => void;
  canvasSize: { width: number; height: number };
  onApplyPreset: (width: number, height: number) => void;
  bgColor: string;
  onBgColorChange: (color: string) => void;
  layers: LayerItem[];
  onSelectLayer: (id: number) => void;
  onToggleLayerVisibility: (id: number) => void;
}

export function StudioSidebar({
  activeTab,
  onTabChange,
  onApplyTemplate,
  onAddText,
  onAddShape,
  qrInput,
  onQrInputChange,
  onAddQrCode,
  fileInputRef,
  onImageUpload,
  canvasSize,
  onApplyPreset,
  bgColor,
  onBgColorChange,
  layers,
  onSelectLayer,
  onToggleLayerVisibility,
}: StudioSidebarProps) {
  return (
    <>
      {/* Left Icon Rail */}
      <TooltipProvider delay={150}>
        <aside className="w-14 bg-muted/30 flex flex-col items-center py-3 px-1.5 gap-2 shrink-0">
          {RAIL_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <Tooltip key={item.id}>
                <TooltipTrigger
                  render={
                    <Button
                      variant={active ? 'default' : 'ghost'}
                      size="icon-lg"
                      onClick={() => onTabChange(item.id)}
                      aria-label={item.label}
                      className="rounded-xl"
                    >
                      <Icon className="size-4" />
                    </Button>
                  }
                />
                <TooltipContent side="right" sideOffset={8}>
                  {item.label}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </aside>
      </TooltipProvider>

      {/* Tool Drawer */}
      <aside className="w-64 sm:w-72 bg-card border-r border-border shrink-0 min-h-0">
        <ScrollArea className="h-full">
          <div className="p-4 space-y-4">
            {activeTab === 'templates' && (
              <div className="space-y-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Starter Templates
                </p>
                <div className="space-y-2.5">
                  {STARTER_TEMPLATES.map((tpl) => (
                    <Button
                      key={tpl.id}
                      variant="outline"
                      onClick={() => onApplyTemplate(tpl)}
                      className="w-full h-auto rounded-2xl p-3 flex-col items-stretch text-left gap-2 whitespace-normal"
                    >
                      <div
                        className="h-20 w-full rounded-xl border border-border flex items-center justify-center text-xs font-medium"
                        style={{ backgroundColor: tpl.previewBg, color: tpl.previewAccent }}
                      >
                        {tpl.name}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-foreground">{tpl.name}</p>
                        <p className="text-[11px] text-muted-foreground font-normal">
                          {tpl.category} · {tpl.width}×{tpl.height}
                        </p>
                      </div>
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'text' && (
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Add Text
                </p>
                <Button
                  variant="outline"
                  onClick={() => onAddText('Add a heading', 64, 'bold')}
                  className="w-full h-auto justify-start rounded-xl px-4 py-3 text-base font-medium"
                >
                  Add a heading
                </Button>
                <Button
                  variant="outline"
                  onClick={() => onAddText('Add a subheading', 36, '600')}
                  className="w-full h-auto justify-start rounded-xl px-4 py-2.5 text-sm font-medium"
                >
                  Add a subheading
                </Button>
                <Button
                  variant="outline"
                  onClick={() => onAddText('Add body text', 24, 'normal')}
                  className="w-full h-auto justify-start rounded-xl px-4 py-2 text-xs font-normal"
                >
                  Add body text
                </Button>
              </div>
            )}

            {activeTab === 'elements' && (
              <div className="space-y-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Shapes &amp; Badges
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <Button
                    variant="outline"
                    onClick={() => onAddShape('rect')}
                    className="h-auto rounded-xl p-3 flex-col gap-1.5 text-xs"
                  >
                    <Square className="size-5" />
                    <span>Rectangle</span>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => onAddShape('rounded')}
                    className="h-auto rounded-xl p-3 flex-col gap-1.5 text-xs"
                  >
                    <Square className="size-5 rounded" />
                    <span>Rounded</span>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => onAddShape('circle')}
                    className="h-auto rounded-xl p-3 flex-col gap-1.5 text-xs"
                  >
                    <CircleIcon className="size-5" />
                    <span>Circle</span>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => onAddShape('triangle')}
                    className="h-auto rounded-xl p-3 flex-col gap-1.5 text-xs"
                  >
                    <TriangleIcon className="size-5" />
                    <span>Triangle</span>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => onAddShape('line')}
                    className="col-span-2 h-auto rounded-xl p-3 gap-2 text-xs"
                  >
                    <Minus className="size-5" />
                    <span>Divider Line</span>
                  </Button>
                </div>
              </div>
            )}

            {activeTab === 'qrcode' && (
              <div className="space-y-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  QR Code Generator
                </p>
                <Input
                  type="text"
                  value={qrInput}
                  onChange={(e) => onQrInputChange(e.target.value)}
                  placeholder="https://your-url.com"
                  className="h-9 rounded-xl border-border bg-background text-xs"
                />
                <Button onClick={onAddQrCode} className="w-full">
                  Add QR Code to Canvas
                </Button>
              </div>
            )}

            {activeTab === 'uploads' && (
              <div className="space-y-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Upload Artwork &amp; Logos
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={onImageUpload}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-auto rounded-2xl border-2 border-dashed p-6 flex-col gap-2 text-center whitespace-normal"
                >
                  <ImagePlus className="size-6 text-muted-foreground" />
                  <span className="text-xs font-medium text-foreground">Upload PNG, JPG, SVG</span>
                  <span className="text-[11px] text-muted-foreground font-normal">
                    Placed directly onto your canvas
                  </span>
                </Button>
              </div>
            )}

            {activeTab === 'background' && (
              <div className="space-y-5">
                <div className="space-y-2.5">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Canvas Size
                  </p>
                  <div className="space-y-1.5">
                    {CANVAS_PRESETS.map((preset) => {
                      const isSelected =
                        canvasSize.width === preset.width && canvasSize.height === preset.height;
                      return (
                        <Button
                          key={preset.id}
                          variant={isSelected ? 'secondary' : 'outline'}
                          onClick={() => onApplyPreset(preset.width, preset.height)}
                          className="w-full h-auto rounded-xl px-3 py-2 justify-between text-xs"
                        >
                          <span>{preset.label}</span>
                          <span className="text-[11px] text-muted-foreground font-normal">
                            {preset.width}×{preset.height}
                          </span>
                        </Button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Background Color
                  </p>
                  <HexColorPicker color={bgColor} onChange={onBgColorChange} className="!w-full" />
                  <div className="grid grid-cols-6 gap-1.5 pt-1">
                    {PRINT_PALETTE.map((c) => (
                      <button
                        key={c}
                        type="button"
                        aria-label={`Background ${c}`}
                        onClick={() => onBgColorChange(c)}
                        className="size-7 rounded-lg border border-border cursor-pointer"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'layers' && (
              <div className="space-y-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Layers ({layers.length})
                </p>
                {!layers.length ? (
                  <p className="text-xs text-muted-foreground">
                    No layers yet. Add text or shapes.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {layers.map((layer) => (
                      <div
                        key={layer.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background px-2.5 py-1.5 text-xs"
                      >
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onSelectLayer(layer.id)}
                          className="flex-1 justify-start px-1.5 h-7 text-xs truncate"
                        >
                          {layer.label}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => onToggleLayerVisibility(layer.id)}
                          aria-label="Toggle visibility"
                        >
                          {layer.visible ? (
                            <Eye className="size-3.5" />
                          ) : (
                            <EyeOff className="size-3.5" />
                          )}
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </ScrollArea>
      </aside>
    </>
  );
}
