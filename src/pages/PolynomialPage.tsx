import { useCallback, useState, type ReactNode } from 'react';
import { polyCode, polySteps, type PolyState } from '../algorithms/polynomial';
import type { Step } from '../algorithms/types';
import Formula from '../components/Formula';
import StepLab from '../components/StepLab';
import Tabs from '../components/Tabs';
import { panel } from '../components/ui';
import { bidi } from '../text/bidi';

const field = 'w-full rounded-xl border border-line bg-bg px-3 py-2 font-mono';
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** ضریب‌ها (از توان صفر) به شکل چندجمله‌ای */
const show = (v: number[]) => v.map((c, i) => (c ? `${c}${i ? 'x' : ''}${i > 1 ? [...String(i)].map((d) => SUP[+d]).join('') : ''}` : '')).filter(Boolean).join(' + ').replace(/\+ -/g, '− ') || '0';
const parse = (t: string) => {
  const v = t.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).split(/[\s,،]+/).filter(Boolean).map(Number);
  return v.length >= 1 && v.length <= 8 && v.every((c) => Number.isInteger(c) && Math.abs(c) <= 99) ? v : null;
};

function View({ step }: { step: Step<PolyState> }) {
  const { frames, mults } = step.state;
  const rows = 70, width = 340;
  // خط‌های بلند (۸ ضریب) فشرده می‌شوند تا از کادر بیرون نزنند
  const fit = (text: string, d: number) => (text.length > 40 ? { textLength: width - d * 8 - 24, lengthAdjust: 'spacingAndGlyphs' as const } : {});
  return (
    <svg direction="ltr" viewBox={`0 0 ${width} ${Math.max(frames.length, 4) * rows + 24}`} className="mx-auto w-full max-w-xl" role="img"
      aria-label={`پشته‌ی بازگشت با عمق ${frames.length.toLocaleString('fa-IR')}؛ ${mults.toLocaleString('fa-IR')} ضرب اسکالر`}>
      <text x={width - 8} y="14" direction="rtl" textAnchor="start" fontSize="13" fontWeight="bold" className="fill-st1">ضرب‌ها: {mults.toLocaleString('fa-IR')}</text>
      {frames.map((f, d) => {
        const top = d === frames.length - 1;
        const parts = (['z0', 'z2', 'zm'] as const).filter((k) => f[k]).map((k) => `${k}=[${f[k]!.join(',')}]`).join('  ');
        return (
          <g key={d} transform={`translate(${d * 8} ${20 + d * rows})`}>
            <rect width={width - d * 8 - 4} height={rows - 6} rx="10" fill="#6f86ff" fillOpacity={top ? 0.3 : 0.12} stroke={top ? '#ffc247' : '#6f86ff'} strokeWidth={top ? 2.5 : 1} />
            <text x="10" y="20" {...fit(`${f.role}: ${f.a.join()} x ${f.b.join()}`, d)} fontSize="15" fontWeight="bold" className="fill-st2">{f.role && `${f.role}: `}[{f.a.join(',')}] × [{f.b.join(',')}]</text>
            <text x="10" y="40" {...fit(parts, d)} fontSize="13" className="fill-st2">{parts}</text>
            {f.c && <text x="10" y="58" {...fit(`= [${f.c.join()}]`, d)} fontSize="15" fontWeight="bold" className="fill-st2">= [{f.c.join(',')}]</text>}
          </g>
        );
      })}
    </svg>
  );
}

const H = ({ t, children }: { t: string; children: ReactNode }) => (
  <section className={panel}><h2 className="text-xl font-bold">{t}</h2><div className="space-y-3 leading-8">{children}</div></section>
);
const P = ({ t }: { t: string }) => <p>{bidi(t)}</p>;

const example: [number[], number[]] = [[1, 2, 3, 4], [5, 6, 7, 8]];

