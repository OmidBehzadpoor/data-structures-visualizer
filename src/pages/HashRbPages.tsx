import Heading from '../components/Help';
import { useMemo, useState } from 'react';
import CodeBlock from '../components/CodeBlock';
import { hashChainCode, hashSteps, MAX_SLOTS, type HashMode } from '../algorithms/hash';
import { parseInput } from '../algorithms/parseInput';
import { parseOps } from '../algorithms/parseOps';
import { rbCode, rbRun, rbTree, MAX_RB, type RB, type RBOp } from '../algorithms/redBlack';
import Block from '../components/Block';
import Tabs from '../components/Tabs';
import { useHistory } from '../player/useHistory';
import Player from '../player/Player';
import { usePlayer } from '../player/usePlayer';

const panel = 'min-w-0 space-y-3 rounded-3xl border border-line bg-panel p-4 sm:p-6';
const field = 'rounded-xl border border-line bg-bg px-3 py-2';
const Notes = ({ t }: { t: string[] }) => <section className={panel}>{t.map((x) => <p key={x} className="border-s-4 border-brand ps-3 leading-8">{x}</p>)}</section>;
function Shell({ title, sub, notes, controls, error, children }: { title: string; sub: string; notes: string[]; controls: React.ReactNode; error: string; children?: React.ReactNode }) {
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-black sm:text-5xl">{title}<span className="block text-base font-normal text-muted">({sub})</span></h1>
      <Tabs lesson={<Notes t={notes} />} sim={<><Block n="۱" title="ورودی را بدهید" help="مقدارهای این بخش را عوض کنید؛ شبیه‌ساز با همان ورودی از اول اجرا می‌شود و هر خانه‌ی جدول را مرحله‌به‌مرحله نشان می‌دهد.">{controls}{error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}</Block>{children}</>} />
    </div>
  );
}

function HashSim({ mode, m, ops, pr }: { mode: HashMode; m: number; ops: { name: string; k: number }[]; pr: { c1: number; c2: number } }) {
  const steps = useMemo(() => hashSteps(mode, m, ops, pr), [mode, m, ops, pr]);
  const player = usePlayer(steps.length);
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
      <p aria-live="polite" className="rounded-2xl bg-soft p-3 text-center">{s.message}</p>
      <Player player={player} />
      {mode === 'chain' && <CodeBlock code={hashChainCode} activeLine={s.codeLine} />}
    </section>
  );
}

