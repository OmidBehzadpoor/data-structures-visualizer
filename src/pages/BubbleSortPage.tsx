import Heading from '../components/Help';
import { useMemo, useState, type FormEvent, type KeyboardEvent } from 'react';
import { bubbleSortSteps } from '../algorithms/bubbleSort';
import { parseInput } from '../algorithms/parseInput';
import CodeBlock from '../components/CodeBlock';
import Formula from '../components/Formula';
import { withInput } from '../content/sorts';
import { analysisCode, costRows, derivation, exampleInput, improvedCode, lesson, simpleCode } from '../content/bubbleSort';
import Player from '../player/Player';
import { usePlayer } from '../player/usePlayer';
import { bubbleCue } from '../audio/cues';
import { useStepSound } from '../audio/useStepSound';
import ArrayBars from '../visualizers/ArrayBars';
import { barsFrame } from '../gif/frames';

const fa = (n: number) => n.toLocaleString('fa-IR');
const panel = 'rounded-3xl border border-line bg-panel p-4 sm:p-6';
const chip = 'rounded-full border border-line px-3 py-1 text-sm hover:bg-soft';
const tabs = { sim: 'شبیه‌ساز', lesson: 'توضیح', analysis: 'تحلیل' } as const;

const presets = [
  { label: 'مثال درس', make: () => exampleInput },
  { label: 'مرتب', make: () => [1, 2, 3, 4, 5, 6, 7, 8] },
  { label: 'وارونه', make: () => [8, 7, 6, 5, 4, 3, 2, 1] },
  { label: 'تکراری', make: () => [4, 2, 4, 1, 2, 4, 1] },
  { label: 'تصادفی', make: () => Array.from({ length: 10 }, () => 1 + Math.floor(Math.random() * 30)) },
];

function Simulator({ values, improved }: { values: number[]; improved: boolean }) {
  const steps = useMemo(() => bubbleSortSteps(values, improved), [values, improved]);
  const player = usePlayer(steps.length);
  useStepSound(player.index, steps, bubbleCue);
  const step = steps[player.index] ?? steps[0]!;
  const s = step.state;

  const onKey = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); player.seek(player.index + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); player.seek(player.index - 1); }
  };

  return (
    <div onKeyDown={onKey} className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <section className={`${panel} min-w-0 space-y-4`} aria-label="شبیه‌ساز">
      <Heading title="شبیه‌ساز" help="ستون‌ها مقدارها را نشان می‌دهند. زرد (؟): دو عنصر در حال مقایسه، صورتی (⇄): جابه‌جایی، سبز (✓): جای نهایی. شمارنده‌ها دور، مقایسه و جابه‌جایی تا این مرحله‌اند." />
        <div className="stage rounded-2xl p-3 sm:p-5">
          <dl className="mb-3 flex flex-wrap gap-x-6 text-sm text-st3">
            {([['دور', s.pass], ['مقایسه', s.comparisons], ['جابه‌جایی', s.swaps]] as const).map(([label, v]) => (
              <div key={label} className="flex items-baseline gap-2">
                <dt>{label}</dt><dd className="text-xl font-black text-st1">{fa(v)}</dd>
              </div>
            ))}
          </dl>
          <ArrayBars items={s.items} highlight={step.highlight} swapping={s.action === 'swap'} sorted={s.sorted} />
          <ul className="mt-3 flex flex-wrap justify-center gap-x-4 text-xs text-st3">
            {[['bg-compare', '؟ مقایسه'], ['bg-swap', '⇄ جابه‌جایی'], ['bg-sorted sorted-stripes', '✓ در جای نهایی'], ['bg-bar', 'بررسی‌نشده']].map(([c, t]) => (
              <li key={t} className="flex items-center gap-1.5"><span className={`size-3 rounded-full ${c}`} />{t}</li>
            ))}
          </ul>
        </div>
        <p aria-live={player.playing ? 'off' : 'polite'} className="min-h-16 rounded-2xl bg-soft px-4 py-3 text-center text-lg font-medium">
          {step.message}
        </p>
        <Player player={player} gif={(i) => { const t = steps[i]!; return barsFrame(t.state.items, t.highlight, t.state.action === 'swap', t.state.sorted, t.message); }} />
      </section>

      <div className="min-w-0 space-y-5">
        <section className={panel}>
          <h2 className="mb-3 text-lg font-bold">کد</h2>
          <CodeBlock code={withInput(improved ? improvedCode : simpleCode, values)} activeLine={step.codeLine} />
          <p className="mt-2 text-xs text-muted">آرایه‌ی داخل کد، مثال درس است؛ شبیه‌ساز روی داده‌ی شما اجرا می‌شود.</p>
        </section>
        <section className={panel}>
          <h2 className="mb-3 text-lg font-bold">خروجی برنامه</h2>
          <div dir="ltr" className="max-h-52 overflow-auto rounded-2xl bg-soft p-3 text-left font-mono text-xs leading-6">
            {s.printed.length === 0
              ? <p dir="rtl" className="text-center font-sans text-muted">با پایان اولین دور، خروجی اینجا چاپ می‌شود.</p>
              : s.printed.map((row, i) => <div key={i} className="whitespace-nowrap">[{row.join(', ')}]</div>)}
          </div>
        </section>
      </div>
    </div>
  );
}

