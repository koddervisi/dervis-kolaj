import { I18N, type Lang } from '../i18n';
import {
  ASPECT_SPECS,
  clampNumber,
  computeCoverCrop,
  computeLayoutCells,
  isLightHex,
  type CollageSettings,
} from './collageLayout';

export interface PhotoSlot {
  id: string;
  name: string;
  canvas: HTMLCanvasElement;
  previewUrl: string;
  width: number;
  height: number;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawSceneTexture(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number) {
  ctx.save();
  for (let i = 0; i < 65; i++) {
    const px = ((seed * 97 + i * 193) % 1000) / 1000 * w;
    const py = ((seed * 53 + i * 317) % 1000) / 1000 * h;
    const r = 1.5 + (i % 5) * 1.4;
    ctx.fillStyle = `rgba(255,255,255,${0.04 + (i % 4) * 0.025})`;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function createDemoSceneCanvas(index: number, lang: Lang): PhotoSlot {
  const size = 960;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const titlesTr = ['Boğaz Gün Batımı', 'Stüdyo Kahve', 'Kapadokya Şafağı', 'Gece Mimarisi'];
  const titlesEn = ['Bosphorus Sunset', 'Studio Espresso', 'Cappadocia Dawn', 'Night Skyline'];
  const name = lang === 'tr' ? titlesTr[index] : titlesEn[index];

  if (index === 0) {
    // 1. Bosphorus Golden Hour Sunset + Suspension Bridge
    const sky = ctx.createLinearGradient(0, 0, 0, size * 0.62);
    sky.addColorStop(0, '#1e1b4b');
    sky.addColorStop(0.45, '#7c2d6e');
    sky.addColorStop(0.82, '#ea580c');
    sky.addColorStop(1, '#fbbf24');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, size, size);

    // Sun + halo
    const sunGlow = ctx.createRadialGradient(size * 0.5, size * 0.52, 18, size * 0.5, size * 0.52, 260);
    sunGlow.addColorStop(0, 'rgba(254, 243, 199, 0.98)');
    sunGlow.addColorStop(0.35, 'rgba(251, 191, 36, 0.55)');
    sunGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.52, 76, 0, Math.PI * 2);
    ctx.fill();

    // Distant Anatolian hills
    ctx.fillStyle = '#2e1065';
    ctx.beginPath();
    ctx.moveTo(0, size * 0.6);
    ctx.quadraticCurveTo(size * 0.22, size * 0.48, size * 0.45, size * 0.59);
    ctx.quadraticCurveTo(size * 0.72, size * 0.46, size, size * 0.58);
    ctx.lineTo(size, size * 0.65);
    ctx.lineTo(0, size * 0.65);
    ctx.closePath();
    ctx.fill();

    // Bridge towers & suspension cables
    ctx.strokeStyle = '#18102e';
    ctx.fillStyle = '#18102e';
    const t1 = size * 0.26;
    const t2 = size * 0.74;
    ctx.fillRect(t1 - 12, size * 0.26, 24, size * 0.38);
    ctx.fillRect(t2 - 12, size * 0.26, 24, size * 0.38);
    ctx.fillRect(0, size * 0.55, size, 12);

    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.54);
    ctx.quadraticCurveTo(t1 * 0.5, size * 0.46, t1, size * 0.28);
    ctx.quadraticCurveTo(size * 0.5, size * 0.53, t2, size * 0.28);
    ctx.quadraticCurveTo((t2 + size) * 0.5, size * 0.46, size, size * 0.54);
    ctx.stroke();

    ctx.lineWidth = 2.5;
    for (let x = 48; x < size; x += 34) {
      const dist = Math.min(Math.abs(x - t1), Math.abs(x - t2));
      const topY = size * 0.29 + Math.min(220, dist * 0.72);
      ctx.beginPath();
      ctx.moveTo(x, topY);
      ctx.lineTo(x, size * 0.55);
      ctx.stroke();
    }

    // Sea + golden water shimmer
    const sea = ctx.createLinearGradient(0, size * 0.61, 0, size);
    sea.addColorStop(0, '#4c1d95');
    sea.addColorStop(0.5, '#1e1b4b');
    sea.addColorStop(1, '#09090b');
    ctx.fillStyle = sea;
    ctx.fillRect(0, size * 0.61, size, size * 0.39);

    for (let row = 0; row < 22; row++) {
      const y = size * 0.63 + row * 15;
      const spread = 180 - row * 4;
      ctx.fillStyle = `rgba(251, 191, 36, ${0.55 - row * 0.02})`;
      ctx.fillRect(size * 0.5 - spread / 2 + Math.sin(row * 1.9) * 18, y, spread, 5);
    }
    drawSceneTexture(ctx, size, size, 11);
  } else if (index === 1) {
    // 2. Editorial Studio Coffee & Workspace Flat-Lay
    const bg = ctx.createLinearGradient(0, 0, size, size);
    bg.addColorStop(0, '#1c1917');
    bg.addColorStop(0.5, '#292524');
    bg.addColorStop(1, '#18181b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // Warm desk lamp radial glow
    const lamp = ctx.createRadialGradient(size * 0.25, size * 0.22, 20, size * 0.25, size * 0.22, 620);
    lamp.addColorStop(0, 'rgba(245, 158, 11, 0.35)');
    lamp.addColorStop(0.5, 'rgba(139, 92, 246, 0.14)');
    lamp.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 0, size, size);

    // Subtle wooden desk slats
    ctx.strokeStyle = 'rgba(255,255,255,0.035)';
    ctx.lineWidth = 2;
    for (let y = 80; y < size; y += 96) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }

