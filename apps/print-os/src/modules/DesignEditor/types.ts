export type SidebarTab =
  'templates' | 'text' | 'elements' | 'qrcode' | 'uploads' | 'background' | 'layers';

export interface SelectionState {
  type: string;
  fill: string;
  stroke: string;
  strokeWidth: number;
  opacity: number;
  locked: boolean;
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: string | number;
  fontStyle?: string;
  underline?: boolean;
  textAlign?: string;
}

export interface LayerItem {
  id: number;
  label: string;
  type: string;
  visible: boolean;
  locked: boolean;
}

export const FONT_FAMILIES = [
  'Inter, system-ui, sans-serif',
  'Georgia, serif',
  'Playfair Display, serif',
  'Arial, sans-serif',
  'Trebuchet MS, sans-serif',
  'Courier New, monospace',
] as const;

export const PRINT_PALETTE = [
  '#ffffff',
  '#f4f4f5',
  '#111111',
  '#18181b',
  '#0f172a',
  '#1e3a8a',
  '#047857',
  '#b91c1c',
  '#d97706',
  '#facc15',
  '#38bdf8',
  '#ec4899',
] as const;