export default function PolynomialPage() {
  const [run, setRun] = useState(example);
  const [a, setA] = useState(example[0].join(' '));
  const [b, setB] = useState(example[1].join(' '));
  const [error, setError] = useState('');
  const build = useCallback(() => polySteps(...run), [run]);
  const load = (p: number[], q: number[]) => { setRun([p, q]); setA(p.join(' ')); setB(q.join(' ')); setError(''); };
  const random = () => { const r = () => Array.from({ length: 4 }, () => Math.floor(Math.random() * 10)); load(r(), r()); };
  const apply = () => {
    const p = parse(a), q = parse(b);
    if (!p || !q) return setError('برای هر چندجمله‌ای ۱ تا ۸ ضریب صحیح بین 99− و 99 بنویسید.');
    load(p, q);
  };
  const c = Array<number>(run[0].length + run[1].length - 1).fill(0);
  run[0].forEach((u, i) => run[1].forEach((v, j) => (c[i + j]! += u * v)));
  return (
    <div className="space-y-5">
      <header><h1 className="text-3xl font-black sm:text-5xl">ضرب چندجمله‌ای‌ها</h1><p dir="ltr" className="text-right text-muted">(Karatsuba Polynomial Multiplication)</p></header>
      <Tabs
        sim={<>
          <form className={panel} onSubmit={(e) => { e.preventDefault(); apply(); }}>
            <label className="block font-bold">ضریب‌های A (از توان صفر)<input dir="ltr" value={a} onChange={(e) => setA(e.target.value)} className={field} /></label>
            <label className="block font-bold">ضریب‌های B<input dir="ltr" value={b} onChange={(e) => setB(e.target.value)} className={field} /></label>
            <div className="flex flex-wrap gap-2">
              <button className="rounded-xl bg-brand px-6 py-2 font-bold text-bg">اجرا</button>
              <button type="button" onClick={random} className="rounded-full border border-line px-4 py-2 hover:bg-soft">تصادفی</button>
              <button type="button" onClick={() => load(...example)} className="rounded-full border border-line px-4 py-2 hover:bg-soft">نمونه</button>
            </div>
            {error && <p role="alert" className="font-bold text-swap">⚠ {bidi(error)}</p>}
            <div dir="ltr" className="overflow-x-auto font-mono text-sm"><p>A = {show(run[0])}</p><p>B = {show(run[1])}</p><p className="font-bold">A·B = {show(c)}</p></div>
          </form>
          <StepLab key={JSON.stringify(run)} build={build} View={View} code={polyCode} codeHelp="خط روشن‌شده مرحله‌ی فعلی را نشان می‌دهد." />
        </>}
        lesson={<>
          <H t="مسئله">
            <P t="دو چندجمله‌ای با n ضریب داریم و حاصل‌ضربشان را می‌خواهیم. ضرب مستقیم هر جمله‌ی A را در هر جمله‌ی B ضرب می‌کند: n² ضرب." />
          </H>
          <H t="تقسیم">
            <P t="با h = n/2 هر چندجمله‌ای را به نیمه‌ی پایین و بالا می‌شکنیم:" />
            <Formula tex="A=A_0+x^hA_1,\qquad B=B_0+x^hB_1" />
            <Formula tex="AB=A_0B_0+x^h(A_0B_1+A_1B_0)+x^{n}A_1B_1" />
            <P t="اگر همین چهار ضرب را بازگشتی انجام دهیم، باز هم Θ(n²) می‌شود." />
          </H>
          <H t="ترفند Karatsuba: سه ضرب به‌جای چهار ضرب">
            <Formula tex="z_0=A_0B_0,\quad z_2=A_1B_1,\quad z_m=(A_0+A_1)(B_0+B_1)" />
            <Formula tex="A_0B_1+A_1B_0=z_m-z_0-z_2" />
            <P t="مثال دو ضریبی: A = 1 + 2x و B = 3 + 4x. داریم z0 = 3 و z2 = 8 و zm = 3 × 7 = 21. ضریب میانی 21 − 3 − 8 = 10 است، پس حاصل 3 + 10x + 8x² می‌شود." />
            <P t="اگر تعداد ضریب‌ها توانی از 2 نباشد، با صفر پر می‌کنیم." />
          </H>
        </>}
        analysis={<>
          <H t="رابطه‌ی بازگشتی">
            <P t="سه زیرمسئله با اندازه‌ی نصف، و جمع و تفریق خطی:" />
            <Formula tex="T(n)=3\,T(n/2)+\Theta(n)" />
            <P t="در قضیه‌ی اصلی a = 3 و b = 2 است و f(n) = n از n به توان log₂3 کندتر رشد می‌کند (حالت اول):" />
            <Formula tex="T(n)=\Theta(n^{\log_2 3})\approx\Theta(n^{1.585})" />
            <P t="با چهار ضرب، a = 4 می‌شد و T(n) = Θ(n²). همین کم شدن یک ضرب در هر سطح توان را پایین می‌آورد." />
          </H>
          <H t="مقایسه و حافظه">
            <P t="برای n = 8، روش مستقیم 64 و Karatsuba فقط 27 ضرب اسکالر دارد، ولی جمع‌های بیشتری انجام می‌دهد؛ برای n کوچک ضرب مستقیم سریع‌تر است. حافظه Θ(n) است. با تبدیل فوریه‌ی سریع (FFT) می‌توان به Θ(n log n) هم رسید." />
          </H>
        </>}
      />
    </div>
  );
}
