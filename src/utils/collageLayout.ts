export type LayoutId =
  | 'before_after'
  | 'grid_2x2'
  | 'strip_3v'
  | 'magazine_4'
  | 'story_1plus2'
  | 'strip_3h';

export type AspectId = 'square_1_1' | 'portrait_4_5' | 'story_9_16' | 'wide_16_9';

export type ExportFormat = 'image/png' | 'image/jpeg';

export interface CollageSettings {
  layout: LayoutId;
  aspect: AspectId;
  gap: number;
  radius: number;
  bgColor: string;
  showBeforeAfterBadges: boolean;
  format: ExportFormat;
}

export interface CellRect {
  index: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CropRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

export interface AspectSpec {
  id: AspectId;
  width: number;
  height: number;
  shortTag: string;
}

export const ASPECT_SPECS: Record<AspectId, AspectSpec> = {
  square_1_1: { id: 'square_1_1', width: 1080, height: 1080, shortTag: '1x1' },
  portrait_4_5: { id: 'portrait_4_5', width: 1080, height: 1350, shortTag: '4x5' },
  story_9_16: { id: 'story_9_16', width: 1080, height: 1920, shortTag: '9x16' },
  wide_16_9: { id: 'wide_16_9', width: 1920, height: 1080, shortTag: '16x9' },
};

export const LAYOUT_SLOT_COUNTS: Record<LayoutId, number> = {
  before_after: 2,
  grid_2x2: 4,
  strip_3v: 3,
  magazine_4: 4,
  story_1plus2: 3,
  strip_3h: 3,
};

export const BG_SWATCHES: { id: string; hex: string; label: string }[] = [
  { id: 'obsidian', hex: '#09090b', label: 'Obsidian' },
  { id: 'white', hex: '#ffffff', label: 'White' },
  { id: 'cream', hex: '#f5efe6', label: 'Cream' },
  { id: 'indigo', hex: '#1e1b4b', label: 'Indigo' },
  { id: 'violet', hex: '#3b0764', label: 'Violet' },
  { id: 'emerald', hex: '#064e3b', label: 'Emerald' },
  { id: 'gold', hex: '#f59e0b', label: 'Gold' },
];

export const DEFAULT_SETTINGS: CollageSettings = {
  layout: 'grid_2x2',
  aspect: 'square_1_1',
  gap: 20,
  radius: 24,
  bgColor: '#09090b',
  showBeforeAfterBadges: false,
  format: 'image/png',
};

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

/**
 * Computes non-overlapping pixel cell rectangles inside (canvasW x canvasH)
 * using equal outer padding and inner gutter `gap`.
 */
export function computeLayoutCells(
  layout: LayoutId,
  canvasW: number,
  canvasH: number,
  rawGap: number,
): CellRect[] {
  const safeW = Math.max(100, Math.round(canvasW));
  const safeH = Math.max(100, Math.round(canvasH));
  const maxGap = Math.floor(Math.min(safeW, safeH) / 10);
  const g = Math.round(clampNumber(rawGap, 0, maxGap));

  const innerW = safeW - g * 2;
  const innerH = safeH - g * 2;

  switch (layout) {
    case 'before_after': {
      const colW = (innerW - g) / 2;
      return [
        { index: 0, x: g, y: g, w: colW, h: innerH },
        { index: 1, x: g + colW + g, y: g, w: colW, h: innerH },
      ];
    }

    case 'grid_2x2': {
      const colW = (innerW - g) / 2;
      const rowH = (innerH - g) / 2;
      return [
        { index: 0, x: g, y: g, w: colW, h: rowH },
        { index: 1, x: g + colW + g, y: g, w: colW, h: rowH },
        { index: 2, x: g, y: g + rowH + g, w: colW, h: rowH },
        { index: 3, x: g + colW + g, y: g + rowH + g, w: colW, h: rowH },
      ];
    }

    case 'strip_3v': {
      const colW = (innerW - g * 2) / 3;
      return [0, 1, 2].map((i) => ({
        index: i,
        x: g + i * (colW + g),
        y: g,
        w: colW,
        h: innerH,
      }));
    }

    case 'strip_3h': {
      const rowH = (innerH - g * 2) / 3;
      return [0, 1, 2].map((i) => ({
        index: i,
        x: g,
        y: g + i * (rowH + g),
        w: innerW,
        h: rowH,
      }));
    }

    case 'story_1plus2': {
      const topH = (innerH - g) * 0.56;
      const botH = innerH - g - topH;
      const botW = (innerW - g) / 2;
      return [
        { index: 0, x: g, y: g, w: innerW, h: topH },
        { index: 1, x: g, y: g + topH + g, w: botW, h: botH },
        { index: 2, x: g + botW + g, y: g + topH + g, w: botW, h: botH },
      ];
    }

    case 'magazine_4': {
      const leftW = (innerW - g) * 0.56;
      const rightW = innerW - g - leftW;
      const rightRowH = (innerH - g * 2) / 3;
      return [
        { index: 0, x: g, y: g, w: leftW, h: innerH },
        { index: 1, x: g + leftW + g, y: g, w: rightW, h: rightRowH },
        { index: 2, x: g + leftW + g, y: g + rightRowH + g, w: rightW, h: rightRowH },
        { index: 3, x: g + leftW + g, y: g + (rightRowH + g) * 2, w: rightW, h: rightRowH },
      ];
    }
  }
}

/**
 * Center-cover source crop rectangle so source image fills destination cell without stretching.
 */
export function computeCoverCrop(
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number,
): CropRect {
  const srcRatio = srcW / Math.max(1, srcH);
  const dstRatio = dstW / Math.max(1, dstH);

  if (srcRatio > dstRatio) {
    const sw = srcH * dstRatio;
    return { sx: (srcW - sw) / 2, sy: 0, sw, sh: srcH };
  }
  const sh = srcW / dstRatio;
  return { sx: 0, sy: (srcH - sh) / 2, sw: srcW, sh };
}

export function buildCollageFilename(
  layout: LayoutId,
  aspect: AspectId,
  format: ExportFormat,
): string {
  const ext = format === 'image/jpeg' ? 'jpg' : 'png';
  const ratio = ASPECT_SPECS[aspect].shortTag;
  return `dervis-kolaj-${layout}-${ratio}.${ext}`;
}

export function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 160;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
