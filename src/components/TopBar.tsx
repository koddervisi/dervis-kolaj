import { Download, LayoutGrid, ShieldCheck, Sparkles, Trash2 } from 'lucide-react';
import type { Dict, Lang } from '../i18n';

interface TopBarProps {
  lang: Lang;
  t: Dict;
  onLangChange: (lang: Lang) => void;
  onLoadDemo: () => void;
  onClear: () => void;
  onDownload: () => void;
  hasPhotos: boolean;
  isExporting: boolean;
}

export function TopBar({
  lang,
  t,
  onLangChange,
  onLoadDemo,
  onClear,
  onDownload,
  hasPhotos,
  isExporting,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-12 shrink-0 border-b border-white/10 bg-[#09090b]/92 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-2 px-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-violet-500/40 bg-violet-500/15 text-violet-300 shadow-inner shadow-violet-500/20">
            <LayoutGrid className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-extrabold tracking-tight text-zinc-100">{t.appName}</div>
            <div className="text-[10px] text-zinc-400">{t.appSubtitle}</div>
          </div>
        </div>

        <div
          data-testid="privacy-badge"
          className="hidden items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-1 font-mono text-[11px] text-violet-200 md:flex"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
          <span>{t.privacyBadge}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <div
            role="group"
            aria-label="Language"
            className="flex items-center rounded-lg border border-white/10 bg-[#111216] p-0.5 font-mono text-[11px]"
          >
            <button
              type="button"
              data-testid="lang-tr"
              aria-pressed={lang === 'tr'}
              onClick={() => onLangChange('tr')}
              className={`rounded-md px-2 py-0.5 font-semibold transition ${
                lang === 'tr' ? 'bg-violet-500/25 text-violet-200' : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              TR
            </button>
            <button
              type="button"
              data-testid="lang-en"
              aria-pressed={lang === 'en'}
              onClick={() => onLangChange('en')}
              className={`rounded-md px-2 py-0.5 font-semibold transition ${
                lang === 'en' ? 'bg-violet-500/25 text-violet-200' : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            data-testid="btn-demo"
            onClick={onLoadDemo}
            className="flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/12 px-2.5 py-1 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/22"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t.demoBtn}</span>
          </button>

          {hasPhotos && (
            <button
              type="button"
              data-testid="btn-clear"
              onClick={onClear}
              title={t.clearAll}
              className="flex items-center justify-center rounded-lg border border-white/10 bg-[#111216] p-1.5 text-zinc-400 transition hover:border-rose-500/40 hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            data-testid="btn-top-download"
            disabled={!hasPhotos || isExporting}
            onClick={onDownload}
            className="flex items-center gap-1.5 rounded-lg bg-violet-500 px-3 py-1 text-xs font-bold text-white shadow-sm shadow-violet-500/30 transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{t.downloadHd}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
