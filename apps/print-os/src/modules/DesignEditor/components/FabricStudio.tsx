'use client';

import { type ChangeEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  Canvas,
  Circle,
  FabricImage,
  type FabricObject,
  IText,
  Line,
  Rect,
  Triangle,
} from 'fabric';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { useSaveDesign } from '@/hooks/useDesigns';
import { type FabricDesignJson, type SavedDesign, isFabricDesignJson } from '@/services';
import { FONT_FAMILIES, type LayerItem, type SelectionState, type SidebarTab } from '../types';
import { attachAlignmentGuides } from '../utils/snapping';
import { type StarterTemplate, loadLegacyDesignIntoCanvas } from '../utils/templates';
import { CanvasViewport } from './CanvasViewport';
import { SelectionToolbar } from './SelectionToolbar';
import { StudioHeader } from './StudioHeader';
import { StudioSidebar } from './StudioSidebar';

export interface FabricStudioProps {
  productId?: string;
  productName?: string;
  defaultOrientation?: 'portrait' | 'landscape';
  initialDesign?: SavedDesign | null;
  backHref?: string;
  backLabel?: string;
  orderActionLabel?: string;
  onExportPng?: (file: File) => void;
  onOrderWithSavedDesign?: (design: SavedDesign) => void;
  onSaved?: (design: SavedDesign) => void;
  onClose?: () => void;
}

