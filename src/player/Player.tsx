import { useRef, useState } from 'react';
import Icon from '../components/Icons';
import { play } from '../audio/sfx';
import { createGifWriter, domFrame, loadFonts, nextPaint, pickFrames, svgFrame } from '../gif/frames';
import type { usePlayer } from './usePlayer';
import { useStageControls } from './useStageControls';

const round = 'grid size-11 place-items-center rounded-full border border-line bg-panel hover:bg-soft';

/** gif: سازنده‌ی فریم از روی داده‌ی مرحله؛ اگر نباشد، SVG همین پنل مرحله‌به‌مرحله ضبط می‌شود. */
export default function Player({ player, gif }: { player: ReturnType<typeof usePlayer>; gif?: (i: number) => HTMLCanvasElement }) {
  const { index, length, playing, speed } = player;
  const root = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [sampled, setSampled] = useState(false);
  const cancel = useRef(false);
  const bar = useRef<HTMLDivElement>(null);
  const { canZoom, zoomed, toggleZoom } = useStageControls(bar, { index, length, busy: busy !== null, seek: player.seek, toggle: player.toggle });
  const download = async () => {
    setFailed(false); setBusy(0); setSampled(false); cancel.current = false;
    const back = index, delay = 800 / speed;
    try {
      const panel = root.current?.closest('section') ?? root.current?.parentElement ?? null;
      const svg = panel?.querySelector<SVGSVGElement>('svg[role=img]');
      const useSvg = !!svg && svg.viewBox.baseVal.width > 0;
      // همه‌ی مرحله‌ها ضبط می‌شوند و هر فریم همان لحظه کدگذاری می‌شود (بدون نگه‌داشتن همه‌ی تصویرها در حافظه)
      const picks = pickFrames(length);
      setSampled(picks.length < length);
      const writer = await createGifWriter();
      await loadFonts();
      const scene = () => panel!.querySelector<HTMLElement>('.stage') ?? (panel as HTMLElement);
      // اندازه‌ی صحنه بین مرحله‌ها عوض می‌شود؛ اول بلندترین حالت را پیدا می‌کنیم تا چیزی بریده نشود
      let ratio = 0, height = 0;
      if (!gif) {
        for (const i of picks) {
          if (cancel.current) break;
          player.seek(i); await nextPaint();
          if (useSvg) { const vb = panel!.querySelector<SVGSVGElement>('svg[role=img]')!.viewBox.baseVal; ratio = Math.max(ratio, vb.height / vb.width); }
          else height = Math.max(height, scene().getBoundingClientRect().height);
        }
      }
      // صبر تا انیمیشن‌های صحنه تمام شوند، وگرنه نوشته‌ها وسط حرکت روی هم ثبت می‌شوند
      const settle = async () => {
        for (let last = '', t = 0; t < 8; t++) {
          const now = panel!.innerHTML;
          if (now === last) return;
          last = now;
          await new Promise((r) => setTimeout(r, 80));
        }
      };
      // خط لوله: عکس‌گرفتن از DOM همزمان با صبر مرحله‌ی بعد انجام می‌شود؛ رسم و کدگذاری فریم قبلی در پس‌زمینه ادامه دارد
      let tail: Promise<void> = Promise.resolve();
      for (const [k, i] of picks.entries()) {
        if (cancel.current) break;
        let made: Promise<HTMLCanvasElement>;
        if (gif) made = Promise.resolve(gif(i));
        else {
          player.seek(i); await nextPaint();
          if (useSvg) {
            await settle();
            const now = panel!.querySelector<SVGSVGElement>('svg[role=img]')!;
            made = svgFrame(now, panel!.querySelector('[aria-live]')?.textContent ?? '', ratio);
          } else {
            await settle();
            made = domFrame(scene(), panel!.querySelector('[aria-live]')?.textContent ?? '', height);
          }
        }
        made.catch(() => undefined); // خطا در tail گرفته می‌شود
        const last = k === picks.length - 1;
        tail = tail.then(async () => {
          const c = await made;
          writer.add(c.getContext('2d')!.getImageData(0, 0, c.width, c.height), last ? 2000 : delay);
          setBusy((k + 1) / picks.length);
        });
        if (gif || k % 8 === 7) await tail; // جلوگیری از جمع شدن فریم‌های منتظر در حافظه و اجازه‌ی به‌روزرسانی نوار پیشرفت
        if (gif) await new Promise((r) => setTimeout(r, 0));
      }
      await tail;
      if (cancel.current) return;
      const blob = writer.finish();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'simulation.gif'; a.click(); play('success');
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch (e) { console.warn('GIF', e); setFailed(true); } finally { player.seek(back); setBusy(null); }
  };
  // روی گوشی، نوار دکمه‌ها پایین صفحه می‌چسبد تا همراه صحنه در دسترس بماند (contents تا sticky نسبت به کل پنل باشد)
  return (
    <div ref={root} aria-label="پخش‌کننده‌ی مراحل" className="max-lg:contents">
      <div ref={bar} dir="ltr" role="group" aria-label="کنترل مراحل" className="player-bar mt-3">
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
          {canZoom && <button className={round} onClick={toggleZoom} aria-pressed={zoomed} aria-label="بزرگ‌نمایی شکل" title="بزرگ‌نمایی شکل"><Icon name={zoomed ? 'zoomOut' : 'zoomIn'} /></button>}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
        <span>مرحله {(index + 1).toLocaleString('fa-IR')} از {length.toLocaleString('fa-IR')}</span>
        <button onClick={download} disabled={busy !== null} className="rounded-lg border border-line px-3 py-1 hover:bg-soft disabled:opacity-60">
          {busy === null ? 'دریافت GIF' : `در حال ساخت… ${Math.round(busy * 100).toLocaleString('fa-IR')}٪`}
        </button>
        {busy !== null && <button onClick={() => { cancel.current = true; }} className="rounded-lg border border-line px-3 py-1 hover:bg-soft">لغو</button>}
        {sampled && busy === null && <span className="font-bold text-muted">شبیه‌سازی خیلی بلند بود؛ برای حجم مناسب، مرحله‌ها با فاصله‌ی یکسان نمونه‌برداری شدند.</span>}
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