    // Notebook / sketchbook card
    ctx.save();
    ctx.translate(size * 0.66, size * 0.56);
    ctx.rotate(-0.08);
    ctx.fillStyle = '#0f172a';
    drawRoundedRectPath(ctx, -210, -260, 420, 520, 28);
    ctx.fill();
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.5)';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Code lines inside notebook/tablet
    const colors = ['#a78bfa', '#fbbf24', '#34d399', '#f472b6', '#e4e4e7'];
    for (let i = 0; i < 11; i++) {
      ctx.fillStyle = colors[i % colors.length];
      const wLine = 90 + ((i * 67) % 210);
      drawRoundedRectPath(ctx, -160, -195 + i * 38, wLine, 14, 7);
      ctx.fill();
    }
    ctx.restore();

    // Ceramic Saucer & Latte Cup
    const cx = size * 0.34;
    const cy = size * 0.52;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.arc(cx + 18, cy + 24, 198, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e7e5e4';
    ctx.beginPath();
    ctx.arc(cx, cy, 190, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d6d3d1';
    ctx.lineWidth = 8;
    ctx.stroke();

    // Cup handle
    ctx.strokeStyle = '#fafaf9';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.arc(cx - 145, cy, 42, Math.PI * 0.55, Math.PI * 1.45);
    ctx.stroke();

    // Cup rim + espresso crema
    ctx.fillStyle = '#fafaf9';
    ctx.beginPath();
    ctx.arc(cx, cy, 138, 0, Math.PI * 2);
    ctx.fill();

    const crema = ctx.createRadialGradient(cx - 16, cy - 16, 14, cx, cy, 122);
    crema.addColorStop(0, '#d97706');
    crema.addColorStop(0.55, '#92400e');
    crema.addColorStop(1, '#451a03');
    ctx.fillStyle = crema;
    ctx.beginPath();
    ctx.arc(cx, cy, 118, 0, Math.PI * 2);
    ctx.fill();

    // Latte rosetta heart
    ctx.fillStyle = 'rgba(254, 243, 199, 0.9)';
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.ellipse(cx, cy - 36 + k * 24, 52 - k * 10, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    drawSceneTexture(ctx, size, size, 23);
  } else if (index === 2) {
    // 3. Cappadocia Hot Air Balloons at Violet-Amber Dawn
    const sky = ctx.createLinearGradient(0, 0, 0, size);
    sky.addColorStop(0, '#311068');
    sky.addColorStop(0.42, '#7e22ce');
    sky.addColorStop(0.74, '#f43f5e');
    sky.addColorStop(1, '#fbbf24');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, size, size);

    // Morning mist glow
    const glow = ctx.createRadialGradient(size * 0.55, size * 0.72, 20, size * 0.55, size * 0.72, 460);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.65)');
    glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);

    // Hot air balloons
    const balloons = [
      { x: 240, y: 260, r: 86, c1: '#fbbf24', c2: '#ea580c' },
      { x: 590, y: 210, r: 108, c1: '#a78bfa', c2: '#6d28d9' },
      { x: 770, y: 375, r: 62, c1: '#34d399', c2: '#047857' },
      { x: 390, y: 420, r: 54, c1: '#fb7185', c2: '#be123c' },
      { x: 165, y: 470, r: 42, c1: '#38bdf8', c2: '#0369a1' },
    ];
    for (const b of balloons) {
      const bgGrad = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, 10, b.x, b.y, b.r * 1.15);
      bgGrad.addColorStop(0, b.c1);
      bgGrad.addColorStop(1, b.c2);
      ctx.fillStyle = bgGrad;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();

      // Stripes
      ctx.strokeStyle = 'rgba(255,255,255,0.38)';
      ctx.lineWidth = Math.max(2, b.r * 0.06);
      ctx.beginPath();
      ctx.ellipse(b.x, b.y, b.r * 0.45, b.r, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Basket
      ctx.fillStyle = '#1f1235';
      ctx.fillRect(b.x - b.r * 0.18, b.y + b.r + 14, b.r * 0.36, b.r * 0.24);
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b.x - b.r * 0.16, b.y + b.r - 2);
      ctx.lineTo(b.x - b.r * 0.14, b.y + b.r + 14);
      ctx.moveTo(b.x + b.r * 0.16, b.y + b.r - 2);
      ctx.lineTo(b.x + b.r * 0.14, b.y + b.r + 14);
      ctx.stroke();
    }

    // Layered Cappadocia valleys & fairy chimneys
    ctx.fillStyle = '#4c1d95';
    ctx.beginPath();
    ctx.moveTo(0, size * 0.72);
    ctx.lineTo(180, size * 0.64);
    ctx.lineTo(360, size * 0.74);
    ctx.lineTo(620, size * 0.62);
    ctx.lineTo(820, size * 0.71);
    ctx.lineTo(size, size * 0.66);
    ctx.lineTo(size, size);
    ctx.lineTo(0, size);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1e1038';
    ctx.beginPath();
    ctx.moveTo(0, size * 0.82);
    ctx.quadraticCurveTo(280, size * 0.72, 540, size * 0.84);
    ctx.quadraticCurveTo(790, size * 0.74, size, size * 0.83);
    ctx.lineTo(size, size);
    ctx.lineTo(0, size);
    ctx.closePath();
    ctx.fill();
    drawSceneTexture(ctx, size, size, 37);
  } else {
    // 4. Modern Geometric Architecture & Night Neon Skyline
    const night = ctx.createLinearGradient(0, 0, size, size);
    night.addColorStop(0, '#09090b');
    night.addColorStop(0.55, '#17153b');
    night.addColorStop(1, '#2e1065');
    ctx.fillStyle = night;
    ctx.fillRect(0, 0, size, size);

    // Crescent moon
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(size * 0.78, size * 0.2, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#12102c';
    ctx.beginPath();
    ctx.arc(size * 0.805, size * 0.185, 48, 0, Math.PI * 2);
    ctx.fill();

    // Glowing architectural towers
    const towers = [
      { x: 60, y: 310, w: 170, h: 650, accent: '#8b5cf6' },
      { x: 255, y: 180, w: 210, h: 780, accent: '#f59e0b' },
      { x: 495, y: 260, w: 195, h: 700, accent: '#38bdf8' },
      { x: 720, y: 360, w: 185, h: 600, accent: '#c084fc' },
    ];
    for (const tw of towers) {
      ctx.fillStyle = '#11121c';
      drawRoundedRectPath(ctx, tw.x, tw.y, tw.w, tw.h, 14);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Lit window grid
      for (let wy = tw.y + 34; wy < size - 40; wy += 44) {
        for (let wx = tw.x + 24; wx < tw.x + tw.w - 30; wx += 38) {
          const lit = ((wx * 7 + wy * 13) % 5) !== 0;
          ctx.fillStyle = lit
            ? (wx + wy) % 3 === 0
              ? tw.accent
              : 'rgba(254, 243, 199, 0.85)'
            : 'rgba(255,255,255,0.06)';
          ctx.fillRect(wx, wy, 20, 22);
        }
      }
    }

    // Horizon neon accent beam
    const beam = ctx.createLinearGradient(0, size * 0.84, size, size * 0.84);
    beam.addColorStop(0, 'rgba(139,92,246,0)');
    beam.addColorStop(0.5, 'rgba(245,158,11,0.55)');
    beam.addColorStop(1, 'rgba(139,92,246,0)');
    ctx.fillStyle = beam;
    ctx.fillRect(0, size * 0.84, size, 8);
    drawSceneTexture(ctx, size, size, 51);
  }

  return {
    id: `demo-${index}-${Date.now()}`,
    name,
    canvas,
    previewUrl: canvas.toDataURL('image/jpeg', 0.82),
    width: size,
    height: size,
  };
}

