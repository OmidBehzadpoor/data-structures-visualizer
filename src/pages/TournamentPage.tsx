import { tournamentCue } from '../audio/cues';
import { useCallback, useState, type ReactNode } from 'react';
import { tournamentCode, tournamentSteps, type TournamentState } from '../algorithms/tournament';
import type { Step } from '../algorithms/types';
import Formula from '../components/Formula';
import StepLab from '../components/StepLab';
import Tabs from '../components/Tabs';
import { panel } from '../components/ui';
import { bidi } from '../text/bidi';

const fa = (n: number) => n.toLocaleString('fa-IR');

function View({ step }: { step: Step<TournamentState> }) {
  const { t, fresh } = step.state;
  const n = t.length, w = 36, h = 28;
  return (
    <div dir="ltr" className="overflow-x-auto">
    <svg direction="ltr" viewBox={`0 0 ${50 + (n - 1) * w} ${30 + n * h}`} className="mx-auto w-full" style={{ maxWidth: 80 + n * 60, minWidth: (n - 1) * 30 + 40 }} role="img"
      aria-label={`جدول مسابقه‌ی ${fa(n)} بازیکن در ${fa(n - 1)} روز`}>
      {t[0]!.map((_, d) => <text key={d} x={50 + d * w + w / 2} y="18" textAnchor="middle" fontSize="11" className="fill-st2">D{d + 1}</text>)}
      {t.map((row, i) => (
        <g key={i} transform={`translate(0 ${28 + i * h})`}>
          <text x="40" y="18" textAnchor="end" fontSize="12" fontWeight="bold" className="fill-st2">P{i + 1}</text>
          {row.map((v, d) => {
            const hot = fresh.includes(`${i},${d}`);
            return (
              <g key={d}>
                <rect x={50 + d * w} width={w - 2} height={h - 2} rx="4" fill={hot ? '#ffc247' : v === null ? '#6f86ff22' : '#6f86ff'} />
                {v !== null && <text x={50 + d * w + w / 2 - 1} y="17" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#0d1436">{v + 1}</text>}
              </g>
            );
          })}
        </g>
      ))}
    </svg>
    </div>
  );
}

const H = ({ t, children }: { t: string; children: ReactNode }) => (
  <section className={panel}><h2 className="text-xl font-bold">{t}</h2><div className="space-y-3 leading-8">{children}</div></section>
);
const P = ({ t }: { t: string }) => <p>{bidi(t)}</p>;

export default function TournamentPage() {
  const [n, setN] = useState(8);
  const build = useCallback(() => tournamentSteps(n), [n]);
  return (
    <div className="space-y-5">
      <header><h1 className="text-3xl font-black sm:text-5xl">زمان‌بندی تورنمنت</h1><p dir="ltr" className="text-right text-muted">(Tournament Scheduling)</p></header>
      <Tabs
        sim={<>
          <div className={panel}>
            <div role="group" aria-label="تعداد بازیکن‌ها" className="flex flex-wrap items-center gap-2">
              <b>تعداد بازیکن‌ها</b>
              {[2, 4, 8, 16].map((v) => <button key={v} aria-pressed={n === v} onClick={() => setN(v)} className={`rounded-full border border-line px-4 py-1 ${n === v ? 'bg-brand font-bold text-bg' : 'hover:bg-soft'}`}>{fa(v)}</button>)}
            </div>
            <p className="text-sm">{bidi('سطر: بازیکن · ستون: روز · عدد هر خانه: شماره‌ی حریف · زرد: خانه‌های همین مرحله')}</p>
          </div>
          <StepLab key={n} build={build} View={View} code={tournamentCode} cue={tournamentCue} codeHelp="خط روشن‌شده مرحله‌ی فعلی را نشان می‌دهد. در کد بازیکن‌ها از صفر شماره‌گذاری می‌شوند." />
        </>}
        lesson={<>
          <H t="مسئله">
            <P t="n بازیکن (n توانی از 2) در یک دوره‌ی رفت (هر دو نفر یک بار) شرکت می‌کنند. هر بازیکن هر روز دقیقاً یک بازی دارد. می‌خواهیم برنامه‌ای با n−1 روز بسازیم." />
            <P t="کمتر از n−1 روز ممکن نیست، چون هر بازیکن n−1 حریف دارد و روزی یک بازی." />
          </H>
          <H t="تقسیم و حل">
            <P t="تقسیم: بازیکن‌ها را دو گروه n/2 نفره کنید." />
            <P t="حل: برنامه‌ی درون هر گروه را بازگشتی بسازید. دو گروه هم‌زمان بازی می‌کنند، پس n/2 − 1 روز اول پر می‌شود." />
            <P t="ترکیب: در n/2 روز باقی‌مانده هر نفر گروه اول با هر نفر گروه دوم یک بار بازی می‌کند. در روز d (از 0)، بازیکن i گروه اول با بازیکن (i + d) mod (n/2) گروه دوم روبه‌رو می‌شود. برای d ثابت، این یک تناظر یک‌به‌یک است، پس کسی دو بازی ندارد؛ و با تغییر d همه‌ی زوج‌ها دقیقاً یک بار ساخته می‌شوند." />
          </H>
          <H t="اگر n توانی از 2 نباشد؟">
            <P t="این ساخت فقط برای توان‌های 2 است. برای n دلخواه «روش دایره‌ای» به کار می‌رود: یک نفر ثابت می‌ماند و بقیه هر روز یک خانه می‌چرخند. اگر n فرد باشد، یک بازیکن خیالی اضافه می‌کنیم و حریف او آن روز استراحت می‌کند." />
          </H>
        </>}
        analysis={<>
          <H t="زمان">
            <P t="ساختن جدول ترکیب دو گروه Θ(n²) کار دارد و در کد فقط یک بار بازگشت انجام می‌شود، چون نیمه‌ی دوم از روی نیمه‌ی اول کپی می‌شود:" />
            <Formula tex="T(n)=T(n/2)+\Theta(n^2),\qquad T(1)=\Theta(1)" />
            <P t="در قضیه‌ی اصلی a = 1 و b = 2 است و f(n) = n² از n⁰ سریع‌تر رشد می‌کند (حالت سوم؛ شرط نظم هم برقرار است)، پس:" />
            <Formula tex="T(n)=\Theta(n^2)" />
            <P t="خروجی خودش n(n−1) خانه دارد، پس الگوریتمی سریع‌تر از این ممکن نیست." />
          </H>
          <H t="تعداد بازی‌ها و حافظه">
            <Formula tex="\binom{n}{2}=\frac{n(n-1)}{2}" />
            <P t="هر روز n/2 بازی در n−1 روز. حافظه‌ی جدول Θ(n²) و عمق بازگشت Θ(log n) است." />
          </H>
        </>}
      />
    </div>
  );
}
