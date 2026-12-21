import { useCallback, useState } from 'react';
import { josephusSteps } from '../algorithms/josephus';
import CodeBlock from '../components/CodeBlock';
import StepLab from '../components/StepLab';
import Tabs from '../components/Tabs';
import { panel } from '../components/ui';
import { MAX_PEOPLE, MIN_PEOPLE, SLIDE_ORDER, SLIDE_PEOPLE, SLIDE_RING_PEOPLE, SLIDE_SURVIVOR, josephusCode, josephusLesson } from '../content/josephus';
import JosephusView from '../visualizers/JosephusView';

const fa = (n: number) => n.toLocaleString('fa-IR');
const presets = [
  { label: `مثال اسلاید (${fa(SLIDE_PEOPLE)} نفر)`, n: SLIDE_PEOPLE },
  { label: `دایره‌ی اسلاید (${fa(SLIDE_RING_PEOPLE)} نفر)`, n: SLIDE_RING_PEOPLE },
  { label: `${fa(2)} نفر`, n: 2 },
];

export default function JosephusPage() {
  const [text, setText] = useState(String(SLIDE_PEOPLE));
  const [n, setN] = useState(SLIDE_PEOPLE);
  const [error, setError] = useState('');
  const apply = (raw: string) => {
    setText(raw);
    const v = Number(raw.trim());
    if (!raw.trim() || !Number.isInteger(v) || v < MIN_PEOPLE || v > MAX_PEOPLE) return setError(`تعداد نفرات باید عدد صحیح بین ${fa(MIN_PEOPLE)} و ${fa(MAX_PEOPLE)} باشد.`);
    setError('');
    setN(v);
  };
  const build = useCallback(() => josephusSteps(n), [n]);
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-black sm:text-5xl">مسئله‌ی ژوزف</h1>
        <p dir="ltr" className="text-right text-muted">(Josephus Problem)</p>
      </header>
      <Tabs
        sim={<>
          <form className={panel} onSubmit={(e) => { e.preventDefault(); apply(text); }}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label htmlFor="people" className="font-bold">تعداد نفرات (n)</label>
              <input id="people" name="people" type="number" inputMode="numeric" min={MIN_PEOPLE} max={MAX_PEOPLE} dir="ltr" value={text} onChange={(e) => setText(e.target.value)}
                className="w-28 rounded-xl border border-line bg-bg px-4 py-2 font-mono" />
              <button className="rounded-xl bg-brand px-6 py-2 font-bold text-bg">اجرا</button>
            </div>
            <div className="flex flex-wrap gap-2 text-sm">
              {presets.map((p) => <button type="button" key={p.label} onClick={() => apply(String(p.n))} className="rounded-full border border-line px-3 py-1 hover:bg-soft">{p.label}</button>)}
            </div>
            {error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}
          </form>
          <StepLab key={n} build={build} View={JosephusView} code={josephusCode} codeNote={josephusLesson.codeNote} />
        </>}
        lesson={<>
          <section className={panel}>
            <h2 className="text-lg font-bold">مسئله‌ی ژوزف چیست؟</h2>
            {josephusLesson.intro.map((t) => <p key={t} className="border-s-4 border-brand ps-3 leading-8">{t}</p>)}
            <p className="text-sm text-muted">نتیجه‌ی مثال اسلاید: ترتیب حذف <bdi dir="ltr" className="font-mono">{SLIDE_ORDER.join(', ')}</bdi> و نفر باقی‌مانده <b>{fa(SLIDE_SURVIVOR)}</b>.</p>
          </section>
          <section className={panel}>
            <h2 className="text-lg font-bold">چطور حل می‌شود؟</h2>
            <ol className="list-decimal space-y-2 ps-5 leading-8">{josephusLesson.solve.map((t) => <li key={t}>{t}</li>)}</ol>
            <CodeBlock code={josephusCode} />
            <p className="text-xs text-muted">{josephusLesson.codeNote}</p>
          </section>
        </>}
      />
    </div>
  );
}
