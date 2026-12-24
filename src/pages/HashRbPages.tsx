import { bidi } from '../text/bidi';
import Heading from '../components/Help';
import { useMemo, useState } from 'react';
import CodeBlock from '../components/CodeBlock';
import { hashChainCode, hashOpenCode, hashSteps, MAX_SLOTS, type HashMode, type HashOp } from '../algorithms/hash';
import { parseInput } from '../algorithms/parseInput';
import { rbCode, rbRun, rbTree, MAX_RB, type RB, type RBOp } from '../algorithms/redBlack';
import Block from '../components/Block';
import Tabs from '../components/Tabs';
import { useHistory } from '../player/useHistory';
import Player from '../player/Player';
import { usePlayer } from '../player/usePlayer';
import { hashCue, rbCue } from '../audio/cues';
import { useStepSound } from '../audio/useStepSound';

const panel = 'min-w-0 space-y-3 rounded-3xl border border-line bg-panel p-4 sm:p-6';
const field = 'rounded-xl border border-line bg-bg px-3 py-2';
const Notes = ({ t }: { t: string[] }) => <section className={panel}>{t.map((x) => <p key={x} className="border-s-4 border-brand ps-3 leading-8">{x}</p>)}</section>;
function HashSim({ mode, m, ops, pr, start = 0 }: { mode: HashMode; m: number; ops: HashOp[]; pr: { c1: number; c2: number }; start?: number }) {
  const steps = useMemo(() => hashSteps(mode, m, ops, pr), [mode, m, ops, pr]);
  const player = usePlayer(steps.length, start);
  useStepSound(player.index, steps, hashCue);
  const s = steps[player.index]!;
  return (
    <section className={panel} aria-label="شبیه‌ساز">
      <Heading title="شبیه‌ساز" help="هر ردیف یک خانه‌ی جدول است. خانه‌ی علامت‌دار در همین مرحله بررسی می‌شود و NIL یعنی خانه خالی است." />
      <div dir="ltr" className="space-y-1 font-mono">
        {s.state.slots.map((c, i) => (
          <div key={i} className="flex items-center gap-2">
            <b className={`w-8 rounded-lg px-1 text-center ${s.highlight.includes(String(i)) ? 'bg-swap text-slate-900' : 'bg-soft'}`}>{i}{s.highlight.includes(String(i)) ? '؟' : ''}</b>
            {c.length ? c.map((v, j) => <span key={j} className="rounded-lg border border-line px-2">{v === 'D' ? 'deleted' : v}</span>) : <span className="text-muted">NIL</span>}
          </div>
        ))}
      </div>
      <p aria-live="polite" className="rounded-2xl bg-soft p-3 text-center">{bidi(s.message)}</p>
      <Player player={player} />
      <CodeBlock code={mode === 'chain' ? hashChainCode : hashOpenCode} activeLine={s.codeLine} />
    </section>
  );
}

