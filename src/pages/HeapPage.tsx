import { AnimatePresence, motion } from 'motion/react';
import { glide, trackIds } from '../visualizers/smooth';
import { bidi } from '../text/bidi';
import Heading from '../components/Help';
import Block from '../components/Block';
import Tabs from '../components/Tabs';
import { useMemo, useState } from 'react';
import { codeFor, heapSteps, type Kind, type Op } from '../algorithms/heap';
import { parseInput } from '../algorithms/parseInput';
import CodeBlock from '../components/CodeBlock';
import { useHistory } from '../player/useHistory';
import Player from '../player/Player';
import { usePlayer } from '../player/usePlayer';
import { heapCue } from '../audio/cues';
import { useStepSound } from '../audio/useStepSound';

const panel = 'min-w-0 space-y-3 rounded-3xl border border-line bg-panel p-4 sm:p-6';
const field = 'rounded-xl border border-line bg-bg px-3 py-2';
const kinds: [Kind, string][] = [['max', 'هرم بیشینه (Max Heap)'], ['min', 'هرم کمینه (Min Heap)']];
const show = (v: number) => (v === -Infinity ? '−∞' : v === Infinity ? '+∞' : String(v));
const lesson = [
  'صف اولویت (Priority Queue) مجموعه‌ای است که هر عنصر آن اولویتی دارد؛ عنصر با بالاترین اولویت زودتر خارج می‌شود و «اولین ورودی، اولین خروجی» برقرار نیست.',
  'هرم (Heap) یک درخت دودویی کامل (Complete Binary Tree) است: همه‌ی سطح‌ها پرند، جز احتمالاً پایین‌ترین سطح که از چپ پر می‌شود.',
  'در هرم بیشینه (Max Heap) هر گره بزرگ‌تر یا مساوی فرزندانش است و در هرم کمینه (Min Heap) کوچک‌تر یا مساوی آن‌ها.',
  'در هرم کمینه ریشه کوچک‌ترین عنصر است و مرتب‌سازی هرمی با آن، آرایه را نزولی می‌کند؛ با هرم بیشینه صعودی.',
  'در آرایه: ریشه A[1]، فرزند چپ A[2i]، فرزند راست A[2i+1] و پدر A[⌊i/2⌋] است.',
  'MAX-HEAPIFY از مرتبه‌ی O(lg n)، ساخت هرم O(n) و مرتب‌سازی هرمی O(n lg n) است.',
];
const exercises = [['تمرین: آرایه را مرحله‌به‌مرحله به Max Heap تبدیل کنید.', '3 6 1 9 7 18 9 18 5 8', 'build'], ['تمرین: آرایه را با مرتب‌سازی هرمی صعودی مرتب کنید.', '18 9 18 6 7 1 9 3 5 7', 'sort']] as const;

