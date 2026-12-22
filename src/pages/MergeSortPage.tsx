import { useCallback, useState } from 'react';
import { mergeSortSteps } from '../algorithms/mergeSort';
import { parseInput } from '../algorithms/parseInput';
import { mergeCue } from '../audio/cues';
import CodeBlock from '../components/CodeBlock';
import StepLab from '../components/StepLab';
import Tabs from '../components/Tabs';
import { panel } from '../components/ui';
import { MAX_MERGE_ITEMS, mergeLesson, mergePresets, mergeSortCode } from '../content/mergeSort';
import MergeSortView from '../visualizers/MergeSortView';

const fa = (n: number) => n.toLocaleString('fa-IR');

export default function MergeSortPage() {
  const [text, setText] = useState(mergePresets[0]!.values.join(' '));
  const [values, setValues] = useState(mergePresets[0]!.values);
  const [error, setError] = useState('');
  const apply = (raw: string) => {
    setText(raw);
    const r = parseInput(raw);
    if (!r.ok) return setError(r.error);
    if (r.values.length > MAX_MERGE_ITEMS) return setError(`برای دیدن درخت تقسیم حداکثر ${fa(MAX_MERGE_ITEMS)} عدد وارد کنید.`);
    setError('');
    setValues(r.values);
  };
  const build = useCallback(() => mergeSortSteps(values), [values]);
  const code = mergeSortCode(values);
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-black sm:text-5xl">مرتب‌سازی ادغامی</h1>
        <p dir="ltr" className="text-right text-muted">(Merge Sort)</p>
      </header>
      <Tabs
        sim={<>
          <form className={panel} onSubmit={(e) => { e.preventDefault(); apply(text); }}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label htmlFor="merge-input" className="font-bold">آرایه</label>
              <input id="merge-input" name="merge-input" dir="ltr" value={text} onChange={(e) => setText(e.target.value)} placeholder="مثلاً 38 27 43 3 9 82 10"
                className="min-w-0 flex-1 rounded-xl border border-line bg-bg px-4 py-2 font-mono" />
              <button className="rounded-xl bg-brand px-6 py-2 font-bold text-bg">اجرا</button>
            </div>
            <div className="flex flex-wrap gap-2 text-sm">
              {mergePresets.map((p) => <button type="button" key={p.label} onClick={() => apply(p.values.join(' '))} className="rounded-full border border-line px-3 py-1 hover:bg-soft">{p.label}</button>)}
            </div>
            {error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}
          </form>
          <StepLab key={values.join(',')} build={build} View={MergeSortView} code={code} cue={mergeCue} />
        </>}
        lesson={<>
          <section className={panel}>
            <h2 className="text-lg font-bold">مرتب‌سازی ادغامی چطور کار می‌کند؟</h2>
            {mergeLesson.what.map((t) => <p key={t} className="leading-8">{t}</p>)}
          </section>
          <section className={panel}>
            <h2 className="text-lg font-bold">ادغام دو نیمه‌ی مرتب</h2>
            <ol className="list-decimal space-y-2 ps-5 leading-8">{mergeLesson.merge.map((t) => <li key={t}>{t}</li>)}</ol>
            <CodeBlock code={code} />
            <p className="text-sm text-muted">{mergeLesson.colors}</p>
          </section>
        </>}
      />
    </div>
  );
}
