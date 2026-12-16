import type { Item } from '../algorithms/types';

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
  lines.slice(0, 3).forEach((l, i) => g.fillText(l, GIF_W / 2, top + 30 + i * 30));
}
export const CAPTION_H = 130;

/** فریم نمودار میله‌ای مرتب‌سازی از روی داده‌ی مرحله (بدون وابستگی به DOM). */
export function barsFrame(items: Item[], highlight: string[], swapping: boolean, sorted: number, message: string) {
  const H = 380 + CAPTION_H, { c, g } = frame(H);
  const n = items.length, vals = items.map((i) => i.value), min = Math.min(...vals), span = Math.max(...vals) - min || 1;
  const slot = (GIF_W - 40) / Math.max(n, 1), plot = 300;
  items.forEach((it, i) => {
    const active = highlight.includes(it.id), done = i < sorted;
    const h = (0.14 + (0.72 * (it.value - min)) / span) * plot, x = 20 + i * slot + 3, w = Math.max(slot - 6, 4), y = 340 - h;
    g.fillStyle = active ? (swapping ? '#ff6b81' : '#ffc247') : done ? '#35d6a4' : '#6f86ff';
    g.beginPath(); g.roundRect(x, y, w, h, [w / 2, w / 2, 6, 6]); g.fill();
    g.direction = 'ltr'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = `bold ${n > 20 ? 11 : 16}px ${FONT}`;
    g.fillText(String(it.value), x + w / 2, y - 6);
    g.fillStyle = '#cbd5f5'; g.font = `12px ${FONT}`;
    g.fillText(active ? (swapping ? '⇄' : '?') : done ? '✓' : String(i), x + w / 2, 362);
  });
  caption(g, message, 380);
  return c;
}

/** فریم از SVG صفحه (درخت، گراف، هرم، …) به‌همراه توضیح همان مرحله. */
export async function svgFrame(svg: SVGSVGElement, message: string) {
  const vb = svg.viewBox.baseVal, ratio = vb.height / vb.width, h = Math.round(GIF_W * ratio);
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('width', String(GIF_W)); copy.setAttribute('height', String(h));
  copy.removeAttribute('style'); copy.removeAttribute('class');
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

export async function encodeGif(frames: HTMLCanvasElement[], delay: number, onProgress?: (p: number) => void) {
  const { GIFEncoder, quantize, applyPalette } = await import('gifenc');
  const gif = GIFEncoder();
  for (const [i, c] of frames.entries()) {
    const { data, width, height } = c.getContext('2d')!.getImageData(0, 0, c.width, c.height);
    const palette = quantize(data, 256);
    gif.writeFrame(applyPalette(data, palette), width, height, { palette, delay: i === frames.length - 1 ? 2000 : delay });
    onProgress?.((i + 1) / frames.length);
    await sleep(0);
  }
  gif.finish();
  return new Blob([new Uint8Array(gif.bytes())], { type: 'image/gif' });
}