function Simulator({ values, op, k, at, kind, autoplay }: { values: number[]; op: Op; k: number; at: number; kind: Kind; autoplay: boolean }) {
  const steps = useMemo(() => heapSteps(values, op, k, at, kind), [values, op, k, at, kind]);
  const player = usePlayer(steps.length, 0, autoplay);
  const ids = useMemo(() => trackIds(steps.map((s) => s.state.a)), [steps]);
  useStepSound(player.index, steps, heapCue);
  const step = steps[player.index]!;
  const { a, size } = step.state;
  const xy = (i: number): [number, number] => {
    const d = Math.floor(Math.log2(i));
    return [((i - 2 ** d + 0.5) / 2 ** d) * 640, 30 + d * 70];
  };
  const fill = (i: number) => (step.highlight.includes(String(i)) ? '#ffc247' : i > size ? '#35d6a4' : '#6f86ff');
  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <section className={panel} aria-label="شبیه‌ساز">
      <Heading title="شبیه‌ساز" help="هرم هم به شکل درخت و هم به شکل آرایه نشان داده می‌شود و هر گره با خانه‌ی متناظرش در آرایه یکی است. مراحل را پخش کنید تا جابه‌جایی‌ها را ببینید." />
        <svg style={{ direction: 'ltr' }} viewBox="0 0 640 330" className="stage w-full rounded-2xl" role="img" aria-label={`هرم: ${a.map(show).join('، ')}`}>
          {a.map((_, n) => {
            const i = n + 1, up = i > 1 ? xy(i >> 1) : null;
            const [x, y] = xy(i);
            return up && <line key={`e${i}`} x1={up[0]} y1={up[1] + 18} x2={x} y2={y - 18} stroke={i > size ? '#35d6a4' : 'var(--st-edge)'} strokeOpacity={i > size ? 0.5 : 1} strokeWidth="2" />;
          })}
          {/* کلید هر دایره شناسه‌ی عدد است، پس هنگام جابه‌جایی از خانه‌ای به خانه‌ی دیگر سُر می‌خورد */}
          <AnimatePresence>
            {a.map((v, n) => ({ v, i: n + 1, id: ids[player.index]![n]! })).sort((p, q) => p.id - q.id).map(({ v, i, id }) => {
              const [x, y] = xy(i);
              return (
                <motion.g key={id} initial={{ x, y: y - 24, opacity: 0 }} animate={{ x, y, opacity: 1 }} exit={{ opacity: 0, scale: 0.3 }} transition={glide}>
                  <circle r="18" fill={fill(i)} />
                  <text y={5} textAnchor="middle" fill="#0d1436" fontWeight="bold">{show(v)}</text>
                </motion.g>
              );
            })}
          </AnimatePresence>
        </svg>
        <div dir="ltr" className="flex flex-wrap gap-1">
          {a.map((v, n) => (
            <div key={n} className="min-w-10 rounded-lg text-center text-slate-900" style={{ background: fill(n + 1) }}>
              <b>{show(v)}{step.highlight.includes(String(n + 1)) ? '؟' : n >= size ? '✓' : ''}</b><div className="text-xs">{n + 1}</div>
            </div>
          ))}
        </div>
        <p aria-live="polite" className="rounded-2xl bg-soft p-3 text-center">{bidi(step.message)}</p>
        <Player player={player} />
      </section>
      <section className={panel}><CodeBlock code={codeFor(kind)[op]} activeLine={step.codeLine} /></section>
    </div>
  );
}

const start = [3, 6, 1, 9, 7, 18, 9, 18, 5, 8];
const isArray = (v: unknown) => Array.isArray(v) && v.length <= 30 && v.every(Number.isFinite);

