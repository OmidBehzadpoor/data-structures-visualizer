import { useState } from 'react';
import Block from '../components/Block';
import Heading from '../components/Help';
import Tabs from '../components/Tabs';
import Player from '../player/Player';
import { usePlayer } from '../player/usePlayer';
import {
  avlKeys, avlSteps, avlFromSequence, bTreeKeys, bTreeSteps, bTreeFromSequence,
  initialValues, MAX_BALANCED_KEYS, type AvlTree, type BTree, type TreeKind, type TreeOperation, type TreeStep,
} from '../algorithms/balancedTrees';
import BalancedTreeView from '../visualizers/BalancedTreeView';

const panel = 'min-w-0 space-y-3 rounded-3xl border border-line bg-panel p-4 sm:p-6';
const field = 'rounded-xl border border-line bg-bg px-3 py-2';
const button = 'rounded-xl bg-brand px-4 py-2 font-bold text-bg';
const faDigits = (n: number) => n.toLocaleString('fa-IR');

function Simulation({ kind, steps }: { kind: TreeKind; steps: TreeStep<AvlTree>[] | TreeStep<BTree>[] }) {
  const player = usePlayer(steps.length);
  const step = steps[player.index]!;
  return (
    <section className={panel} aria-label="نمایش مرحله‌ای">
      <BalancedTreeView kind={kind} tree={step.tree} highlight={step.highlight} />
      <p aria-live="polite" className="rounded-2xl bg-soft p-3 text-center">{step.message}</p>
      <Player player={player} />
    </section>
  );
}