const hashModes: [HashMode, string][] = [['chain', 'زنجیره‌سازی (Chaining)'], ['linear', 'کاوش خطی (Linear Probing)'], ['quadratic', 'کاوش درجه‌دوم (Quadratic Probing)'], ['double', 'درهم‌سازی دوگانه (Double Hashing)']];
const hashNotes = [
  'آدرس‌دهی مستقیم (Direct Addressing): اگر کلیدها متمایز و در بازه‌ی ۰ تا m−1 باشند، رکورد با کلید k در T[k] قرار می‌گیرد و درج، جستجو و حذف O(1) است؛ ولی وقتی مجموعه‌ی کلیدهای ممکن بزرگ باشد حافظه هدر می‌رود.',
  'تابع درهم‌ساز (Hash Function) کلید را به آدرس تبدیل می‌کند: h: U → {0, …, m−1}. اگر دو کلید به یک خانه بروند، برخورد (Collision) رخ می‌دهد.',
  'در زنجیره‌سازی (Chaining) همه‌ی عنصرهای یک خانه در یک لیست پیوندی‌اند و درج در ابتدای لیست است؛ جستجو و حذف به طول لیست بستگی دارد.',
  'ضریب بار (Load Factor) α = n/m است. با فرض درهم‌سازی یکنواخت ساده (Simple Uniform Hashing)، جستجوی ناموفق و موفق در حالت میانگین Θ(1 + α) است؛ در بدترین حالت Θ(n).',
  'در آدرس‌دهی باز (Open Addressing) عنصرها در خود جدول‌اند؛ در کاوش خطی (Linear Probing) h(k,i) = (h(k) + i) mod m است و حذف با علامت «deleted» انجام می‌شود. کاوش خطی مشکل خوشه‌بندی اولیه (Primary Clustering) دارد و حداکثر m دنباله‌ی کاوش می‌سازد.',
  'کاوش درجه‌دوم (Quadratic Probing): h(k,i) = (h′(k) + c₁i + c₂i²) mod m؛ خوشه‌بندی ثانویه (Secondary Clustering) دارد و حداکثر m دنباله‌ی کاوش می‌سازد.',
  'درهم‌سازی دوگانه (Double Hashing): h(k,i) = (h₁(k) + i·h₂(k)) mod m؛ از خوشه‌بندی پرهیز می‌کند. در شبیه‌ساز h₂(k) = 1 + (k mod 11) است (مثال درس برای m = 13). حداکثر m² دنباله‌ی کاوش می‌سازد.',
  'درهم‌سازی مجدد (Re-Hashing): اگر جدول پر شود، جدول بزرگ‌تری ساخته و رکوردها با تابع درهم‌ساز جدید به آن منتقل می‌شوند. این کار هزینه‌بر است؛ بهتر است ضریب بار کمتر از ۲۰ درصد بماند.',
];
const hashExample: HashOp[] = [['insert', 10], ['insert', 17], ['insert', 3], ['search', 17], ['delete', 10], ['search', 3]].map(([name, k]) => ({ name: name as string, k: k as number }));
const hashExercise: HashOp[] = [4, 15, 28, 17, 31, 10, 22, 88, 59].map((k) => ({ name: 'insert', k }));
// اسلاید Double Hashing: جدول ۱۳ خانه، درج کلید ۱۴ با دنباله‌ی ۱، ۵، ۹
const hashDoubleExample: HashOp[] = [79, 69, 72, 98, 50, 14].map((k) => ({ name: 'insert', k }));
const MAX_HASH_OPS = 30;

