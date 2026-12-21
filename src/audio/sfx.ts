/**
 * افکت‌های صوتی سایت: بدون هیچ فایل صوتی و بدون سرور. موتور اصلی Tone.js است (در اولین استفاده بارگذاری می‌شود)
 * و تا آماده شدن آن، یا اگر بارگذاری نشد، همان صداهای ساده‌ی Web Audio پخش می‌شوند.
 */
import type { Engine } from './toneEngine';


export type Sfx =
  | 'click' | 'tab' | 'nav' | 'select' | 'toggleOn' | 'toggleOff' | 'open' | 'close'
  | 'play' | 'pause' | 'back' | 'tick' | 'swap' | 'push' | 'pop' | 'sorted' | 'match'
  | 'success' | 'done' | 'error';

type Note = { f: number; to?: number; at?: number; dur: number; type?: OscillatorType; gain?: number };

const A = [523.25, 659.25, 783.99, 1046.5]; // دو، می، سل، دوی بالاتر
const recipes: Record<Exclude<Sfx, 'tick'>, Note[]> = {
  click: [{ f: 520, dur: 0.05, gain: 0.3 }],
  tab: [{ f: 620, to: 700, dur: 0.07, type: 'triangle', gain: 0.35 }],
  nav: [{ f: 440, dur: 0.05, gain: 0.3 }, { f: 660, at: 0.05, dur: 0.07, gain: 0.3 }],
  select: [{ f: 480, dur: 0.045, type: 'triangle', gain: 0.3 }],
  toggleOn: [{ f: 520, to: 800, dur: 0.1, gain: 0.35 }],
  toggleOff: [{ f: 800, to: 520, dur: 0.1, gain: 0.35 }],
  open: [{ f: 600, to: 900, dur: 0.08, gain: 0.3 }],
  close: [{ f: 900, to: 600, dur: 0.08, gain: 0.3 }],
  play: [{ f: A[0]!, dur: 0.07, gain: 0.3 }, { f: A[1]!, at: 0.07, dur: 0.1, gain: 0.3 }],
  pause: [{ f: A[1]!, dur: 0.07, gain: 0.3 }, { f: A[0]!, at: 0.07, dur: 0.1, gain: 0.3 }],
  back: [{ f: 420, to: 320, dur: 0.06, type: 'triangle', gain: 0.25 }],
  swap: [{ f: 260, to: 520, dur: 0.1, type: 'triangle', gain: 0.35 }],
  push: [{ f: 420, to: 640, dur: 0.11, gain: 0.35 }],
  pop: [{ f: 640, to: 420, dur: 0.11, gain: 0.35 }],
  sorted: [{ f: 880, dur: 0.08, gain: 0.25 }],
  match: [{ f: 700, dur: 0.12, gain: 0.25 }, { f: 1050, dur: 0.12, gain: 0.2 }],
  success: [0, 1, 2].map((i) => ({ f: A[i]!, at: i * 0.08, dur: 0.12, gain: 0.3 })),
  done: [0, 1, 2, 3].map((i) => ({ f: A[i]!, at: i * 0.09, dur: i === 3 ? 0.3 : 0.14, gain: 0.3 })),
  error: [{ f: 170, to: 120, dur: 0.16, type: 'sawtooth', gain: 0.18 }, { f: 170, to: 120, at: 0.2, dur: 0.16, type: 'sawtooth', gain: 0.18 }],
};

/** خطا مهم‌تر از پایان و پایان مهم‌تر از بقیه است؛ صدای کم‌اهمیت‌تر نزدیک به صدای مهم‌تر پخش نمی‌شود. */
const priority = (s: Sfx) => (s === 'error' ? 3 : s === 'done' || s === 'success' ? 2 : 1);
const MIN_GAP = 0.07; // ثانیه

const KEY = 'sound';
const listeners = new Set<() => void>();
let enabled = (() => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } })();
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let lastAt = -1, lastPri = 0;

export const soundEnabled = () => enabled;
export const subscribeSound = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
export function setSoundEnabled(on: boolean) {
  enabled = on;
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* ذخیره اختیاری است */ }
  listeners.forEach((fn) => fn());
}

function context(): AudioContext | null {
  if (ctx) return ctx;
  const Ctor = typeof window === 'undefined' ? undefined : window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  } catch { ctx = null; }
  return ctx;
}

let engine: Engine | null = null;
let loading = false, failed = false;
function loadEngine() {
  if (engine || loading || failed) return;
  loading = true;
  import('./toneEngine').then((m) => m.createEngine()).then((e) => { engine = e; void e.unlock().catch(() => undefined); })
    .catch(() => { failed = true; }).finally(() => { loading = false; });
}

/** مرورگرها قبل از اولین تعامل کاربر صدا را قفل می‌کنند؛ این تابع بعد از اولین کلیک یا کلید قفل را باز می‌کند. */
export function unlockAudio() {
  loadEngine();
  if (engine) void engine.unlock().catch(() => undefined);
  else if (ctx && ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
}

function note(c: AudioContext, out: AudioNode, t0: number, n: Note) {
  const osc = c.createOscillator(), g = c.createGain();
  const start = t0 + (n.at ?? 0), peak = n.gain ?? 0.3;
  osc.type = n.type ?? 'sine';
  osc.frequency.setValueAtTime(n.f, start);
  if (n.to) osc.frequency.exponentialRampToValueAtTime(n.to, start + n.dur);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(peak, start + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, start + n.dur);
  osc.connect(g); g.connect(out);
  osc.start(start); osc.stop(start + n.dur + 0.02);
}

function playFallback(name: Sfx, pitch: number) {
  const c = context();
  if (!c || !master || c.state !== 'running') { if (c?.state === 'suspended') void c.resume().catch(() => undefined); return; }
  const now = c.currentTime;
  const notes: Note[] = name === 'tick'
    ? [{ f: 300 + 600 * Math.min(1, Math.max(0, pitch)), dur: 0.055, gain: 0.3 }]
    : recipes[name];
  for (const n of notes) note(c, master, now, n);
}

/** pitch (۰ تا ۱) فقط برای 'tick' است و زیر و بمی صدا را بر اساس مقدار عنصر تعیین می‌کند. */
export function play(name: Sfx, pitch = 0.5) {
  if (!enabled) return;
  const now = performance.now() / 1000, pri = priority(name);
  if (now - lastAt < MIN_GAP && pri <= lastPri) return;
  loadEngine();
  if (engine?.running()) { lastAt = now; lastPri = pri; engine.play(name, pitch); return; }
  if (engine) void engine.unlock().catch(() => undefined);
  lastAt = now; lastPri = pri;
  playFallback(name, pitch);
}