export default function BalancedTreePage({ kind }: { kind: TreeKind }) {
  const start = initialValues();
  const [tree, setTree] = useState<AvlTree | BTree>(() => kind === 'avl' ? avlFromSequence(start) : bTreeFromSequence(start));
  const [value, setValue] = useState('23');
  const [error, setError] = useState('');
  const [run, setRun] = useState<{ id: number; steps: TreeStep<AvlTree>[] | TreeStep<BTree>[] } | null>(null);
  const [runId, setRunId] = useState(0);
  const keys = kind === 'avl' ? avlKeys(tree as AvlTree) : bTreeKeys(tree as BTree);
  const title = kind === 'avl' ? 'درخت AVL' : 'درخت B';
  const english = kind === 'avl' ? 'AVL Tree' : 'B-tree';

  const execute = (operation: TreeOperation) => {
    const raw = value.trim().replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))).replace(/−/g, '-');
    if (!/^-?\d{1,3}$/.test(raw)) {
      setError('یک عدد صحیح بین ۹۹۹- و ۹۹۹ وارد کنید.');
      return;
    }
    const number = Number(raw);
    if (operation === 'insert' && !keys.includes(number) && keys.length >= MAX_BALANCED_KEYS) {
      setError(`درخت حداکثر ${faDigits(MAX_BALANCED_KEYS)} کلید دارد.`);
      return;
    }
    const steps = kind === 'avl'
      ? avlSteps(tree as AvlTree, operation, number)
      : bTreeSteps(tree as BTree, operation, number);
    setTree(steps.at(-1)!.tree);
    setRunId((id) => id + 1);
    setRun({ id: runId + 1, steps });
    setError('');
  };

  const reset = () => {
    setTree(kind === 'avl' ? avlFromSequence(start) : bTreeFromSequence(start));
    setRun(null);
    setError('');
  };

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-black sm:text-5xl">{title}<span className="block text-base font-normal text-muted">({english})</span></h1>
      <Tabs
        sim={<>
          <Block n="۱" title="درج یا حذف یک کلید" help="یک عدد وارد کنید؛ مراحل مقایسه و تغییر شکل درخت را با پخش‌کننده ببینید. مقادیر تکراری درج نمی‌شوند.">
            <div className="flex flex-wrap items-center gap-2">
              <label className="text-sm">کلید <input aria-label="کلید" inputMode="numeric" autoComplete="off" dir="ltr" className={`${field} w-28 font-mono`} value={value}
                onChange={(event) => setValue(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && execute('insert')} /></label>
              <span className="text-sm text-muted">{faDigits(keys.length)} کلید از {faDigits(MAX_BALANCED_KEYS)}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className={button} onClick={() => execute('insert')}>درج</button>
              <button className={button} onClick={() => execute('delete')}>حذف</button>
              <button className={`${field} hover:bg-soft`} onClick={reset}>بازنشانی نمونه</button>
            </div>
            {error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}
          </Block>
          {run
            ? <Simulation key={run.id} kind={kind} steps={run.steps} />
            : <section className={panel} aria-label="درخت فعلی"><Heading title="درخت نمونه" help="برای دیدن مقایسه‌ها و بازتوازن، یک عدد درج یا حذف کنید." /><BalancedTreeView kind={kind} tree={tree} /></section>}
        </>}
        lesson={<section className={panel}>
          {kind === 'avl' ? <>
            <p className="border-s-4 border-brand ps-3 leading-8">درخت AVL یک درخت جستجوی دودویی خودمتوازن است. برای هر گره، اختلاف ارتفاع دو زیر‌درخت حداکثر یک است.</p>
            <p className="border-s-4 border-brand ps-3 leading-8">پس از درج یا حذف، در صورت نیاز با چرخش‌های LL، RR، LR و RL توازن بازمی‌گردد. ترتیب میان‌ترتیب کلیدها را مرتب نگه می‌دارد.</p>
          </> : <>
            <p className="border-s-4 border-brand ps-3 leading-8">درخت B یک درخت جستجوی چندراهه و متوازن است؛ برخلاف درخت دودویی، هر گره می‌تواند چند کلید مرتب و چند فرزند داشته باشد.</p>
            <p className="border-s-4 border-brand ps-3 leading-8">این شبیه‌ساز از درجه‌ی کمینه‌ی ۲ استفاده می‌کند: هر گره حداکثر ۳ کلید دارد. درج با شکافتن گره‌ی پر و حذف با قرض‌گرفتن یا ادغام انجام می‌شود.</p>
          </>}
          <p className="text-sm text-muted">نمونه از پیش ساخته شده است؛ از شبیه‌ساز می‌توانید کلیدها را تغییر دهید و عملیات را مرحله‌به‌مرحله دنبال کنید.</p>
        </section>}
        analysis={<section className={panel}>
          <h2 className="font-bold">پیچیدگی زمانی</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[28rem] border-collapse text-center">
              <thead><tr>{['عملیات', 'درخت متوازن', 'حافظه‌ی هر گره'].map((cell) => <th key={cell} scope="col" className="border border-line bg-soft p-2">{cell}</th>)}</tr></thead>
              <tbody>
                <tr><th scope="row" className="border border-line bg-soft p-2">جست‌وجو</th><td dir="ltr" className="border border-line p-2 font-mono">O(log n)</td><td rowSpan={3} className="border border-line p-2">{kind === 'avl' ? 'O(1)' : 'O(t)'}</td></tr>
                <tr><th scope="row" className="border border-line bg-soft p-2">درج</th><td dir="ltr" className="border border-line p-2 font-mono">O(log n)</td></tr>
                <tr><th scope="row" className="border border-line bg-soft p-2">حذف</th><td dir="ltr" className="border border-line p-2 font-mono">O(log n)</td></tr>
              </tbody>
            </table>
          </div>
          <p className="leading-8">{kind === 'avl'
            ? 'ارتفاع درخت AVL در O(log n) باقی می‌ماند؛ بنابراین جست‌وجو، درج و حذف همگی زمان لگاریتمی دارند.'
            : 'درجه‌ی کمینه‌ی درخت B برابر t است. ارتفاع O(logₜ n) است؛ درج و حذف در این شبیه‌ساز با درجه‌ی ثابت ۲، زمان O(log n) دارند.'}</p>
        </section>}
      />
    </div>
  );
}
