import { useCallback, useState } from 'react';
import { josephusSteps } from '../algorithms/josephus';
import CodeBlock from '../components/CodeBlock';
import StepLab from '../components/StepLab';
import Tabs from '../components/Tabs';
import { panel } from '../components/ui';
import { MAX_K, MAX_PEOPLE, MIN_K, MIN_PEOPLE, SLIDE_K, SLIDE_PEOPLE, josephusCode, josephusLesson } from '../content/josephus';
import JosephusView from '../visualizers/JosephusView';

const fa = (n: number) => n.toLocaleString('fa-IR');
const presets = [
  { label: `مثال درس: ${fa(SLIDE_PEOPLE)} نفر، k = ${fa(SLIDE_K)}`, n: SLIDE_PEOPLE, k: SLIDE_K },
  { label: `${fa(8)} نفر، k = ${fa(2)}`, n: 8, k: 2 },
  { label: `${fa(7)} نفر، k = ${fa(3)}`, n: 7, k: 3 },
  { label: `${fa(10)} نفر، k = ${fa(1)}`, n: 10, k: 1 },
];
const field = 'w-24 rounded-xl border border-line bg-bg px-4 py-2 font-mono';

const parse = (raw: string, min: number, max: number) => {
  const v = Number(raw.trim());
  return raw.trim() && Number.isInteger(v) && v >= min && v <= max ? v : null;
};

export default function JosephusPage() {
  const [nText, setNText] = useState(String(SLIDE_PEOPLE));
  const [kText, setKText] = useState(String(SLIDE_K));
  const [run, setRun] = useState({ n: SLIDE_PEOPLE, k: SLIDE_K });
  const [error, setError] = useState('');
  const apply = (nRaw: string, kRaw: string) => {
    setNText(nRaw); setKText(kRaw);
    const n = parse(nRaw, MIN_PEOPLE, MAX_PEOPLE), k = parse(kRaw, MIN_K, MAX_K);
    if (n === null) return setError(`تعداد نفرات (n) باید عدد صحیح بین ${fa(MIN_PEOPLE)} و ${fa(MAX_PEOPLE)} باشد.`);
    if (k === null) return setError(`عدد k باید عدد صحیح بین ${fa(MIN_K)} و ${fa(MAX_K)} باشد.`);
    setError('');
    setRun({ n, k });
  };
  const build = useCallback(() => josephusSteps(run.n, run.k), [run]);
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-black sm:text-5xl">مسئله‌ی ژوزف</h1>
        <p dir="ltr" className="text-right text-muted">(Josephus Problem)</p>
      </header>
      <Tabs
        sim={<>
          <form className={panel} onSubmit={(e) => { e.preventDefault(); apply(nText, kText); }}>
            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor="people" className="font-bold">تعداد نفرات (n)</label>
              <input id="people" name="people" type="number" inputMode="numeric" min={MIN_PEOPLE} max={MAX_PEOPLE} dir="ltr" value={nText} onChange={(e) => setNText(e.target.value)} className={field} />
              <label htmlFor="step" className="font-bold">هر نفرِ چندم بیرون برود (k)</label>
              <input id="step" name="step" type="number" inputMode="numeric" min={MIN_K} max={MAX_K} dir="ltr" value={kText} onChange={(e) => setKText(e.target.value)} className={field} />
              <button className="rounded-xl bg-brand px-6 py-2 font-bold text-bg">اجرا</button>
            </div>
            <div className="flex flex-wrap gap-2 text-sm">
              {presets.map((p) => <button type="button" key={p.label} onClick={() => apply(String(p.n), String(p.k))} className="rounded-full border border-line px-3 py-1 hover:bg-soft">{p.label}</button>)}
            </div>
            {error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}
          </form>
          <StepLab key={`${run.n}-${run.k}`} build={build} View={JosephusView} code={josephusCode} />
        </>}
        lesson={<>
          <section className={panel}>
            <h2 className="text-lg font-bold">مسئله‌ی ژوزف چیست؟</h2>
            {josephusLesson.what.map((t) => <p key={t} className="leading-8">{t}</p>)}
          </section>
          <section className={panel}>
            <h2 className="text-lg font-bold">چطور حل می‌شود؟</h2>
            <ol className="list-decimal space-y-2 ps-5 leading-8">{josephusLesson.how.map((t) => <li key={t}>{t}</li>)}</ol>
            <CodeBlock code={josephusCode} />
          </section>
        </>}
      />
    </div>
  );
}
