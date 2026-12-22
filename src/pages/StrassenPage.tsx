import { useCallback, useState } from 'react';
import { strassenSteps, type Mat } from '../algorithms/strassen';
import { strassenCue } from '../audio/cues';
import Formula from '../components/Formula';
import StepLab from '../components/StepLab';
import Tabs from '../components/Tabs';
import { panel } from '../components/ui';
import { MAX_CELL, cTex, classicTex, mTex, strassenLesson, strassenPresets, strassenSizes, strassenTex } from '../content/strassen';
import StrassenView from '../visualizers/StrassenView';

type Grid = string[][];
const fa = (n: number) => n.toLocaleString('fa-IR');
const toGrid = (m: Mat): Grid => m.map((r) => r.map(String));
const randomMat = (n: number): Mat => Array.from({ length: n }, () => Array.from({ length: n }, () => Math.floor(Math.random() * 15) - 5));
const parseGrid = (g: Grid): Mat | null => {
  const out = g.map((r) => r.map((t) => (/^-?\d+$/.test(t.trim().replace(/−/g, '-')) ? Number(t.trim().replace(/−/g, '-')) : NaN)));
  return out.every((r) => r.every((v) => Number.isInteger(v) && Math.abs(v) <= MAX_CELL)) ? out : null;
};

function MatrixInput({ name, grid, onChange }: { name: string; grid: Grid; onChange: (r: number, c: number, v: string) => void }) {
  return (
    <fieldset className="space-y-1">
      <legend className="font-bold">{name}</legend>
      <div dir="ltr" className="grid gap-1" style={{ gridTemplateColumns: `repeat(${grid.length}, 3.5rem)` }}>
        {grid.map((row, r) => row.map((v, c) => (
          <input key={`${r}-${c}`} aria-label={`${name} سطر ${fa(r + 1)} ستون ${fa(c + 1)}`} inputMode="numeric" value={v} onChange={(e) => onChange(r, c, e.target.value)}
            className="w-14 rounded-lg border border-line bg-bg px-2 py-1 text-center font-mono" />
        )))}
      </div>
    </fieldset>
  );
}

export default function StrassenPage() {
  const [n, setN] = useState<number>(2);
  const [a, setA] = useState<Grid>(toGrid(strassenPresets[2]!.A));
  const [b, setB] = useState<Grid>(toGrid(strassenPresets[2]!.B));
  const [run, setRun] = useState<{ A: Mat; B: Mat }>(strassenPresets[2]!);
  const [error, setError] = useState('');
  const load = (size: number, A: Mat, B: Mat) => { setN(size); setA(toGrid(A)); setB(toGrid(B)); setError(''); setRun({ A, B }); };
  const edit = (set: (f: (g: Grid) => Grid) => void) => (r: number, c: number, v: string) => set((g) => g.map((row, i) => (i === r ? row.map((x, j) => (j === c ? v : x)) : row)));
  const apply = () => {
    const A = parseGrid(a), B = parseGrid(b);
    if (!A || !B) return setError(`همه‌ی خانه‌ها باید عدد صحیح بین ${fa(-MAX_CELL)} و ${fa(MAX_CELL)} باشند.`);
    setError('');
    setRun({ A, B });
  };
  const build = useCallback(() => strassenSteps(run.A, run.B), [run]);
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-black sm:text-5xl">ضرب ماتریس و الگوریتم استراسن</h1>
        <p dir="ltr" className="text-right text-muted">(Matrix Multiplication &amp; Strassen&rsquo;s Algorithm)</p>
      </header>
      <Tabs
        sim={<>
          <form className={panel} onSubmit={(e) => { e.preventDefault(); apply(); }}>
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="اندازه‌ی ماتریس">
              <span className="font-bold">اندازه‌ی ماتریس (n)</span>
              {strassenSizes.map((k) => (
                <button type="button" key={k} aria-pressed={n === k} onClick={() => load(k, strassenPresets[k]!.A, strassenPresets[k]!.B)}
                  className={`rounded-full border border-line px-4 py-1 ${n === k ? 'bg-brand font-bold text-bg' : 'hover:bg-soft'}`}>{`${fa(k)}×${fa(k)}`}</button>
              ))}
            </div>
            <div className="flex flex-wrap gap-6">
              <MatrixInput name="A" grid={a} onChange={edit(setA)} />
              <MatrixInput name="B" grid={b} onChange={edit(setB)} />
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="rounded-xl bg-brand px-6 py-2 font-bold text-bg">اجرا</button>
              <button type="button" onClick={() => load(n, strassenPresets[n]!.A, strassenPresets[n]!.B)} className="rounded-full border border-line px-4 py-2 hover:bg-soft">مثال آماده</button>
              <button type="button" onClick={() => load(n, randomMat(n), randomMat(n))} className="rounded-full border border-line px-4 py-2 hover:bg-soft">عددهای تصادفی</button>
            </div>
            {error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}
          </form>
          <StepLab key={JSON.stringify(run)} build={build} View={StrassenView} cue={strassenCue} />
        </>}
        lesson={<>
          <section className={panel}>
            <h2 className="text-lg font-bold">راه بدیهی</h2>
            {strassenLesson.classic.map((t) => <p key={t} className="leading-8">{t}</p>)}
          </section>
          <section className={panel}>
            <h2 className="text-lg font-bold">تقسیم و حل با هشت ضرب</h2>
            {strassenLesson.dc.map((t) => <p key={t} className="leading-8">{t}</p>)}
            <Formula tex={classicTex} />
          </section>
          <section className={panel}>
            <h2 className="text-lg font-bold">الگوریتم استراسن با هفت ضرب</h2>
            {strassenLesson.strassen.slice(0, 3).map((t) => <p key={t} className="leading-8">{t}</p>)}
            <div className="grid gap-x-6 sm:grid-cols-2">
              <div>{mTex.map((t) => <Formula key={t} tex={t} />)}</div>
              <div>{cTex.map((t) => <Formula key={t} tex={t} />)}</div>
            </div>
            {strassenLesson.strassen.slice(3).map((t) => <p key={t} className="leading-8">{t}</p>)}
            <Formula tex={strassenTex} />
          </section>
        </>}
      />
    </div>
  );
}
