import { motion } from 'motion/react';
import { glide } from '../visualizers/smooth';
import { useCallback, useState, type ComponentType, type ReactNode } from 'react';
import { avlCode, avlSteps, balance, height, type AvlNode, type AvlState, type TreeOp } from '../algorithms/avl';
import { btreeCode, btreeSteps, minKeys, type BNode, type BState } from '../algorithms/btree';
import { AvlLesson, BTreeLesson } from './ExtraLessons';
import { bplusCode, bplusSteps } from '../algorithms/bplus';
import { BPlusAnalysis, BPlusLesson, BPlusView } from './BPlus';
import { parseInput } from '../algorithms/parseInput';
import type { Step } from '../algorithms/types';
import Block from '../components/Block';
import StepLab from '../components/StepLab';
import Tabs from '../components/Tabs';
import { panel } from '../components/ui';

// بخش برای علاقه‌مندان
const fa = (n: number) => n.toLocaleString('fa-IR');
const chip = 'rounded-full border border-line px-3 py-1 text-sm hover:bg-soft disabled:opacity-40';
const primary = 'rounded-xl bg-brand px-5 py-2 font-bold text-bg';
const MAX_OPS = 60;
const inserts = (ks: number[]): TreeOp[] => ks.map((k) => ({ name: 'insert', k }));

type Props<S extends object> = {
  title: string;
  lesson: ReactNode;
  code: string;
  example: TreeOp[];
  build: (ops: TreeOp[]) => Step<S>[];
  View: ComponentType<{ step: Step<S> }>;
  settings?: ReactNode;
  analysis?: ReactNode;
  /** دکمه‌های جست‌وجو و بازه */
  queries?: boolean;
  /** با عوض شدن تنظیم درخت، پخش از اول شروع می‌شود */
  variant?: string | number;
};

/** فهرست عمل‌ها + شبیه‌ساز؛ مشترک بین AVL و B-tree */
function ExtraLab<S extends object>({ title, lesson, code, example, build, View, settings, analysis, queries, variant = '' }: Props<S>) {
  const [ops, setOps] = useState<TreeOp[]>(example);
  const [from, setFrom] = useState(() => ({ at: build(example).length - 1, variant })); // از ابتدا درخت نمونه دیده می‌شود
  ;
  const start = from.variant === variant ? from.at : 0;
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const steps = useCallback(() => build(ops), [build, ops]);

  const show = (next: TreeOp[], at = 0) => { setOps(next); setFrom({ at, variant }); setError(''); };
  const run = (name: TreeOp['name']) => {
    const r = parseInput(text);
    if (!r.ok) return setError(r.error);
    if (ops.length + r.values.length > MAX_OPS) return setError(`حداکثر ${fa(MAX_OPS)} عمل نگه داشته می‌شود. «درخت خالی» را بزنید.`);
    // فقط عمل تازه پخش شود
    show([...ops, ...r.values.map((k) => ({ name, k }))], build(ops).length - 1);
    setText('');
  };

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-black sm:text-5xl">{title}</h1>
      <Tabs lesson={lesson} analysis={analysis} sim={<>
        <Block n="۱" title="درخت را تغییر دهید" help="یک یا چند عدد بنویسید و «درج» یا «حذف» را بزنید. عمل روی درخت فعلی انجام می‌شود و فقط مرحله‌های همان عمل پخش می‌شود.">
          {settings}
          <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); run('insert'); }}>
            <input dir="ltr" aria-label="عدد" placeholder="12 7 30" value={text} onChange={(e) => setText(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-line bg-bg px-3 py-2 font-mono" />
            <button className={primary}>درج</button>
            <button type="button" className={primary} onClick={() => run('delete')}>حذف</button>
            {queries && <>
              <button type="button" className={chip} onClick={() => run('search')}>جست‌وجو</button>
              <button type="button" className={chip} onClick={() => {
                const r = parseInput(text);
                if (!r.ok || r.values.length !== 2) return setError('برای بازه دو عدد بنویسید، مثل 20 50.');
                const [a, b] = [...r.values].sort((x, y) => x - y);
                show([...ops, { name: 'range', k: a!, to: b! }], build(ops).length - 1); setText('');
              }}>بازه</button>
            </>}
          </form>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={chip} disabled={!ops.length} onClick={() => show(ops.slice(0, -1), build(ops.slice(0, -1)).length - 1)}>↶ حذف آخرین عمل</button>
            <button type="button" className={chip} onClick={() => show([])}>درخت خالی</button>
            <button type="button" className={chip} onClick={() => show(example)}>نمونه</button>
          </div>
          {error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}
        </Block>
        <StepLab key={`${variant}|${start}|${JSON.stringify(ops)}`} start={start} build={steps} View={View} code={code} codeHelp="شبه‌کد است، نه کد درس. خط روشن‌شده مرحله‌ی فعلی را نشان می‌دهد." />
      </>} />
    </div>
  );
}

