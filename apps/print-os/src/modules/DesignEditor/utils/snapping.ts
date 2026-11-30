import { type Canvas, Line } from 'fabric';

const SNAP_THRESHOLD = 6;

/**
 * Enables Figma/Canva-style center & edge alignment guides and snapping on a Fabric v6 Canvas.
 */
export function attachAlignmentGuides(canvas: Canvas): () => void {
  let verticalGuide: Line | null = null;
  let horizontalGuide: Line | null = null;

  const clearGuides = () => {
    if (verticalGuide) {
      canvas.remove(verticalGuide);
      verticalGuide = null;
    }
    if (horizontalGuide) {
      canvas.remove(horizontalGuide);
      horizontalGuide = null;
    }
  };

  const makeGuide = (coords: [number, number, number, number], color: string) =>
    new Line(coords, {
      stroke: color,
      strokeWidth: 1,
      strokeDashArray: [4, 4],
      selectable: false,
      evented: false,
      excludeFromExport: true,
    });

  const handleMoving = (e: { target?: import('fabric').FabricObject }) => {
    const active = e.target;
    if (!active) return;

    clearGuides();

    const cw = canvas.getWidth();
    const ch = canvas.getHeight();
    const center = active.getCenterPoint();
    const w = active.getScaledWidth();
    const h = active.getScaledHeight();

    let snapX: number | null = null;
    let snapY: number | null = null;

    // Canvas center X
    if (Math.abs(center.x - cw / 2) < SNAP_THRESHOLD) {
      snapX = cw / 2 - (active.originX === 'center' ? 0 : w / 2);
      verticalGuide = makeGuide([cw / 2, 0, cw / 2, ch], '#ef4444');
      canvas.add(verticalGuide);
    }

    // Canvas center Y
    if (Math.abs(center.y - ch / 2) < SNAP_THRESHOLD) {
      snapY = ch / 2 - (active.originY === 'center' ? 0 : h / 2);
      horizontalGuide = makeGuide([0, ch / 2, cw, ch / 2], '#ef4444');
      canvas.add(horizontalGuide);
    }

    // Inter-object center alignment
    for (const obj of canvas.getObjects()) {
      if (obj === active || obj === verticalGuide || obj === horizontalGuide) continue;
      const targetCenter = obj.getCenterPoint();

      if (snapX === null && Math.abs(center.x - targetCenter.x) < SNAP_THRESHOLD) {
        snapX = targetCenter.x - (active.originX === 'center' ? 0 : w / 2);
        verticalGuide = makeGuide([targetCenter.x, 0, targetCenter.x, ch], '#3b82f6');
        canvas.add(verticalGuide);
      }

      if (snapY === null && Math.abs(center.y - targetCenter.y) < SNAP_THRESHOLD) {
        snapY = targetCenter.y - (active.originY === 'center' ? 0 : h / 2);
        horizontalGuide = makeGuide([0, targetCenter.y, cw, targetCenter.y], '#3b82f6');
        canvas.add(horizontalGuide);
      }
    }

    if (snapX !== null) active.set('left', snapX);
    if (snapY !== null) active.set('top', snapY);
    active.setCoords();
  };

  const handleDone = () => {
    clearGuides();
    canvas.requestRenderAll();
  };

  canvas.on('object:moving', handleMoving);
  canvas.on('mouse:up', handleDone);
  canvas.on('object:modified', handleDone);

  return () => {
    clearGuides();
    canvas.off('object:moving', handleMoving);
    canvas.off('mouse:up', handleDone);
    canvas.off('object:modified', handleDone);
  };
}
