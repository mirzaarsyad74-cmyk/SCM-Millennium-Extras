import { defaultXboxColor, normalizeXboxColor } from './xbox-colors';

const cache = new Map<string, string>();
const inFlight = new Map<string, Promise<string | undefined>>();

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = max === rn ? ((gn - bn) / d) % 6 : max === gn ? (bn - rn) / d + 2 : (rn - gn) / d + 4;
  h = (h * 60 + 360) % 360;
  return [h, s, l];
}

function hslToHex(h: number, s: number, l: number): string {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else { r = c; b = x; }
  const toHex = (v: number) => Math.max(0, Math.min(255, Math.round((v + m) * 255))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function parseCssColor(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const val = raw.trim();
  if (/^#[0-9a-f]{6}$/i.test(val)) return val.toLowerCase();
  const shortHex = val.match(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/i);
  if (shortHex) return `#${shortHex[1]}${shortHex[1]}${shortHex[2]}${shortHex[2]}${shortHex[3]}${shortHex[3]}`.toLowerCase();
  const rgb = val.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgb) {
    const toHex = (n: string) => Math.max(0, Math.min(255, Number(n))).toString(16).padStart(2, '0');
    return `#${toHex(rgb[1])}${toHex(rgb[2])}${toHex(rgb[3])}`;
  }
  return undefined;
}

function sampleLoadedElement(img: HTMLImageElement): string | undefined {
  try {
    if (!img.complete || !img.naturalWidth) return undefined;
    const w = 48, h = 27;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;

    const bins = Array.from({ length: 24 }, () => ({ weight: 0, r: 0, g: 0, b: 0 }));
    let totalWeight = 0;
    let avgR = 0, avgG = 0, avgB = 0, avgN = 0;

    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      avgR += r; avgG += g; avgB += b; avgN++;
      const [hue, sat, lum] = rgbToHsl(r, g, b);
      if (lum < 0.08 || lum > 0.92 || sat < 0.16) continue;
      const lumScore = 1 - Math.abs(lum - 0.52) * 1.4;
      const weight = (sat * sat) * Math.max(0.15, lumScore);
      const idx = Math.floor(hue / 15) % 24;
      bins[idx].weight += weight;
      bins[idx].r += r * weight;
      bins[idx].g += g * weight;
      bins[idx].b += b * weight;
      totalWeight += weight;
    }

    if (totalWeight > 0) {
      let best = bins[0];
      for (const bin of bins) if (bin.weight > best.weight) best = bin;
      const [hue, sat, lum] = rgbToHsl(best.r / best.weight, best.g / best.weight, best.b / best.weight);
      return hslToHex(hue, Math.max(0.45, Math.min(0.88, sat)), Math.max(0.32, Math.min(0.56, lum)));
    }
    if (avgN > 0) {
      const [hue, sat, lum] = rgbToHsl(avgR / avgN, avgG / avgN, avgB / avgN);
      return hslToHex(hue, Math.min(0.18, sat), Math.max(0.28, Math.min(0.48, lum)));
    }
  } catch { }
  return undefined;
}

function sampleSameOriginImage(url: string): Promise<string | undefined> {
  return new Promise(resolve => {
    const img = new Image();
    let settled = false;
    const finish = (value?: string) => { if (!settled) { settled = true; resolve(value); } };
    const timer = setTimeout(() => finish(undefined), 2500);
    img.onload = () => { clearTimeout(timer); finish(sampleLoadedElement(img)); };
    img.onerror = () => { clearTimeout(timer); finish(undefined); };
    img.src = url;
  });
}

function getSteamDocs(): Document[] {
  const docs: Document[] = [];
  const add = (d?: Document) => { if (d && !docs.includes(d)) docs.push(d); };
  try {
    const g = (window as {
      g_PopupManager?: {
        GetExistingPopup?: (name: string) => { window?: { document?: Document } };
        GetPopups?: () => Array<{ window?: { document?: Document } }>;
      };
    }).g_PopupManager;
    add(g?.GetExistingPopup?.('SP Desktop_uid0')?.window?.document);
    for (const p of g?.GetPopups?.() ?? []) add(p?.window?.document);
  } catch { }
  if (typeof document !== 'undefined') add(document);
  return docs;
}

/** Reads Glass Dusk theme's live --gd-accent variable if available. */
export function readGlassDuskAccent(): string | undefined {
  for (const doc of getSteamDocs()) {
    try {
      const view = doc.defaultView;
      if (!view) continue;
      const inline = doc.documentElement.style.getPropertyValue('--gd-accent');
      const parsedInline = parseCssColor(inline);
      if (parsedInline) return parsedInline;
      const computed = view.getComputedStyle(doc.documentElement).getPropertyValue('--gd-accent');
      const parsedComputed = parseCssColor(computed);
      if (parsedComputed) return parsedComputed;
    } catch { }
  }
  return undefined;
}

/** Samples any already-loaded same-origin Steam artwork <img> for this appid (handles hashed /assets/<appid>/<sha1>/ paths). */
function sampleLiveDomArtwork(appid: number): string | undefined {
  const needle = `/assets/${appid}/`;
  const found: HTMLImageElement[] = [];
  for (const doc of getSteamDocs()) {
    try {
      const imgs = doc.querySelectorAll(`img[src*="${needle}"]`);
      for (const node of imgs) {
        const img = node as HTMLImageElement;
        if (!img.src.startsWith('https://steamloopback.host') && !img.src.startsWith('data:')) continue;
        if (img.src.includes('logo')) continue;
        found.push(img);
      }
    } catch { }
  }
  // Prefer header / hero / capsule artwork
  found.sort((a, b) => {
    const score = (s: string) => (s.includes('library_hero') ? 3 : s.includes('header') ? 2 : s.includes('library_600x900') ? 1 : 0);
    return score(b.src) - score(a.src);
  });
  for (const img of found) {
    const picked = sampleLoadedElement(img);
    if (picked) return picked;
  }
  return undefined;
}

export function getCachedGameAccent(appid?: number): string | undefined {
  if (appid && appid > 0) {
    const hit = cache.get(String(appid));
    if (hit) return hit;
    const domColor = sampleLiveDomArtwork(appid);
    if (domColor) {
      const norm = normalizeXboxColor(domColor);
      cache.set(String(appid), norm);
      return norm;
    }
  }
  return readGlassDuskAccent();
}

export function resolveGameAccentColor(appid?: number, iconUrl?: string): Promise<string> {
  if (!appid || appid <= 0) {
    return Promise.resolve(readGlassDuskAccent() ?? defaultXboxColor);
  }
  const key = String(appid);
  const hit = cache.get(key);
  if (hit) return Promise.resolve(hit);

  const liveColor = sampleLiveDomArtwork(appid);
  if (liveColor) {
    const normalized = normalizeXboxColor(liveColor);
    cache.set(key, normalized);
    return Promise.resolve(normalized);
  }

  const existing = inFlight.get(key);
  if (existing) return existing.then(c => c ?? readGlassDuskAccent() ?? defaultXboxColor);

  // Same-origin URLs only — Steam CDN (steamstatic.com) does NOT send CORS headers.
  const candidates = [
    `https://steamloopback.host/assets/${appid}/header.jpg`,
    `https://steamloopback.host/assets/${appid}/library_600x900.jpg`,
    `https://steamloopback.host/assets/${appid}/library_hero.jpg`,
    ...(iconUrl && (iconUrl.startsWith('data:') || iconUrl.startsWith('https://steamloopback.host')) ? [iconUrl] : []),
  ];

  const promise = (async () => {
    try {
      for (const url of candidates) {
        const picked = await sampleSameOriginImage(url);
        if (picked) {
          const normalized = normalizeXboxColor(picked);
          cache.set(key, normalized);
          return normalized;
        }
      }
      return undefined;
    } finally {
      inFlight.delete(key);
    }
  })();

  inFlight.set(key, promise);
  return promise.then(c => c ?? readGlassDuskAccent() ?? defaultXboxColor);
}
