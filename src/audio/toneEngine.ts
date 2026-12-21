/** موتور صدای باکیفیت‌تر با Tone.js. فقط هنگام اولین صدا بارگذاری می‌شود (import پویا)، پس سرعت باز شدن سایت را کم نمی‌کند. */
import * as Tone from 'tone';
import type { Sfx } from './sfx';

export type Engine = { unlock: () => Promise<void>; running: () => boolean; play: (name: Sfx, pitch: number) => void };

// گام پنتاتونیک: هر ترکیبی از نت‌ها گوش‌نواز است، پس مقایسه‌های پشت‌سرهم شبیه ملودی می‌شوند و نه صدای تصادفی
const SCALE = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5', 'C6'];

export async function createEngine(): Promise<Engine> {
  const out = new Tone.Limiter(-3).toDestination();
  const master = new Tone.Volume(-8).connect(out);
  const reverb = new Tone.Reverb({ decay: 1.4, preDelay: 0.01, wet: 0.28 }).connect(master);
  const lowpass = new Tone.Filter(900, 'lowpass').connect(master);

  const marimba = new Tone.PolySynth({
    voice: Tone.FMSynth,
    options: {
      harmonicity: 3.01, modulationIndex: 14, oscillator: { type: 'triangle' }, modulation: { type: 'square' },
      envelope: { attack: 0.002, decay: 0.3, sustain: 0, release: 0.3 }, modulationEnvelope: { attack: 0.002, decay: 0.2, sustain: 0, release: 0.2 },
    },
  }).connect(reverb);
  const bell = new Tone.PolySynth({
    voice: Tone.FMSynth,
    options: {
      harmonicity: 8, modulationIndex: 2, oscillator: { type: 'sine' }, modulation: { type: 'square' },
      envelope: { attack: 0.002, decay: 1.2, sustain: 0, release: 1.2 }, modulationEnvelope: { attack: 0.002, decay: 0.2, sustain: 0, release: 0.2 },
    },
  }).connect(reverb);
  const wood = new Tone.PolySynth({
    voice: Tone.MembraneSynth,
    options: { pitchDecay: 0.008, octaves: 2, envelope: { attack: 0.001, decay: 0.08, sustain: 0, release: 0.05 } },
  }).connect(master);
  const soft = new Tone.PolySynth({
    voice: Tone.Synth,
    options: { oscillator: { type: 'sine' }, envelope: { attack: 0.005, decay: 0.12, sustain: 0, release: 0.2 } },
  }).connect(master);
  const buzz = new Tone.PolySynth({
    voice: Tone.Synth,
    options: { oscillator: { type: 'square' }, envelope: { attack: 0.005, decay: 0.14, sustain: 0, release: 0.05 } },
  }).connect(lowpass);
  await reverb.ready; // ساخته شدن پاسخ ضربه‌ی خروجی

  const sounds: Record<Exclude<Sfx, 'tick'>, (t: number) => void> = {
    click: (t) => wood.triggerAttackRelease('C5', 0.05, t, 0.7),
    tab: (t) => wood.triggerAttackRelease('E5', 0.05, t, 0.7),
    nav: (t) => { wood.triggerAttackRelease('G4', 0.05, t, 0.6); wood.triggerAttackRelease('C5', 0.05, t + 0.05, 0.6); },
    select: (t) => wood.triggerAttackRelease('D5', 0.05, t, 0.6),
    toggleOn: (t) => { soft.triggerAttackRelease('C5', 0.08, t, 0.6); soft.triggerAttackRelease('G5', 0.1, t + 0.06, 0.6); },
    toggleOff: (t) => { soft.triggerAttackRelease('G5', 0.08, t, 0.6); soft.triggerAttackRelease('C5', 0.1, t + 0.06, 0.6); },
    open: (t) => { soft.triggerAttackRelease('E5', 0.07, t, 0.5); soft.triggerAttackRelease('A5', 0.09, t + 0.05, 0.5); },
    close: (t) => { soft.triggerAttackRelease('A5', 0.07, t, 0.5); soft.triggerAttackRelease('E5', 0.09, t + 0.05, 0.5); },
    play: (t) => { soft.triggerAttackRelease('C5', 0.08, t, 0.7); soft.triggerAttackRelease('G5', 0.12, t + 0.07, 0.7); },
    pause: (t) => { soft.triggerAttackRelease('G5', 0.08, t, 0.7); soft.triggerAttackRelease('C5', 0.12, t + 0.07, 0.7); },
    back: (t) => soft.triggerAttackRelease('A3', 0.09, t, 0.5),
    swap: (t) => { marimba.triggerAttackRelease('A4', 0.1, t, 0.8); marimba.triggerAttackRelease('D5', 0.12, t + 0.06, 0.8); },
    push: (t) => { marimba.triggerAttackRelease('C5', 0.1, t, 0.8); marimba.triggerAttackRelease('G5', 0.14, t + 0.07, 0.8); },
    pop: (t) => { marimba.triggerAttackRelease('G5', 0.1, t, 0.8); marimba.triggerAttackRelease('C5', 0.14, t + 0.07, 0.8); },
    sorted: (t) => bell.triggerAttackRelease('E6', 0.3, t, 0.5),
    match: (t) => bell.triggerAttackRelease(['E5', 'B5'], 0.3, t, 0.5),
    success: (t) => ['C5', 'E5', 'G5'].forEach((n, i) => bell.triggerAttackRelease(n, 0.4, t + i * 0.09, 0.6)),
    done: (t) => {
      ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => bell.triggerAttackRelease(n, i === 3 ? 0.9 : 0.4, t + i * 0.1, 0.6));
      bell.triggerAttackRelease(['E5', 'G5'], 0.9, t + 0.3, 0.3);
    },
    error: (t) => { buzz.triggerAttackRelease('G2', 0.14, t, 0.9); buzz.triggerAttackRelease('F#2', 0.16, t + 0.19, 0.9); },
  };

  return {
    unlock: async () => { if (Tone.getContext().state !== 'running') await Tone.start(); },
    running: () => Tone.getContext().state === 'running',
    play: (name, pitch) => {
      const t = Tone.now() + 0.01;
      if (name === 'tick') {
        const i = Math.round(Math.min(1, Math.max(0, pitch)) * (SCALE.length - 1));
        marimba.triggerAttackRelease(SCALE[i]!, 0.12, t, 0.7);
      } else sounds[name](t);
    },
  };
}