export default function BubbleSortPage() {
  const [tab, setTab] = useState<keyof typeof tabs>('sim');
  const [text, setText] = useState(exampleInput.join(' '));
  const [values, setValues] = useState(exampleInput);
  const [improved, setImproved] = useState(false);
  const [error, setError] = useState('');
  const [run, setRun] = useState(0);

  const apply = (input: string) => {
    const result = parseInput(input);
    if (!result.ok) { setError(result.error); return; }
    setError('');
    setValues(result.values);
    setRun((r) => r + 1);
  };
  const submit = (e: FormEvent) => { e.preventDefault(); apply(text); };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black sm:text-5xl">مرتب‌سازی حبابی</h1>
          <p dir="ltr" className="text-right text-muted">(Bubble Sort)</p>
        </div>
        <div role="tablist" className="flex gap-1 rounded-full border border-line bg-panel p-1">
          {(Object.keys(tabs) as (keyof typeof tabs)[]).map((key) => (
            <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)}
              className={`rounded-full px-4 py-1.5 ${tab === key ? 'bg-brand font-bold text-bg' : 'hover:bg-soft'}`}>{tabs[key]}</button>
          ))}
        </div>
      </header>

      {tab === 'sim' && (
        <>
          <section className={`${panel} space-y-3`}>
            <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
              <label className="sr-only" htmlFor="numbers">داده‌ی ورودی</label>
              <input id="numbers" dir="ltr" value={text} onChange={(e) => setText(e.target.value)} aria-invalid={!!error}
                placeholder="5 3 1" className="min-w-0 flex-1 rounded-xl border border-line bg-bg px-4 py-2 text-left font-mono" />
              <button className="rounded-xl bg-brand px-6 py-2 font-bold text-bg">اجرا با این داده</button>
            </form>
            {error && <p role="alert" className="text-sm font-bold text-red-600 dark:text-red-400">⚠ {error}</p>}
            <div className="flex flex-wrap items-center gap-2">
              {presets.map((p) => (
                <button key={p.label} className={chip} onClick={() => { const v = p.make().join(' '); setText(v); apply(v); }}>{p.label}</button>
              ))}
              <div className="ms-auto flex gap-1 rounded-full bg-soft p-1" role="group" aria-label="نسخه‌ی الگوریتم">
                {[false, true].map((v) => (
                  <button key={String(v)} aria-pressed={improved === v} onClick={() => setImproved(v)}
                    className={`rounded-full px-4 py-1 text-sm ${improved === v ? 'bg-panel font-bold shadow' : ''}`}>
                    {v ? 'بهبودیافته' : 'ساده'}
                  </button>
                ))}
              </div>
            </div>
          </section>
          <Simulator key={`${run}-${improved}`} values={values} improved={improved} />
        </>
      )}

      {tab === 'lesson' && (
        <article className="mx-auto max-w-3xl">
          {lesson.map((part, i) => (
            <section key={part.title} className="relative border-s-2 border-line pb-8 ps-8 last:border-transparent">
              <span className="absolute -start-4 top-0 grid size-8 place-items-center rounded-full bg-brand font-bold text-bg">{fa(i + 1)}</span>
              <h2 className="text-xl font-bold">{part.title}</h2>
              <p className="mt-1 text-lg leading-9">{part.text}</p>
            </section>
          ))}
        </article>
      )}

      {tab === 'analysis' && (
        <article className={`${panel} mx-auto max-w-3xl space-y-5`}>
          <h2 className="text-2xl font-black">تحلیل مرتب‌سازی حبابی</h2>
          <CodeBlock code={analysisCode} />
          <div className="overflow-x-auto">
            <table className="w-full text-center">
              <thead className="text-muted">
                <tr className="border-b border-line"><th className="p-2">خط</th><th>هزینه</th><th>تعداد دفعات تکرار</th></tr>
              </thead>
              <tbody>
                {costRows.map((row) => (
                  <tr key={row.line} className="border-b border-line last:border-0">
                    <td className="p-2 font-mono" dir="ltr">{row.line}</td>
                    <td dir="ltr">O(1)</td>
                    <td>{row.atMost && 'حداکثر '}<bdi dir="ltr">{row.times}</bdi></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Formula tex={derivation} />
        </article>
      )}
    </div>
  );
}
