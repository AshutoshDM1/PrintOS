import type { ProductionOutputFormat, TemplatePlaceholderRuleDTO } from '@print-os/api-contract';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import sharp from 'sharp';
import { fitTextToPlaceholder, MM_TO_PT, type VariableDataRow } from './variable-data.js';

export interface ProductionTemplateSpec {
  productFamily: string;
  printAreaWidthMm: number;
  printAreaHeightMm: number;
  bleedMm: number;
  safeMarginMm: number;
  minDpi: number;
  colorProfile: string;
  supportedFonts: string[];
  outputNamingPattern: string;
  allowVariableData: boolean;
  placeholders: TemplatePlaceholderRuleDTO[];
}

export interface GeneratedArtifactPayload {
  rowIndex: number | null;
  fileName: string;
  format: 'pdf' | 'png';
  mimeType: string;
  buffer: Buffer;
  widthMm: number;
  heightMm: number;
  bleedMm: number;
  dpi: number;
}

function escapeXml(str: string): string {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function buildOutputBaseName(
  pattern: string,
  params: {
    orderNumber: string;
    productSlug: string;
    proofVersionNumber: number;
    rowIndex: number | null;
  },
): string {
  const raw = pattern
    .replaceAll('{orderNumber}', params.orderNumber)
    .replaceAll('{productSlug}', params.productSlug)
    .replaceAll('{proofVersion}', String(params.proofVersionNumber))
    .replaceAll(
      '{rowIndex}',
      params.rowIndex ? `r${String(params.rowIndex).padStart(4, '0')}` : '',
    );

  const cleaned = raw
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');

  if (params.rowIndex && !pattern.includes('{rowIndex}')) {
    return `${cleaned}_row_${String(params.rowIndex).padStart(4, '0')}`;
  }
  return cleaned || `${params.orderNumber}_v${params.proofVersionNumber}`;
}

async function normalizeArtworkToPng(
  artworkBuffer: Buffer | null,
  mimeType: string | null,
  targetWidthPx: number,
  targetHeightPx: number,
): Promise<Buffer | null> {
  if (!artworkBuffer || !mimeType) return null;
  if (mimeType === 'application/pdf') {
    return null;
  }

  return sharp(artworkBuffer)
    .resize(targetWidthPx, targetHeightPx, {
      fit: 'contain',
      background: { r: 255, g: 255, b: 255, alpha: 0 },
    })
    .png()
    .toBuffer();
}

export async function generateProductionOutputs(params: {
  spec: ProductionTemplateSpec;
  orderNumber: string;
  productSlug: string;
  proofVersionNumber: number;
  outputFormat: ProductionOutputFormat;
  artworkBuffer: Buffer | null;
  artworkMimeType: string | null;
  variableRows: VariableDataRow[] | null;
}): Promise<GeneratedArtifactPayload[]> {
  const { spec, orderNumber, productSlug, proofVersionNumber, outputFormat, variableRows } = params;

  const totalWidthMm = spec.printAreaWidthMm + 2 * spec.bleedMm;
  const totalHeightMm = spec.printAreaHeightMm + 2 * spec.bleedMm;
  const totalWidthPt = totalWidthMm * MM_TO_PT;
  const totalHeightPt = totalHeightMm * MM_TO_PT;
  const bleedPt = spec.bleedMm * MM_TO_PT;
  const trimWidthPt = spec.printAreaWidthMm * MM_TO_PT;
  const trimHeightPt = spec.printAreaHeightMm * MM_TO_PT;

  const rawWidthPx = Math.round((totalWidthMm / 25.4) * spec.minDpi);
  const rawHeightPx = Math.round((totalHeightMm / 25.4) * spec.minDpi);
  const scaleFactor = Math.min(1, 4096 / Math.max(rawWidthPx, rawHeightPx));
  const widthPx = Math.max(100, Math.round(rawWidthPx * scaleFactor));
  const heightPx = Math.max(100, Math.round(rawHeightPx * scaleFactor));

  const normalizedPng = await normalizeArtworkToPng(
    params.artworkBuffer,
    params.artworkMimeType,
    widthPx,
    heightPx,
  );

  const items: Array<{ rowIndex: number | null; values: Record<string, string> }> =
    variableRows && variableRows.length > 0
      ? variableRows.map((r) => ({ rowIndex: r.rowIndex, values: r.values }))
      : [{ rowIndex: null, values: {} }];

  const artifacts: GeneratedArtifactPayload[] = [];
  const wantsPdf = outputFormat === 'pdf' || outputFormat === 'both';
  const wantsPng = outputFormat === 'png' || outputFormat === 'both';

  for (const item of items) {
    const baseName = buildOutputBaseName(spec.outputNamingPattern, {
      orderNumber,
      productSlug,
      proofVersionNumber,
      rowIndex: item.rowIndex,
    });

    // Validate & fit all placeholders before creating files
    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const fittedPlaceholders = spec.placeholders.map((rule) => {
      const text = item.values[rule.key] ?? '';
      if (!text) {
        return { rule, text: '', fontSizePt: rule.maxFontPt };
      }
      const { fontSizePt } = fitTextToPlaceholder(
        text,
        rule,
        (sizePt) => font.widthOfTextAtSize(text, sizePt),
        item.rowIndex ?? undefined,
      );
      return { rule, text, fontSizePt };
    });

    if (wantsPdf) {
      const page = pdfDoc.addPage([totalWidthPt, totalHeightPt]);
      page.setBleedBox(0, 0, totalWidthPt, totalHeightPt);
      page.setTrimBox(bleedPt, bleedPt, trimWidthPt, trimHeightPt);

      if (normalizedPng) {
        const embeddedImg = await pdfDoc.embedPng(normalizedPng);
        page.drawImage(embeddedImg, {
          x: 0,
          y: 0,
          width: totalWidthPt,
          height: totalHeightPt,
        });
      }

      // Draw subtle crop marks at trim box corners
      if (bleedPt > 0) {
        const markLen = Math.min(bleedPt * 0.8, 12);
        const markColor = rgb(0.2, 0.2, 0.2);
        const corners = [
          [bleedPt, bleedPt],
          [bleedPt + trimWidthPt, bleedPt],
          [bleedPt, bleedPt + trimHeightPt],
          [bleedPt + trimWidthPt, bleedPt + trimHeightPt],
        ] as const;

        for (const [cx, cy] of corners) {
          const dx = cx === bleedPt ? -markLen : markLen;
          const dy = cy === bleedPt ? -markLen : markLen;
          page.drawLine({
            start: { x: cx, y: cy },
            end: { x: cx + dx, y: cy },
            thickness: 0.5,
            color: markColor,
          });
          page.drawLine({
            start: { x: cx, y: cy },
            end: { x: cx, y: cy + dy },
            thickness: 0.5,
            color: markColor,
          });
        }
      }

      for (const { rule, text, fontSizePt } of fittedPlaceholders) {
        if (!text) continue;
        const boxX = bleedPt + rule.xMm * MM_TO_PT;
        const boxW = rule.widthMm * MM_TO_PT;
        const boxH = rule.heightMm * MM_TO_PT;
        const boxTopY = totalHeightPt - bleedPt - rule.yMm * MM_TO_PT;
        const textWidth =
          font.widthOfTextAtSize(text, fontSizePt) +
          Math.max(0, text.length - 1) * rule.letterSpacing;
        const drawX = boxX + Math.max(0, (boxW - textWidth) / 2);
        const drawY = boxTopY - boxH / 2 - fontSizePt * 0.35;

        page.drawText(text, {
          x: drawX,
          y: drawY,
          size: fontSizePt,
          font,
          color: rgb(0.08, 0.08, 0.08),
        });
      }

      const pdfBytes = await pdfDoc.save();
      const pdfBuffer = Buffer.from(pdfBytes);

      artifacts.push({
        rowIndex: item.rowIndex,
        fileName: `${baseName}.pdf`,
        format: 'pdf',
        mimeType: 'application/pdf',
        buffer: pdfBuffer,
        widthMm: totalWidthMm,
        heightMm: totalHeightMm,
        bleedMm: spec.bleedMm,
        dpi: spec.minDpi,
      });
    }

    if (wantsPng) {
      const baseCanvas = sharp({
        create: {
          width: widthPx,
          height: heightPx,
          channels: 4,
          background: { r: 255, g: 255, b: 255, alpha: 1 },
        },
      });

      const composites: sharp.OverlayOptions[] = [];
      if (normalizedPng) {
        composites.push({ input: normalizedPng, top: 0, left: 0 });
      }

      if (fittedPlaceholders.some((f) => f.text.length > 0)) {
        const pxPerMm = widthPx / totalWidthMm;
        const svgTexts = fittedPlaceholders
          .filter((f) => f.text.length > 0)
          .map(({ rule, text, fontSizePt }) => {
            const cx = (spec.bleedMm + rule.xMm + rule.widthMm / 2) * pxPerMm;
            const cy = (spec.bleedMm + rule.yMm + rule.heightMm / 2) * pxPerMm;
            const fontPx = (fontSizePt / MM_TO_PT) * pxPerMm;
            const letterSpacingPx = (rule.letterSpacing / MM_TO_PT) * pxPerMm;
            return `<text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="${fontPx.toFixed(1)}" letter-spacing="${letterSpacingPx.toFixed(2)}" fill="#141414">${escapeXml(text)}</text>`;
          })
          .join('');

        const svgOverlay = Buffer.from(
          `<svg xmlns="http://www.w3.org/2000/svg" width="${widthPx}" height="${heightPx}">${svgTexts}</svg>`,
        );
        composites.push({ input: svgOverlay, top: 0, left: 0 });
      }

      const pngBuffer = await baseCanvas.composite(composites).png().toBuffer();

      artifacts.push({
        rowIndex: item.rowIndex,
        fileName: `${baseName}.png`,
        format: 'png',
        mimeType: 'image/png',
        buffer: pngBuffer,
        widthMm: totalWidthMm,
        heightMm: totalHeightMm,
        bleedMm: spec.bleedMm,
        dpi: spec.minDpi,
      });
    }
  }

  return artifacts;
}
