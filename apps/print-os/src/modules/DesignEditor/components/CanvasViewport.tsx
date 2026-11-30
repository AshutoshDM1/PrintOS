'use client';

import type { RefObject } from 'react';
import { Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CanvasViewportProps {
  viewportRef: RefObject<HTMLDivElement | null>;
  canvasElRef: RefObject<HTMLCanvasElement | null>;
  canvasSize: { width: number; height: number };
  zoom: number;
  showSafeArea: boolean;
  onZoomChange: (nextZoom: number) => void;
  onFitToScreen: () => void;
}

export function CanvasViewport({
  viewportRef,
  canvasElRef,
  canvasSize,
  zoom,
  showSafeArea,
  onZoomChange,
  onFitToScreen,
}: CanvasViewportProps) {
  return (
    <>
      <div ref={viewportRef} className="flex-1 overflow-auto flex items-center justify-center p-8">
        <div
          className="relative shadow-lg ring-1 ring-border bg-white transition-transform duration-100"
          style={{
            width: canvasSize.width * zoom,
            height: canvasSize.height * zoom,
          }}
        >
          <div
            style={{
              width: canvasSize.width,
              height: canvasSize.height,
              transform: `scale(${zoom})`,
              transformOrigin: 'top left',
            }}
          >
            <canvas ref={canvasElRef} />
          </div>

          {showSafeArea ? (
            <div
              className="pointer-events-none absolute border border-dashed border-sky-500/60"
              style={{
                inset: '6%',
              }}
            >
              <span className="absolute top-1 left-1.5 text-[10px] font-medium text-sky-600/80 bg-white/75 px-1 rounded">
                SAFE PRINT AREA
              </span>
            </div>
          ) : null}
        </div>
      </div>

      {/* Bottom Zoom Bar */}
      <div className="h-10 px-4 bg-card border-t border-border flex items-center justify-between text-xs text-muted-foreground shrink-0">
        <span>
          {canvasSize.width} × {canvasSize.height} px
        </span>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => onZoomChange(Math.max(0.2, Math.round((zoom - 0.1) * 100) / 100))}
            aria-label="Zoom out"
          >
            <ZoomOut className="size-3.5" />
          </Button>
          <span className="w-12 text-center font-medium text-foreground">
            {Math.round(zoom * 100)}%
          </span>
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => onZoomChange(Math.min(2, Math.round((zoom + 0.1) * 100) / 100))}
            aria-label="Zoom in"
          >
            <ZoomIn className="size-3.5" />
          </Button>
          <Button variant="ghost" size="icon-xs" onClick={onFitToScreen} title="Fit to screen">
            <Maximize2 className="size-3.5" />
          </Button>
        </div>
      </div>
    </>
  );
}
