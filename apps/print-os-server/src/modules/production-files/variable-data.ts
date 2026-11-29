import type { TemplatePlaceholderRuleDTO } from '@print-os/api-contract';

export const MM_TO_PT = 72 / 25.4;
const MAX_VARIABLE_DATA_ROWS = 2000;

export interface VariableDataRow {
  rowIndex: number;
  values: Record<string, string>;
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseVariableDataCsv(
  csvText: string,
  placeholders: TemplatePlaceholderRuleDTO[],
): VariableDataRow[] {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) {
    throw new Error('CSV must include a header row and at least one data row.');
  }

  const headers = parseCsvLine(lines[0] ?? '');
  const headerIndex = new Map<string, number>();
  headers.forEach((h, idx) => {
    if (h) headerIndex.set(h, idx);
  });

  for (const placeholder of placeholders) {
    if (!headerIndex.has(placeholder.key)) {
      throw new Error(
        `CSV header is missing required placeholder column "${placeholder.key}" (${placeholder.label}).`,
      );
    }
  }

  const dataLines = lines.slice(1);
  if (dataLines.length > MAX_VARIABLE_DATA_ROWS) {
    throw new Error(`CSV exceeds the maximum limit of ${MAX_VARIABLE_DATA_ROWS} rows per job.`);
  }

  const rows: VariableDataRow[] = [];
  for (let i = 0; i < dataLines.length; i += 1) {
    const cells = parseCsvLine(dataLines[i] ?? '');
    const rowNumber = i + 1;
    const values: Record<string, string> = {};

    for (const placeholder of placeholders) {
      const colIdx = headerIndex.get(placeholder.key);
      const cellValue = colIdx !== undefined ? (cells[colIdx] ?? '').trim() : '';
      if (!cellValue) {
        throw new Error(
          `Row ${rowNumber}: missing value for placeholder "${placeholder.key}" (${placeholder.label}).`,
        );
      }
      values[placeholder.key] = cellValue;
    }

    rows.push({ rowIndex: rowNumber, values });
  }

  return rows;
}

export function fitTextToPlaceholder(
  text: string,
  rule: TemplatePlaceholderRuleDTO,
  measureWidthPt: (fontSizePt: number) => number,
  rowIndex?: number,
): { fontSizePt: number; totalWidthPt: number } {
  const boxWidthPt = rule.widthMm * MM_TO_PT;
  const boxHeightPt = rule.heightMm * MM_TO_PT;
  const maxAllowedPt = Math.min(rule.maxFontPt, boxHeightPt * 0.85);
  const trackingExtraPt = Math.max(0, text.length - 1) * rule.letterSpacing;

  const computeTotalWidth = (sizePt: number) => measureWidthPt(sizePt) + trackingExtraPt;

  if (!rule.shrinkToFit) {
    const width = computeTotalWidth(maxAllowedPt);
    if (width > boxWidthPt) {
      const prefix = rowIndex ? `Row ${rowIndex} ` : '';
      throw new Error(
        `${prefix}placeholder "${rule.label}": "${text}" overflows ${rule.widthMm} mm box at ${maxAllowedPt.toFixed(1)} pt.`,
      );
    }
    return { fontSizePt: maxAllowedPt, totalWidthPt: width };
  }

  for (let size = maxAllowedPt; size >= rule.minFontPt; size -= 0.5) {
    const width = computeTotalWidth(size);
    if (width <= boxWidthPt) {
      return { fontSizePt: size, totalWidthPt: width };
    }
  }

  const minWidth = computeTotalWidth(rule.minFontPt);
  if (minWidth <= boxWidthPt) {
    return { fontSizePt: rule.minFontPt, totalWidthPt: minWidth };
  }

  const prefix = rowIndex ? `Row ${rowIndex} ` : '';
  throw new Error(
    `${prefix}placeholder "${rule.label}": "${text}" overflows ${rule.widthMm} mm print area even at minimum font size ${rule.minFontPt} pt.`,
  );
}
