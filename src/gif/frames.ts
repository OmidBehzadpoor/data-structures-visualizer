import type { Item } from '../algorithms/types';
import { bidi } from '../text/bidi';

export const GIF_W = 1200;
/** مختصات رسم روی عرض ۸۰۰ نوشته شده و برای وضوح بیشتر بزرگ می‌شود */
const BASE_W = 800, SCALE = GIF_W / BASE_W;
const FONT = '"Vazirmatn", Tahoma, sans-serif';
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
export const nextPaint = async () => { await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); await sleep(30); };

/** رنگ‌های صحنه از تم فعلی سایت، تا GIF همان شکلی باشد که کاربر می‌بیند */
function theme() {
  const cs = getComputedStyle(document.documentElement);
  const v = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback;
  return {
    top: v('--stage-top', '#1b2868'), bot: v('--stage-bot', '#0d1436'), dotA: v('--stage-dot-a', '#ffffff12'), dotB: v('--stage-dot-b', '#ffffff0d'),
    st1: v('--st-1', '#ffffff'), st3: v('--st-3', '#cbd5e1'), chip: v('--st-chip', '#ffffff14'), line: v('--lens-line', '#ffffff99'),
    glow: v('--lens-glow', '#6f86ff66'), lens: v('--lens-fill', '#ffffff14'),
  };
}

/** بوم با همان پس‌زمینه‌ی صحنه؛ w و h در مختصات پایه */
function frame(h: number) {
  const c = document.createElement('canvas');
  c.width = GIF_W; c.height = Math.round(h * SCALE);
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.scale(SCALE, SCALE);
  const t = theme();
  const bg = g.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, t.top); bg.addColorStop(1, t.bot);
  g.fillStyle = bg; g.fillRect(0, 0, BASE_W, h);
  for (const [x, y, r, color] of [[0.12, 0.88, 34, t.dotA], [0.19, 0.66, 14, t.dotB], [0.88, 0.2, 52, t.dotB]] as const) {
    g.fillStyle = color; g.beginPath(); g.arc(x * BASE_W, y * h, r, 0, Math.PI * 2); g.fill();
  }
  return { c, g, t };
}

/** هر عبارت ایزوله‌شده (مثل [3, 5]) یک واژه می‌ماند تا شکستن خط ترتیب متن را به‌هم نزند */
export function captionWords(text: string): string[] {
  const words: string[] = [];
  let depth = 0, cur = '';
  for (const ch of bidi(text)) {
    if (ch >= '\u2066' && ch <= '\u2068') depth++;
    if (ch === '\u2069') depth--;
    if (ch === ' ' && depth <= 0) { if (cur) words.push(cur); cur = ''; } else cur += ch;
  }
  if (cur) words.push(cur);
  return words;
}

/** توضیح مرحله در پایین تصویر؛ اگر در سه خط جا نشود قلم کوچک‌تر می‌شود. */
function caption(g: CanvasRenderingContext2D, text: string, top: number) {
  const t = theme();
  g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  let size = 22, lines: string[] = [];
  for (; size >= 13; size -= 1) {
    g.font = `bold ${size}px ${FONT}`;
    lines = [];
    let cur = '';
    for (const w of captionWords(text)) {
      const next = cur ? `${cur} ${w}` : w;
      if (g.measureText(next).width > BASE_W - 80 && cur) { lines.push(cur); cur = w; } else cur = next;
    }
    lines.push(cur);
    if (lines.length <= 3) break;
  }
  g.fillStyle = t.chip; g.beginPath(); g.roundRect(20, top + 8, BASE_W - 40, CAPTION_H - 18, 18); g.fill();
  const lh = size * 1.55, start = top + 8 + (CAPTION_H - 18 - lines.length * lh) / 2 + size * 1.1;
  g.fillStyle = t.st1;
  lines.forEach((l, i) => g.fillText(l, BASE_W / 2, start + i * lh, BASE_W - 60));
}
export const CAPTION_H = 130;

export type BarsExtra = {
  range?: [number, number] | null; // بازه‌ی فعال (از lo تا hi، شامل هر دو)
  stats?: [label: string, value: string][];
  legend?: [color: string, label: string][];
};

