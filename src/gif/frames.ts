import type { Item } from '../algorithms/types';
import { bidi } from '../text/bidi';

export const GIF_W = 800;
const FONT = '"Vazirmatn", Tahoma, sans-serif';
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
export const nextPaint = async () => { await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); await sleep(30); };

function frame(h: number) {
  const c = document.createElement('canvas');
  c.width = GIF_W; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  const bg = g.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#1b2868'); bg.addColorStop(1, '#0d1436');
  g.fillStyle = bg; g.fillRect(0, 0, GIF_W, h);
  return { c, g };
}
/** توضیح مرحله در پایین تصویر؛ متن بلند به چند خط شکسته می‌شود. */
function caption(g: CanvasRenderingContext2D, text: string, top: number) {
  g.direction = 'rtl'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = `bold 22px ${FONT}`;
  const lines: string[] = []; let cur = '';
  for (const w of text.split(' ')) { if (g.measureText(`${cur} ${w}`).width > GIF_W - 60 && cur) { lines.push(cur); cur = w; } else cur = cur ? `${cur} ${w}` : w; }
  lines.push(cur);
  lines.slice(0, 3).forEach((l, i) => g.fillText(bidi(l), GIF_W / 2, top + 30 + i * 30));
}
export const CAPTION_H = 130;

/** فریم نمودار میله‌ای مرتب‌سازی از روی داده‌ی مرحله (بدون وابستگی به DOM). */
export function barsFrame(items: Item[], highlight: string[], swapping: boolean, sorted: number, message: string,
  tone?: (item: Item, index: number) => { fill?: string; mark?: string; faded?: boolean }) {
  const H = 380 + CAPTION_H, { c, g } = frame(H);
  const n = items.length, vals = items.map((i) => i.value), min = Math.min(...vals), span = Math.max(...vals) - min || 1;
  const slot = (GIF_W - 40) / Math.max(n, 1), plot = 300;
  items.forEach((it, i) => {
    const active = highlight.includes(it.id), done = i < sorted;
    const h = (0.14 + (0.72 * (it.value - min)) / span) * plot, x = 20 + i * slot + 3, w = Math.max(slot - 6, 4), y = 340 - h;
    const custom = tone?.(it, i);
    g.globalAlpha = custom?.faded ? 0.35 : 1;
    g.fillStyle = custom?.fill ?? (active ? (swapping ? '#ff6b81' : '#ffc247') : done ? '#35d6a4' : '#6f86ff');
    g.beginPath(); g.roundRect(x, y, w, h, [w / 2, w / 2, 6, 6]); g.fill();
    g.direction = 'ltr'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = `bold ${n > 20 ? 11 : 16}px ${FONT}`;
    g.fillText(String(it.value), x + w / 2, y - 6);
    g.fillStyle = '#cbd5f5'; g.font = `12px ${FONT}`;
    g.fillText(custom?.mark ?? (active ? (swapping ? '⇄' : '?') : done ? '✓' : String(i)), x + w / 2, 362);
    g.globalAlpha = 1;
  });
  caption(g, message, 380);
  return c;
}

/**
 * SVG جدا از صفحه رسم می‌شود و استایل‌شیت سایت را ندارد؛ بدون این قاعده‌ها نوشته‌ها سیاه و خط‌ها نامرئی می‌شوند.
 * رنگ‌ها همان رنگ‌های صحنه در حالت تیره‌اند، چون پس‌زمینه‌ی GIF همیشه تیره است.
 */
export const GIF_SVG_STYLE = [
  '.fill-st1{fill:#fff}', '.fill-st2{fill:#e2e8f0}', '.fill-st3{fill:#cbd5e1}', '.fill-st4{fill:#94a3b8}', '.fill-st-edge{fill:#aab4e8}',
  '.stroke-st1{stroke:#fff}', '.stroke-st3{stroke:#cbd5e1}', '.stroke-st-edge{stroke:#aab4e8}', '.stroke-st-dash{stroke:#ffffff66}',
  'svg{color:#e2e8f0}', 'text{font-family:Vazirmatn,Tahoma,sans-serif}',
].join('');

/** فریم از SVG صفحه (درخت، گراف، هرم، …) به‌همراه توضیح همان مرحله. */
export async function svgFrame(svg: SVGSVGElement, message: string) {
  const vb = svg.viewBox.baseVal, ratio = vb.height / vb.width, h = Math.round(GIF_W * ratio);
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('width', String(GIF_W)); copy.setAttribute('height', String(h));
  copy.removeAttribute('style'); copy.removeAttribute('class');
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  style.textContent = GIF_SVG_STYLE;
  copy.prepend(style);
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml' }));
  const img = new Image();
  await new Promise<void>((ok, bad) => { img.onload = () => ok(); img.onerror = () => bad(new Error('svg')); img.src = url; });
  const { c, g } = frame(h + CAPTION_H);
  g.drawImage(img, 0, 0, GIF_W, h);
  URL.revokeObjectURL(url);
  caption(g, message, h);
  return c;
}