export function HashPage() {
  const [mode, setMode] = useState<HashMode>('chain');
  const [m, setM] = useState(7);
  const [c1, setC1] = useState('1');
  const [c2, setC2] = useState('1');
  const [ops, setOps] = useState<HashOp[]>(hashExample);
  const [start, setStart] = useState(0);
  const [key, setKey] = useState('');
  const [error, setError] = useState('');
  const pr = { c1: Number(c1), c2: Number(c2) };
  const badC = [c1, c2].some((v) => !/^-?\d$/.test(v.trim()));

  const change = (fn: () => void) => { fn(); setStart(0); setError(''); };
  const add = (name: string) => {
    const t = key.trim().replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/−/g, '-');
    if (!/^-?\d{1,3}$/.test(t)) return setError('یک عدد صحیح بین ‎−۹۹۹ و ۹۹۹ بنویسید.');
    if (ops.length >= MAX_HASH_OPS) return setError(`حداکثر ${MAX_HASH_OPS.toLocaleString('fa-IR')} عمل مجاز است. «از نو» را بزنید.`);
    setError('');
    setStart(badC ? 0 : hashSteps(mode, m, ops, pr).length - 1); // فقط عمل تازه پخش شود
    setOps([...ops, { name, k: Number(t) }]);
    setKey('');
  };
  const stepper = 'grid size-10 place-items-center rounded-xl border border-line text-xl font-bold hover:bg-soft disabled:opacity-40';
  const chip = 'rounded-full border border-line px-3 py-1 text-sm hover:bg-soft';
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-black sm:text-5xl">درهم‌سازی<span className="block text-base font-normal text-muted">(Hashing)</span></h1>
      <Tabs lesson={<Notes t={hashNotes} />} sim={<>
        <Block n="۱" title="جدول را تنظیم کنید" help="روش برخورد را انتخاب کنید و تعداد خانه‌های جدول (m) را با دکمه‌های + و − عوض کنید. با تغییر هرکدام، همه‌ی عمل‌ها دوباره از اول روی جدول جدید اجرا می‌شوند. در روش درجه‌دوم دو ثابت c1 و c2 هم دارید.">
          <div role="group" aria-label="روش" className="flex flex-wrap gap-2">
            {hashModes.map(([v, label]) => (
              <button key={v} aria-pressed={mode === v} onClick={() => change(() => setMode(v))}
                className={`rounded-full border border-line px-4 py-1.5 ${mode === v ? 'bg-brand font-bold text-bg' : 'hover:bg-soft'}`}>{label}</button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className="flex items-center gap-2">تعداد خانه‌ها (m)
              <button className={stepper} aria-label="کمتر" disabled={m <= 2} onClick={() => change(() => setM(m - 1))}>−</button>
              <b className="w-8 text-center text-xl">{m.toLocaleString('fa-IR')}</b>
              <button className={stepper} aria-label="بیشتر" disabled={m >= MAX_SLOTS} onClick={() => change(() => setM(m + 1))}>＋</button>
            </div>
            {mode === 'quadratic' && ['c1', 'c2'].map((n, i) => (
              <label key={n} dir="ltr" className="flex items-center gap-2">{n}
                <input aria-label={n} inputMode="numeric" className={`${field} w-16 font-mono`} value={i ? c2 : c1} onChange={(e) => change(() => (i ? setC2 : setC1)(e.target.value))} />
              </label>
            ))}
          </div>
          {badC && mode === 'quadratic' && <p role="alert" className="font-bold text-swap">⚠ ثابت‌های c1 و c2 باید عدد صحیح یک‌رقمی باشند.</p>}
        </Block>
        <Block n="۲" title="یک عمل را اجرا کنید" help="یک کلید (عدد صحیح تا سه رقم) بنویسید و «درج»، «جستجو» یا «حذف» را بزنید. عمل به انتهای فهرست اضافه می‌شود و همان لحظه روی جدول اجرا و پخش می‌شود. با Enter هم کلید درج می‌شود.">
          <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); add('insert'); }}>
            <input aria-label="کلید" placeholder="کلید" dir="ltr" inputMode="numeric" autoComplete="off" className={`${field} w-28 font-mono`} value={key} onChange={(e) => setKey(e.target.value)} />
            <button type="submit" className="rounded-xl bg-brand px-5 py-2 font-bold text-bg">درج</button>
            <button type="button" onClick={() => add('search')} className="rounded-xl bg-brand px-5 py-2 font-bold text-bg">جستجو</button>
            <button type="button" onClick={() => add('delete')} className="rounded-xl bg-brand px-5 py-2 font-bold text-bg">حذف</button>
          </form>
          {error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}
        </Block>
        <Block n="۳" title="عمل‌های انجام‌شده" help="عمل‌ها به ترتیب اجرا شده‌اند. «حذف آخرین عمل» یکی را برمی‌دارد، «از نو» جدول را خالی می‌کند و نمونه‌ها یک جدول آماده‌ی درس را بارگذاری می‌کنند.">
          <ol dir="ltr" className="flex flex-wrap gap-2 font-mono text-sm">
            {ops.length === 0 && <li dir="rtl" className="text-muted">هنوز عملی انجام نشده است.</li>}
            {ops.map((o, i) => <li key={i} className="rounded-lg bg-soft px-2 py-1">{o.name} {o.k}</li>)}
          </ol>
          <div className="flex flex-wrap gap-2">
            <button className={chip} disabled={!ops.length} onClick={() => change(() => setOps(ops.slice(0, -1)))}>↶ حذف آخرین عمل</button>
            <button className={chip} onClick={() => change(() => setOps([]))}>از نو (خالی)</button>
            <button className={chip} onClick={() => change(() => { setMode('chain'); setM(7); setOps(hashExample); })}>نمونه: مثال درس</button>
            <button className={chip} onClick={() => change(() => { setMode('linear'); setM(11); setOps(hashExercise); })}>نمونه: تمرین کاوش خطی (۸۸ و ۵۹)</button>
            <button className={chip} onClick={() => change(() => { setMode('double'); setM(13); setOps(hashDoubleExample); })}>نمونه: درهم‌سازی دوگانه (کلید ۱۴)</button>
          </div>
        </Block>
        {!(badC && mode === 'quadratic') && <HashSim key={`${mode}|${m}|${c1}|${c2}|${JSON.stringify(ops)}`} mode={mode} m={m} ops={ops} pr={pr} start={start} />}
      </>} />
    </div>
  );
}

