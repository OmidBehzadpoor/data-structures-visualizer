import { useRef, useState } from 'react';
import Icon from '../components/Icons';
import { play } from '../audio/sfx';
import { domFrame, encodeGif, nextPaint, svgFrame } from '../gif/frames';
import type { usePlayer } from './usePlayer';

const round = 'grid size-11 place-items-center rounded-full border border-line bg-panel hover:bg-soft';

const MAX_FRAMES = 120, MAX_DOM_FRAMES = 40;

/** gif: سازنده‌ی فریم از روی داده‌ی مرحله؛ اگر نباشد، SVG همین پنل مرحله‌به‌مرحله ضبط می‌شود. */
export default function Player({ player, gif }: { player: ReturnType<typeof usePlayer>; gif?: (i: number) => HTMLCanvasElement }) {
  const { index, length, playing, speed } = player;
  const root = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const download = async () => {
    setFailed(false); setBusy(0);
    const back = index;
    try {
      const panel = root.current?.closest('section') ?? root.current?.parentElement ?? null;
      const svg = panel?.querySelector<SVGSVGElement>('svg[role=img]');
      const useSvg = !!svg && svg.viewBox.baseVal.width > 0;
      const cap = gif ? MAX_FRAMES : useSvg ? MAX_FRAMES : MAX_DOM_FRAMES;
      const picks = Array.from({ length: Math.min(length, cap) }, (_, k) => Math.round((k * (length - 1)) / Math.max(Math.min(length, cap) - 1, 1)));
      const frames: HTMLCanvasElement[] = [];
      for (const [k, i] of picks.entries()) {
        if (gif) frames.push(gif(i));
        else {
          player.seek(i); await nextPaint();
          if (useSvg) {
            const now = panel!.querySelector<SVGSVGElement>('svg[role=img]')!;
            frames.push(await svgFrame(now, panel!.querySelector('[aria-live]')?.textContent ?? ''));
          } else {
            await new Promise((r) => setTimeout(r, 220)); // پایان انیمیشن‌های نرم
            frames.push(await domFrame(panel as HTMLElement, root.current));
          }
        }
        setBusy((k + 1) / picks.length / 2);
      }
      const blob = await encodeGif(frames, 800 / speed, (p) => setBusy(0.5 + p / 2));
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'simulation.gif'; a.click(); play('success');
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch (e) { console.warn('GIF', e); setFailed(true); } finally { player.seek(back); setBusy(null); }
  };
  return (
    <div ref={root} aria-label="پخش‌کننده‌ی مراحل">
      <div dir="ltr">
        <input type="range" aria-label="مرحله" className="w-full accent-(--brand)" min={0} max={length - 1} value={index}
          onChange={(e) => player.seek(Number(e.target.value))} />
        <div className="mt-2 flex items-center justify-center gap-2">
          <button className={round} data-sfx="none" onClick={() => player.seek(0)} disabled={index === 0} aria-label="شروع دوباره" title="شروع دوباره"><Icon name="restart" /></button>
          <button className={round} data-sfx="none" onClick={() => player.seek(index - 1)} disabled={index === 0} aria-label="قدم قبل" title="قدم قبل"><Icon name="prev" /></button>
          <button data-sfx={playing ? 'pause' : 'play'} onClick={player.toggle} aria-label={playing ? 'توقف' : 'پخش'} title={playing ? 'توقف' : 'پخش'}
            className="grid size-14 place-items-center rounded-full bg-brand text-bg shadow-lg shadow-brand/30 hover:brightness-110">
            <Icon name={playing ? 'pause' : 'play'} />
          </button>
          <button className={round} data-sfx="none" onClick={() => player.seek(index + 1)} disabled={index === length - 1} aria-label="قدم بعد" title="قدم بعد"><Icon name="next" /></button>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
        <span>مرحله {(index + 1).toLocaleString('fa-IR')} از {length.toLocaleString('fa-IR')}</span>
        <button onClick={download} disabled={busy !== null} className="rounded-lg border border-line px-3 py-1 hover:bg-soft disabled:opacity-60">
          {busy === null ? 'دریافت GIF' : `در حال ساخت… ${Math.round(busy * 100).toLocaleString('fa-IR')}٪`}
        </button>
        {failed && <span role="alert" className="font-bold text-swap">ساخت GIF ناموفق بود.</span>}
        <div className="flex items-center gap-1" role="group" aria-label="سرعت">
          سرعت
          {[0.5, 1, 2, 4].map((s) => (
            <button key={s} dir="ltr" aria-pressed={speed === s} onClick={() => player.setSpeed(s)}
              className={`rounded-lg px-2 ${speed === s ? 'bg-brand font-bold text-bg' : 'hover:bg-soft'}`}>{s}×</button>
          ))}
        </div>
      </div>
    </div>
  );
}
