import { useCallback, useMemo, useState } from 'react';
import { bstSortCodeFor, bstSortSteps, type BstSortState } from '../algorithms/bstSort';
import { parseInput } from '../algorithms/parseInput';
import type { Step } from '../algorithms/types';
import CodeBlock from '../components/CodeBlock';
import Formula from '../components/Formula';
import StepLab from '../components/StepLab';
import Tabs from '../components/Tabs';
import { panel } from '../components/ui';
import BstView, { bstStage } from '../visualizers/BstView';

function View({ step, size }: { step: Step<BstSortState>; size: { w: number; h: number } }) {
  const { root, input, next, path, out } = step.state;
  const row = (title: string, list: number[], hot: (i: number) => boolean, color: string) => (
    <div className="flex flex-wrap items-center justify-center gap-1">
      <b className="pe-2">{title}</b>
      <span dir="ltr" className="flex flex-wrap gap-1">{list.map((v, i) => <span key={i} className="rounded-lg px-2 py-1 font-mono font-bold text-[#0d1436]" style={{ background: color, opacity: hot(i) ? 1 : 0.35 }}>{v}</span>)}</span>
    </div>
  );
  return (
    <div className="space-y-2">
      {row('ورودی', input, (i) => i >= next - 1, '#6f86ff')}
      <BstView size={size} root={root} path={path} highlight={step.highlight} showInorder={false} />
      {row('خروجی', out, () => true, '#35d6a4')}
    </div>
  );
}

const demo = [50, 30, 70, 20, 40, 60, 80];
const fa = (n: number) => n.toLocaleString('fa-IR');

export default function BstSortPage() {
  const [text, setText] = useState(demo.join(' '));
  const [values, setValues] = useState(demo);
  const [desc, setDesc] = useState(false);
  const [error, setError] = useState('');
  const apply = (raw: string) => {
    setText(raw);
    const r = parseInput(raw);
    if (!r.ok) return setError(r.error);
    if (r.values.length > 12) return setError('حداکثر ۱۲ عدد وارد کنید تا درخت خوانا بماند.');
    setError(''); setValues(r.values);
  };
  const steps = useMemo(() => bstSortSteps(values, desc), [values, desc]);
  const build = useCallback(() => steps, [steps]);
  // قاب درخت از اول به اندازه‌ی درخت کامل است
  const SizedView = useMemo(() => {
    const size = bstStage(steps.map((s) => s.state.root));
    return (p: { step: Step<BstSortState> }) => <View {...p} size={size} />;
  }, [steps]);
  return (
    <div className="space-y-5">
      <header><h1 className="text-3xl font-black sm:text-5xl">مرتب‌سازی درختی</h1><p dir="ltr" className="text-right text-muted">(BST Sort)</p></header>
      <Tabs
        sim={<>
          <form className={panel} onSubmit={(e) => { e.preventDefault(); apply(text); }}>
            <div className="flex flex-wrap items-center gap-2">
              <input aria-label="آرایه" dir="ltr" value={text} onChange={(e) => setText(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-line bg-bg px-4 py-2 font-mono" />
              <button className="rounded-xl bg-brand px-6 py-2 font-bold text-bg">اجرا</button>
            </div>
            <div className="flex flex-wrap gap-2 text-sm">
              <button type="button" onClick={() => apply(demo.join(' '))} className="rounded-full border border-line px-3 py-1 hover:bg-soft">درخت متوازن</button>
              <button type="button" onClick={() => apply('10 20 30 40 50 60')} className="rounded-full border border-line px-3 py-1 hover:bg-soft">بدترین حالت (درخت اریب)</button>
              <button type="button" aria-pressed={desc} onClick={() => setDesc(!desc)} className={`rounded-full border border-line px-3 py-1 ${desc ? 'bg-brand font-bold text-bg' : 'hover:bg-soft'}`}>خروجی نزولی (RVL)</button>
            </div>
            {error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}
          </form>
          <StepLab key={`${values.join()}-${desc}`} build={build} View={SizedView} code={bstSortCodeFor(desc)} />
        </>}
        lesson={<section className={panel}>
          <h2 className="text-xl font-bold">دو مرحله</h2>
          <ol className="list-decimal space-y-2 ps-5 leading-8">
            <li><b>درج:</b> عناصر آرایه را یکی‌یکی در یک درخت جستجوی دودوییِ خالی درج می‌کنیم. این مرحله در زمان <span dir="ltr">O(nh)</span> انجام می‌شود که h ارتفاع درخت است.</li>
            <li><b>پیمایش میانوندی:</b> درخت را به ترتیب چپ، ریشه، راست پیمایش می‌کنیم. این مرحله <span dir="ltr">O(n)</span> است و عناصر را به ترتیب صعودی نشان می‌دهد. پیمایش راست، ریشه، چپ (RVL) خروجی نزولی می‌دهد.</li>
          </ol>
          <CodeBlock code={bstSortCodeFor(false)} />
        </section>}
        analysis={<section className={panel}>
          <h2 className="text-xl font-bold">تحلیل</h2>
          <p className="leading-8"><b>بدترین حالت:</b> درخت اریب می‌شود و هر عنصر تازه با همه‌ی قبلی‌ها مقایسه می‌شود. تعداد مقایسه‌ها:</p>
          <Formula tex={String.raw`\frac{n(n-1)}{2}`} />
          <p className="leading-8">مثلاً برای ۶ عنصرِ ازقبل‌مرتب {fa(15)} مقایسه لازم است.</p>
          <p className="leading-8"><b>بهترین حالت:</b> آرایه نامرتب است و درخت ارتفاع متوازن دارد؛ زمان <span dir="ltr">O(n log n)</span>.</p>
          <div className="overflow-x-auto"><table className="w-full text-center">
            <thead><tr className="bg-soft"><th scope="col" className="p-2">بهترین حالت</th><th scope="col" className="p-2">متوسط</th><th scope="col" className="p-2">بدترین حالت</th></tr></thead>
            <tbody><tr className="border-t border-line"><td className="p-2" dir="ltr">O(n log n)</td><td className="p-2" dir="ltr">O(n log n)</td><td className="p-2" dir="ltr">O(n²)</td></tr></tbody>
          </table></div>
        </section>}
      />
    </div>
  );
}
