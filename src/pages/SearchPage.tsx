import { bidi } from '../text/bidi';
import Heading from '../components/Help';
import Block from '../components/Block';
import Tabs from '../components/Tabs';
import { useEffect, useMemo, useState } from 'react';
import { parseEdges, search, type Adj, type Mode } from '../algorithms/search';
import CodeBlock from '../components/CodeBlock';
import { findRoot, layout, subtree } from '../algorithms/tree';
import { useHistory } from '../player/useHistory';
import Player from '../player/Player';
import { usePlayer } from '../player/usePlayer';
import { searchCue } from '../audio/cues';
import { useStepSound } from '../audio/useStepSound';
import { lessons } from '../content/treeGraph';
import Network, { type Pos } from '../visualizers/Network';

const panel = 'min-w-0 space-y-3 rounded-3xl border border-line bg-panel p-4 sm:p-6';
const field = 'rounded-xl border border-line bg-bg px-3 py-2';

function Simulator(p: { adj: Adj; pos?: Pos; directed: boolean; start: string; end: string; mode: Mode; code?: string }) {
  const steps = useMemo(() => search(p.adj, p.start, p.end, p.mode), [p.adj, p.start, p.end, p.mode]);
  const player = usePlayer(steps.length);
  useStepSound(player.index, steps, searchCue);
  const step = steps[player.index]!;
  const s = step.state;
  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <section className={panel} aria-label="شبیه‌ساز">
      <Heading title="شبیه‌ساز" help="درخت یا گراف را می‌بینید. گره‌های رنگی در همین مرحله بررسی می‌شوند؛ «پخش» پیمایش را خودکار اجرا می‌کند و جمله‌ی زیر شکل ترتیب کار را می‌گوید." />
        <Network adj={p.adj} pos={p.pos} directed={p.directed} current={s.current} marked={s.marked} waiting={s.frontier} />
        <p className="text-xs">✓ علامت‌خورده · ؟ در حال بررسی · خط‌چین: در انتظار</p>
        <p aria-live="polite" className="rounded-2xl bg-soft p-3 text-center">{bidi(step.message)}</p>
        <Player player={player} />
      </section>
      <section className={panel}>
        <p>{p.mode === 'bfs' ? 'صف (ابتدا در چپ)' : 'پشته (بالا در راست)'}:</p>
        <p dir="ltr" className="min-h-8 font-mono">[ {s.frontier.join(', ')} ]</p>
        <p>ترتیب ملاقات:</p>
        <p dir="ltr" className="font-mono">{s.order.join(' ')}</p>
        {p.code && <CodeBlock code={p.code} activeLine={step.codeLine} />}
      </section>
    </div>
  );
}

