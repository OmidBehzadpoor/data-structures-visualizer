import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { move, SIZE, start, turn, type P } from '../algorithms/snake';
import { play } from '../audio/sfx';

const KEYS: Record<string, P> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };
const BEST = 'snake-best';
const stored = () => { try { return Number(localStorage.getItem(BEST)) || 0; } catch { return 0; } };
const fa = (n: number) => n.toLocaleString('fa-IR');
const btn = 'grid size-12 place-items-center rounded-2xl border border-line bg-panel text-xl font-bold hover:bg-soft';
const cell = (p: P) => `(${p[0]},${p[1]})`;

export default function NotFoundPage() {
  const [game, setGame] = useState(() => start());
  const [running, setRunning] = useState(false);
  const [best, setBest] = useState(stored);
  const touch = useRef<P>([0, 0]);
  const score = game.body.length - 3;

  const steer = useCallback((d: P) => { setGame((g) => turn(g, d)); setRunning(true); }, []);
  const toggle = () => {
    if (game.dead) { setGame(start()); setRunning(true); } else setRunning((r) => !r);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const d = KEYS[e.code];
      if (!d || e.altKey || e.ctrlKey || e.metaKey || (e.target as Element).closest('input, textarea, select')) return;
      e.preventDefault();
      steer(d);
    };
    // با رفتن به تب دیگر بازی متوقف می‌شود
    const onHide = () => { if (document.hidden) setRunning(false); };
    window.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', onHide);
    return () => { window.removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', onHide); };
  }, [steer]);

  useEffect(() => {
    if (!running || game.dead) return;
    const id = setTimeout(() => setGame((g) => move(g)), Math.max(90, 200 - score * 6));
    return () => clearTimeout(id);
  }, [running, game, score]);

  useEffect(() => {
    if (score > 0) play('push');
    if (score > best) { setBest(score); try { localStorage.setItem(BEST, String(score)); } catch { /* ذخیره اختیاری است */ } }
  }, [score]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (game.dead) play('error'); }, [game.dead]);

  const head = game.body.at(-1)!;
  return (
    <div className="mx-auto max-w-md space-y-4 text-center">
      <h1 className="text-3xl font-black">۴۰۴: این صفحه پیدا نشد</h1>
      <p className="text-muted">تا برگردید، مار را بزرگ کنید. بدن مار یک صف است: سر وارد صف می‌شود و دم به ترتیبِ ورود خارج می‌شود (FIFO).</p>
      <p className="font-bold" aria-live="polite">{game.dead ? `باختید. طول صف: ${fa(game.body.length)}` : `امتیاز: ${fa(score)}`}، رکورد: {fa(best)}</p>
      <svg direction="ltr" viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label="صفحه‌ی بازی مار" className="stage mx-auto w-full max-w-[min(100%,40vh)] touch-none rounded-3xl"
        onPointerDown={(e) => { touch.current = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerUp={(e) => {
          const dx = e.clientX - touch.current[0], dy = e.clientY - touch.current[1];
          if (Math.abs(dx) + Math.abs(dy) > 24) steer(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
        }}>
        {game.body.map(([x, y], i) => <rect key={`${x},${y}`} x={x + 0.06} y={y + 0.06} width="0.88" height="0.88" rx="0.25" fill={i === game.body.length - 1 ? '#ffc247' : '#6f86ff'} opacity={game.dead ? 0.45 : 1} />)}
        <circle cx={game.food[0] + 0.5} cy={game.food[1] + 0.5} r="0.38" fill="#35d6a4" />
      </svg>
      <p dir="ltr" className="rounded-2xl bg-soft p-2 font-mono text-xs">
        {game.left ? `dequeue ${cell(game.left)} ← ` : ''}front {cell(game.body[0]!)} … rear {cell(head)} ← enqueue · size {game.body.length}
      </p>
      <div dir="ltr" className="mx-auto grid w-fit grid-cols-3 gap-2">
        <span /><button className={btn} aria-label="بالا" onClick={() => steer([0, -1])}>▲</button><span />
        <button className={btn} aria-label="چپ" onClick={() => steer([-1, 0])}>◀</button>
        <button className={btn} aria-label={game.dead ? 'بازی دوباره' : running ? 'توقف' : 'شروع'} onClick={toggle}>{game.dead ? '↻' : running ? '❚❚' : '▶'}</button>
        <button className={btn} aria-label="راست" onClick={() => steer([1, 0])}>▶</button>
        <span /><button className={btn} aria-label="پایین" onClick={() => steer([0, 1])}>▼</button><span />
      </div>
      <Link to="/" className="inline-block rounded-full bg-brand px-6 py-3 font-bold text-bg">بازگشت به صفحه‌ی اصلی</Link>
    </div>
  );
}
