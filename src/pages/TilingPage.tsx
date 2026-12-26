import { useCallback, useState, type MouseEvent, type ReactNode } from 'react';
import { tilingSteps } from '../algorithms/tiling';
import { tilingCue } from '../audio/cues';
import CodeBlock from '../components/CodeBlock';
import Formula from '../components/Formula';
import StepLab from '../components/StepLab';
import Tabs from '../components/Tabs';
import { panel } from '../components/ui';
import { tilingCode, tilingSizes } from '../content/tiling';
import { bidi } from '../text/bidi';
import TilingView from '../visualizers/TilingView';

const fa = (n: number) => n.toLocaleString('fa-IR');
const field = 'w-20 rounded-xl border border-line bg-bg px-3 py-2 text-center font-mono';
const H = ({ t, children }: { t: string; children: ReactNode }) => (
  <section className={panel}><h2 className="text-xl font-bold">{t}</h2><div className="space-y-3 leading-8">{children}</div></section>
);
const P = ({ t }: { t: string }) => <p>{bidi(t)}</p>;

export default function TilingPage() {
  const [run, setRun] = useState({ size: 8, r: 2, c: 3 });
  const [row, setRow] = useState('3');
  const [col, setCol] = useState('4');
  const [error, setError] = useState('');
  const load = (size: number, r: number, c: number) => { setRun({ size, r, c }); setRow(String(r + 1)); setCol(String(c + 1)); setError(''); };
  const random = (size: number) => load(size, Math.floor(Math.random() * size), Math.floor(Math.random() * size));
  const apply = () => {
    const r = Number(row), c = Number(col);
    if (![r, c].every((v) => Number.isInteger(v) && v >= 1 && v <= run.size)) return setError(`سطر و ستون باید بین ۱ و ${fa(run.size)} باشند.`);
    load(run.size, r - 1, c - 1);
  };
  const pick = (e: MouseEvent) => {
    const cell = (e.target as Element).closest('[data-cell]')?.getAttribute('data-cell');
    if (!cell) return;
    const [r, c] = cell.split(',').map(Number) as [number, number];
    load(run.size, r, c);
  };
  const build = useCallback(() => tilingSteps(run.size, run.r, run.c), [run]);
  const code = tilingCode(run.size, run.r, run.c);
  return (
    <div className="space-y-5">
      <header><h1 className="text-3xl font-black sm:text-5xl">کاشی‌کاری</h1><p dir="ltr" className="text-right text-muted">(Tiling with L-Trominoes)</p></header>
      <Tabs
        sim={<>
          <form className={panel} onSubmit={(e) => { e.preventDefault(); apply(); }}>
            <div role="group" aria-label="اندازه‌ی صفحه" className="flex flex-wrap items-center gap-2 text-sm">
              <b>اندازه‌ی صفحه</b>
              {tilingSizes.map((n) => <button type="button" key={n} aria-pressed={run.size === n} onClick={() => random(n)} className={`rounded-full border border-line px-4 py-1 ${run.size === n ? 'bg-brand font-bold text-bg' : 'hover:bg-soft'}`}>{`${fa(n)}×${fa(n)}`}</button>)}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor="tile-row" className="font-bold">خانه‌ی خالی: سطر</label>
              <input id="tile-row" type="number" inputMode="numeric" min={1} max={run.size} value={row} onChange={(e) => setRow(e.target.value)} className={field} />
              <label htmlFor="tile-col" className="font-bold">ستون</label>
              <input id="tile-col" type="number" inputMode="numeric" min={1} max={run.size} value={col} onChange={(e) => setCol(e.target.value)} className={field} />
              <button className="rounded-xl bg-brand px-6 py-2 font-bold text-bg">اجرا</button>
              <button type="button" onClick={() => random(run.size)} className="rounded-full border border-line px-4 py-2 hover:bg-soft">خانه‌ی تصادفی</button>
            </div>
            {error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}
          </form>
          <div onClick={pick}>
            <StepLab key={`${run.size}-${run.r}-${run.c}`} build={build} View={TilingView} code={code} cue={tilingCue} />
          </div>
        </>}
        lesson={<>
          <H t="مسئله">
            <P t="یک صفحه‌ی شطرنجی 2ᵏ×2ᵏ داریم که یکی از خانه‌هایش خالی است (مثلاً برای ستون ساختمان). می‌خواهیم بقیه‌ی خانه‌ها را کامل با کاشی‌های L شکل سه‌خانه‌ای بپوشانیم؛ بدون هم‌پوشانی و بدون بریدن کاشی." />
          </H>
          <H t="ایده‌ی تقسیم و حل">
            <P t="صفحه را به چهار ربع تقسیم می‌کنیم. خانه‌ی خالی فقط در یکی از ربع‌هاست، پس آن ربع شبیه مسئله‌ی اصلی است ولی سه ربع دیگر نه." />
            <P t="ترفند: یک کاشی L را وسط صفحه طوری می‌گذاریم که هر کدام از سه ربعِ دیگر دقیقاً یک خانه‌ی پر داشته باشند. حالا هر چهار ربع «صفحه‌ای با یک خانه‌ی خالی» هستند و می‌توانیم همین کار را بازگشتی تکرار کنیم." />
            <P t="وقتی اندازه به 1×1 برسد، همان یک خانه، خانه‌ی خالی است و کاری نمانده. این همان اثبات استقرایی هم هست: اگر برای اندازه‌ی 2ᵏ⁻¹ بشود، برای 2ᵏ هم می‌شود." />
            <CodeBlock code={code} />
          </H>
        </>}
        analysis={<>
          <H t="تعداد کاشی‌ها">
            <P t="صفحه n² خانه دارد و هر کاشی 3 خانه را می‌پوشاند، پس دقیقاً (n² − 1)/3 کاشی لازم است. برای n توانی از 2، عدد n² − 1 همیشه بر 3 بخش‌پذیر است." />
          </H>
          <H t="زمان">
            <Formula tex="T(n)=4\,T(n/2)+\Theta(1)" />
            <P t="در قضیه‌ی اصلی a = 4 و b = 2 است و n^(log₂4) = n²، پس T(n) = Θ(n²). از این بهتر نمی‌شود، چون خود جواب Θ(n²) خانه دارد که باید پر شوند." />
            <P t="حافظه‌ی اضافی فقط پشته‌ی بازگشت است که عمق آن log₂n است." />
          </H>
          <H t="محدودیت‌ها">
            <P t="این روش برای صفحه‌هایی است که ضلعشان توانی از 2 است، چون در هر مرحله باید بتوانیم ضلع را دقیقاً نصف کنیم." />
          </H>
        </>}
      />
    </div>
  );
}
