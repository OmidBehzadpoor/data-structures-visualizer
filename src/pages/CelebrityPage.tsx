import { useCallback, useState, type ReactNode } from 'react';
import { celebrityCode, celebritySteps, type CelebrityState } from '../algorithms/celebrity';
import type { Step } from '../algorithms/types';
import Formula from '../components/Formula';
import StepLab from '../components/StepLab';
import Tabs from '../components/Tabs';
import { panel } from '../components/ui';
import { bidi } from '../text/bidi';

const fa = (n: number) => n.toLocaleString('fa-IR');
const pill = 'rounded-full border border-line px-4 py-1 hover:bg-soft';

/** جدول تصادفی؛ اگر star باشد یک آدم مشهور دارد */
function make(n: number, star: boolean) {
  const m = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i !== j && Math.random() < 0.5));
  if (star) {
    const c = Math.floor(Math.random() * n);
    for (let i = 0; i < n; i++) if (i !== c) { m[i]![c] = true; m[c]![i] = false; }
  }
  return m;
}

function View({ step }: { step: Step<CelebrityState> }) {
  const { m, stack, ask, cand, questions, result } = step.state;
  const n = m.length, size = 34, left = 150, top = 34;
  return (
    <svg direction="ltr" viewBox={`0 0 ${left + n * size + 20} ${top + n * size + 30}`} className="mx-auto w-full max-w-xl" role="img"
      aria-label={`جدول آشنایی ${fa(n)} نفر؛ ${fa(questions)} سؤال پرسیده شده`}>
      <text x="40" y="20" textAnchor="middle" fontSize="15" fontWeight="bold" className="fill-st1">پشته</text>
      {stack.map((v, i) => (
        <g key={v} transform={`translate(15 ${top + (n - 1 - i) * size})`}>
          <rect width="50" height={size - 4} rx="6" fill="#6f86ff" />
          <text x="25" y="20" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#0d1436">P{v}</text>
        </g>
      ))}
      {cand !== null && (
        <text x="40" y={top + n * size + 18} textAnchor="middle" fontSize="13" fontWeight="bold" className="fill-st2">
          <tspan>P{cand}</tspan> <tspan>{result === null ? 'رد شد ✗' : result === undefined ? 'نامزد' : 'مشهور ★'}</tspan>
        </text>
      )}
      {m.map((row, a) => (
        <g key={a}>
          <text x={left - 8} y={top + a * size + 21} textAnchor="end" fontSize="12" className="fill-st2">P{a}</text>
          <text x={left + a * size + size / 2} y={top - 8} textAnchor="middle" fontSize="12" className="fill-st2">P{a}</text>
          {row.map((v, b) => {
            const hot = ask?.[0] === a && ask[1] === b;
            return (
              <g key={b}>
                <rect x={left + b * size} y={top + a * size} width={size - 2} height={size - 2} rx="4"
                  fill={hot ? '#ffc247' : a === b ? '#8a8fa833' : v ? '#35d6a4' : '#6f86ff22'} />
                <text x={left + b * size + 16} y={top + a * size + 21} textAnchor="middle" fontSize="13" fontWeight="bold"
                  fill={v || hot ? '#0d1436' : undefined} className={v || hot ? '' : 'fill-st2'}>{a === b ? '' : v ? 1 : 0}</text>
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}

const H = ({ t, children }: { t: string; children: ReactNode }) => (
  <section className={panel}><h2 className="text-xl font-bold">{t}</h2><div className="space-y-3 leading-8">{children}</div></section>
);
const P = ({ t }: { t: string }) => <p>{bidi(t)}</p>;

// P2 مشهور است
const example = [[0, 1, 1, 0, 1], [1, 0, 1, 0, 0], [0, 0, 0, 0, 0], [0, 1, 1, 0, 1], [1, 0, 1, 1, 0]].map((r) => r.map(Boolean));

export default function CelebrityPage() {
  const [m, setM] = useState(example);
  const build = useCallback(() => celebritySteps(m), [m]);
  const n = m.length;
  const toggle = (a: number, b: number) => setM(m.map((r, i) => r.map((v, j) => (i === a && j === b ? !v : v))));
  return (
    <div className="space-y-5">
      <header><h1 className="text-3xl font-black sm:text-5xl">مسئله‌ی آدم مشهور</h1><p dir="ltr" className="text-right text-muted">(The Celebrity Problem)</p></header>
      <Tabs
        sim={<>
          <div className={panel}>
            <div role="group" aria-label="تعداد افراد" className="flex flex-wrap items-center gap-2">
              <b>تعداد افراد</b>
              {[4, 5, 6, 8].map((v) => <button key={v} aria-pressed={n === v} onClick={() => setM(make(v, true))} className={`${pill} ${n === v ? 'bg-brand font-bold text-bg' : ''}`}>{fa(v)}</button>)}
              <button onClick={() => setM(make(n, true))} className={pill}>با آدم مشهور</button>
              <button onClick={() => setM(make(n, false))} className={pill}>کاملاً تصادفی</button>
              <button onClick={() => setM(example)} className={pill}>نمونه</button>
            </div>
            <details>
              <summary className="cursor-pointer font-bold">تغییر دستی جدول</summary>
              <P t="خانه‌ی سطر a و ستون b روشن است اگر a شخص b را بشناسد. برای تغییر، روی آن بزنید." />
              <div dir="ltr" className="overflow-x-auto">
                <div className="grid w-max gap-1" style={{ gridTemplateColumns: `repeat(${n}, 2.5rem)` }}>
                  {m.flatMap((r, a) => r.map((v, b) => (
                    <button key={`${a}-${b}`} disabled={a === b} aria-pressed={v} aria-label={`P${a} P${b}`} onClick={() => toggle(a, b)}
                      className={`size-10 rounded-lg border border-line font-mono disabled:opacity-20 ${v ? 'bg-brand font-bold text-bg' : ''}`}>{a === b ? '' : v ? 1 : 0}</button>
                  )))}
                </div>
              </div>
            </details>
          </div>
          <StepLab key={JSON.stringify(m)} build={build} View={View} code={celebrityCode} codeHelp="خط روشن‌شده مرحله‌ی فعلی را نشان می‌دهد." />
        </>}
        lesson={<>
          <H t="مسئله">
            <P t="در یک مهمانی n نفر هستند. «آدم مشهور» کسی است که همه او را می‌شناسند ولی او هیچ‌کس را نمی‌شناسد. تنها کار مجاز، پرسیدنِ knows(a, b) است: آیا a شخص b را می‌شناسد؟ می‌خواهیم با کمترین سؤال، مشهور را پیدا کنیم یا بفهمیم وجود ندارد." />
            <P t="حداکثر یک آدم مشهور وجود دارد: اگر دو نفر مشهور بودند، اولی باید دومی را بشناسد (چون دومی مشهور است) و هم‌زمان نشناسد (چون خودش مشهور است)." />
          </H>
          <H t="ایده: هر سؤال یک نفر را حذف می‌کند">
            <P t="اگر knows(a, b) درست باشد، a مشهور نیست؛ چون مشهور کسی را نمی‌شناسد. اگر نادرست باشد، b مشهور نیست؛ چون همه باید مشهور را بشناسند. پس با هر جواب، مسئله‌ی n نفره به مسئله‌ی n−1 نفره تبدیل می‌شود." />
            <P t="همه را در پشته می‌گذاریم، دو نفر برمی‌داریم، یک سؤال می‌پرسیم و بازمانده را برمی‌گردانیم تا یک نفر بماند." />
          </H>
          <H t="چرا بررسی نهایی لازم است؟">
            <P t="حذف فقط ثابت می‌کند بقیه مشهور نیستند، نه این‌که نفر باقی‌مانده مشهور است. پس برای هر شخص دیگر i می‌پرسیم: نامزد i را نمی‌شناسد؟ i نامزد را می‌شناسد؟" />
          </H>
        </>}
        analysis={<>
          <H t="تعداد سؤال‌ها">
            <P t="مرحله‌ی حذف دقیقاً n−1 سؤال دارد و بررسی نهایی حداکثر 2(n−1) سؤال:" />
            <Formula tex="Q(n)\le (n-1)+2(n-1)=3(n-1)=\Theta(n)" />
            <P t="راه ساده همه‌ی زوج‌ها را می‌پرسد، یعنی n(n−1) سؤال که Θ(n²) است. از طرف دیگر هر الگوریتم باید دست‌کم n−1 نفر را رد کند، پس زمان خطی بهینه است." />
          </H>
          <H t="رابطه‌ی بازگشتی">
            <Formula tex="T(n)=T(n-1)+\Theta(1)\;\Rightarrow\;T(n)=\Theta(n)" />
            <P t="این «کاهش و حل» است: در هر گام اندازه‌ی مسئله یکی کم می‌شود. حافظه‌ی پشته Θ(n) است و با دو اشاره‌گر می‌توان آن را به O(1) رساند." />
          </H>
        </>}
      />
    </div>
  );
}