const W = 640;

function AvlView({ step }: { step: Step<AvlState> }) {
  const nodes: { t: AvlNode; x: number; d: number; parent?: number }[] = [];
  const walk = (t: AvlNode | null, d: number, parent?: number) => {
    if (!t) return;
    walk(t.l, d + 1, t.k);
    nodes.push({ t, x: nodes.length, d, parent });
    walk(t.r, d + 1, t.k);
  };
  walk(step.state.root, 0);
  const unit = W / Math.max(nodes.length, 8), left = (W - unit * nodes.length) / 2 + unit / 2;
  const pos = new Map(nodes.map((n) => [n.t.k, [left + n.x * unit, 30 + n.d * 62] as const]));
  return (
    <svg direction="ltr" viewBox={`0 0 ${W} 310`} className="w-full" role="img"
      aria-label={`درخت AVL با ${fa(nodes.length)} گره و ارتفاع ${fa(height(step.state.root))}`}>
      {nodes.map((n) => {
        if (n.parent === undefined) return null;
        const [x1, y1] = pos.get(n.parent)!, [x2, y2] = pos.get(n.t.k)!;
        const v = { x1, y1, x2, y2 };
        return <motion.line key={`e${n.t.k}`} initial={{ ...v, opacity: 0 }} animate={{ ...v, opacity: 1 }} transition={glide} className="stroke-st-edge" strokeWidth="2" />;
      })}
      {/* ترتیب ثابت بر اساس کلید، تا گره‌ها هنگام چرخش نرم جابه‌جا شوند */}
      {[...nodes].sort((a, b) => a.t.k - b.t.k).map(({ t }) => {
        const [x, y] = pos.get(t.k)!, hot = step.highlight.includes(String(t.k)), b = balance(t), bad = Math.abs(b) > 1;
        return (
          <g key={t.k} style={{ transform: `translate(${x}px, ${y}px)`, transition: 'transform .5s ease' }}>
            <circle r="19" fill={bad ? '#ff6b81' : hot ? '#ffc247' : '#6f86ff'} stroke={hot ? '#ffc247' : 'none'} strokeWidth="4" />
            <text textAnchor="middle" y="5" fill="#0d1436" fontWeight="bold" fontSize="14">{t.k}</text>
            <text x="20" y="-13" className="fill-st2" fontSize="12">{b > 0 ? `+${b}` : b}{bad ? ' !' : ''}</text>
          </g>
        );
      })}
    </svg>
  );
}

const CELL = 34, GAP = 14;

