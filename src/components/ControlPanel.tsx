import { Download, SlidersHorizontal, Tag } from 'lucide-react';
import type { Dict } from '../i18n';
import {
  BG_SWATCHES,
  type AspectId,
  type CollageSettings,
  type ExportFormat,
  type LayoutId,
} from '../utils/collageLayout';

interface ControlPanelProps {
  t: Dict;
  settings: CollageSettings;
  onChange: (next: CollageSettings) => void;
  onDownload: () => void;
  isExporting: boolean;
  hasPhotos: boolean;
}

function LayoutMiniIcon({ layout, active }: { layout: LayoutId; active: boolean }) {
  const fill = active ? '#c4b5fd' : '#71717a';
  const stroke = active ? '#8b5cf6' : '#3f3f46';
  return (
    <svg viewBox="0 0 28 20" className="h-5 w-7 shrink-0" aria-hidden="true">
      <rect x="0.5" y="0.5" width="27" height="19" rx="3" fill="none" stroke={stroke} strokeWidth="1" />
      {layout === 'before_after' && (
        <>
          <rect x="2.5" y="2.5" width="10.5" height="15" rx="1.5" fill={fill} />
          <rect x="15" y="2.5" width="10.5" height="15" rx="1.5" fill={fill} opacity="0.75" />
        </>
      )}
      {layout === 'grid_2x2' && (
        <>
          <rect x="2.5" y="2.5" width="10.5" height="6.8" rx="1.2" fill={fill} />
          <rect x="15" y="2.5" width="10.5" height="6.8" rx="1.2" fill={fill} opacity="0.8" />
          <rect x="2.5" y="10.7" width="10.5" height="6.8" rx="1.2" fill={fill} opacity="0.8" />
          <rect x="15" y="10.7" width="10.5" height="6.8" rx="1.2" fill={fill} />
        </>
      )}
      {layout === 'strip_3v' && (
        <>
          <rect x="2.5" y="2.5" width="6.6" height="15" rx="1.2" fill={fill} />
          <rect x="10.7" y="2.5" width="6.6" height="15" rx="1.2" fill={fill} opacity="0.82" />
          <rect x="18.9" y="2.5" width="6.6" height="15" rx="1.2" fill={fill} opacity="0.65" />
        </>
      )}
      {layout === 'magazine_4' && (
        <>
          <rect x="2.5" y="2.5" width="13" height="15" rx="1.2" fill={fill} />
          <rect x="17.2" y="2.5" width="8.3" height="4" rx="1" fill={fill} opacity="0.85" />
          <rect x="17.2" y="8" width="8.3" height="4" rx="1" fill={fill} opacity="0.7" />
          <rect x="17.2" y="13.5" width="8.3" height="4" rx="1" fill={fill} opacity="0.55" />
        </>
      )}
      {layout === 'story_1plus2' && (
        <>
          <rect x="2.5" y="2.5" width="23" height="8" rx="1.2" fill={fill} />
          <rect x="2.5" y="12" width="10.7" height="5.5" rx="1.2" fill={fill} opacity="0.8" />
          <rect x="14.8" y="12" width="10.7" height="5.5" rx="1.2" fill={fill} opacity="0.65" />
        </>
      )}
      {layout === 'strip_3h' && (
        <>
          <rect x="2.5" y="2.5" width="23" height="4" rx="1" fill={fill} />
          <rect x="2.5" y="8" width="23" height="4" rx="1" fill={fill} opacity="0.82" />
          <rect x="2.5" y="13.5" width="23" height="4" rx="1" fill={fill} opacity="0.65" />
        </>
      )}
    </svg>
  );
}

const LAYOUT_ORDER: LayoutId[] = [
  'before_after',
  'grid_2x2',
  'strip_3v',
  'magazine_4',
  'story_1plus2',
  'strip_3h',
];

const ASPECT_ORDER: AspectId[] = ['square_1_1', 'portrait_4_5', 'story_9_16', 'wide_16_9'];

