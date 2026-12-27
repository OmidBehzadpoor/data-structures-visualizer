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
const links: [string, string][] = [['/bubble-sort', 'مرتب‌سازی حبابی'], ['/queue', 'صف'], ['/stack', 'پشته'], ['/graph', 'گراف']];
const chip = 'rounded-full border border-line bg-panel px-4 py-1.5 text-sm font-bold';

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

  const toggleRef = useRef(toggle);
  useEffect(() => { toggleRef.current = toggle; });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !(e.target as Element).closest('button, a, input')) { e.preventDefault(); toggleRef.current(); return; }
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
  const mid = (p: P) => `${p[0] + 0.5},${p[1] + 0.5}`;
  // چشم‌ها رو به جهت حرکت
  const [dx, dy] = game.dir;
  const eyes = [-1, 1].map((k) => [head[0] + 0.5 + dx * 0.16 - dy * 0.19 * k, head[1] + 0.5 + dy * 0.16 + dx * 0.19 * k] as const);
  const overlay = game.dead ? 'باختید!' : running ? null : score ? 'توقف' : 'آماده‌اید؟';
  // صف کوتاه کامل نشان داده می‌شود؛ صف بلند فقط دو سرش
  const long = game.body.length > 5, tail = long ? game.body.slice(0, 3) : game.body, front = long ? game.body.slice(-2) : [];
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_minmax(0,28rem)]">
      <section className="space-y-5 text-center lg:pt-10 lg:text-right">
        <p aria-hidden="true" dir="ltr" className="flex justify-center gap-3 lg:justify-end">
          {['۴', '۰', '۴'].map((d, i) => <span key={i} className={`grid h-28 w-20 place-items-center rounded-t-full rounded-b-2xl text-6xl font-black text-deep shadow-lg sm:h-36 sm:w-24 sm:text-7xl ${i === 1 ? 'translate-y-4 bg-compare' : 'bg-bar'}`}>{d}</span>)}
        </p>
        <h1 className="pt-3 text-3xl font-black sm:text-4xl">۴۰۴: این صفحه پیدا نشد</h1>
        <p className="leading-8 text-muted">انگار این نشانی از صف بیرون افتاده است. به خانه برگردید، یکی از درس‌ها را باز کنید، یا همین‌جا کمی مار بازی کنید.</p>
        <Link to="/" className="inline-block rounded-full bg-brand px-8 py-3 font-bold text-bg shadow-lg">بازگشت به صفحه‌ی اصلی</Link>
        <ul className="flex flex-wrap justify-center gap-2 lg:justify-start">
          {links.map(([to, label]) => <li key={to}><Link to={to} className={`${chip} inline-block hover:bg-soft`}>{label}</Link></li>)}
        </ul>
        <p className="rounded-2xl bg-soft p-4 text-sm leading-7">بدن مار یک <b>صف (FIFO)</b> است: هر قدم، سر وارد ته صف می‌شود (enqueue) و دم که زودتر از همه وارد شده خارج می‌شود (dequeue). با خوردن غذا dequeue انجام نمی‌شود و صف بلندتر می‌شود.</p>
      </section>
      <section aria-label="بازی مار" className="space-y-3 rounded-3xl border border-line bg-panel p-4 text-center shadow-lg">
        <div className="flex justify-between gap-2" aria-live="polite">
          <span className={chip}>امتیاز: {fa(score)}</span>
          <span className={chip}>طول صف: {fa(game.body.length)}</span>
          <span className={chip}>رکورد: {fa(best)}</span>
        </div>
        <div className="relative mx-auto w-full max-w-[min(100%,52vh)]">
          <svg direction="ltr" viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label="صفحه‌ی بازی مار" className="stage block w-full touch-none rounded-2xl"
            onPointerDown={(e) => { touch.current = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId); }}
            onPointerUp={(e) => {
              const x = e.clientX - touch.current[0], y = e.clientY - touch.current[1];
              if (Math.abs(x) + Math.abs(y) > 24) steer(Math.abs(x) > Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)]);
              else toggle();
            }}>
            {Array.from({ length: SIZE * SIZE }, (_, i) => i % 2 === 0 && <rect key={i} x={i % SIZE} y={Math.floor(i / SIZE)} width="1" height="1" fill="#6f86ff" opacity="0.08" />)}
            <g opacity={game.dead ? 0.45 : 1} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <polyline points={game.body.map(mid).join(' ')} stroke="#4a5fd9" strokeWidth="0.86" />
              <polyline points={game.body.map(mid).join(' ')} stroke="#6f86ff" strokeWidth="0.6" />
            </g>
            <circle cx={head[0] + 0.5} cy={head[1] + 0.5} r="0.5" fill={game.dead ? '#ff6b81' : '#ffc247'} />
            {eyes.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="0.11" fill="#0d1436" />)}
            <g className="motion-safe:animate-pulse">
              <circle cx={game.food[0] + 0.5} cy={game.food[1] + 0.55} r="0.4" fill="#35d6a4" />
              <path d={`M${game.food[0] + 0.5} ${game.food[1] + 0.2}q0.05 -0.25 0.3 -0.2`} stroke="#35d6a4" strokeWidth="0.12" fill="none" />
            </g>
          </svg>
          {overlay && (
            <div className="pointer-events-none absolute inset-0 grid items-end justify-items-center pb-6">
              <p className="rounded-2xl border border-line bg-panel/90 px-6 py-3 shadow-lg">
                <span className="block text-2xl font-black">{overlay}</span>
                <span className="text-sm text-muted">{game.dead ? 'برای بازی دوباره بزنید' : 'ضربه بزنید یا کلید جهت را بفشارید'}</span>
              </p>
            </div>
          )}
        </div>
        <p dir="ltr" className="flex flex-wrap items-center justify-center gap-1 font-mono text-xs" aria-label="وضعیت صف">
          <span className="text-muted">front</span>
          {tail.map((c) => <span key={cell(c)} className="rounded-md bg-soft px-1.5 py-0.5">{cell(c)}</span>)}
          {long && <span>…</span>}
          {front.map((c) => <span key={`r${cell(c)}`} className="rounded-md bg-soft px-1.5 py-0.5">{cell(c)}</span>)}
          <span className="text-muted">rear</span>
        </p>
        <div dir="ltr" className="mx-auto grid w-fit grid-cols-3 place-items-center gap-2">
          <span /><button className={btn} aria-label="بالا" onClick={() => steer([0, -1])}>▲</button><span />
          <button className={btn} aria-label="چپ" onClick={() => steer([-1, 0])}>◀</button>
          <button className="h-12 min-w-20 rounded-2xl bg-brand px-3 font-bold text-bg" aria-label={game.dead ? 'بازی دوباره' : running ? 'توقف' : 'شروع'} onClick={toggle}>{game.dead ? 'دوباره' : running ? 'توقف' : 'شروع'}</button>
          <button className={btn} aria-label="راست" onClick={() => steer([1, 0])}>▶</button>
          <span /><button className={btn} aria-label="پایین" onClick={() => steer([0, 1])}>▼</button><span />
        </div>
      </section>
    </div>
  );
}
