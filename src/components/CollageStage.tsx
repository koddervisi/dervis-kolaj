import { useEffect, useRef } from 'react';
import { ArrowLeftRight, CheckCircle2, ImagePlus, ShieldCheck, Sparkles } from 'lucide-react';
import type { Dict, Lang } from '../i18n';
import {
  ASPECT_SPECS,
  formatBytes,
  LAYOUT_SLOT_COUNTS,
  type CollageSettings,
} from '../utils/collageLayout';
import { renderCollageToCanvas, type PhotoSlot } from '../utils/collageRenderer';

export interface ExportResultInfo {
  filename: string;
  width: number;
  height: number;
  bytes: number;
  timestamp: number;
}

interface CollageStageProps {
  t: Dict;
  lang: Lang;
  photos: PhotoSlot[];
  settings: CollageSettings;
  selectedSlot: number | null;
  onSlotClick: (index: number) => void;
  onAddMore: () => void;
  lastExport: ExportResultInfo | null;
}

export function CollageStage({
  t,
  lang,
  photos,
  settings,
  selectedSlot,
  onSlotClick,
  onAddMore,
  lastExport,
}: CollageStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spec = ASPECT_SPECS[settings.aspect];
  const slotCount = LAYOUT_SLOT_COUNTS[settings.layout];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Preview scale keeps interactive redraw crisp and instant (< 12ms)
    const previewScale = spec.width > 1200 || spec.height > 1400 ? 0.5 : 0.65;
    renderCollageToCanvas(canvas, photos, settings, lang, previewScale);
  }, [photos, settings, lang, spec.width, spec.height]);

  return (
    <section className="flex min-h-0 flex-col gap-2.5 rounded-2xl border border-white/10 bg-[#111216]/90 p-3">
      {/* Stage Top Meta Bar */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 pb-2">
        <div className="flex items-center gap-2">
          <span className="rounded-md border border-violet-500/35 bg-violet-500/15 px-2 py-0.5 text-xs font-bold text-violet-200">
            {t.layoutNames[settings.layout]}
          </span>
          <span className="font-mono text-xs text-zinc-400">
            {spec.width}×{spec.height} px
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
            <Sparkles className="h-3 w-3" />
            {t.watermarkFreeTag}
          </span>
          <span className="hidden items-center gap-1 font-mono text-[10px] text-zinc-400 sm:inline-flex">
            <ArrowLeftRight className="h-3 w-3 text-violet-400" />
            {t.swapHint}
          </span>
        </div>
      </div>

      {/* Live Canvas Viewport */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#09090b]/90 p-3">
        <canvas
          ref={canvasRef}
          data-testid="collage-canvas"
          className="max-h-full max-w-full rounded-lg shadow-2xl shadow-black/70 ring-1 ring-white/10"
          style={{ width: 'auto', height: 'auto' }}
        />

        {lastExport && (
          <div
            data-testid="export-toast"
            className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2.5 rounded-xl border border-amber-400/45 bg-[#111216]/95 px-3.5 py-2 shadow-xl shadow-black/70 backdrop-blur-md"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-400" />
            <div className="leading-tight">
              <div className="flex items-center gap-2 text-xs font-bold text-zinc-100">
                <span>{t.exportToastTitle}</span>
                <span className="rounded bg-violet-500/20 px-1.5 py-0.5 font-mono text-[10px] text-violet-200">
                  {lastExport.width}×{lastExport.height} · {formatBytes(lastExport.bytes)}
                </span>
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[10px] text-zinc-400">
                <ShieldCheck className="h-3 w-3 text-amber-400" />
                <span>{lastExport.filename}</span>
                <span>·</span>
                <span className="text-amber-300">{t.exportToastSub}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Thumbnail Strip */}
      <div className="flex shrink-0 items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#16181f] px-2.5 py-2">
        <div className="flex items-center gap-2 overflow-x-auto">
          {photos.slice(0, 6).map((photo, idx) => {
            const isSelected = selectedSlot === idx;
            const isInActiveLayout = idx < slotCount;
            return (
              <button
                key={photo.id}
                type="button"
                data-testid={`thumb-${idx}`}
                onClick={() => onSlotClick(idx)}
                title={photo.name}
                className={`group relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                  isSelected
                    ? 'scale-105 border-amber-400 ring-2 ring-amber-400/40'
                    : isInActiveLayout
                      ? 'border-violet-500/50 hover:border-violet-400'
                      : 'border-white/10 opacity-50 hover:opacity-90'
                }`}
              >
                <img
                  src={photo.previewUrl}
                  alt={photo.name}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-1 top-1 rounded bg-black/75 px-1 font-mono text-[9px] font-bold text-zinc-100">
                  {idx + 1}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          data-testid="btn-add-more"
          onClick={onAddMore}
          className="flex shrink-0 items-center gap-1.5 rounded-lg border border-white/10 bg-[#111216] px-2.5 py-2 text-xs font-semibold text-zinc-200 transition hover:border-violet-400/50 hover:text-violet-200"
        >
          <ImagePlus className="h-3.5 w-3.5 text-violet-400" />
          <span>{t.addMore}</span>
        </button>
      </div>
    </section>
  );
}
