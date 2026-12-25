import { useRef, useState } from 'react';
import { ImagePlus, ShieldCheck, Sparkles } from 'lucide-react';
import { CollageStage, type ExportResultInfo } from './components/CollageStage';
import { ControlPanel } from './components/ControlPanel';
import { TopBar } from './components/TopBar';
import { detectInitialLang, I18N, type Lang } from './i18n';
import {
  buildCollageFilename,
  DEFAULT_SETTINGS,
  type CollageSettings,
} from './utils/collageLayout';
import {
  decodeImageFile,
  exportCollageBlob,
  generateDemoPhotos,
  type PhotoSlot,
} from './utils/collageRenderer';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectInitialLang());
  const [photos, setPhotos] = useState<PhotoSlot[]>([]);
  const [settings, setSettings] = useState<CollageSettings>({ ...DEFAULT_SETTINGS });
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [lastExport, setLastExport] = useState<ExportResultInfo | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const t = I18N[lang];

  const handleLangChange = (next: Lang) => {
    setLang(next);
    try {
      localStorage.setItem('dervis-kolaj-lang', next);
    } catch {
      // ignore storage errors
    }
    const url = new URL(window.location.href);
    url.searchParams.set('lang', next);
    window.history.replaceState({}, '', url.toString());
  };

  const handleLoadDemo = () => {
    setPhotos(generateDemoPhotos(lang));
    setSelectedSlot(null);
    setLastExport(null);
  };

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const loaded: PhotoSlot[] = [];
    for (let i = 0; i < fileList.length; i++) {
      try {
        const slot = await decodeImageFile(fileList[i]);
        loaded.push(slot);
      } catch {
        // skip unreadable non-image files
      }
    }
    if (loaded.length > 0) {
      setPhotos((prev) => [...prev, ...loaded]);
      setLastExport(null);
    }
  };

  const handleSlotClick = (idx: number) => {
    if (selectedSlot === null) {
      setSelectedSlot(idx);
      return;
    }
    if (selectedSlot === idx) {
      setSelectedSlot(null);
      return;
    }
    setPhotos((prev) => {
      const next = [...prev];
      const temp = next[selectedSlot];
      next[selectedSlot] = next[idx];
      next[idx] = temp;
      return next;
    });
    setSelectedSlot(null);
  };

  const handleDownload = async () => {
    if (photos.length === 0 || isExporting) return;
    setIsExporting(true);
    try {
      const { blob, width, height } = await exportCollageBlob(photos, settings, lang);
      const filename = buildCollageFilename(settings.layout, settings.aspect, settings.format);
      triggerDownload(blob, filename);
      setLastExport({
        filename,
        width,
        height,
        bytes: blob.size,
        timestamp: Date.now(),
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="studio-grid-bg flex min-h-screen flex-col md:h-screen md:overflow-hidden">
      <TopBar
        lang={lang}
        t={t}
        onLangChange={handleLangChange}
        onLoadDemo={handleLoadDemo}
        onClear={() => {
          setPhotos([]);
          setSelectedSlot(null);
          setLastExport(null);
        }}
        onDownload={handleDownload}
        hasPhotos={photos.length > 0}
        isExporting={isExporting}
      />

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />

      <main className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col px-3.5 py-2.5">
        {photos.length === 0 ? (
          <div className="my-auto flex flex-col items-center text-center">
            <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight text-zinc-100 sm:text-4xl">
              {t.heroTitleA}{' '}
              <span className="bg-gradient-to-r from-violet-400 to-amber-300 bg-clip-text text-transparent">
                {t.heroTitleAccent}
              </span>
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm text-zinc-400 sm:text-base">{t.heroSub}</p>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                handleFiles(e.dataTransfer.files);
              }}
              className={`mt-6 flex w-full max-w-2xl flex-col items-center rounded-2xl border-2 border-dashed p-8 transition ${
                dragActive
                  ? 'border-violet-400 bg-violet-500/12'
                  : 'border-white/15 bg-[#111216]/90 hover:border-violet-400/50'
              }`}
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-500/35 bg-violet-500/15 text-violet-300">
                <ImagePlus className="h-7 w-7" />
              </div>
              <div className="mt-4 text-base font-bold text-zinc-100">{t.dropTitle}</div>
              <div className="mt-1 font-mono text-xs text-zinc-400">{t.dropSub}</div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-xl bg-violet-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-500/25 transition hover:bg-violet-400"
                >
                  {t.selectFiles}
                </button>
                <button
                  type="button"
                  data-testid="btn-hero-demo"
                  onClick={handleLoadDemo}
                  className="flex items-center gap-2 rounded-xl border border-amber-400/45 bg-amber-500/15 px-5 py-2.5 text-sm font-bold text-amber-300 transition hover:bg-amber-500/25"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{t.loadDemoHero}</span>
                </button>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 font-mono text-xs text-zinc-400">
              <ShieldCheck className="h-4 w-4 text-amber-400" />
              <span>{t.privacyFoot}</span>
            </div>
          </div>
        ) : (
          <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 md:grid-cols-[1fr_300px]">
            <CollageStage
              t={t}
              lang={lang}
              photos={photos}
              settings={settings}
              selectedSlot={selectedSlot}
              onSlotClick={handleSlotClick}
              onAddMore={() => fileInputRef.current?.click()}
              lastExport={lastExport}
            />
            <ControlPanel
              t={t}
              settings={settings}
              onChange={(next) => {
                setSettings(next);
              }}
              onDownload={handleDownload}
              isExporting={isExporting}
              hasPhotos={photos.length > 0}
            />
          </div>
        )}
      </main>
    </div>
  );
}