function BTreeView({ step }: { step: Step<BState> }) {
  const boxes: { x: BNode; cx: number; d: number; parent?: { cx: number; d: number; i: number; len: number } }[] = [];
  let cursor = 0, depth = 0;
  // برگ‌ها پشت سر هم چیده می‌شوند و هر پدر وسط فرزندانش قرار می‌گیرد
  const place = (x: BNode, d: number): number => {
    depth = Math.max(depth, d);
    let cx: number;
    const kids: number[] = [];
    if (!x.kids.length) {
      const w = Math.max(x.keys.length, 1) * CELL;
      cx = cursor + w / 2;
      cursor += w + GAP;
    } else {
      for (const c of x.kids) kids.push(place(c, d + 1));
      cx = (kids[0]! + kids.at(-1)!) / 2;
    }
    x.kids.forEach((c, i) => { boxes.find((b) => b.x === c)!.parent = { cx, d, i, len: x.keys.length }; });
    boxes.push({ x, cx, d });
    return cx;
  };
  place(step.state.root, 0);
  const total = cursor - GAP, width = Math.max(360, total + 24), shift = (width - total) / 2;
  const y = (d: number) => 20 + d * 78;
  return (
    <svg direction="ltr" viewBox={`0 0 ${width} ${y(depth) + 54}`} className="w-full" role="img"
      aria-label={`درخت B-tree با ${fa(step.state.n)} کلید و ${fa(depth + 1)} سطح`}>
      {boxes.map(({ x, cx, d, parent: p }) => p && (
        <motion.line key={`e${x.id}`} initial={{ opacity: 0, x1: shift + p.cx + (p.i - p.len / 2) * CELL, y1: y(p.d) + CELL, x2: shift + cx, y2: y(d) }} animate={{ opacity: 1, x1: shift + p.cx + (p.i - p.len / 2) * CELL, y1: y(p.d) + CELL, x2: shift + cx, y2: y(d) }} transition={glide} className="stroke-st-edge" strokeWidth="2" />
      ))}
      {boxes.map(({ x, cx, d }) => {
        const hot = step.highlight.includes(`n${x.id}`), n = Math.max(x.keys.length, 1);
        return (
          <g key={x.id} style={{ transform: `translate(${shift + cx - (n * CELL) / 2}px, ${y(d)}px)`, transition: 'transform .5s ease' }}>
            {Array.from({ length: n }, (_, i) => {
              const k = x.keys[i], mark = k !== undefined && step.highlight.includes(String(k));
              return (
                <g key={i}>
                  <rect x={i * CELL} width={CELL} height={CELL} fill={mark ? '#ffc247' : '#6f86ff'} stroke="#0d1436" strokeWidth="1.5" />
                  <text x={i * CELL + CELL / 2} y="22" textAnchor="middle" fill="#0d1436" fontWeight="bold" fontSize="13">{k ?? ''}</text>
                </g>
              );
            })}
            {hot && <rect x="-4" y="-4" width={n * CELL + 8} height={CELL + 8} rx="6" fill="none" stroke="#ffc247" strokeWidth="3" />}
          </g>
        );
      })}
    </svg>
  );
}

const avlExample = inserts([30, 20, 10, 40, 50, 25]);
export function AvlPage() {
  return <ExtraLab title="درخت AVL" lesson={<AvlLesson View={AvlView} />} code={avlCode} example={avlExample} build={avlSteps} View={AvlView} />;
}

const btreeExample = inserts([10, 20, 30, 40, 50, 60, 70, 25, 35]);
const orders = [3, 4, 5];

export function BTreePage() {
  const [m, setM] = useState(3);
  const build = useCallback((ops: TreeOp[]) => btreeSteps(m, ops), [m]);
  const settings = (
    <div role="group" aria-label="مرتبه‌ی درخت" className="flex flex-wrap items-center gap-2">
      <b>مرتبه (m)</b>
      {orders.map((v) => (
        <button type="button" key={v} aria-pressed={m === v} onClick={() => setM(v)}
          className={`rounded-full border border-line px-4 py-1 ${m === v ? 'bg-brand font-bold text-bg' : 'hover:bg-soft'}`}>{fa(v)}</button>
      ))}
      <span className="text-sm text-muted">هر گره {fa(minKeys(m))} تا {fa(m - 1)} کلید (ریشه می‌تواند کمتر داشته باشد)</span>
    </div>
  );
  return <ExtraLab title="درخت B-tree" lesson={<BTreeLesson View={BTreeView} />} code={btreeCode} example={btreeExample} build={build} View={BTreeView} settings={settings} variant={m} />;
}

export function BPlusPage() {
  const [m, setM] = useState(3);
  const build = useCallback((ops: TreeOp[]) => bplusSteps(m, ops), [m]);
  const settings = (
    <div role="group" aria-label="مرتبه‌ی درخت" className="flex flex-wrap items-center gap-2">
      <b>مرتبه (m)</b>
      {orders.map((v) => <button type="button" key={v} aria-pressed={m === v} onClick={() => setM(v)} className={`rounded-full border border-line px-4 py-1 ${m === v ? 'bg-brand font-bold text-bg' : 'hover:bg-soft'}`}>{fa(v)}</button>)}
    </div>
  );
  return <ExtraLab title="درخت B+ tree" lesson={<BPlusLesson />} analysis={<BPlusAnalysis />} queries code={bplusCode} example={btreeExample} build={build} View={BPlusView} settings={settings} variant={m} />;
}
