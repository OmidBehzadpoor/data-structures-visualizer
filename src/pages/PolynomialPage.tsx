import { polyCue } from '../audio/cues';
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

const KIDS = [['z0', 'پایین'], ['z2', 'بالا'], ['zm', 'مجموع']] as const;

/** هر فراخوانی یک کارت است با سه خانه برای سه ضرب زیرمسئله */
function View({ step }: { step: Step<PolyState> }) {
  const { frames, mults } = step.state;
  const width = 360, row = 104;
  const levels = Math.log2(frames[0]?.a.length ?? 1) + 1; // ارتفاع ثابت برابر بیشترین عمق
  const fit = (text: string, max: number, size: number) => (text.length * size * 0.6 > max ? { textLength: max, lengthAdjust: 'spacingAndGlyphs' as const } : {});
  return (
    <svg direction="ltr" viewBox={`0 0 ${width} ${levels * row + 26}`} className="mx-auto w-full max-w-xl" role="img"
      aria-label={`پشته‌ی بازگشت با عمق ${frames.length.toLocaleString('fa-IR')}؛ ${mults.toLocaleString('fa-IR')} ضرب اسکالر`}>
      <text x={width - 8} y="15" direction="rtl" textAnchor="start" fontSize="14" fontWeight="bold" className="fill-st1">ضرب‌ها: {mults.toLocaleString('fa-IR')}</text>
      {Array.from({ length: levels }, (_, d) => {
        const f = frames[d], x = d * 10, y = 24 + d * row, w = width - x - 4;
        if (!f) return <rect key={d} x={x} y={y} width={w} height={row - 10} rx="14" fill="none" className="stroke-st-edge" strokeOpacity="0.4" strokeDasharray="5 6" />;
        const top = d === frames.length - 1, leaf = f.a.length === 1;
        const head = `[${f.a.join(',')}] × [${f.b.join(',')}]`, result = f.c ? `= [${f.c.join(',')}]` : '';
        return (
          <g key={d}>
            <rect x={x} y={y} width={w} height={row - 10} rx="14" fill="#6f86ff" fillOpacity={top ? 0.24 : 0.1} stroke={top ? '#ffc247' : '#6f86ff'} strokeWidth={top ? 3 : 1.5} />
            <text x={x + 12} y={y + 21} fontSize="15" fontWeight="bold" className="fill-st1" {...fit(head, w - 70, 15)}>{head}</text>
            {f.role && <text x={x + w - 12} y={y + 21} textAnchor="end" fontSize="13" fontWeight="bold" className="fill-st2">{f.role}</text>}
            {!leaf && KIDS.map(([k, name], i) => {
              const cw = (w - 32) / 3, cx = x + 8 + i * (cw + 8), v = f[k], now = frames[d + 1]?.role === k;
              const value = v ? v.join(',') : now ? '…' : '؟';
              return (
                <g key={k}>
                  <rect x={cx} y={y + 30} width={cw} height="38" rx="9" fill={v ? '#35d6a4' : now ? '#ffc247' : 'none'} className={v || now ? '' : 'stroke-st-edge'} strokeDasharray={v || now ? undefined : '4 4'} />
                  <text x={cx + cw / 2} y={y + 43} textAnchor="middle" fontSize="11" fill={v || now ? '#0d1436' : undefined} className={v || now ? '' : 'fill-st2'}>{`${name} ${k}`}</text>
                  <text x={cx + cw / 2} y={y + 61} textAnchor="middle" fontSize="14" fontWeight="bold" fill={v || now ? '#0d1436' : undefined} className={v || now ? '' : 'fill-st2'} {...fit(value, cw - 8, 14)}>{value}</text>
                </g>
              );
            })}
            {result && <text x={x + 12} y={y + (leaf ? 56 : 87)} fontSize={leaf ? 22 : 14} fontWeight="bold" className="fill-st1" {...fit(result, w - 24, leaf ? 22 : 14)}>{result}</text>}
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
          <StepLab key={JSON.stringify(run)} build={build} View={View} code={polyCode} cue={polyCue} codeHelp="خط روشن‌شده مرحله‌ی فعلی را نشان می‌دهد." />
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
