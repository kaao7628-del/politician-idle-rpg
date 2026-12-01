// Advanced Custom Character Studio Service
// 1) Real-time Photo -> Pixel Dot Art (16-bit), Cartoon Cel-Shade, 3D Glossy Bobblehead, or Clean Cutout!
// 2) Supports Zoom / Offset X / Offset Y / Pixel Density tuning
// 3) Supports custom Hero Name & Title overrides (e.g. upload Lee Myung-bak photo & rename slot!)
// 4) Also auto-probes public/characters/{id}.png

const CUSTOM_SKINS_KEY = 'politician_idle_custom_skins_v2';
const CUSTOM_NAMES_KEY = 'politician_idle_custom_names_v1';

export type SkinFilterStyle = 'PIXEL_DOT' | 'CEL_SHADE' | 'BOBBLE_3D' | 'CLEAN_HD';

export interface SkinProcessOptions {
  style: SkinFilterStyle;
  zoom: number;       // 0.8 ~ 2.4
  offsetX: number;    // -50 ~ 50
  offsetY: number;    // -50 ~ 50
  pixelSize: number;  // 20 ~ 44 (number of pixels across head in PIXEL_DOT mode)
}

export interface CustomNameOverride {
  name: string;
  title?: string;
}

type SkinListener = (heroId: string, dataUrl: string | null) => void;

/**
 * Transforms any uploaded real photo into a cohesive game-ready stylized RPG head sprite!
 */
