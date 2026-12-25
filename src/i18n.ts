export type Lang = 'tr' | 'en';

export interface Dict {
  appName: string;
  appSubtitle: string;
  privacyBadge: string;
  demoBtn: string;
  downloadHd: string;
  clearAll: string;
  heroTitleA: string;
  heroTitleAccent: string;
  heroSub: string;
  dropTitle: string;
  dropSub: string;
  selectFiles: string;
  loadDemoHero: string;
  privacyFoot: string;
  panelTitle: string;
  layoutsLabel: string;
  aspectLabel: string;
  spacingLabel: string;
  radiusLabel: string;
  frameColorLabel: string;
  badgesLabel: string;
  badgesHint: string;
  beforeTag: string;
  afterTag: string;
  formatLabel: string;
  watermarkFreeTag: string;
  exportingBtn: string;
  exportBtn: string;
  exportToastTitle: string;
  exportToastSub: string;
  addMore: string;
  swapHint: string;
  slotEmpty: string;
  layoutNames: Record<
    'before_after' | 'grid_2x2' | 'strip_3v' | 'magazine_4' | 'story_1plus2' | 'strip_3h',
    string
  >;
  aspectNames: Record<'square_1_1' | 'portrait_4_5' | 'story_9_16' | 'wide_16_9', string>;
}

export const I18N: Record<Lang, Dict> = {
  tr: {
    appName: 'Derviş Kolaj',
    appSubtitle: 'Filigransız Kolaj & Önce/Sonra Stüdyosu',
    privacyBadge: '0 Byte Sunucuya Gider · %100 Tarayıcı İçi',
    demoBtn: '4 Demo Foto',
    downloadHd: 'HD İndir',
    clearAll: 'Temizle',
    heroTitleA: 'Instagram, Story ve Önce/Sonra Kolajını',
    heroTitleAccent: 'Filigransız & Saniyeler İçinde Hazırla',
    heroSub:
      'Fotoğraflarını hiçbir sunucuya yüklemeden 6 hazır şablon, 4 oran, çerçeve rengi ve ÖNCE/SONRA rozetiyle HD PNG/JPG indir.',
    dropTitle: 'Fotoğrafları sürükle bırak veya seç',
    dropSub: 'PNG, JPG, WebP · Filigransız HD çıktı · 0 Byte sunucu',
    selectFiles: 'Fotoğraf Seç',
    loadDemoHero: 'Örnek 4 Fotoğraf Yükle',
    privacyFoot: 'Fotoğrafların cihazından çıkmaz · Abonelik yok, filigran yok, 0 TL',
    panelTitle: 'Kolaj Ayarları',
    layoutsLabel: '6 ŞABLON',
    aspectLabel: 'ORAN & ÇERÇEVE',
    spacingLabel: 'Aralık',
    radiusLabel: 'Köşe Yuvarlama',
    frameColorLabel: 'ÇERÇEVE RENGİ',
    badgesLabel: 'ÖNCE / SONRA Rozeti',
    badgesHint: 'İlk 2 kareye köşe etiketi ekler',
    beforeTag: 'ÖNCE',
    afterTag: 'SONRA',
    formatLabel: 'HD ÇIKTI',
    watermarkFreeTag: 'Filigransız',
    exportingBtn: 'Hazırlanıyor...',
    exportBtn: 'Filigransız HD İndir',
    exportToastTitle: 'HD Kolaj İndirildi',
    exportToastSub: '0 Byte sunucuya gönderildi · Filigransız',
    addMore: 'Foto Ekle',
    swapHint: 'Sıralamayı değiştirmek için iki kareye tıkla',
    slotEmpty: 'Kare',
    layoutNames: {
      before_after: "2'li Önce/Sonra",
      grid_2x2: '2×2 Kare',
      strip_3v: "3'lü Dikey",
      magazine_4: "4'lü Dergi",
      story_1plus2: '1+2 Hikaye',
      strip_3h: "3'lü Yatay",
    },
    aspectNames: {
      square_1_1: '1:1 IG',
      portrait_4_5: '4:5 Portre',
      story_9_16: '9:16 Story',
      wide_16_9: '16:9 Yatay',
    },
  },
  en: {
    appName: 'Dervis Collage',
    appSubtitle: 'Watermark-Free Collage & Before/After Studio',
    privacyBadge: '0 Bytes Uploaded · 100% In-Browser',
    demoBtn: '4 Demo Photos',
    downloadHd: 'Download HD',
    clearAll: 'Clear',
    heroTitleA: 'Build Instagram, Story & Before/After Collages',
    heroTitleAccent: 'Watermark-Free in Seconds',
    heroSub:
      'Compose crisp HD PNG/JPG collages with 6 grid templates, 4 social ratios, custom frames, and BEFORE/AFTER badges — locally in your browser.',
    dropTitle: 'Drag & drop photos or browse',
    dropSub: 'PNG, JPG, WebP · Watermark-free HD export · 0 bytes uploaded',
    selectFiles: 'Select Photos',
    loadDemoHero: 'Load 4 Demo Photos',
    privacyFoot: 'Photos never leave your device · No subscription, no watermark, $0',
    panelTitle: 'Collage Controls',
    layoutsLabel: '6 TEMPLATES',
    aspectLabel: 'ASPECT RATIO',
    spacingLabel: 'Spacing',
    radiusLabel: 'Corner Radius',
    frameColorLabel: 'FRAME COLOR',
    badgesLabel: 'BEFORE / AFTER Badges',
    badgesHint: 'Adds corner tags to first 2 cells',
    beforeTag: 'BEFORE',
    afterTag: 'AFTER',
    formatLabel: 'HD EXPORT',
    watermarkFreeTag: 'No Watermark',
    exportingBtn: 'Exporting...',
    exportBtn: 'Download Watermark-Free HD',
    exportToastTitle: 'HD Collage Downloaded',
    exportToastSub: '0 bytes uploaded · Zero watermark',
    addMore: 'Add Photo',
    swapHint: 'Click two thumbnails to swap order',
    slotEmpty: 'Slot',
    layoutNames: {
      before_after: '2-Up Compare',
      grid_2x2: '2×2 Square',
      strip_3v: '3-Up Vertical',
      magazine_4: '4-Up Editorial',
      story_1plus2: '1+2 Story',
      strip_3h: '3-Up Horizontal',
    },
    aspectNames: {
      square_1_1: '1:1 IG',
      portrait_4_5: '4:5 Portrait',
      story_9_16: '9:16 Story',
      wide_16_9: '16:9 Wide',
    },
  },
};

export function detectInitialLang(): Lang {
  const params = new URLSearchParams(window.location.search);
  const q = params.get('lang');
  if (q === 'en' || q === 'tr') return q;
  try {
    const saved = localStorage.getItem('dervis-kolaj-lang');
    if (saved === 'en' || saved === 'tr') return saved;
  } catch {
    // ignore storage errors
  }
  return 'tr';
}
