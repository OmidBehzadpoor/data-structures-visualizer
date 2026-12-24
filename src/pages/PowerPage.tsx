import { bidi } from '../text/bidi';
import { useCallback, useState } from 'react';
import { powerSteps } from '../algorithms/power';
import { powCue } from '../audio/cues';
import Formula from '../components/Formula';
import StepLab from '../components/StepLab';
import Tabs from '../components/Tabs';
import { panel } from '../components/ui';
import { MAX_N, MAX_X, powerFormula, powerLesson, powerPresets } from '../content/power';
import PowerView from '../visualizers/PowerView';

const fa = (n: number) => n.toLocaleString('fa-IR');
const field = 'w-24 rounded-xl border border-line bg-bg px-4 py-2 font-mono';
const parse = (raw: string, min: number, max: number) => {
  const v = Number(raw.trim().replace(/−/g, '-'));
  return raw.trim() && Number.isInteger(v) && v >= min && v <= max ? v : null;
};

export default function PowerPage() {
  const [xText, setXText] = useState('2');
  const [nText, setNText] = useState('8');
  const [run, setRun] = useState({ x: 2, n: 8 });
  const [error, setError] = useState('');
  const apply = (xRaw: string, nRaw: string) => {
    setXText(xRaw); setNText(nRaw);
    const x = parse(xRaw, -MAX_X, MAX_X), n = parse(nRaw, 0, MAX_N);
    if (x === null) return setError(`x باید عدد صحیح بین ${fa(-MAX_X)} و ${fa(MAX_X)} باشد.`);
    if (n === null) return setError(`n باید عدد صحیح بین ${fa(0)} و ${fa(MAX_N)} باشد.`);
    setError('');
    setRun({ x, n });
  };
  const build = useCallback(() => powerSteps(run.x, run.n), [run]);
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-black sm:text-5xl">مسئله‌ی توان</h1>
        <p dir="ltr" className="text-right text-muted">(Power Problem)</p>
      </header>
      <Tabs
        sim={<>
          <form className={panel} onSubmit={(e) => { e.preventDefault(); apply(xText, nText); }}>
            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor="pow-x" className="font-bold">x</label>
              <input id="pow-x" name="pow-x" type="number" inputMode="numeric" min={-MAX_X} max={MAX_X} dir="ltr" value={xText} onChange={(e) => setXText(e.target.value)} className={field} />
              <label htmlFor="pow-n" className="font-bold">n (توان)</label>
              <input id="pow-n" name="pow-n" type="number" inputMode="numeric" min={0} max={MAX_N} dir="ltr" value={nText} onChange={(e) => setNText(e.target.value)} className={field} />
              <button className="rounded-xl bg-brand px-6 py-2 font-bold text-bg">اجرا</button>
            </div>
            <div className="flex flex-wrap gap-2 text-sm">
              {powerPresets.map((p) => <button type="button" key={p.label} onClick={() => apply(String(p.x), String(p.n))} className="rounded-full border border-line px-3 py-1 hover:bg-soft">{p.label}</button>)}
            </div>
            {error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}
          </form>
          <section className={panel}>
            <h2 className="font-bold">رابطه‌ی تقسیم و حل</h2>
            <Formula tex={powerFormula} />
          </section>
          <StepLab key={`${run.x}-${run.n}`} build={build} View={PowerView} cue={powCue} />
        </>}
        lesson={<>
          <section className={panel}>
            <h2 className="text-lg font-bold">مسئله و راه اول</h2>
            {powerLesson.problem.map((t) => <p key={t} className="leading-8">{bidi(t)}</p>)}
          </section>
          <section className={panel}>
            <h2 className="text-lg font-bold">راه تقسیم و حل</h2>
            {powerLesson.dc.map((t) => <p key={t} className="leading-8">{bidi(t)}</p>)}
            <Formula tex={powerFormula} />
          </section>
        </>}
      />
    </div>
  );
}
