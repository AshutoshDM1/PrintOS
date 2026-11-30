import { type Canvas, Circle, FabricImage, IText, Rect } from 'fabric';
import type { LegacyDesignJson } from '@/services';

export interface CanvasPreset {
  id: string;
  label: string;
  width: number;
  height: number;
  orientation: 'portrait' | 'landscape';
}

export const CANVAS_PRESETS: CanvasPreset[] = [
  {
    id: 'portrait-poster',
    label: 'Poster Portrait (3:4)',
    width: 810,
    height: 1080,
    orientation: 'portrait',
  },
  {
    id: 'landscape-bib',
    label: 'Race Bib / Plate (4:3)',
    width: 1080,
    height: 810,
    orientation: 'landscape',
  },
  {
    id: 'square-sticker',
    label: 'Square Sticker (1:1)',
    width: 900,
    height: 900,
    orientation: 'portrait',
  },
  {
    id: 'business-card',
    label: 'Business Card (7:4)',
    width: 1050,
    height: 600,
    orientation: 'landscape',
  },
];

export interface StarterTemplate {
  id: string;
  name: string;
  category: string;
  width: number;
  height: number;
  previewBg: string;
  previewAccent: string;
  apply: (canvas: Canvas) => void;
}

export const STARTER_TEMPLATES: StarterTemplate[] = [
  {
    id: 'race-bib',
    name: 'Marathon Race Bib',
    category: 'Race & Events',
    width: 1080,
    height: 810,
    previewBg: '#ffffff',
    previewAccent: '#111111',
    apply: (canvas) => {
      canvas.clear();
      canvas.backgroundColor = '#ffffff';
      canvas.add(
        new Rect({
          left: 540,
          top: 108,
          originX: 'center',
          originY: 'center',
          width: 960,
          height: 112,
          rx: 18,
          ry: 18,
          fill: '#111111',
        }),
        new IText('PRINTOS CITY MARATHON 2026', {
          left: 540,
          top: 108,
          originX: 'center',
          originY: 'center',
          fontSize: 34,
          fontWeight: 'bold',
          fontFamily: 'Inter, system-ui, sans-serif',
          fill: '#ffffff',
        }),
        new IText('1042', {
          left: 540,
          top: 410,
          originX: 'center',
          originY: 'center',
          fontSize: 230,
          fontWeight: 'bold',
          fontFamily: 'Inter, system-ui, sans-serif',
          fill: '#111111',
        }),
        new Rect({
          left: 540,
          top: 702,
          originX: 'center',
          originY: 'center',
          width: 960,
          height: 92,
          rx: 14,
          ry: 14,
          fill: '#f4f4f5',
        }),
        new IText('RUNNER · WAVE A · 42.2 KM', {
          left: 540,
          top: 702,
          originX: 'center',
          originY: 'center',
          fontSize: 26,
          fontWeight: '600',
          fontFamily: 'Inter, system-ui, sans-serif',
          fill: '#3f3f46',
        }),
      );
      canvas.requestRenderAll();
    },
  },
  {
    id: 'minimal-sticker',
    name: 'Bold Brand Sticker',
    category: 'Labels & Stickers',
    width: 900,
    height: 900,
    previewBg: '#18181b',
    previewAccent: '#facc15',
    apply: (canvas) => {
      canvas.clear();
      canvas.backgroundColor = '#18181b';
      canvas.add(
        new Circle({
          left: 450,
          top: 450,
          originX: 'center',
          originY: 'center',
          radius: 360,
          fill: '#27272a',
          stroke: '#facc15',
          strokeWidth: 14,
        }),
        new IText('CRAFTED', {
          left: 450,
          top: 340,
          originX: 'center',
          originY: 'center',
          fontSize: 78,
          fontWeight: 'bold',
          fontFamily: 'Inter, system-ui, sans-serif',
          fill: '#ffffff',
        }),
        new IText('FOR CREATORS', {
          left: 450,
          top: 440,
          originX: 'center',
          originY: 'center',
          fontSize: 44,
          fontWeight: '600',
          fontFamily: 'Inter, system-ui, sans-serif',
          fill: '#facc15',
        }),
        new IText('EST. 2026 · PRINTOS', {
          left: 450,
          top: 560,
          originX: 'center',
          originY: 'center',
          fontSize: 24,
          fontFamily: 'Inter, system-ui, sans-serif',
          fill: '#a1a1aa',
        }),
      );
      canvas.requestRenderAll();
    },
  },
  {
    id: 'event-poster',
    name: 'Modern Event Poster',
    category: 'Posters & Flyers',
    width: 810,
    height: 1080,
    previewBg: '#0f172a',
    previewAccent: '#38bdf8',
    apply: (canvas) => {
      canvas.clear();
      canvas.backgroundColor = '#0f172a';
      canvas.add(
        new Rect({
          left: 405,
          top: 540,
          originX: 'center',
          originY: 'center',
          width: 690,
          height: 960,
          rx: 28,
          ry: 28,
          fill: 'transparent',
          stroke: '#38bdf8',
          strokeWidth: 4,
        }),
        new IText('DESIGN\nSUMMIT\n2026', {
          left: 115,
          top: 150,
          originX: 'left',
          originY: 'top',
          fontSize: 96,
          lineHeight: 1.05,
          fontWeight: 'bold',
          fontFamily: 'Inter, system-ui, sans-serif',
          fill: '#f8fafc',
        }),
        new Rect({
          left: 115,
          top: 525,
          originX: 'left',
          originY: 'top',
          width: 140,
          height: 10,
          rx: 5,
          ry: 5,
          fill: '#38bdf8',
        }),
        new IText('OCTOBER 18 · SAN FRANCISCO\nKEYNOTES · WORKSHOPS · EXPO', {
          left: 115,
          top: 580,
          originX: 'left',
          originY: 'top',
          fontSize: 26,
          lineHeight: 1.5,
          fontFamily: 'Inter, system-ui, sans-serif',
          fill: '#cbd5e1',
        }),
      );
      canvas.requestRenderAll();
    },
  },
  {
    id: 'business-card',
    name: 'Minimal Business Card',
    category: 'Cards & Stationery',
    width: 1050,
    height: 600,
    previewBg: '#fafaf9',
    previewAccent: '#18181b',
    apply: (canvas) => {
      canvas.clear();
      canvas.backgroundColor = '#fafaf9';
      canvas.add(
        new Rect({
          left: 525,
          top: 300,
          originX: 'center',
          originY: 'center',
          width: 954,
          height: 504,
          rx: 20,
          ry: 20,
          fill: 'transparent',
          stroke: '#e4e4e7',
          strokeWidth: 2,
        }),
        new IText('ALEXANDER REID', {
          left: 105,
          top: 160,
          originX: 'left',
          originY: 'top',
          fontSize: 48,
          fontWeight: 'bold',
          fontFamily: 'Inter, system-ui, sans-serif',
          fill: '#18181b',
        }),
        new IText('CREATIVE DIRECTOR · STUDIO NORTH', {
          left: 105,
          top: 230,
          originX: 'left',
          originY: 'top',
          fontSize: 20,
          fontWeight: '600',
          fontFamily: 'Inter, system-ui, sans-serif',
          fill: '#71717a',
        }),
        new Rect({
          left: 105,
          top: 340,
          originX: 'left',
          originY: 'top',
          width: 80,
          height: 6,
          rx: 3,
          ry: 3,
          fill: '#18181b',
        }),
        new IText(
          'alex@studionorth.co  ·  +1 (415) 555-0194\nstudionorth.co  ·  San Francisco, CA',
          {
            left: 105,
            top: 380,
            originX: 'left',
            originY: 'top',
            fontSize: 22,
            lineHeight: 1.5,
            fontFamily: 'Inter, system-ui, sans-serif',
            fill: '#3f3f46',
          },
        ),
      );
      canvas.requestRenderAll();
    },
  },
];