export default function SearchPage({ kind }: { kind: 'tree' | 'graph' }) {
  const lesson = lessons[kind];
  const isTree = kind === 'tree';
  const history = useHistory<string>(`ds-${kind}`, lesson.edges, (v) => typeof v === 'string');
  const text = history.value;
  const [draft, setDraft] = useState(text);
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [message, setMessage] = useState('');
  useEffect(() => setDraft(text), [text]);
  const savedDirected = useHistory<boolean>(`ds-${kind}-directed`, isTree, (v) => typeof v === 'boolean');
  const directed = savedDirected.value;
  const [mode, setMode] = useState<Mode>(isTree ? 'bfs' : 'dfs');
  const [start, setStart] = useState(lesson.start);
  const [end, setEnd] = useState(isTree ? 'B' : '');
  const parsed = useMemo(() => parseEdges(text, directed, isTree ? 24 : 16), [text, directed, isTree]);
  const adj = 'adj' in parsed ? parsed.adj : undefined;
  const nodes = adj ? Object.keys(adj) : [];
  const from = isTree && adj ? findRoot(adj) ?? nodes[0]! : nodes.includes(start) ? start : nodes[0]!;
  const to = nodes.includes(end) ? end : '';
  const root = isTree && adj ? findRoot(adj) : undefined;
  const save = (next: string) => {
    const r = parseEdges(next, directed, isTree ? 24 : 16);
    if ('error' in r) return setMessage(r.error);
    if (isTree && !findRoot(r.adj)) return setMessage('این یال‌ها یک درخت نمی‌سازند.');
    setMessage('');
    history.push(next);
  };
  const add = () => {
    const from = isTree ? (nodes.includes(a) ? a : root!) : a.trim();
    const name = b.trim();
    if (!from || !name) return setMessage('هر دو کادر را پر کنید.');
    if (isTree && nodes.includes(name)) return setMessage('این گره در درخت هست.');
    save(`${text} ${from}-${name}`);
    setB('');
  };
  const remove = (node: string) => {
    if (node === root) return setMessage('ریشه حذف نمی‌شود.');
    const gone = isTree ? subtree(adj!, node) : [node];
    // رأس‌های باقیمانده حتی بدون یال هم می‌مانند
    const edges = text.trim().split(/[\s,،]+/).filter((t) => t.includes('-') && !t.split('-').some((n) => gone.includes(n)));
    const alone = nodes.filter((n) => !gone.includes(n) && !edges.some((e) => e.split('-').includes(n)));
    save([...alone, ...edges].join(' '));
  };
  const button = `${field} hover:bg-soft`;
  const select = (label: string, value: string, set: (v: string) => void, empty?: string) => (
    <label>{label} <select dir="ltr" className={field} value={value} onChange={(e) => set(e.target.value)}>
      {empty && <option value="">{empty}</option>}
      {nodes.map((n) => <option key={n}>{n}</option>)}
    </select></label>
  );
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-black sm:text-5xl">{lesson.title}</h1>
      <Tabs
        sim={<>
      <Block n="۱" title={isTree ? 'درخت را بسازید' : 'گراف را بسازید'} help={isTree ? 'پدر را از فهرست انتخاب کنید، نام فرزند را بنویسید و «افزودن فرزند» را بزنید. گره‌ی تازه زیر پدرش اضافه می‌شود. با حذف یک گره، زیردرختش هم حذف می‌شود و «برگشت» آخرین تغییر را لغو می‌کند.' : 'نام دو رأس را بنویسید تا بینشان یال کشیده شود؛ رأسی که وجود ندارد ساخته می‌شود. تیک «جهت‌دار» یال‌ها را یک‌طرفه می‌کند و «برگشت» آخرین تغییر را لغو می‌کند.'} hint={isTree ? 'پدر را انتخاب کنید، نام فرزند را بنویسید (یک یا دو حرف انگلیسی) و دکمه را بزنید.' : 'نام دو رأس را بنویسید (مثلاً a و d) تا بینشان یال کشیده شود.'}>
        <form className="flex flex-wrap items-center gap-3" onSubmit={(e) => { e.preventDefault(); add(); }}>
          {isTree
            ? select('پدر', a || root || '', setA)
            : <input aria-label="رأس اول" placeholder="رأس اول" className={`${field} w-32`} value={a} onChange={(e) => setA(e.target.value)} />}
          <input aria-label="گره جدید" placeholder={isTree ? 'نام فرزند' : 'رأس دوم'} className={`${field} w-32`} value={b} onChange={(e) => setB(e.target.value)} />
          <button className="rounded-xl bg-brand px-5 py-2 font-bold text-bg">{isTree ? '＋ افزودن فرزند' : '＋ افزودن یال'}</button>
        </form>
        {!isTree && <label className="block"><input type="checkbox" checked={directed} onChange={(e) => savedDirected.push(e.target.checked)} /> گراف جهت‌دار (Directed)</label>}
        {message && <p role="alert" className="font-bold text-swap">⚠ {message}</p>}
        <div className="flex flex-wrap gap-2 border-t border-line pt-3 text-sm">
          <select aria-label="حذف" className={field} value="" onChange={(e) => remove(e.target.value)}>
            <option value="">{isTree ? 'حذف یک گره…' : 'حذف یک رأس…'}</option>
            {nodes.map((n) => <option key={n}>{n}</option>)}
          </select>
          <button type="button" className={button} disabled={!history.canUndo} onClick={history.undo}>↶ برگشت</button>
          <button type="button" className={button} onClick={() => save(isTree ? root ?? 'A' : 'a')}>پاک‌کردن همه</button>
          <button type="button" className={button} onClick={history.reset}>مثال درس</button>
        </div>
        <details>
          <summary className="cursor-pointer text-sm text-muted">ویرایش همه‌ی یال‌ها به صورت متن</summary>
          <p className="mt-2 text-sm text-muted">هر «a-b» یک یال است؛ یال‌ها را با فاصله جدا کنید.</p>
          <div className="mt-2 flex gap-2">
            <input aria-label="یال‌ها" dir="ltr" className={`${field} min-w-0 flex-1 font-mono`} value={draft} onChange={(e) => setDraft(e.target.value)} />
            <button type="button" className={button} onClick={() => save(draft)}>اعمال</button>
          </div>
        </details>
        {'error' in parsed && <p role="alert" className="font-bold text-swap">⚠ {parsed.error}</p>}
      </Block>
      <Block n="۲" title="پیمایش را تنظیم کنید و پخش را بزنید" help="BFS گره‌ها را سطح‌به‌سطح می‌بیند و DFS تا ته یک شاخه می‌رود و بعد برمی‌گردد. اگر یک مقصد انتخاب کنید، جست‌وجو برای رسیدن به همان گره انجام می‌شود؛ «پیمایش کامل» همه‌ی گره‌ها را می‌بیند.">
        <div className="flex flex-wrap gap-4">
          <label>روش <select className={field} value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
            <option value="bfs">سطحی (BFS)</option><option value="dfs">عمقی (DFS)</option>
          </select></label>
          {!isTree && select('شروع', from, setStart)}
          {select('مقصد', to, setEnd, 'پیمایش کامل')}
        </div>
      </Block>
      {adj && <Simulator key={`${text}|${directed}|${from}|${to}|${mode}`} adj={adj} directed={directed} start={from} end={to} mode={mode}
        pos={isTree ? (root ? layout(adj, root) : undefined) : text === lesson.edges ? lesson.pos : undefined} code={isTree ? undefined : lesson.code?.(mode)} />}
        </>}
        lesson={<>
      <section className={panel}>
        {lesson.text.map((t) => <p key={t} className="border-s-4 border-brand ps-3">{t}</p>)}
      </section>
      {lesson.quiz && <details className={panel}><summary>{lesson.quiz[0]}</summary><p dir="ltr" className="font-mono">{lesson.quiz[1]}</p></details>}
        </>}
      />
    </div>
  );
}