export function HashPage() {
  const [mode, setMode] = useState<HashMode>('chain');
  const [m, setM] = useState('7');
  const [text, setText] = useState('insert 10, insert 17, insert 3, search 17, delete 10, search 3');
  const [c1, setC1] = useState('1');
  const [c2, setC2] = useState('1');
  const mm = Number(m);
  const r = parseOps(text, { insert: 1, search: 1, delete: 1 });
  const ops = r.ok ? r.ops.map((o) => ({ name: o.name, k: Number(o.args[0]) })) : [];
  const error = !Number.isInteger(Number(c1)) || !Number.isInteger(Number(c2)) || Math.abs(Number(c1)) > 9 || Math.abs(Number(c2)) > 9 ? 'ثابت‌های c1 و c2 باید عدد صحیح (حداکثر یک رقم) باشند.' : !Number.isInteger(mm) || mm < 2 || mm > MAX_SLOTS ? `تعداد خانه‌ها باید بین ۲ و ${MAX_SLOTS} باشد.` : !r.ok ? r.error : ops.some((o) => !Number.isInteger(o.k) || Math.abs(o.k) > 999) ? 'کلیدها باید عدد صحیح (حداکثر ۳ رقم) باشند.' : '';
  return (
    <Shell title="درهم‌سازی" sub="Hashing" error={error} notes={[
      'تابع درهم‌ساز (Hash Function) کلید را به آدرس تبدیل می‌کند: h: U → {0, …, m−1}. اگر دو کلید به یک خانه بروند، برخورد (Collision) رخ می‌دهد.',
      'در زنجیره‌سازی (Chaining) همه‌ی عنصرهای یک خانه در یک لیست پیوندی‌اند و درج در ابتدای لیست است؛ جستجو و حذف به طول لیست بستگی دارد.',
      'ضریب بار (Load Factor) α = n/m است و جستجوی ناموفق در حالت میانگین (1 + α) طول می‌کشد.',
      'در آدرس‌دهی باز (Open Addressing) عنصرها در خود جدول‌اند؛ در کاوش خطی (Linear Probing) h(k,i) = (h(k) + i) mod m است و حذف با علامت «deleted» انجام می‌شود. کاوش خطی مشکل خوشه‌بندی اولیه (Primary Clustering) دارد.',
      'کاوش درجه‌دوم (Quadratic Probing): h(k,i) = (h′(k) + c₁i + c₂i²) mod m؛ خوشه‌بندی ثانویه (Secondary Clustering) دارد.',
      'درهم‌سازی دوگانه (Double Hashing): h(k,i) = (h₁(k) + i·h₂(k)) mod m؛ از خوشه‌بندی پرهیز می‌کند. در شبیه‌ساز h₂(k) = 1 + (k mod 11) است (مثال درس برای m = 13).',
    ]} controls={<div className="flex flex-wrap gap-3">
      <label>روش <select className={field} value={mode} onChange={(e) => setMode(e.target.value as HashMode)}><option value="chain">زنجیره‌سازی (Chaining)</option><option value="linear">کاوش خطی (Linear Probing)</option><option value="quadratic">کاوش درجه‌دوم (Quadratic Probing)</option><option value="double">درهم‌سازی دوگانه (Double Hashing)</option></select></label>
      <label>تعداد خانه‌ها (m) <input dir="ltr" className={`${field} w-20`} value={m} onChange={(e) => setM(e.target.value)} /></label>
      {mode === 'quadratic' && ['c1', 'c2'].map((n, i) => <label key={n}>{n} <input dir="ltr" className={`${field} w-16`} value={i ? c2 : c1} onChange={(e) => (i ? setC2 : setC1)(e.target.value)} /></label>)}
      <label className="block w-full">دستورها (با کاما)<input dir="ltr" className={`${field} w-full font-mono`} value={text} onChange={(e) => setText(e.target.value)} /></label></div>}>
      {!error && <HashSim key={`${mode}|${m}|${text}|${c1}|${c2}`} mode={mode} m={mm} ops={ops} pr={{ c1: Number(c1), c2: Number(c2) }} />}
      <section className={panel}><p>تمرین: با کاوش خطی و h₁(k) = k، کلید ۸۸ و سپس ۵۹ را در جدول ۱۱ خانه‌ی درس درج کنید. <button className="rounded-full border border-line px-3 hover:bg-soft" onClick={() => { setMode('linear'); setM('11'); setText('insert 4, insert 15, insert 28, insert 17, insert 31, insert 10, insert 22, insert 88, insert 59'); }}>بارگذاری تمرین</button></p></section>
    </Shell>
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
      {pts.flatMap(({ n }) => [n.l, n.r].filter(Boolean).map((c) => <line key={`${n.k}-${c!.k}`} x1={at.get(n)![0]} y1={at.get(n)![1]} x2={at.get(c!)![0]} y2={at.get(c!)![1]} stroke="#aab4e8" strokeWidth="2" />))}
      {pts.map(({ n }) => {
        const [x, y] = at.get(n)!, now = hl.includes(String(n.k));
        return (
          <g key={n.k}>
            {now && <circle cx={x} cy={y} r="24" fill="none" stroke="#ffc247" strokeWidth="4" />}
            <circle cx={x} cy={y} r="18" fill={n.red ? '#e5484d' : '#050505'} stroke="#fff" strokeWidth={n.red ? 1.5 : 4} />
            <text x={x} y={y + 5} textAnchor="middle" fill="#fff" fontSize={String(n.k).length > 2 ? 12 : 15} fontWeight="bold">{n.k}</text>
          </g>
        );
      })}
      {!root && <text x="240" y="60" textAnchor="middle" fill="#cbd5e1" fontSize="16">درخت خالی است</text>}
    </svg>
  );
}
const Legend = () => (
  <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
    <span><span className="inline-block size-3 rounded-full bg-[#e5484d] align-middle" /> گره‌ی قرمز (Red)</span>
    <span><span className="inline-block size-3 rounded-full border-2 border-white bg-black align-middle" /> گره‌ی سیاه (Black، با حلقه‌ی ضخیم)</span>
    <span>حلقه‌ی زرد: گره‌های درگیر در این مرحله</span>
  </p>
);
function RbSim({ before, op }: { before: RBOp[]; op: RBOp }) {
  const steps = useMemo(() => rbRun([...before, op], before.length), [before, op]);
  const player = usePlayer(steps.length);
  const s = steps[player.index]!;
  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <section className={panel} aria-label="شبیه‌ساز">
      <Heading title="شبیه‌ساز" help="درخت قرمز-سیاه: رنگ هر گره و بازچرخش‌ها در هر مرحله نشان داده می‌شوند." />
        <Tree root={s.state.root} hl={s.highlight} /><Legend />
        <p aria-live="polite" className="rounded-2xl bg-soft p-3 text-center">{s.message}</p>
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