/** فریم نمودار میله‌ای مرتب‌سازی از روی داده‌ی مرحله (بدون وابستگی به DOM). */
export function barsFrame(items: Item[], highlight: string[], swapping: boolean, sorted: number, message: string,
  tone?: (item: Item, index: number) => { fill?: string; mark?: string; faded?: boolean }, extra: BarsExtra = {},) {
  const top = extra.stats ? 46 : 0, legendH = extra.legend ? 34 : 0;
  const H = top + 380 + legendH + CAPTION_H, { c, g, t } = frame(H);
  if (extra.stats) {
    // شمارنده‌ها مثل صفحه، از راست به چپ
    g.direction = 'rtl'; g.textAlign = 'right';
    let x = BASE_W - 24;
    for (const [label, value] of extra.stats) {
      g.font = `16px ${FONT}`; g.fillStyle = t.st3; g.fillText(label, x, 32); x -= g.measureText(label).width + 8;
      g.font = `bold 24px ${FONT}`; g.fillStyle = t.st1; g.fillText(value, x, 33); x -= g.measureText(value).width + 34;
    }
  }
  g.save();
  g.translate(0, top);
  const n = items.length, vals = items.map((i) => i.value), min = Math.min(...vals), span = Math.max(...vals) - min || 1;
  // مثل سایت: ستون‌ها پهنای محدود دارند و وسط‌چین می‌شوند
  const slot = Math.min((BASE_W - 40) / Math.max(n, 1), 80), left = (BASE_W - slot * n) / 2, base = 334, plot = 310;
  const marks = items.flatMap((it, i) => (highlight.includes(it.id) ? [i] : []));
  const lenses = marks.length === 2 && marks[1]! - marks[0]! === 1 ? [[marks[0]!, 2]] : marks.slice(0, 2).map((i) => [i, 1]);
  if (extra.range) {
    const [lo, hi] = extra.range;
    g.save();
    g.setLineDash([9, 7]); g.strokeStyle = t.line; g.lineWidth = 2;
    g.beginPath(); g.roundRect(left + lo * slot, 4, (hi - lo + 1) * slot, 372, 18); g.stroke();
    g.restore();
  }
  for (const [at, w] of lenses) {
    g.save();
    g.shadowColor = t.glow; g.shadowBlur = 24; g.fillStyle = t.lens; g.strokeStyle = t.line; g.lineWidth = 2;
    g.beginPath(); g.roundRect(left + at! * slot, 8, w! * slot, 366, (w! * slot) / 2); g.fill(); g.stroke();
    g.restore();
  }
  items.forEach((it, i) => {
    const active = highlight.includes(it.id), done = i < sorted;
    const h = (0.14 + (0.72 * (it.value - min)) / span) * plot, gap = Math.min(3, slot * 0.1);
    const x = left + i * slot + gap, w = slot - gap * 2, y = base - h;
    const custom = tone?.(it, i);
    g.globalAlpha = custom?.faded ? 0.35 : 1;
    g.fillStyle = custom?.fill ?? (active ? (swapping ? '#ff6b81' : '#ffc247') : done ? '#35d6a4' : '#6f86ff');
    g.beginPath(); g.roundRect(x, y, w, h, [w / 2, w / 2, 6, 6]); g.fill();
    if (done && !active && !custom?.fill) {
      g.save(); g.clip(); g.strokeStyle = '#00000022'; g.lineWidth = 4;
      for (let d = -w; d < h + w; d += 12) { g.beginPath(); g.moveTo(x, y + d); g.lineTo(x + w, y + d - w); g.stroke(); }
      g.restore();
    }
    g.direction = 'ltr'; g.textAlign = 'center'; g.fillStyle = t.st1;
    g.font = `bold ${Math.min(17, Math.max(9, slot * 0.46))}px ${FONT}`;
    g.fillText(String(it.value), x + w / 2, y - 8, slot - 2);
    g.fillStyle = t.st3; g.font = `${Math.min(13, Math.max(9, slot * 0.4))}px ${FONT}`;
    g.fillText(custom?.mark ?? (active ? (swapping ? '⇄' : '?') : done ? '✓' : String(i)), x + w / 2, 362, slot - 1);
    g.globalAlpha = 1;
  });
  g.restore();
  if (extra.legend) {
    g.direction = 'rtl'; g.textAlign = 'right'; g.font = `14px ${FONT}`;
    const width = extra.legend.reduce((w, [, label]) => w + g.measureText(label).width + 40, -18);
    let x = (BASE_W + width) / 2;
    for (const [color, label] of extra.legend) {
      g.fillStyle = color; g.beginPath(); g.arc(x - 6, top + 394, 6, 0, Math.PI * 2); g.fill();
      g.fillStyle = t.st3; g.fillText(label, x - 18, top + 399);
      x -= g.measureText(label).width + 40;
    }
  }
  caption(g, message, top + 380 + legendH);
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

let fontCssCache: Promise<string> | null = null;
/** تصویر SVG به فونت‌های صفحه دسترسی ندارد؛ وزیرمتن به‌صورت data URL داخلش گذاشته می‌شود تا نوشته‌ها روی هم نیفتند. */
export function fontCss(): Promise<string> {
  fontCssCache ??= (async () => {
    const out: Promise<string>[] = [];
    for (const sheet of Array.from(document.styleSheets)) {
      let rules: CSSRule[] = [];
      try { rules = Array.from(sheet.cssRules); } catch { continue; }
      for (const rule of rules) {
        if (!(rule instanceof CSSFontFaceRule) || !rule.cssText.includes('Vazirmatn')) continue;
        const found = /url\(["']?([^"')]+\.woff2)["']?\)/.exec(rule.cssText);
        if (!found) continue;
        out.push((async () => {
          const blob = await (await fetch(new URL(found[1]!, sheet.href ?? document.baseURI))).blob();
          const data = await new Promise<string>((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.readAsDataURL(blob); });
          return rule.cssText.replace(/src:[^;]+;/, `src: url(${data}) format("woff2");`);
        })());
      }
    }
    return (await Promise.all(out)).join('');
  })().catch(() => { fontCssCache = null; return ''; });
  return fontCssCache;
}

/** فونت‌های بوم پیش از رسم اولین فریم بارگذاری می‌شوند */
export async function loadFonts() {
  await Promise.all(['400', '700'].map((w) => document.fonts.load(`${w} 16px Vazirmatn`, 'متن abc 123'))).catch(() => undefined);
}

const PAINT = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-opacity', 'opacity', 'font-size', 'font-weight', 'font-family', 'text-anchor', 'transform', 'transform-origin', 'visibility', 'display'];
/** رنگ و اندازه‌ی محاسبه‌شده‌ی صفحه روی نسخه‌ی کپی نوشته می‌شود (کلاس‌ها و متغیرهای CSS در تصویر جدا کار نمی‌کنند) */
function inlinePaint(live: Element, copy: Element) {
  const cs = getComputedStyle(live);
  const style = PAINT.map((p) => [p, cs.getPropertyValue(p)] as const)
    // transform فقط وقتی از style آمده باشد؛ ویژگی transform خود SVG دست‌نخورده می‌ماند
    .filter(([p, v]) => v && (!p.startsWith('transform') || (live as SVGElement).style.transform))
    .map(([p, v]) => `${p}:${p === 'transform' ? (live as SVGElement).style.transform : v}`).join(';');
  copy.setAttribute('style', style);
  Array.from(live.children).forEach((child, i) => copy.children[i] && inlinePaint(child, copy.children[i]!));
}

/** فریم از SVG صفحه (درخت، گراف، هرم، …) به‌همراه توضیح همان مرحله. ratio بلندترین نسبت ارتفاع به عرض در کل پخش است. */
export async function svgFrame(svg: SVGSVGElement, message: string, ratio?: number) {
  const vb = svg.viewBox.baseVal, own = vb.height / vb.width;
  const box = BASE_W * Math.max(ratio ?? own, own), drawn = BASE_W * own;
  const copy = svg.cloneNode(true) as SVGSVGElement;
  Array.from(svg.children).forEach((child, i) => inlinePaint(child, copy.children[i]!));
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('width', String(GIF_W)); copy.setAttribute('height', String(Math.round(drawn * SCALE)));
  copy.removeAttribute('style'); copy.removeAttribute('class');
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  style.textContent = (await fontCss()) + GIF_SVG_STYLE + `svg{color:${theme().st1}}`;
  copy.prepend(style);
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml' }));
  const img = new Image();
  await new Promise<void>((ok, bad) => { img.onload = () => ok(); img.onerror = () => bad(new Error('svg')); img.src = url; });
  await img.decode().catch(() => undefined);
  const { c, g } = frame(box + CAPTION_H);
  g.drawImage(img, 0, (box - drawn) / 2, BASE_W, drawn);
  URL.revokeObjectURL(url);
  caption(g, message, box);
  return c;
}

/** فریم از صحنه‌ی HTML: فقط خود صحنه (با استایل‌های محاسبه‌شده، داخل foreignObject) و توضیح مرحله زیر آن. */
export async function domFrame(el: HTMLElement, message: string, minHeight = 0) {
  const fonts = await fontCss();
  const { width, height } = el.getBoundingClientRect();
  const clone = el.cloneNode(true) as HTMLElement;
  const copy = (a: Element, b: Element) => {
    const cs = getComputedStyle(a);
    // ویژگی‌ها یکی‌یکی نوشته می‌شوند؛ رشته‌ی یک‌جا با بعضی مقدارها می‌شکست و پهنای صحنه از دست می‌رفت
    const style = (b as HTMLElement).style;
    for (const k of Array.from(cs)) if (!k.startsWith('--')) style.setProperty(k, cs.getPropertyValue(k));
    // انیمیشن و اسکرول در عکس ثابت معنی ندارند
    style.setProperty('transition', 'none'); style.setProperty('animation', 'none'); style.setProperty('scrollbar-width', 'none');
    [...a.children].forEach((c, i) => b.children[i] && copy(c, b.children[i]!));
  };
  copy(el, clone);
  clone.style.margin = '0';
  clone.querySelectorAll('button,input').forEach((n) => n.remove());
  clone.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
  const w = Math.ceil(width), h = Math.ceil(height);
  // صحنه‌ی کوچک بیش از دو برابر بزرگ نمی‌شود تا نوشته‌ها درشت و بی‌قواره نشوند
  const scale = Math.min(BASE_W / w, 2), px = scale * SCALE;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * px)}" height="${Math.round(h * px)}" viewBox="0 0 ${w} ${h}"><style>${fonts}</style><foreignObject width="${w}" height="${h}">${new XMLSerializer().serializeToString(clone)}</foreignObject></svg>`;
  const img = new Image();
  await new Promise<void>((ok, bad) => { img.onload = () => ok(); img.onerror = () => bad(new Error('dom')); img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`; });
  await img.decode().catch(() => undefined);
  const box = Math.max(h, minHeight) * scale;
  const { c, g } = frame(box + CAPTION_H);
  g.drawImage(img, (BASE_W - w * scale) / 2, 0, w * scale, h * scale);
  caption(g, message, box);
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