export function generateDemoPhotos(lang: Lang): PhotoSlot[] {
  return [0, 1, 2, 3].map((i) => createDemoSceneCanvas(i, lang));
}

export async function decodeImageFile(file: File): Promise<PhotoSlot> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Failed to decode ${file.name}`));
      el.src = url;
    });
    const maxDim = 2048;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0, w, h);
    return {
      id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      canvas,
      previewUrl: canvas.toDataURL('image/jpeg', 0.78),
      width: w,
      height: h,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function renderCollageToCanvas(
  canvas: HTMLCanvasElement,
  photos: PhotoSlot[],
  settings: CollageSettings,
  lang: Lang,
  overrideScale = 1,
) {
  const spec = ASPECT_SPECS[settings.aspect];
  const width = Math.round(spec.width * overrideScale);
  const height = Math.round(spec.height * overrideScale);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  const ctx = canvas.getContext('2d')!;
  const lightBg = isLightHex(settings.bgColor);

  ctx.save();
  ctx.fillStyle = settings.bgColor;
  ctx.fillRect(0, 0, width, height);

  const scaledGap = settings.gap * overrideScale;
  const scaledRadius = settings.radius * overrideScale;
  const cells = computeLayoutCells(settings.layout, width, height, scaledGap);
  const t = I18N[lang];

  for (const cell of cells) {
    const photo = photos[cell.index];
    ctx.save();
    drawRoundedRectPath(ctx, cell.x, cell.y, cell.w, cell.h, scaledRadius);
    ctx.clip();

    if (photo) {
      const crop = computeCoverCrop(photo.width, photo.height, cell.w, cell.h);
      ctx.drawImage(
        photo.canvas,
        crop.sx,
        crop.sy,
        crop.sw,
        crop.sh,
        cell.x,
        cell.y,
        cell.w,
        cell.h,
      );
    } else {
      ctx.fillStyle = lightBg ? '#e4e4e7' : '#18181f';
      ctx.fillRect(cell.x, cell.y, cell.w, cell.h);
      ctx.fillStyle = lightBg ? '#71717a' : '#71717a';
      ctx.font = `700 ${Math.round(clampNumber(Math.min(cell.w, cell.h) * 0.14, 14, 42))}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${t.slotEmpty} ${cell.index + 1}`, cell.x + cell.w / 2, cell.y + cell.h / 2);
    }

    // Optional ÖNCE / SONRA studio corner badges on cells 0 and 1
    if (settings.showBeforeAfterBadges && (cell.index === 0 || cell.index === 1)) {
      const label = cell.index === 0 ? t.beforeTag : t.afterTag;
      const fontSize = Math.round(clampNumber(Math.min(cell.w, cell.h) * 0.085, 16, 44));
      const padX = Math.round(fontSize * 0.65);
      const padY = Math.round(fontSize * 0.34);
      const margin = Math.round(fontSize * 0.65);

      ctx.font = `800 ${fontSize}px "JetBrains Mono", monospace`;
      const textW = ctx.measureText(label).width;
      const pillW = textW + padX * 2;
      const pillH = fontSize + padY * 2;
      const px = cell.x + margin;
      const py = cell.y + margin;

      drawRoundedRectPath(ctx, px, py, pillW, pillH, pillH / 2);
      ctx.fillStyle = cell.index === 0 ? 'rgba(9, 9, 11, 0.82)' : 'rgba(245, 158, 11, 0.95)';
      ctx.fill();
      ctx.strokeStyle = cell.index === 0 ? 'rgba(139, 92, 246, 0.85)' : 'rgba(254, 243, 199, 0.9)';
      ctx.lineWidth = Math.max(1.5, 2.5 * overrideScale);
      ctx.stroke();

      ctx.fillStyle = cell.index === 0 ? '#f4f4f5' : '#09090b';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, px + padX, py + pillH / 2 + 1);
    }

    ctx.restore();

    // Subtle crisp hairline frame around each rounded cell
    ctx.save();
    drawRoundedRectPath(ctx, cell.x, cell.y, cell.w, cell.h, scaledRadius);
    ctx.strokeStyle = lightBg ? 'rgba(9, 9, 11, 0.08)' : 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = Math.max(1, 1.5 * overrideScale);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

export async function exportCollageBlob(
  photos: PhotoSlot[],
  settings: CollageSettings,
  lang: Lang,
): Promise<{ blob: Blob; width: number; height: number }> {
  const offscreen = document.createElement('canvas');
  renderCollageToCanvas(offscreen, photos, settings, lang, 1);

  const blob = await new Promise<Blob>((resolve, reject) => {
    offscreen.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Canvas export failed'))),
      settings.format,
      settings.format === 'image/jpeg' ? 0.94 : undefined,
    );
  });

  return { blob, width: offscreen.width, height: offscreen.height };
}