export async function loadLegacyDesignIntoCanvas(
  canvas: Canvas,
  legacy: LegacyDesignJson,
): Promise<void> {
  const w = legacy.orientation === 'landscape' ? 1080 : 810;
  const h = legacy.orientation === 'landscape' ? 810 : 1080;

  canvas.clear();
  canvas.setDimensions({ width: w, height: h });
  canvas.backgroundColor = legacy.backgroundColor;

  if (legacy.logoDataUrl) {
    try {
      const img = await FabricImage.fromURL(legacy.logoDataUrl);
      const scale = (legacy.logoScale ?? 35) / 100;
      const targetW = w * scale;
      img.scaleToWidth(targetW);
      img.set({
        left: w / 2,
        top: h * 0.24,
        originX: 'center',
        originY: 'center',
      });
      canvas.add(img);
    } catch {
      // Ignore broken legacy logo URL
    }
  }

  if (legacy.text.trim()) {
    canvas.add(
      new IText(legacy.text, {
        left: (legacy.textX / 100) * w,
        top: (legacy.textY / 100) * h,
        originX: 'center',
        originY: 'center',
        fontSize: legacy.fontSize,
        fill: legacy.textColor,
        fontFamily: 'Inter, system-ui, sans-serif',
      }),
    );
  }

  canvas.requestRenderAll();
}