export function FabricStudio({
  productId = 'standalone',
  productName = 'Custom Print',
  defaultOrientation = 'portrait',
  initialDesign = null,
  backHref,
  backLabel = 'Back',
  orderActionLabel,
  onExportPng,
  onOrderWithSavedDesign,
  onSaved,
  onClose,
}: FabricStudioProps) {
  const canvasElRef = useRef<HTMLCanvasElement | null>(null);
  const fabricRef = useRef<Canvas | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const historyRef = useRef<string[]>([]);
  const historyIdxRef = useRef<number>(-1);
  const isRestoringRef = useRef(false);

  const saveDesignMutation = useSaveDesign();

  const initialWidth =
    initialDesign && isFabricDesignJson(initialDesign.designJson)
      ? initialDesign.designJson.width
      : defaultOrientation === 'landscape'
        ? 1080
        : 810;
  const initialHeight =
    initialDesign && isFabricDesignJson(initialDesign.designJson)
      ? initialDesign.designJson.height
      : defaultOrientation === 'landscape'
        ? 810
        : 1080;

  const [canvasSize, setCanvasSize] = useState({ width: initialWidth, height: initialHeight });
  const [zoom, setZoom] = useState(0.55);
  const [showSafeArea, setShowSafeArea] = useState(true);
  const [activeTab, setActiveTab] = useState<SidebarTab>('templates');
  const [editingDesignId, setEditingDesignId] = useState<string | undefined>(initialDesign?.id);
  const [designName, setDesignName] = useState(initialDesign?.name || `${productName} Design`);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const [bgColor, setBgColor] = useState('#ffffff');
  const [qrInput, setQrInput] = useState('https://printos.app');
  const [selection, setSelection] = useState<SelectionState | null>(null);
  const [layers, setLayers] = useState<LayerItem[]>([]);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const syncLayersAndSelection = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    const objects = canvas.getObjects().filter((o) => !o.excludeFromExport);
    setLayers(
      [...objects].reverse().map((obj, idx) => ({
        id: objects.length - 1 - idx,
        label:
          obj instanceof IText
            ? obj.text?.slice(0, 22) || 'Text'
            : obj.type === 'image'
              ? 'Image'
              : obj.type.charAt(0).toUpperCase() + obj.type.slice(1),
        type: obj.type,
        visible: obj.visible !== false,
        locked: Boolean(obj.lockMovementX && obj.lockMovementY),
      })),
    );

    const active = canvas.getActiveObject();
    if (!active) {
      setSelection(null);
      return;
    }

    const base: SelectionState = {
      type: active.type,
      fill: typeof active.fill === 'string' ? active.fill : '#111111',
      stroke: typeof active.stroke === 'string' ? active.stroke : '#000000',
      strokeWidth: active.strokeWidth ?? 0,
      opacity: active.opacity ?? 1,
      locked: Boolean(active.lockMovementX && active.lockMovementY),
    };

    if (active instanceof IText) {
      base.fontSize = active.fontSize ?? 36;
      base.fontFamily = active.fontFamily ?? FONT_FAMILIES[0];
      base.fontWeight = active.fontWeight ?? 'normal';
      base.fontStyle = active.fontStyle ?? 'normal';
      base.underline = Boolean(active.underline);
      base.textAlign = active.textAlign ?? 'left';
    }

    setSelection(base);
  }, []);

  const pushHistory = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas || isRestoringRef.current) return;

    const snapshot = JSON.stringify(canvas.toJSON());
    const next = historyRef.current.slice(0, historyIdxRef.current + 1);
    if (next[next.length - 1] === snapshot) return;
    next.push(snapshot);
    if (next.length > 40) next.shift();
    historyRef.current = next;
    historyIdxRef.current = next.length - 1;
    setCanUndo(historyIdxRef.current > 0);
    setCanRedo(false);
  }, []);

  const fitToViewport = useCallback((w: number, h: number) => {
    const el = viewportRef.current;
    if (!el) return;
    const availW = Math.max(el.clientWidth - 96, 300);
    const availH = Math.max(el.clientHeight - 96, 300);
    const ratio = Math.min(availW / w, availH / h, 1);
    setZoom(Math.max(0.2, Math.round(ratio * 100) / 100));
  }, []);

  const initialDesignRef = useRef(initialDesign);
  initialDesignRef.current = initialDesign;
  const initialSizeRef = useRef({ width: initialWidth, height: initialHeight });
  const fitToViewportRef = useRef(fitToViewport);
  fitToViewportRef.current = fitToViewport;
  const syncRef = useRef(syncLayersAndSelection);
  syncRef.current = syncLayersAndSelection;
  const pushHistoryRef = useRef(pushHistory);
  pushHistoryRef.current = pushHistory;

  useEffect(() => {
    if (!canvasElRef.current) return;

    const { width: w0, height: h0 } = initialSizeRef.current;
    const canvas = new Canvas(canvasElRef.current, {
      width: w0,
      height: h0,
      backgroundColor: '#ffffff',
      preserveObjectStacking: true,
    });
    fabricRef.current = canvas;

    const detachGuides = attachAlignmentGuides(canvas);
    const handleSync = () => syncRef.current();
    const handleModify = () => {
      syncRef.current();
      pushHistoryRef.current();
    };

    canvas.on('selection:created', handleSync);
    canvas.on('selection:updated', handleSync);
    canvas.on('selection:cleared', handleSync);
    canvas.on('object:added', handleModify);
    canvas.on('object:removed', handleModify);
    canvas.on('object:modified', handleModify);

    const loadInitial = async () => {
      isRestoringRef.current = true;
      const dsn = initialDesignRef.current;
      try {
        if (dsn) {
          setEditingDesignId(dsn.id);
          setDesignName(dsn.name);
          if (isFabricDesignJson(dsn.designJson)) {
            canvas.setDimensions({ width: dsn.designJson.width, height: dsn.designJson.height });
            setCanvasSize({ width: dsn.designJson.width, height: dsn.designJson.height });
            await canvas.loadFromJSON(dsn.designJson.fabricJson);
            setBgColor(
              typeof canvas.backgroundColor === 'string' ? canvas.backgroundColor : '#ffffff',
            );
          } else {
            await loadLegacyDesignIntoCanvas(canvas, dsn.designJson);
            const w = dsn.designJson.orientation === 'landscape' ? 1080 : 810;
            const h = dsn.designJson.orientation === 'landscape' ? 810 : 1080;
            setCanvasSize({ width: w, height: h });
            setBgColor(dsn.designJson.backgroundColor);
          }
        } else {
          canvas.add(
            new IText('Double-click to edit', {
              left: w0 / 2,
              top: h0 / 2,
              originX: 'center',
              originY: 'center',
              fontSize: 48,
              fontWeight: 'bold',
              fontFamily: FONT_FAMILIES[0],
              fill: '#111111',
            }),
          );
        }
        canvas.requestRenderAll();
      } finally {
        isRestoringRef.current = false;
        historyRef.current = [JSON.stringify(canvas.toJSON())];
        historyIdxRef.current = 0;
        setCanUndo(false);
        setCanRedo(false);
        syncRef.current();
        fitToViewportRef.current(canvas.getWidth(), canvas.getHeight());
      }
    };

    void loadInitial();

    return () => {
      detachGuides();
      canvas.dispose();
      fabricRef.current = null;
    };
  }, []);

  const handleUndo = useCallback(async () => {
    const canvas = fabricRef.current;
    if (!canvas || historyIdxRef.current <= 0) return;
    isRestoringRef.current = true;
    try {
      historyIdxRef.current -= 1;
      await canvas.loadFromJSON(JSON.parse(historyRef.current[historyIdxRef.current] ?? '{}'));
      canvas.requestRenderAll();
      setCanUndo(historyIdxRef.current > 0);
      setCanRedo(historyIdxRef.current < historyRef.current.length - 1);
      syncLayersAndSelection();
    } finally {
      isRestoringRef.current = false;
    }
  }, [syncLayersAndSelection]);

  const handleRedo = useCallback(async () => {
    const canvas = fabricRef.current;
    if (!canvas || historyIdxRef.current >= historyRef.current.length - 1) return;
    isRestoringRef.current = true;
    try {
      historyIdxRef.current += 1;
      await canvas.loadFromJSON(JSON.parse(historyRef.current[historyIdxRef.current] ?? '{}'));
      canvas.requestRenderAll();
      setCanUndo(historyIdxRef.current > 0);
      setCanRedo(historyIdxRef.current < historyRef.current.length - 1);
      syncLayersAndSelection();
    } finally {
      isRestoringRef.current = false;
    }
  }, [syncLayersAndSelection]);

  const deleteSelected = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const active = canvas.getActiveObjects();
    if (!active.length) return;
    for (const obj of active) canvas.remove(obj);
    canvas.discardActiveObject();
    canvas.requestRenderAll();
    syncLayersAndSelection();
  }, [syncLayersAndSelection]);

  const duplicateSelected = useCallback(async () => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !active) return;
    const cloned = await active.clone();
    cloned.set({ left: (active.left ?? 0) + 28, top: (active.top ?? 0) + 28 });
    canvas.add(cloned);
    canvas.setActiveObject(cloned);
    canvas.requestRenderAll();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      const active = fabricRef.current?.getActiveObject();
      if (active instanceof IText && active.isEditing) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) void handleRedo();
        else void handleUndo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        void duplicateSelected();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        deleteSelected();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deleteSelected, duplicateSelected, handleRedo, handleUndo]);

  const updateActiveObject = (updater: (obj: FabricObject) => void) => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !active) return;
    updater(active);
    active.setCoords();
    canvas.requestRenderAll();
    syncLayersAndSelection();
    pushHistory();
  };

  const addText = (text: string, fontSize: number, fontWeight: 'bold' | '600' | 'normal') => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const item = new IText(text, {
      left: canvas.getWidth() / 2,
      top: canvas.getHeight() / 2,
      originX: 'center',
      originY: 'center',
      fontSize,
      fontWeight,
      fontFamily: FONT_FAMILIES[0],
      fill: '#111111',
    });
    canvas.add(item);
    canvas.setActiveObject(item);
    canvas.requestRenderAll();
  };

  const addShape = (kind: 'rect' | 'rounded' | 'circle' | 'triangle' | 'line') => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const cx = canvas.getWidth() / 2;
    const cy = canvas.getHeight() / 2;

    const obj: FabricObject =
      kind === 'circle'
        ? new Circle({
            left: cx,
            top: cy,
            originX: 'center',
            originY: 'center',
            radius: 90,
            fill: '#18181b',
          })
        : kind === 'triangle'
          ? new Triangle({
              left: cx,
              top: cy,
              originX: 'center',
              originY: 'center',
              width: 180,
              height: 160,
              fill: '#2563eb',
            })
          : kind === 'line'
            ? new Line([cx - 140, cy, cx + 140, cy], {
                originX: 'center',
                originY: 'center',
                stroke: '#111111',
                strokeWidth: 6,
              })
            : new Rect({
                left: cx,
                top: cy,
                originX: 'center',
                originY: 'center',
                width: 220,
                height: 150,
                rx: kind === 'rounded' ? 24 : 0,
                ry: kind === 'rounded' ? 24 : 0,
                fill: '#18181b',
              });

    canvas.add(obj);
    canvas.setActiveObject(obj);
    canvas.requestRenderAll();
  };

  const handleAddQrCode = async () => {
    const canvas = fabricRef.current;
    if (!canvas || !qrInput.trim()) return;
    const dataUrl = await QRCode.toDataURL(qrInput.trim(), {
      width: 400,
      margin: 2,
      color: { dark: '#111111', light: '#ffffff' },
    });
    const img = await FabricImage.fromURL(dataUrl);
    img.scaleToWidth(220);
    img.set({
      left: canvas.getWidth() / 2,
      top: canvas.getHeight() / 2,
      originX: 'center',
      originY: 'center',
    });
    canvas.add(img);
    canvas.setActiveObject(img);
    canvas.requestRenderAll();
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      const img = await FabricImage.fromURL(String(reader.result ?? ''));
      const maxW = canvas.getWidth() * 0.55;
      if ((img.width ?? 0) > maxW) img.scaleToWidth(maxW);
      img.set({
        left: canvas.getWidth() / 2,
        top: canvas.getHeight() / 2,
        originX: 'center',
        originY: 'center',
      });
      canvas.add(img);
      canvas.setActiveObject(img);
      canvas.requestRenderAll();
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const applyCanvasPreset = (width: number, height: number) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    canvas.setDimensions({ width, height });
    setCanvasSize({ width, height });
    canvas.requestRenderAll();
    fitToViewport(width, height);
    pushHistory();
  };

  const applyTemplate = (tpl: StarterTemplate) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    applyCanvasPreset(tpl.width, tpl.height);
    tpl.apply(canvas);
    setBgColor(tpl.previewBg);
    pushHistory();
  };

  const applyBackgroundColor = (color: string) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    setBgColor(color);
    canvas.backgroundColor = color;
    canvas.requestRenderAll();
    pushHistory();
  };

  const handleSave = async (): Promise<SavedDesign | null> => {
    const canvas = fabricRef.current;
    if (!canvas) return null;
    setStatusMessage(null);
    canvas.discardActiveObject();
    canvas.requestRenderAll();

    const json = canvas.toJSON() as unknown as Record<string, unknown>;
    const thumbnailDataUrl = canvas.toDataURL({ format: 'png', multiplier: 0.35 });
    const orientation = canvasSize.width > canvasSize.height ? 'landscape' : 'portrait';

    const designJson: FabricDesignJson = {
      version: 2,
      width: canvasSize.width,
      height: canvasSize.height,
      orientation,
      thumbnailDataUrl,
      fabricJson: json,
    };

    const saved = await saveDesignMutation.mutateAsync({
      ...(editingDesignId ? { id: editingDesignId } : {}),
      productId: initialDesign?.productId || productId,
      name: designName.trim() || `${productName} Design`,
      designJson,
    });

    setEditingDesignId(saved.id);
    setStatusMessage(`Saved "${saved.name}"`);
    onSaved?.(saved);
    return saved;
  };

  const exportSlug = (designName.trim() || 'printos-design').replace(/\s+/g, '-').toLowerCase();

  const handleDownloadPng = () => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    canvas.discardActiveObject();
    canvas.requestRenderAll();
    const a = document.createElement('a');
    a.href = canvas.toDataURL({ format: 'png', multiplier: 2 });
    a.download = `${exportSlug}.png`;
    a.click();
  };

  const handleDownloadPdf = () => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    setIsExporting(true);
    try {
      canvas.discardActiveObject();
      canvas.requestRenderAll();
      const dataUrl = canvas.toDataURL({ format: 'png', multiplier: 2 });
      const orientation = canvasSize.width >= canvasSize.height ? 'landscape' : 'portrait';
      const pdf = new jsPDF({
        orientation,
        unit: 'px',
        format: [canvasSize.width, canvasSize.height],
      });
      pdf.addImage(dataUrl, 'PNG', 0, 0, canvasSize.width, canvasSize.height);
      pdf.save(`${exportSlug}.pdf`);
    } finally {
      setIsExporting(false);
    }
  };

  const handleUseForOrder = async () => {
    if (onOrderWithSavedDesign) {
      const saved = await handleSave();
      if (saved) onOrderWithSavedDesign(saved);
      return;
    }

    const canvas = fabricRef.current;
    if (!canvas || !onExportPng) return;
    setIsExporting(true);
    try {
      canvas.discardActiveObject();
      canvas.requestRenderAll();
      const dataUrl = canvas.toDataURL({ format: 'png', multiplier: 2 });
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      onExportPng(new File([blob], `${exportSlug}.png`, { type: 'image/png' }));
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-background overflow-hidden select-none">
      <StudioHeader
        designName={designName}
        onDesignNameChange={setDesignName}
        productBadge={productId !== 'standalone' ? productName : undefined}
        backHref={backHref}
        backLabel={backLabel}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={() => void handleUndo()}
        onRedo={() => void handleRedo()}
        statusMessage={statusMessage}
        showSafeArea={showSafeArea}
        onToggleSafeArea={() => setShowSafeArea((v) => !v)}
        isSaving={saveDesignMutation.isPending}
        onSave={() => void handleSave()}
        isExporting={isExporting}
        onDownloadPng={handleDownloadPng}
        onDownloadPdf={handleDownloadPdf}
        hasOrderCallback={Boolean(onExportPng || onOrderWithSavedDesign)}
        orderActionLabel={orderActionLabel}
        onUseForOrder={() => void handleUseForOrder()}
        onClose={onClose}
      />

      <div className="flex flex-1 min-h-0">
        <StudioSidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onApplyTemplate={applyTemplate}
          onAddText={addText}
          onAddShape={addShape}
          qrInput={qrInput}
          onQrInputChange={setQrInput}
          onAddQrCode={() => void handleAddQrCode()}
          fileInputRef={fileInputRef}
          onImageUpload={handleImageUpload}
          canvasSize={canvasSize}
          onApplyPreset={applyCanvasPreset}
          bgColor={bgColor}
          onBgColorChange={applyBackgroundColor}
          layers={layers}
          onSelectLayer={(id) => {
            const canvas = fabricRef.current;
            const obj = canvas?.getObjects().filter((o) => !o.excludeFromExport)[id];
            if (canvas && obj) {
              canvas.setActiveObject(obj);
              canvas.requestRenderAll();
              syncLayersAndSelection();
            }
          }}
          onToggleLayerVisibility={(id) => {
            const canvas = fabricRef.current;
            const obj = canvas?.getObjects().filter((o) => !o.excludeFromExport)[id];
            if (canvas && obj) {
              obj.set('visible', !obj.visible);
              canvas.requestRenderAll();
              syncLayersAndSelection();
            }
          }}
        />

        <div className="flex-1 min-w-0 flex flex-col bg-muted/40 relative">
          <SelectionToolbar
            selection={selection}
            onUpdateObject={updateActiveObject}
            onBringForward={() => {
              const c = fabricRef.current;
              const a = c?.getActiveObject();
              if (c && a) {
                c.bringObjectForward(a);
                syncLayersAndSelection();
              }
            }}
            onSendBackward={() => {
              const c = fabricRef.current;
              const a = c?.getActiveObject();
              if (c && a) {
                c.sendObjectBackwards(a);
                syncLayersAndSelection();
              }
            }}
            onDuplicate={() => void duplicateSelected()}
            onDelete={deleteSelected}
          />

          <CanvasViewport
            viewportRef={viewportRef}
            canvasElRef={canvasElRef}
            canvasSize={canvasSize}
            zoom={zoom}
            showSafeArea={showSafeArea}
            onZoomChange={setZoom}
            onFitToScreen={() => fitToViewport(canvasSize.width, canvasSize.height)}
          />
        </div>
      </div>
    </div>
  );
}