export async function stylizePhotoToGameHead(
  rawImageUrl: string,
  opts: SkinProcessOptions
): Promise<string> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('이미지 로드 실패'));
    el.src = rawImageUrl;
  });

  const outSize = 224;
  const canvas = document.createElement('canvas');
  canvas.width = outSize;
  canvas.height = outSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) return rawImageUrl;

  // Step 1: Center-crop with user Zoom & Offset into circular head mask
  const minSide = Math.min(img.width, img.height);
  const cropSide = minSide / Math.max(0.5, opts.zoom);
  const cx = img.width / 2 - (opts.offsetX / 100) * minSide * 0.5;
  const cy = img.height / 2 - (opts.offsetY / 100) * minSide * 0.5;
  const sx = cx - cropSide / 2;
  const sy = cy - cropSide / 2;

  // Create work canvas
  const work = document.createElement('canvas');
  work.width = outSize;
  work.height = outSize;
  const wCtx = work.getContext('2d')!;
  wCtx.drawImage(img, sx, sy, cropSide, cropSide, 0, 0, outSize, outSize);

  if (opts.style === 'PIXEL_DOT') {
    // 16-bit Korean RPG Pixel Dot Art conversion!
    const grid = Math.max(18, Math.min(48, Math.round(opts.pixelSize)));
    const small = document.createElement('canvas');
    small.width = grid;
    small.height = grid;
    const sCtx = small.getContext('2d')!;
    sCtx.imageSmoothingEnabled = true;
    sCtx.drawImage(work, 0, 0, grid, grid);

    // Vibrant retro RPG color quantization + slight contrast boost
    const imgData = sCtx.getImageData(0, 0, grid, grid);
    const d = imgData.data;
    const levels = 6; // crisp 16-bit color bands
    for (let i = 0; i < d.length; i += 4) {
      // Boost contrast & saturation slightly so pixel art pops
      let r = ((d[i] - 128) * 1.16) + 128;
      let g = ((d[i + 1] - 128) * 1.16) + 128;
      let b = ((d[i + 2] - 128) * 1.16) + 128;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      r = lum + (r - lum) * 1.25;
      g = lum + (g - lum) * 1.25;
      b = lum + (b - lum) * 1.25;
      d[i] = Math.max(0, Math.min(255, Math.round(Math.round((r / 255) * levels) * (255 / levels))));
      d[i + 1] = Math.max(0, Math.min(255, Math.round(Math.round((g / 255) * levels) * (255 / levels))));
      d[i + 2] = Math.max(0, Math.min(255, Math.round(Math.round((b / 255) * levels) * (255 / levels))));
    }
    sCtx.putImageData(imgData, 0, 0);

    // Nearest-neighbor crisp upscale back into circular head!
    ctx.save();
    ctx.beginPath();
    ctx.arc(outSize / 2, outSize / 2, outSize / 2 - 8, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(small, 0, 0, outSize, outSize);
    ctx.restore();

    // Thick pixelated dark game outline ring
    ctx.beginPath();
    ctx.arc(outSize / 2, outSize / 2, outSize / 2 - 8, 0, Math.PI * 2);
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#0f172a';
    ctx.stroke();
    return canvas.toDataURL('image/png');
  }

  if (opts.style === 'CEL_SHADE') {
    // Cartoon Cel-Shading: Posterize + Sobel Dark Ink Contours!
    const imgData = wCtx.getImageData(0, 0, outSize, outSize);
    const src = new Uint8ClampedArray(imgData.data);
    const out = imgData.data;

    const getLum = (x: number, y: number) => {
      const idx = (y * outSize + x) * 4;
      return 0.299 * src[idx] + 0.587 * src[idx + 1] + 0.114 * src[idx + 2];
    };

    const bands = 5;
    for (let y = 1; y < outSize - 1; y++) {
      for (let x = 1; x < outSize - 1; x++) {
        const idx = (y * outSize + x) * 4;
        // Sobel edge detection for comic ink lines
        const gx =
          -getLum(x - 1, y - 1) - 2 * getLum(x - 1, y) - getLum(x - 1, y + 1) +
          getLum(x + 1, y - 1) + 2 * getLum(x + 1, y) + getLum(x + 1, y + 1);
        const gy =
          -getLum(x - 1, y - 1) - 2 * getLum(x, y - 1) - getLum(x + 1, y - 1) +
          getLum(x - 1, y + 1) + 2 * getLum(x, y + 1) + getLum(x + 1, y + 1);
        const edge = Math.hypot(gx, gy);

        if (edge > 135) {
          // Crisp dark comic ink contour
          out[idx] = 22;
          out[idx + 1] = 24;
          out[idx + 2] = 36;
        } else {
          // Warm vibrant anime posterization
          let r = src[idx], g = src[idx + 1], b = src[idx + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          r = lum + (r - lum) * 1.32;
          g = lum + (g - lum) * 1.32;
          b = lum + (b - lum) * 1.32;
          out[idx] = Math.max(0, Math.min(255, Math.round(Math.round((r / 255) * bands) * (255 / bands))));
          out[idx + 1] = Math.max(0, Math.min(255, Math.round(Math.round((g / 255) * bands) * (255 / bands))));
          out[idx + 2] = Math.max(0, Math.min(255, Math.round(Math.round((b / 255) * bands) * (255 / bands))));
        }
      }
    }
    wCtx.putImageData(imgData, 0, 0);
  }

  // Circular clip & draw
  ctx.save();
  ctx.beginPath();
  ctx.arc(outSize / 2, outSize / 2, outSize / 2 - 7, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(work, 0, 0);

  if (opts.style === 'BOBBLE_3D') {
    // 2.5D Collectible Vinyl Figure lighting (inner rim shadow + top-left glossy specular highlight!)
    const shadeGrad = ctx.createRadialGradient(
      outSize * 0.36,
      outSize * 0.32,
      outSize * 0.12,
      outSize * 0.5,
      outSize * 0.5,
      outSize * 0.52
    );
    shadeGrad.addColorStop(0, 'rgba(255,255,255,0.28)');
    shadeGrad.addColorStop(0.55, 'rgba(255,255,255,0)');
    shadeGrad.addColorStop(0.84, 'rgba(15,23,42,0.28)');
    shadeGrad.addColorStop(1, 'rgba(2,6,23,0.65)');
    ctx.fillStyle = shadeGrad;
    ctx.fillRect(0, 0, outSize, outSize);

    // Glossy vinyl shine arc
    ctx.fillStyle = 'rgba(255,255,255,0.38)';
    ctx.beginPath();
    ctx.ellipse(outSize * 0.34, outSize * 0.24, 28, 12, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Crisp gold-accented dark RPG outline
  ctx.beginPath();
  ctx.arc(outSize / 2, outSize / 2, outSize / 2 - 7, 0, Math.PI * 2);
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#0f172a';
  ctx.stroke();

  if (opts.style === 'BOBBLE_3D') {
    ctx.beginPath();
    ctx.arc(outSize / 2, outSize / 2, outSize / 2 - 12, 0, Math.PI * 2);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(253,224,71,0.65)';
    ctx.stroke();
  }

  return canvas.toDataURL('image/png', 0.92);
}

class SkinService {
  private uploadedSkins: Record<string, string> = {};
  private folderSkins: Record<string, string> = {};
  private customNames: Record<string, CustomNameOverride> = {};
  private listeners = new Set<SkinListener>();
  private probed = false;

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(CUSTOM_SKINS_KEY);
      if (raw) this.uploadedSkins = JSON.parse(raw);
    } catch {
      this.uploadedSkins = {};
    }
    try {
      const namesRaw = localStorage.getItem(CUSTOM_NAMES_KEY);
      if (namesRaw) this.customNames = JSON.parse(namesRaw);
    } catch {
      this.customNames = {};
    }
  }

  private persist() {
    try {
      localStorage.setItem(CUSTOM_SKINS_KEY, JSON.stringify(this.uploadedSkins));
      localStorage.setItem(CUSTOM_NAMES_KEY, JSON.stringify(this.customNames));
    } catch {
      // Ignore storage quota errors
    }
  }

  subscribe(fn: SkinListener) {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit(heroId: string, dataUrl: string | null) {
    this.listeners.forEach((fn) => fn(heroId, dataUrl));
  }

  getSkinUrl(heroId: string): string | null {
    return this.uploadedSkins[heroId] || this.folderSkins[heroId] || null;
  }

  getCustomName(heroId: string): CustomNameOverride | null {
    return this.customNames[heroId] || null;
  }

  setCustomName(heroId: string, name: string, title?: string) {
    const clean = name.trim();
    if (!clean) {
      delete this.customNames[heroId];
    } else {
      this.customNames[heroId] = { name: clean, title: title?.trim() || undefined };
    }
    this.persist();
    this.emit(heroId, this.getSkinUrl(heroId));
  }

  async setStylizedSkin(heroId: string, processedDataUrl: string) {
    this.uploadedSkins[heroId] = processedDataUrl;
    this.persist();
    this.emit(heroId, processedDataUrl);
  }

  async setUploadedSkin(heroId: string, file: File, opts?: Partial<SkinProcessOptions>): Promise<string> {
    const rawDataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('파일 읽기 실패'));
      reader.readAsDataURL(file);
    });

    const processed = await stylizePhotoToGameHead(rawDataUrl, {
      style: opts?.style || 'PIXEL_DOT',
      zoom: opts?.zoom ?? 1.15,
      offsetX: opts?.offsetX ?? 0,
      offsetY: opts?.offsetY ?? 0,
      pixelSize: opts?.pixelSize ?? 30,
    });

    this.uploadedSkins[heroId] = processed;
    this.persist();
    this.emit(heroId, processed);
    return processed;
  }

  removeUploadedSkin(heroId: string) {
    delete this.uploadedSkins[heroId];
    delete this.customNames[heroId];
    this.persist();
    this.emit(heroId, this.folderSkins[heroId] || null);
  }

  async probePublicFolderSkins(heroIds: string[]) {
    if (this.probed || typeof window === 'undefined') return;
    this.probed = true;
    let candidateIds: string[] = [];
    try {
      const res = await fetch('./characters/manifest.json', { cache: 'no-cache' });
      if (res.ok) {
        const meta = (await res.json()) as { files?: string[]; probeAll?: boolean };
        if (meta?.probeAll) {
          candidateIds = heroIds;
        } else if (Array.isArray(meta?.files)) {
          const allowed = new Set(heroIds);
          candidateIds = meta.files
            .map((f) => f.replace(/\.png$/i, '').trim())
            .filter((id) => allowed.has(id));
        }
      }
    } catch {
      return;
    }
    if (candidateIds.length === 0) return;

    await Promise.all(
      candidateIds.map(
        (id) =>
          new Promise<void>((resolve) => {
            const url = `./characters/${id}.png`;
            const img = new Image();
            img.onload = () => {
              this.folderSkins[id] = url;
              if (!this.uploadedSkins[id]) {
                this.emit(id, url);
              }
              resolve();
            };
            img.onerror = () => resolve();
            img.src = url;
          })
      )
    );
  }
}

export const skinService = new SkinService();
