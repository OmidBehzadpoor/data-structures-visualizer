import { bidi } from '../text/bidi';
import Seq from '../components/Seq';
import Heading from '../components/Help';
import { useEffect, useMemo, useState } from 'react';
import { bstCode, bstSteps, contains, countNodes, defaultAdd, finalTree, fromSequence, isEntry, isTree, MAX_ABS, MAX_NODES, toEntry, type BstEntry, type Op, type STree } from '../algorithms/bst';
import { parseInput } from '../algorithms/parseInput';
import Block from '../components/Block';
import CodeBlock from '../components/CodeBlock';
import Formula from '../components/Formula';
import Tabs from '../components/Tabs';
import { bstAnalysis, bstLesson, bstPresets } from '../content/bst';
import Player from '../player/Player';
import { useHistory } from '../player/useHistory';
import { usePlayer } from '../player/usePlayer';
import { bstCue } from '../audio/cues';
import { useStepSound } from '../audio/useStepSound';
import BstView, { bstStage } from '../visualizers/BstView';

const panel = 'min-w-0 space-y-3 rounded-3xl border border-line bg-panel p-4 sm:p-6';
const field = 'rounded-xl border border-line bg-bg px-3 py-2';
const main = 'rounded-xl bg-brand px-4 py-2 font-bold text-bg';
const faDigits = (n: number) => n.toLocaleString('fa-IR');
const startValues = [28, 20, 34, 17, 25, 30, 70, 19, 22, 32, 50];
const start = fromSequence(startValues);
const startKey = JSON.stringify(start);
const startEntry: BstEntry = { tree: start, add: { before: fromSequence(startValues.slice(0, -1)), value: startValues.at(-1)! } };
const traversals: [Op, string][] = [['preorder', 'پیش‌ترتیب (Preorder)'], ['inorder', 'میان‌ترتیب (Inorder)'], ['postorder', 'پس‌ترتیب (Postorder)']];

const nodeLabel = (t: STree, id: number): number | undefined => (t ? (t.id === id ? t.label : nodeLabel(t.left, id) ?? nodeLabel(t.right, id)) : undefined);

type Run = { tree: STree; op: Op; value: number; id: number };

function Simulator({ tree, op, value, atEnd = false, autoplay = false }: { tree: STree; op: Op; value: number; atEnd?: boolean; autoplay?: boolean }) {
  const steps = useMemo(() => bstSteps(tree, op, value), [tree, op, value]);
  const size = useMemo(() => bstStage(steps.map((s) => s.state.root)), [steps]);
  const player = usePlayer(steps.length, atEnd ? steps.length - 1 : 0, autoplay);
  useStepSound(player.index, steps, bstCue);
  const step = steps[player.index]!;
  const last = player.index === steps.length - 1;
  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <section className={panel} aria-label="شبیه‌ساز">
      <Heading title="شبیه‌ساز" help="درخت جستجوی دودویی: هر گره از گره‌های سمت چپش بزرگ‌تر و از گره‌های سمت راستش کوچک‌تر است. مرحله‌ها مسیر جستجو و تغییرهای درخت را نشان می‌دهند." />
        <BstView size={size} root={step.state.root} path={step.state.path} highlight={step.highlight} calls={step.state.calls} done={last && step.state.result !== ''} />
        <p aria-live="polite" className="rounded-2xl bg-soft p-3 text-center">{bidi(step.message)}</p>
        {step.state.calls && step.state.calls.length > 0 && <Seq className="text-sm text-muted" label="پشته‌ی فراخوانی (از ریشه)" values={step.state.calls.map((id) => nodeLabel(step.state.root, id)).join(' → ')} />}
        {step.state.result && <Seq className="font-bold" label="خروجی" values={step.state.result.replace(/^خروجی:\s*/, '')} />}
        <Player player={player} />
      </section>
      <section className={panel}><CodeBlock code={bstCode[op]} activeLine={step.codeLine} /></section>
    </div>
  );
}

