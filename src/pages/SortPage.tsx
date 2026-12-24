import { bidi } from '../text/bidi';
import Heading from '../components/Help';
import Tabs from '../components/Tabs';
import { useMemo, useState } from 'react';
import { parseInput } from '../algorithms/parseInput';
import CodeBlock from '../components/CodeBlock';
import Formula from '../components/Formula';
import { sorts, withInput, type SortKey } from '../content/sorts';
import Player from '../player/Player';
import { usePlayer } from '../player/usePlayer';
import { sortCue } from '../audio/cues';
import { useStepSound } from '../audio/useStepSound';
import ArrayBars from '../visualizers/ArrayBars';
import { barsFrame } from '../gif/frames';

const panel = 'min-w-0 space-y-3 rounded-3xl border border-line bg-panel p-4 sm:p-6';

function Simulator({ kind, values }: { kind: SortKey; values: number[] }) {
  const { run, code } = sorts[kind];
  const steps = useMemo(() => run(values), [run, values]);
  const player = usePlayer(steps.length);
  useStepSound(player.index, steps, sortCue);
  const step = steps[player.index]!;
  const s = step.state;
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <section className={panel} aria-label="شبیه‌ساز">
      <Heading title="شبیه‌ساز" help="ستون‌ها مقدارها را نشان می‌دهند. زرد (؟): دو عنصر در حال مقایسه، صورتی (⇄): جابه‌جایی یا انتقال، سبز (✓): جای نهایی. شمارنده‌ها تعداد مقایسه و جابه‌جایی تا این مرحله‌اند." />
        <div className="stage rounded-2xl p-3 text-st2">
          <p className="flex flex-wrap gap-x-6 text-sm">{s.stats.map(([label, v]) => <span key={label}>{label}: <b className="text-xl">{v.toLocaleString('fa-IR')}</b></span>)}</p>
          <ArrayBars items={s.items} highlight={step.highlight} swapping={s.moving} sorted={s.sorted} />
          {s.count && (
            <div dir="ltr" className="overflow-x-auto">
              <p className="text-xs">Count</p>
              <div className="flex w-max gap-1">
                {s.count.map((c, i) => <div key={i} className="min-w-8 rounded-lg bg-st-chip text-center"><b>{c}</b><div className="border-t border-st-dash text-xs">{i}</div></div>)}
              </div>
            </div>
          )}
          <p className="mt-2 text-center text-xs">زرد (؟): در حال بررسی · صورتی (⇄): در حال انتقال · سبز (✓): در جای نهایی</p>
        </div>
        <p aria-live={player.playing ? 'off' : 'polite'} className="rounded-2xl bg-soft p-3 text-center text-lg">{bidi(step.message)}</p>
        <Player player={player} gif={(i) => { const t = steps[i]!; return barsFrame(t.state.items, t.highlight, t.state.moving, t.state.sorted, t.message); }} />
      </section>
      <section className={panel}>
        <CodeBlock code={withInput(code, values)} activeLine={step.codeLine} />
        <p className="text-xs text-muted">خط اول کد همیشه همان داده‌ی ورودی شماست.</p>
        {s.printed.length > 0 && <div dir="ltr" className="max-h-52 overflow-auto rounded-2xl bg-soft p-3 text-left font-mono text-xs">{s.printed.map((r, i) => <div key={i} className="whitespace-nowrap">{r}</div>)}</div>}
      </section>
    </div>
  );
}

export default function SortPage({ kind }: { kind: SortKey }) {
  const sort = sorts[kind];
  const [text, setText] = useState(sort.example.join(' '));
  const [values, setValues] = useState(sort.example);
  const [error, setError] = useState('');
  const [runId, setRunId] = useState(0);

  const apply = (input: string) => {
    setText(input);
    const r = parseInput(input);
    if (!r.ok) return setError(r.error);
    if (kind === 'counting' && r.values.some((v) => v < 0 || v > 30))
      return setError('برای مرتب‌سازی شمارشی عددهای بین ۰ تا ۳۰ وارد کنید.');
    setError('');
    setValues(r.values);
    setRunId((n) => n + 1);
  };
  const split = { counting: sort.lesson.length, insertion: 2, selection: 1 }[kind];
  const sortedExample = [...sort.example].sort((a, b) => a - b);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-black sm:text-5xl">{sort.title}</h1>
        <p dir="ltr" className="text-right text-muted">({sort.en})</p>
      </header>
      <Tabs
        sim={<>
      <form className={panel} onSubmit={(e) => { e.preventDefault(); apply(text); }}>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input aria-label="داده‌ی ورودی" dir="ltr" value={text} onChange={(e) => setText(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-line bg-bg px-4 py-2 font-mono" />
          <button className="rounded-xl bg-brand px-6 py-2 font-bold text-bg">اجرا با این داده</button>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          {([['مثال درس', sort.example], ['مرتب', sortedExample], ['وارونه', [...sortedExample].reverse()]] as const).map(([label, v]) => (
            <button type="button" key={label} onClick={() => apply(v.join(' '))} className="rounded-full border border-line px-3 py-1 hover:bg-soft">{label}</button>
          ))}
        </div>
        {error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}
      </form>
      <Simulator key={runId} kind={kind} values={values} />
        </>}
        lesson={<section className={panel}>
          {sort.lesson.slice(0, split).map((t) => <p key={t} className="border-s-4 border-brand ps-3 leading-8">{t}</p>)}
          {sort.pseudo && <CodeBlock code={sort.pseudo} />}
        </section>}
        analysis={(split < sort.lesson.length && kind !== 'counting') && <section className={panel}>
          {sort.lesson.slice(split).map((t) => <p key={t} className="border-s-4 border-brand ps-3 leading-8">{t}</p>)}
          {sort.formula && <Formula tex={sort.formula} />}
        </section>}
      />
    </div>
  );
}