/** فریم از هر بخش HTML: DOM همراه با استایل‌های محاسبه‌شده داخل SVG (foreignObject) رسم می‌شود. */
export async function domFrame(el: HTMLElement, hide: HTMLElement | null) {
  const prev = hide?.style.display ?? '';
  if (hide) hide.style.display = 'none';
  const { width, height } = el.getBoundingClientRect();
  const clone = el.cloneNode(true) as HTMLElement;
  const copy = (a: Element, b: Element) => {
    const cs = getComputedStyle(a);
    b.setAttribute('style', Array.from(cs).map((k) => `${k}:${cs.getPropertyValue(k)}`).join(';'));
    [...a.children].forEach((c, i) => b.children[i] && copy(c, b.children[i]!));
  };
  copy(el, clone);
  if (hide) hide.style.display = prev;
  clone.querySelectorAll('[aria-label="پخش‌کننده‌ی مراحل"],button,input').forEach((n) => n.remove());
  clone.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
  const w = Math.ceil(width), h = Math.ceil(height), scale = GIF_W / w;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${GIF_W}" height="${Math.round(h * scale)}" viewBox="0 0 ${w} ${h}"><foreignObject width="${w}" height="${h}">${new XMLSerializer().serializeToString(clone)}</foreignObject></svg>`;
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  const img = new Image();
  await new Promise<void>((ok, bad) => { img.onload = () => ok(); img.onerror = () => bad(new Error('dom')); img.src = url; });
  const c = document.createElement('canvas');
  c.width = GIF_W; c.height = Math.round(h * scale);
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.drawImage(img, 0, 0, c.width, c.height);
  return c;
}

/** سقف ایمنی برای تعداد فریم‌ها؛ زیر این مقدار هیچ مرحله‌ای حذف نمی‌شود. */
export const MAX_GIF_FRAMES = 1500;

/** اندیس مرحله‌هایی که ضبط می‌شوند: همه‌ی مرحله‌ها، مگر آنکه تعداد از سقف ایمنی بیشتر باشد (آن‌وقت یکنواخت نمونه‌برداری می‌شود، ولی اولین و آخرین مرحله همیشه هست). */
export function pickFrames(length: number, cap = MAX_GIF_FRAMES): number[] {
  if (length <= cap) return Array.from({ length }, (_, i) => i);
  return Array.from({ length: cap }, (_, k) => Math.round((k * (length - 1)) / (cap - 1)));
}

export type Rgba = { data: Uint8ClampedArray; width: number; height: number };

/** فریم را در اندازه‌ی W×H می‌گذارد (بالا-چپ)؛ جاهای خالی با رنگ گوشه‌ی بالا-چپ پر می‌شود. فریم هم‌اندازه دست‌نخورده برمی‌گردد. */
export function fitRgba(img: Rgba, W: number, H: number): Rgba {
  if (img.width === W && img.height === H) return img;
  const data = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) data.set(img.data.subarray(0, 4), i * 4);
  const w = Math.min(W, img.width), h = Math.min(H, img.height);
  for (let y = 0; y < h; y++) data.set(img.data.subarray(y * img.width * 4, (y * img.width + w) * 4), y * W * 4);
  return { data, width: W, height: H };
}

/** نویسنده‌ی GIF که هر فریم را همان لحظه کدگذاری می‌کند؛ پس حافظه با طول شبیه‌سازی زیاد نمی‌شود. اندازه‌ی همه‌ی فریم‌ها برابر اولین فریم است. */
export async function createGifWriter() {
  const { GIFEncoder, quantize, applyPalette } = await import('gifenc');
  const gif = GIFEncoder();
  let W = 0, H = 0, count = 0;
  return {
    get count() { return count; },
    add(frame: Rgba, delay: number) {
      if (!count) { W = frame.width; H = frame.height; }
      const { data, width, height } = fitRgba(frame, W, H);
      const palette = quantize(data, 256);
      gif.writeFrame(applyPalette(data, palette), width, height, { palette, delay });
      count++;
    },
    finish() { gif.finish(); return new Blob([new Uint8Array(gif.bytes())], { type: 'image/gif' }); },
  };
}

export async function encodeGif(frames: HTMLCanvasElement[], delay: number, onProgress?: (p: number) => void) {
  const writer = await createGifWriter();
  for (const [i, c] of frames.entries()) {
    writer.add(c.getContext('2d')!.getImageData(0, 0, c.width, c.height), i === frames.length - 1 ? 2000 : delay);
    onProgress?.((i + 1) / frames.length);
    await sleep(0);
  }
  return writer.finish();
}