export default function BstPage() {
  const history = useHistory<unknown>('ds-bst', startEntry, (v) => isEntry(v) || isTree(v));
  const entry = toEntry(history.value);
  const tree = entry.tree;
  const shownAdd = defaultAdd(entry);
  const [value, setValue] = useState('22');
  const [seq, setSeq] = useState('');
  const [error, setError] = useState('');
  const [run, setRun] = useState<Run | null>(null);
  useEffect(() => setError(''), [tree]);

  const number = (): number | undefined => {
    const t = value.trim().replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/−/g, '-');
    if (!/^-?\d{1,3}$/.test(t)) return setError(`یک عدد صحیح بین −${faDigits(MAX_ABS)} و ${faDigits(MAX_ABS)} وارد کنید.`), undefined;
    return Number(t);
  };
  const execute = (op: Op, forced?: number) => {
    let v = 0;
    if (op === 'insert' || op === 'search' || op === 'delete') {
      const n = forced ?? number();
      if (n === undefined) return;
      v = n;
    }
    if (op === 'insert' && contains(tree, v)) return setError(`${faDigits(v)} در درخت هست و مقدار تکراری ذخیره نمی‌شود.`);
    if (op === 'insert' && countNodes(tree) >= MAX_NODES) return setError(`درخت حداکثر ${faDigits(MAX_NODES)} گره دارد.`);
    if ((op === 'min' || op === 'max' || traversals.some(([o]) => o === op)) && !tree) return setError('درخت خالی است؛ ابتدا چند عدد درج کنید.');
    setError('');
    setRun({ tree, op, value: v, id: (run?.id ?? 0) + 1 });
    if (op === 'insert') history.push({ tree: finalTree(tree, op, v), add: { before: tree, value: v } } satisfies BstEntry);
    if (op === 'delete') history.push({ tree: finalTree(tree, op, v), add: null } satisfies BstEntry);
  };
  const load = (text: string) => {
    const r = parseInput(text);
    if (!r.ok) return setError(r.error);
    if (new Set(r.values).size !== r.values.length) return setError('مقدار تکراری ذخیره نمی‌شود؛ هر عدد را یک‌بار بنویسید.');
    if (r.values.length > MAX_NODES) return setError(`حداکثر ${faDigits(MAX_NODES)} عدد وارد کنید.`);
    setError('');
    setRun(null);
    history.push({ tree: fromSequence(r.values), add: { before: fromSequence(r.values.slice(0, -1)), value: r.values.at(-1)! } } satisfies BstEntry);
  };
  const nodes = countNodes(tree);

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-black sm:text-5xl">درخت جستجوی دودویی<span className="block text-base font-normal text-muted">(Binary Search Tree)</span></h1>
      <Tabs
        sim={<>
          <Block n="۱" title="یک عمل روی درخت انجام دهید" help="عدد را بنویسید و یک دکمه بزنید: درج، جستجو، حذف، کمینه، بیشینه یا یکی از پیمایش‌ها. «برگشت» آخرین تغییر درخت را لغو می‌کند." hint="درخت پایین از قبل ساخته شده است: هر گره از همه‌ی گره‌های سمت چپش بزرگ‌تر و از همه‌ی گره‌های سمت راستش کوچک‌تر است. یک عدد بنویسید و یکی از دکمه‌ها را بزنید؛ هر عمل روی نتیجه‌ی عمل قبلی اجرا می‌شود.">
            <div className="flex flex-wrap items-center gap-2">
              <label className="text-sm">عدد <input aria-label="عدد" inputMode="numeric" autoComplete="off" dir="ltr" className={`${field} w-24 font-mono`} value={value}
                onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && execute('search')} /></label>
              <span className="text-sm text-muted">{faDigits(nodes)} گره از {faDigits(MAX_NODES)}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className={main} onClick={() => execute('insert')}>درج</button>
              <button className={main} onClick={() => execute('search')}>جستجو</button>
              <button className={main} onClick={() => execute('delete')}>حذف</button>
              <button className={main} onClick={() => execute('min')}>کمینه</button>
              <button className={main} onClick={() => execute('max')}>بیشینه</button>
              <button className={`${field} hover:bg-soft disabled:opacity-50`} disabled={!history.canUndo} onClick={() => { history.undo(); setRun(null); }}>↶ برگشت</button>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted">پیمایش درخت:</span>
              {traversals.map(([o, l]) => <button key={o} className={main} onClick={() => execute(o)}>{l}</button>)}
            </div>
            {JSON.stringify(tree) === startKey ? (
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="text-muted">نمونه‌ی سریع:</span>
                {([['search', 22, 'جستجوی ۲۲'], ['insert', 26, 'درج ۲۶'], ['delete', 20, 'حذف ۲۰ (دو بچه)'], ['delete', 17, 'حذف ۱۷ (یک بچه)']] as [Op, number, string][]).map(([o, v, l]) => (
                  <button key={l} className="rounded-full border border-line px-3 py-1 hover:bg-soft" onClick={() => { setValue(String(v)); execute(o, v); }}>{l}</button>
                ))}
              </div>
            ) : (
              <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
                نمونه‌های سریع فقط برای درخت مثال‌اند و درخت شما تغییر کرده است.
                <button className="rounded-full border border-line px-3 py-1 text-ink hover:bg-soft" onClick={() => { setRun(null); history.push(startEntry); }}>بازگشت به درخت مثال</button>
              </p>
            )}
            {error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}
            <details>
              <summary className="cursor-pointer text-sm text-muted">ساخت درخت از چند عدد</summary>
              <div className="mt-2 space-y-2">
                <div className="flex flex-wrap gap-2">
                  {bstPresets.map((p) => <button key={p.label} className="rounded-full border border-line px-3 py-1 text-sm hover:bg-soft" onClick={() => { setSeq(p.values); load(p.values); }}>{p.label}</button>)}
                </div>
                <div className="flex gap-2">
                  <input aria-label="عددها به ترتیب درج" placeholder="مثلاً 8 3 10 1 6" dir="ltr" autoComplete="off" className={`${field} min-w-0 flex-1 font-mono`} value={seq} onChange={(e) => setSeq(e.target.value)} />
                  <button className={`${field} hover:bg-soft`} onClick={() => load(seq)}>ساخت</button>
                </div>
                <p className="text-xs text-muted">عددها به ترتیبی که نوشته‌اید یکی‌یکی درج می‌شوند؛ ترتیب درج شکل درخت را تعیین می‌کند.</p>
              </div>
            </details>
          </Block>
          {run
            ? <Simulator key={run.id} tree={run.tree} op={run.op} value={run.value} autoplay />
            : shownAdd
              ? <>
                <p className="rounded-2xl bg-soft p-3 text-sm">
                  {entry.add ? `آخرین گره‌ی درج‌شده ${faDigits(shownAdd.value)} است.` : `نمونه‌ی درج: گره‌ی ${faDigits(shownAdd.value)}.`} برای دیدن دوباره‌ی درج، «شروع دوباره» و پخش را بزنید؛ یا یکی از دکمه‌های بالا را بزنید.
                </p>
                <Simulator key={`default-${JSON.stringify(tree)}`} tree={shownAdd.before} op="insert" value={shownAdd.value} atEnd />
              </>
              : <section className={panel} aria-label="درخت فعلی"><BstView root={tree} /><p className="rounded-2xl bg-soft p-3 text-center">درخت خالی است. یک عدد بنویسید و «درج» را بزنید.</p></section>}
        </>}
        lesson={<section className={panel}>
          <div className="space-y-2">{bstLesson.definition.map((t) => <p key={t} className="border-s-4 border-brand ps-3 leading-8">{t}</p>)}</div>
          <div className="space-y-2">{bstLesson.operations.map((t) => <p key={t} className="border-s-4 border-brand ps-3 leading-8">{t}</p>)}</div>
          <div className="space-y-2">{bstLesson.traversals.map((t) => <p key={t} className="border-s-4 border-brand ps-3 leading-8">{t}</p>)}</div>
          <p className="text-sm text-muted">{bstLesson.duplicates}</p>
        </section>}
        analysis={<>
          <section className={panel}>
            <p className="leading-8">{bstAnalysis.height[0]}</p>
            <Formula tex={bstAnalysis.heightTex} />
            <p className="border-s-4 border-brand ps-3 leading-8">{bstAnalysis.height[1]}</p>
            <p className="border-s-4 border-brand ps-3 leading-8">{bstAnalysis.height[2]}</p>
            <p className="text-sm text-muted">{bstAnalysis.note}</p>
          </section>
          <section className={panel}>
            <h2 className="font-bold">زمان اجرا (Run Time)</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[36rem] border-collapse text-center">
                <thead><tr>{bstAnalysis.table.head.map((h) => <th key={h} className="border border-line bg-soft p-2" scope="col">{h || <span className="sr-only">عنوان سطر</span>}</th>)}</tr></thead>
                <tbody>{bstAnalysis.table.rows.map(([name, ...cells]) => (
                  <tr key={name}><th scope="row" className="border border-line bg-soft p-2">{name}</th>{cells.map((c, i) => <td key={i} dir="ltr" className="border border-line p-2 font-mono">{c}</td>)}</tr>
                ))}</tbody>
              </table>
            </div>
            <p className="leading-8">{bstAnalysis.closing}</p>
          </section>
        </>}
      />
    </div>
  );
}