export function ControlPanel({
  t,
  settings,
  onChange,
  onDownload,
  isExporting,
  hasPhotos,
}: ControlPanelProps) {
  const formats: { value: ExportFormat; label: string; testid: string }[] = [
    { value: 'image/png', label: 'HD PNG', testid: 'fmt-png' },
    { value: 'image/jpeg', label: 'HD JPG', testid: 'fmt-jpg' },
  ];

  return (
    <aside className="flex flex-col justify-between gap-2.5 rounded-2xl border border-white/10 bg-[#111216] p-3">
      <div className="flex flex-col gap-2.5">
        {/* Title */}
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <div className="flex items-center gap-1.5 text-xs font-extrabold tracking-tight text-zinc-100">
            <SlidersHorizontal className="h-3.5 w-3.5 text-violet-400" />
            <span>{t.panelTitle}</span>
          </div>
          <span className="font-mono text-[10px] font-semibold text-amber-300">CANVAS 2D</span>
        </div>

        {/* 6 Layouts */}
        <div>
          <div className="mb-1.5 font-mono text-[10px] font-semibold tracking-wider text-zinc-400">
            {t.layoutsLabel}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {LAYOUT_ORDER.map((id) => {
              const active = settings.layout === id;
              return (
                <button
                  key={id}
                  type="button"
                  data-testid={`layout-${id}`}
                  onClick={() => onChange({ ...settings, layout: id })}
                  className={`flex items-center gap-2 rounded-xl border px-2 py-1.5 text-left transition ${
                    active
                      ? 'border-violet-500/75 bg-violet-500/18 text-zinc-100 shadow-sm shadow-violet-500/20'
                      : 'border-white/10 bg-[#16181f] text-zinc-400 hover:border-white/20 hover:text-zinc-100'
                  }`}
                >
                  <LayoutMiniIcon layout={id} active={active} />
                  <span className="truncate text-[11px] font-bold leading-tight">
                    {t.layoutNames[id]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4 Aspect Ratios */}
        <div>
          <div className="mb-1.5 font-mono text-[10px] font-semibold tracking-wider text-zinc-400">
            {t.aspectLabel}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {ASPECT_ORDER.map((id) => {
              const active = settings.aspect === id;
              return (
                <button
                  key={id}
                  type="button"
                  data-testid={`aspect-${id}`}
                  onClick={() => onChange({ ...settings, aspect: id })}
                  className={`rounded-lg border px-2 py-1.5 font-mono text-[11px] font-bold transition ${
                    active
                      ? 'border-amber-400/70 bg-amber-500/15 text-amber-200'
                      : 'border-white/10 bg-[#16181f] text-zinc-400 hover:border-white/20 hover:text-zinc-100'
                  }`}
                >
                  {t.aspectNames[id]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Gap & Corner Radius Sliders */}
        <div className="space-y-2 rounded-xl border border-white/10 bg-[#16181f] p-2.5">
          <div>
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-zinc-200">{t.spacingLabel}</span>
              <span className="font-mono font-bold text-violet-300">{settings.gap} px</span>
            </div>
            <input
              type="range"
              data-testid="slider-gap"
              min={0}
              max={48}
              step={2}
              value={settings.gap}
              onChange={(e) => onChange({ ...settings, gap: Number(e.target.value) })}
              className="h-1.5 w-full cursor-pointer"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-zinc-200">{t.radiusLabel}</span>
              <span className="font-mono font-bold text-violet-300">{settings.radius} px</span>
            </div>
            <input
              type="range"
              data-testid="slider-radius"
              min={0}
              max={64}
              step={2}
              value={settings.radius}
              onChange={(e) => onChange({ ...settings, radius: Number(e.target.value) })}
              className="h-1.5 w-full cursor-pointer"
            />
          </div>
        </div>

        {/* Frame Background Swatches */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold tracking-wider text-zinc-400">
              {t.frameColorLabel}
            </span>
            <span className="font-mono text-[10px] text-zinc-500">
              {settings.bgColor.toUpperCase()}
            </span>
          </div>
          <div className="flex items-center justify-between gap-1.5 rounded-xl border border-white/10 bg-[#16181f] px-2.5 py-2">
            {BG_SWATCHES.map((sw) => {
              const active = settings.bgColor.toLowerCase() === sw.hex.toLowerCase();
              return (
                <button
                  key={sw.id}
                  type="button"
                  data-testid={`swatch-${sw.id}`}
                  aria-label={sw.label}
                  onClick={() => onChange({ ...settings, bgColor: sw.hex })}
                  className={`h-6 w-6 rounded-full border-2 transition ${
                    active
                      ? 'scale-110 border-amber-400 ring-2 ring-violet-500/60'
                      : 'border-white/25 hover:scale-105'
                  }`}
                  style={{ backgroundColor: sw.hex }}
                />
              );
            })}
          </div>
        </div>

        {/* ÖNCE / SONRA Corner Badges Toggle */}
        <button
          type="button"
          data-testid="toggle-badges"
          aria-pressed={settings.showBeforeAfterBadges}
          onClick={() =>
            onChange({
              ...settings,
              showBeforeAfterBadges: !settings.showBeforeAfterBadges,
            })
          }
          className={`flex items-center justify-between rounded-xl border px-2.5 py-2 text-left transition ${
            settings.showBeforeAfterBadges
              ? 'border-amber-400/65 bg-amber-500/14 text-amber-200'
              : 'border-white/10 bg-[#16181f] text-zinc-300 hover:border-white/20'
          }`}
        >
          <div className="flex items-center gap-2">
            <Tag className="h-3.5 w-3.5 text-amber-400" />
            <div>
              <div className="text-[11px] font-bold leading-tight">{t.badgesLabel}</div>
              <div className="text-[10px] text-zinc-400">{t.badgesHint}</div>
            </div>
          </div>
          <span
            className={`flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition ${
              settings.showBeforeAfterBadges ? 'bg-amber-400' : 'bg-zinc-700'
            }`}
          >
            <span
              className={`h-4 w-4 rounded-full bg-[#09090b] transition-transform ${
                settings.showBeforeAfterBadges ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </span>
        </button>
      </div>

      {/* Format + HD Download CTA */}
      <div className="space-y-2 border-t border-white/10 pt-2.5">
        <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-[#09090b] p-1">
          {formats.map((f) => {
            const active = settings.format === f.value;
            return (
              <button
                key={f.value}
                type="button"
                data-testid={f.testid}
                onClick={() => onChange({ ...settings, format: f.value })}
                className={`rounded-lg py-1 font-mono text-[11px] font-bold transition ${
                  active ? 'bg-violet-500 text-white' : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          data-testid="btn-download-hd"
          disabled={!hasPhotos || isExporting}
          onClick={onDownload}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 via-violet-500 to-amber-500 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-violet-500/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Download className="h-4 w-4" />
          <span>{isExporting ? t.exportingBtn : t.exportBtn}</span>
        </button>
      </div>
    </aside>
  );
}