export default function HeapPage() {
  const heap = useHistory<number[]>('ds-heap', start, isArray);
  const [text, setText] = useState(heap.value.join(' '));
  const [kind, setKind] = useState<Kind>('max');
  const [op, setOp] = useState<Op>('build');
  const [k, setK] = useState('15');
  const [at, setAt] = useState('1');
  const [run, setRun] = useState({ values: heap.value, op: 'build' as Op, k: 0, at: 1, id: 0, kind: 'max' as Kind });
  const [error, setError] = useState('');
  const show_ = (values: number[], o: Op = 'build', kd: Kind = kind) => setRun((r) => ({ values, op: o, k: Number(k), at: Number(at), id: r.id + 1, kind: kd }));

  const load = (input: string, o: Op = 'build', kd: Kind = kind) => {
    const r = parseInput(input);
    if (!r.ok) return setError(r.error);
    setError('');
    setText(input);
    setOp(o);
    heap.push(r.values);
    setKind(kd);
    show_(r.values, o, kd);
  };
  const execute = (op: Op) => {
    setOp(op);
    const needsKey = op === 'insert' || op === 'increase';
    if (needsKey && !/^-?\d{1,3}$/.test(k.trim())) return setError('کلید را به صورت عدد صحیح (تا سه رقم) وارد کنید.');
    if (op === 'insert' && heap.value.length >= 30) return setError('هرم حداکثر ۳۰ عنصر دارد.');
    if (op === 'extract' && !heap.value.length) return setError('هرم خالی است (heap underflow).');
    setError('');
    show_(heap.value, op);
    const result = heapSteps(heap.value, op, Number(k), Number(at), kind).at(-1)!.state.a;
    if (result.join() !== heap.value.join()) heap.push(result);
  };
  const main = 'rounded-xl bg-brand px-4 py-2 font-bold text-bg';
  const button = `${field} hover:bg-soft`;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-black sm:text-5xl">هرم و صف اولویت (Heap)</h1>
      <Tabs
        sim={<>
      <Block n="۱" title="یک عمل روی هرم انجام دهید" help="عمل‌ها روی هرم فعلی انجام می‌شوند و «برگشت» آخرین تغییر را لغو می‌کند. برای درج یا تغییر کلید، عدد را در کادر کلید بنویسید. «شروع با آرایه‌ی دلخواه» هرم را با آرایه‌ی خودتان از اول می‌سازد." hint="هر عمل روی نتیجه‌ی عمل قبلی اجرا می‌شود. نوع هرم را انتخاب کنید؛ شبیه‌ساز و کد با آن عوض می‌شوند.">
        <div className="flex flex-wrap gap-2" role="group" aria-label="نوع هرم">
          {kinds.map(([v, l]) => <button key={v} aria-pressed={kind === v} className={`rounded-full border border-line px-4 py-1 ${kind === v ? 'bg-brand font-bold text-bg' : 'hover:bg-soft'}`} onClick={() => { setKind(v); setRun((r) => ({ ...r, id: -1 })); }}>{l}</button>)}
        </div>
        <p dir="ltr" className="flex flex-wrap gap-1 font-mono">{heap.value.map((v, i) => <span key={i} className="rounded-lg bg-soft px-2">{v}</span>)}</p>
        <div className="flex flex-wrap items-center gap-2">
          <button className={main} onClick={() => execute('insert')}>درج</button>
          <input aria-label="کلید" placeholder="کلید" dir="ltr" className={`${field} w-24`} value={k} onChange={(e) => setK(e.target.value)} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button className={main} onClick={() => execute('increase')}>{kind === 'max' ? 'افزایش کلید' : 'کاهش کلید'}</button>
          <label className="text-sm">خانه‌ی شماره <input dir="ltr" className={`${field} w-20`} value={at} onChange={(e) => setAt(e.target.value)} /></label>
          <span className="text-sm text-muted">به همان کلید بالا</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={main} onClick={() => execute('extract')}>{kind === 'max' ? 'حذف بیشینه' : 'حذف کمینه'}</button>
          <button className={main} onClick={() => execute('build')}>{kind === 'max' ? 'ساخت هرم بیشینه' : 'ساخت هرم کمینه'}</button>
          <button className={main} onClick={() => execute('sort')}>مرتب‌سازی هرمی</button>
          <button className={button} disabled={!heap.canUndo} onClick={() => { heap.undo(); setRun((r) => ({ ...r, values: [], id: -1 })); }}>↶ برگشت</button>
        </div>
        {error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}
        <details>
          <summary className="cursor-pointer text-sm text-muted">شروع با آرایه‌ی دلخواه</summary>
          <div className="mt-2 flex gap-2">
            <input aria-label="آرایه‌ی جدید" dir="ltr" className={`${field} min-w-0 flex-1 font-mono`} value={text} onChange={(e) => setText(e.target.value)} />
            <button className={button} onClick={() => load(text)}>ساخت</button>
          </div>
        </details>
      </Block>
      <Simulator key={run.id < 0 ? `undo-${heap.value}-${kind}` : run.id} values={run.id < 0 ? heap.value : run.values} op={run.id < 0 ? 'build' : run.op} k={run.k} at={run.at} kind={run.id < 0 ? kind : run.kind} autoplay={run.id > 0} />
      <section className={panel}>
        {exercises.map(([q, v, o]) => <p key={q}>{q} <button className="rounded-full border border-line px-3 hover:bg-soft" onClick={() => load(v, o, 'max')}><span dir="ltr">{v}</span></button></p>)}
      </section>
        </>}
        lesson={<>
      <section className={panel}>{lesson.slice(0, -1).map((t) => <p key={t} className="border-s-4 border-brand ps-3">{t}</p>)}</section>
        </>}
        analysis={<section className={panel}><p className="leading-8">{lesson.at(-1)}</p></section>}
      />
    </div>
  );
}