const count = (n?: RB): number => (n ? 1 + count(n.l) + count(n.r) : 0);
const has = (n: RB | undefined, k: number): boolean => !!n && (n.k === k || has(k < n.k ? n.l : n.r, k));
const place = (n: RB | undefined, d: number, c: { i: number }, o: { n: RB; x: number; y: number }[]) => {
  if (!n) return;
  place(n.l, d + 1, c, o); o.push({ n, x: c.i++, y: d }); place(n.r, d + 1, c, o);
};
function Tree({ root, hl }: { root?: RB; hl: string[] }) {
  const pts: { n: RB; x: number; y: number }[] = [];
  place(root, 0, { i: 0 }, pts);
  const at = new Map(pts.map((q) => [q.n, [30 + q.x * 42, 30 + q.y * 58] as const]));
  const desc = pts.map(({ n }) => `${n.k} ${n.red ? 'قرمز' : 'سیاه'}`).join('، ');
  return (
    <svg style={{ direction: 'ltr' }} viewBox={`0 0 ${Math.max(480, pts.length * 42 + 40)} ${(Math.max(0, ...pts.map((q) => q.y)) + 1) * 58 + 20}`} className="stage mx-auto w-full max-w-3xl rounded-2xl" role="img" aria-label={root ? `درخت قرمز-سیاه: ${desc}` : 'درخت خالی'}>
      {pts.flatMap(({ n }) => [n.l, n.r].filter(Boolean).map((c) => <line key={`${n.k}-${c!.k}`} x1={at.get(n)![0]} y1={at.get(n)![1]} x2={at.get(c!)![0]} y2={at.get(c!)![1]} strokeWidth="2" className="stroke-st-edge" />))}
      {pts.map(({ n }) => {
        const [x, y] = at.get(n)!, now = hl.includes(String(n.k));
        return (
          <g key={n.k}>
            {now && <circle cx={x} cy={y} r="24" fill="none" stroke="#ffc247" strokeWidth="4" />}
            <circle cx={x} cy={y} r="18" fill={n.red ? '#ff3b3b' : '#050505'} className="stroke-rb-ring" strokeWidth={n.red ? 1.5 : 4} />
            <text x={x} y={y + 5} textAnchor="middle" fill="#fff" fontSize={String(n.k).length > 2 ? 12 : 15} fontWeight="bold">{n.k}</text>
          </g>
        );
      })}
      {!root && <text x="240" y="60" textAnchor="middle" className="fill-st3" fontSize="16">درخت خالی است</text>}
    </svg>
  );
}
const Legend = () => (
  <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
    <span><span className="inline-block size-3 rounded-full bg-[#ff3b3b] align-middle" /> گره‌ی قرمز (Red)</span>
    <span><span className="inline-block size-3 rounded-full border-2 border-rb-ring bg-black align-middle" /> گره‌ی سیاه (Black، با حلقه‌ی ضخیم)</span>
    <span>حلقه‌ی زرد: گره‌های درگیر در این مرحله</span>
  </p>
);
function RbSim({ before, op }: { before: RBOp[]; op: RBOp }) {
  const steps = useMemo(() => rbRun([...before, op], before.length), [before, op]);
  const player = usePlayer(steps.length);
  useStepSound(player.index, steps, rbCue);
  const s = steps[player.index]!;
  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <section className={panel} aria-label="شبیه‌ساز">
      <Heading title="شبیه‌ساز" help="درخت قرمز-سیاه: رنگ هر گره و بازچرخش‌ها در هر مرحله نشان داده می‌شوند." />
        <Tree root={s.state.root} hl={s.highlight} /><Legend />
        <p aria-live="polite" className="rounded-2xl bg-soft p-3 text-center">{bidi(s.message)}</p>
        <Player player={player} />
      </section>
      <section className={panel}><CodeBlock code={rbCode} activeLine={s.codeLine} /></section>
    </div>
  );
}
const valid = (v: unknown) => Array.isArray(v) && v.every((o) => o && (o.name === 'insert' || o.name === 'delete') && Number.isInteger(o.k));
const presets = [['درخت مثال', '10 20 30 15 25 5 1'], ['درج مرتب (چرخش‌های پشت‌سرهم)', '1 2 3 4 5 6 7'], ['درج وارونه', '7 6 5 4 3 2 1']];
const exampleOps: RBOp[] = [10, 20, 30, 15, 25, 5, 1].map((k) => ({ name: 'insert' as const, k }));
export function RedBlackPage() {
  const history = useHistory<RBOp[]>('ds-rb', exampleOps, valid);
  const ops = history.value;
  const root = useMemo(() => rbTree(ops), [ops]);
  const [value, setValue] = useState('15');
  const [seq, setSeq] = useState('');
  const [error, setError] = useState('');
  const lastOf = (list: RBOp[], id: number) => (list.length ? { before: list.slice(0, -1), op: list.at(-1)!, id } : null);
  // در شروع، آخرین عمل درخت نمایش داده می‌شود (در مثال درس: درج آخرین گره)
  const [run, setRun] = useState<{ before: RBOp[]; op: RBOp; id: number } | null>(() => lastOf(ops, 1));
  const n = count(root);
  const exec = (name: 'insert' | 'delete') => {
    const t = value.trim().replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/−/g, '-');
    if (!/^-?\d{1,3}$/.test(t)) return setError('یک عدد صحیح بین ‎−۹۹۹ و ۹۹۹ وارد کنید.');
    const k = Number(t), here = has(root, k);
    if (name === 'insert' && here) return setError(`${k.toLocaleString('fa-IR')} در درخت هست و مقدار تکراری ذخیره نمی‌شود.`);
    if (name === 'insert' && n >= MAX_RB) return setError(`درخت حداکثر ${MAX_RB.toLocaleString('fa-IR')} گره دارد.`);
    if (name === 'delete' && !here) return setError(`${k.toLocaleString('fa-IR')} در درخت نیست.`);
    setError('');
    const op = { name, k };
    setRun({ before: ops, op, id: (run?.id ?? 0) + 1 });
    history.push([...ops, op]);
  };
  const load = (text: string) => {
    const r = parseInput(text);
    if (!r.ok) return setError(r.error);
    if (new Set(r.values).size !== r.values.length) return setError('مقدار تکراری ذخیره نمی‌شود؛ هر عدد را یک‌بار بنویسید.');
    if (r.values.length > MAX_RB) return setError(`حداکثر ${MAX_RB.toLocaleString('fa-IR')} عدد وارد کنید.`);
    setError('');
    const next = r.values.map((k) => ({ name: 'insert' as const, k }));
    history.push(next);
    setRun(lastOf(next, (run?.id ?? 0) + 1));
  };
  const btn = 'rounded-xl bg-brand px-4 py-2 font-bold text-bg';
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-black sm:text-5xl">درخت قرمز-سیاه<span className="block text-base font-normal text-muted">(Red-Black Tree)</span></h1>
      <Tabs
        lesson={<Notes t={[
          'درخت جستجوی دودویی (Binary Search Tree) متوازن (Balanced) با چرخش و تغییر رنگ، ارتفاع را O(log N) نگه می‌دارد.',
          'قاعده‌ها: هر راس سیاه یا قرمز است؛ ریشه سیاه است؛ برگ‌های NIL سیاه‌اند؛ فرزندان راس قرمز سیاه‌اند؛ همه‌ی مسیرهای ساده از یک راس تا برگ‌های زیردرختش تعداد سیاه برابر دارند.',
          'بلندترین مسیر ریشه تا برگ حداکثر دو برابر کوتاه‌ترین است. چرخش (Rotation) چپ یا راست O(1) است و ترتیب جستجو را به هم نمی‌زند.',
          'درج: مثل درخت جستجوی دودویی درج و قرمز می‌کنیم؛ اگر پدر قرمز بود، با تغییر رنگ و چرخش (سه حالت و قرینه‌هایشان) اصلاح می‌کنیم.',
          'حذف: مثل درخت جستجوی دودویی حذف می‌کنیم؛ اگر گره‌ی برداشته‌شده سیاه بود، ارتفاع سیاه به هم می‌خورد و با چهار حالت (وابسته به برادر x) اصلاح می‌شود.',
        ]} />}
        sim={<>
          <Block n="۱" title="یک عمل روی درخت انجام دهید" help="عدد را بنویسید و درج یا حذف را بزنید. بازچرخش‌ها و تغییر رنگ‌ها مرحله‌به‌مرحله دیده می‌شوند و «برگشت» آخرین تغییر را لغو می‌کند." hint="هر عمل روی نتیجه‌ی عمل قبلی اجرا می‌شود و مرحله‌به‌مرحله، با حالت‌ها و تغییر رنگ‌ها، نشان داده می‌شود.">
            <div className="flex flex-wrap items-center gap-2">
              <label className="text-sm">عدد <input aria-label="عدد" inputMode="numeric" autoComplete="off" dir="ltr" className={`${field} w-24 font-mono`} value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && exec('insert')} /></label>
              <span className="text-sm text-muted">{n.toLocaleString('fa-IR')} گره از {MAX_RB.toLocaleString('fa-IR')}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className={btn} onClick={() => exec('insert')}>درج</button>
              <button className={btn} onClick={() => exec('delete')}>حذف</button>
              <button className={`${field} hover:bg-soft disabled:opacity-50`} disabled={!history.canUndo} onClick={() => { history.undo(); setRun(null); setError(''); }}>↶ برگشت</button>
              <button className={`${field} hover:bg-soft`} onClick={() => { history.push([]); setRun(null); setError(''); }}>درخت خالی</button>
              <button className={`${field} hover:bg-soft`} onClick={() => { setError(''); history.push(exampleOps); setRun(lastOf(exampleOps, (run?.id ?? 0) + 1)); }}>مثال درس</button>
            </div>
            {error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}
            <details>
              <summary className="cursor-pointer text-sm text-muted">ساخت درخت از چند عدد</summary>
              <div className="mt-2 space-y-2">
                <div className="flex flex-wrap gap-2">{presets.map(([l, v]) => <button key={l} className="rounded-full border border-line px-3 py-1 text-sm hover:bg-soft" onClick={() => { setSeq(v); load(v); }}>{l}</button>)}</div>
                <div className="flex gap-2">
                  <input aria-label="عددها به ترتیب درج" placeholder="مثلاً 8 3 10 1 6" dir="ltr" autoComplete="off" className={`${field} min-w-0 flex-1 font-mono`} value={seq} onChange={(e) => setSeq(e.target.value)} />
                  <button className={`${field} hover:bg-soft`} onClick={() => load(seq)}>ساخت</button>
                </div>
              </div>
            </details>
          </Block>
          {run
            ? <RbSim key={run.id} before={run.before} op={run.op} />
            : <section className={panel} aria-label="درخت فعلی"><Tree root={root} hl={[]} /><Legend /><p className="rounded-2xl bg-soft p-3 text-center">{n ? 'یک عدد بنویسید و درج یا حذف را بزنید تا مرحله‌به‌مرحله ببینید.' : 'درخت خالی است؛ چند عدد درج کنید یا یکی از نمونه‌ها را بسازید.'}</p></section>}
        </>}
      />
    </div>
  );
}
