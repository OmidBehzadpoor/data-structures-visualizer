import { useCallback, useMemo, useState } from 'react';
import { parseInput } from '../algorithms/parseInput';
import { quickSteps, type Pivot } from '../algorithms/quickSort';
import { quickCue } from '../audio/cues';
import CodeBlock from '../components/CodeBlock';
import Formula from '../components/Formula';
import StepLab from '../components/StepLab';
import Tabs from '../components/Tabs';
import { panel } from '../components/ui';
import { MAX_QUICK_ITEMS, caseTable, quickCode, quickLesson, quickPresets } from '../content/quickSort';
import { bidi } from '../text/bidi';
import QuickView from '../visualizers/QuickView';

const fa = (n: number) => n.toLocaleString('fa-IR', { maximumFractionDigits: 0 });
const pivots: { value: Pivot; label: string }[] = [
  { value: 'last', label: 'آخرین عنصر' },
  { value: 'random', label: 'تصادفی' },
];
const P = ({ t }: { t: string }) => <p className="leading-8">{bidi(t)}</p>;

function CaseTable() {
  const rows = useMemo(() => caseTable(), []);
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-center">
        <caption className="pb-2 text-sm text-muted">تعداد مقایسه‌ها که همین حالا در مرورگر شمرده شده است (ورودی تصادفی: میانگین ۲۰۰ اجرا)</caption>
        <thead><tr>{['n', 'ورودی تصادفی', 'ورودی مرتب، محور آخر', 'ورودی مرتب، محور تصادفی', 'n log₂n'].map((h) => <th key={h} className="border border-line bg-soft p-2">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r.n}>{[r.n, r.average, r.worst, r.sortedRandomPivot, r.nlogn].map((v, i) => <td key={i} className="border border-line p-2">{fa(v)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export default function QuickSortPage() {
  const [text, setText] = useState(quickPresets[0]!.values.join(' '));
  const [values, setValues] = useState(quickPresets[0]!.values);
  const [pivot, setPivot] = useState<Pivot>('last');
  const [error, setError] = useState('');
  const apply = (raw: string) => {
    setText(raw);
    const r = parseInput(raw);
    if (!r.ok) return setError(r.error);
    if (r.values.length > MAX_QUICK_ITEMS) return setError(`حداکثر ${fa(MAX_QUICK_ITEMS)} عدد وارد کنید.`);
    setError('');
    setValues(r.values);
  };
  const build = useCallback(() => quickSteps(values, pivot), [values, pivot]);
  const code = quickCode(pivot);
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-black sm:text-5xl">مرتب‌سازی سریع</h1>
        <p dir="ltr" className="text-right text-muted">(Quick Sort)</p>
      </header>
      <p className="rounded-2xl border-2 border-compare p-4"><b>برای علاقه‌مندان، خارج از درس.</b> نام این روش در فصل تقسیم و حل آمده، ولی درس داده نشده است.</p>
      <Tabs
        sim={<>
          <form className={panel} onSubmit={(e) => { e.preventDefault(); apply(text); }}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label htmlFor="quick-input" className="font-bold">آرایه</label>
              <input id="quick-input" name="quick-input" dir="ltr" value={text} onChange={(e) => setText(e.target.value)} placeholder="7 2 9 4 3"
                className="min-w-0 flex-1 rounded-xl border border-line bg-bg px-4 py-2 font-mono" />
              <button className="rounded-xl bg-brand px-6 py-2 font-bold text-bg">اجرا</button>
            </div>
            <div className="flex flex-wrap gap-2 text-sm">
              {quickPresets.map((p) => <button type="button" key={p.label} onClick={() => apply(p.values.join(' '))} className="rounded-full border border-line px-3 py-1 hover:bg-soft">{p.label}</button>)}
            </div>
            <fieldset className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <legend className="mb-1 font-bold">محور (pivot)</legend>
              {pivots.map((p) => (
                <label key={p.value} className="flex min-h-11 cursor-pointer items-center gap-2">
                  <input type="radio" name="pivot" checked={pivot === p.value} onChange={() => setPivot(p.value)} />
                  {p.label}
                </label>
              ))}
            </fieldset>
            {error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}
          </form>
          <StepLab key={`${values.join(',')}-${pivot}`} build={build} View={QuickView} code={code} cue={quickCue} />
        </>}
        lesson={<>
          <section className={panel}>
            <h2 className="text-lg font-bold">ایده</h2>
            {quickLesson.idea.map((t) => <P key={t} t={t} />)}
          </section>
          <section className={panel}>
            <h2 className="text-lg font-bold">مرحله‌ی partition</h2>
            <ol className="list-decimal space-y-2 ps-5 leading-8">{quickLesson.partition.map((t) => <li key={t}>{bidi(t)}</li>)}</ol>
            <CodeBlock code={code} />
          </section>
          <section className={panel}>
            <h2 className="text-lg font-bold">تحلیل زمان و حافظه</h2>
            <Formula tex="\text{best: }T(n)=2T(n/2)+\Theta(n)=\Theta(n\log n)" />
            <Formula tex="\text{worst: }T(n)=T(n-1)+\Theta(n)=\Theta(n^2)" />
            {quickLesson.analysis.map((t) => <P key={t} t={t} />)}
            <CaseTable />
          </section>
          <section className={panel}>
            <h2 className="text-lg font-bold">خودت را بسنج</h2>
            {quickLesson.quiz.map(([q, a]) => (
              <details key={q} className="rounded-2xl bg-soft px-4 py-2"><summary className="cursor-pointer font-bold">{bidi(q)}</summary><P t={a} /></details>
            ))}
          </section>
        </>}
      />
    </div>
  );
}
