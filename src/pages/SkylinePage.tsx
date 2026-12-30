import { skylineCue } from '../audio/cues';
import { useCallback, useState, type ReactNode } from 'react';
import { skylineCode, skylineSteps, type Building, type Point, type SkylineState } from '../algorithms/skyline';
import type { Step } from '../algorithms/types';
import Formula from '../components/Formula';
import StepLab from '../components/StepLab';
import Tabs from '../components/Tabs';
import { panel } from '../components/ui';
import { bidi } from '../text/bidi';

const fa = (n: number) => n.toLocaleString('fa-IR');
const example: Building[] = [[2, 7, 9], [4, 11, 7], [6, 5, 14], [11, 9, 17], [13, 13, 16], [20, 6, 28], [23, 10, 25], [30, 8, 36]];
const toText = (bs: Building[]) => bs.map((b) => b.join(' ')).join(', ');
const random = (): Building[] => Array.from({ length: 6 }, () => {
  const l = Math.floor(Math.random() * 31);
  return [l, 2 + Math.floor(Math.random() * 14), l + 2 + Math.floor(Math.random() * 8)];
});

// مقیاس با داده تنظیم می‌شود تا ساختمان‌ها همه‌ی صحنه را پر کنند
function scale(bs: Building[]) {
  const maxX = Math.ceil((Math.max(...bs.map((b) => b[2])) + 1) / 5) * 5, maxH = Math.max(...bs.map((b) => b[1])) + 1;
  return { maxX, maxH, X: (x: number) => 36 + (x * 590) / maxX, Y: (h: number) => 340 - (h * 320) / maxH };
}
const path = ({ X, Y }: ReturnType<typeof scale>, p: Point[]) => p.map(([x, h], i) => (i ? `H${X(x)} V${Y(h)}` : `M${X(x)} ${Y(0)} V${Y(h)}`)).join(' ');

function View({ step }: { step: Step<SkylineState> }) {
  const { buildings, lo, hi, a, b, out, x, done } = step.state;
  const s = scale(buildings), { X, Y, maxX, maxH } = s;
  const ticks = (max: number) => Array.from({ length: Math.floor(max / 5) + 1 }, (_, i) => i * 5);
  return (
    <svg direction="ltr" viewBox="0 0 640 370" className="w-full" role="img" aria-label={`${fa(buildings.length)} ساختمان؛ خط آسمان با ${fa(out.length)} نقطه`}>
      {ticks(maxH).map((h) => (
        <g key={h}>
          <line x1={X(0)} x2={X(maxX)} y1={Y(h)} y2={Y(h)} className="stroke-st-edge" strokeOpacity="0.3" strokeDasharray="2 6" />
          <text x="28" y={Y(h) + 5} textAnchor="end" fontSize="15" className="fill-st2">{h}</text>
        </g>
      ))}
      {buildings.map(([l, h, r], i) => {
        const on = !done && i >= lo && i < hi;
        return (
          <g key={i} opacity={on ? 1 : 0.55}>
            <rect x={X(l)} y={Y(h)} width={X(r) - X(l)} height={Y(0) - Y(h)} rx="5" fill="#6f86ff" fillOpacity={on ? 0.35 : 0.16} stroke="#6f86ff" strokeWidth={on ? 2 : 1} />
            <text x={X((l + r) / 2)} y={Y(h) + 20} textAnchor="middle" fontSize="16" fontWeight="bold" className="fill-st1">{i + 1}</text>
          </g>
        );
      })}
      <line x1={X(0)} x2={X(maxX)} y1={Y(0)} y2={Y(0)} className="stroke-st-edge" strokeWidth="2" />
      {ticks(maxX).map((v) => <text key={v} x={X(v)} y="362" textAnchor="middle" fontSize="15" className="fill-st2">{v}</text>)}
      {a.length > 0 && <path d={path(s, a)} fill="none" stroke="#6f86ff" strokeWidth="5" strokeLinejoin="round" />}
      {b.length > 0 && <path d={path(s, b)} fill="none" stroke="#ff6b81" strokeWidth="5" strokeDasharray="10 6" />}
      {out.length > 0 && <path d={path(s, out)} fill="none" stroke="#35d6a4" strokeWidth="7" strokeLinejoin="round" />}
      {out.map(([px, h]) => <circle key={px} cx={X(px)} cy={Y(h)} r="7" fill="#ffc247" stroke="#0d1436" strokeWidth="1.5"><title>{`(${px}, ${h})`}</title></circle>)}
      {x !== null && <line x1={X(x)} x2={X(x)} y1="4" y2={Y(0)} stroke="#ffc247" strokeWidth="3" strokeDasharray="6 5" />}
    </svg>
  );
}

const H = ({ t, children }: { t: string; children: ReactNode }) => (
  <section className={panel}><h2 className="text-xl font-bold">{t}</h2><div className="space-y-3 leading-8">{children}</div></section>
);
const P = ({ t }: { t: string }) => <p>{bidi(t)}</p>;

export default function SkylinePage() {
  const [run, setRun] = useState(example);
  const [text, setText] = useState(toText(example));
  const [error, setError] = useState('');
  const build = useCallback(() => skylineSteps(run), [run]);
  const load = (bs: Building[]) => { setRun(bs); setText(toText(bs)); setError(''); };
  const apply = () => {
    const bs = text.split(/[,،;\n]+/).filter((t) => t.trim()).map((t) => t.trim().split(/\s+/).map((v) => Number(v.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))))));
    const ok = bs.length >= 1 && bs.length <= 8 && bs.every((b) => b.length === 3 && b.every(Number.isInteger) && b[0]! >= 0 && b[2]! <= 40 && b[0]! < b[2]! && b[1]! >= 1 && b[1]! <= 15);
    if (!ok) return setError('۱ تا ۸ ساختمان بنویسید، هر کدام «چپ ارتفاع راست» و جدا با ویرگول؛ 0 ≤ چپ < راست ≤ 40 و ارتفاع 1 تا 15.');
    load(bs as Building[]);
  };
  return (
    <div className="space-y-5">
      <header><h1 className="text-3xl font-black sm:text-5xl">مسئله‌ی آسمان‌خراش‌ها</h1><p dir="ltr" className="text-right text-muted">(Skyline Problem)</p></header>
      <Tabs
        sim={<>
          <form className={panel} onSubmit={(e) => { e.preventDefault(); apply(); }}>
            <label htmlFor="sky" className="font-bold">{bidi('ساختمان‌ها (چپ ارتفاع راست)')}</label>
            <input id="sky" dir="ltr" value={text} onChange={(e) => setText(e.target.value)} className="w-full rounded-xl border border-line bg-bg px-3 py-2 font-mono" />
            <div className="flex flex-wrap gap-2">
              <button className="rounded-xl bg-brand px-6 py-2 font-bold text-bg">اجرا</button>
              <button type="button" onClick={() => load(random())} className="rounded-full border border-line px-4 py-2 hover:bg-soft">تصادفی</button>
              <button type="button" onClick={() => load(example)} className="rounded-full border border-line px-4 py-2 hover:bg-soft">نمونه</button>
            </div>
            {error && <p role="alert" className="font-bold text-swap">⚠ {bidi(error)}</p>}
          </form>
          <p className="text-sm">آبی: خط آسمان نیمه‌ی چپ · قرمز خط‌چین: نیمه‌ی راست · سبز: حاصل ادغام · زرد: خط جاروب</p>
          <StepLab key={toText(run)} build={build} View={View} code={skylineCode} cue={skylineCue} codeHelp="خط روشن‌شده مرحله‌ی فعلی را نشان می‌دهد." />
        </>}
        lesson={<>
          <H t="مسئله">
            <P t="چند ساختمان مستطیلی روی یک خط افقی داریم. هر کدام با سه عدد مشخص می‌شود: لبه‌ی چپ، ارتفاع و لبه‌ی راست. ساختمان‌ها می‌توانند هم‌پوشانی داشته باشند. خروجی، مرز بالاییِ دیده‌شده از دور (خط آسمان) است." />
            <P t="خط آسمان را با فهرست نقطه‌های کلیدی (x, h) نشان می‌دهیم: از x به بعد ارتفاع h است، تا نقطه‌ی بعدی. دو نقطه‌ی پشت سر هم ارتفاع یکسان ندارند و آخرین ارتفاع 0 است." />
          </H>
          <H t="راه ساده">
            <P t="ساختمان‌ها را یکی‌یکی به خط آسمان فعلی اضافه کنیم. هر اضافه کردن ممکن است کل خط را پیمایش کند، پس در مجموع O(n²) است." />
          </H>
          <H t="تقسیم و حل">
            <P t="تقسیم: ساختمان‌ها را دو نیم کنید. حل: خط آسمان هر نیمه را بازگشتی پیدا کنید. پایه، یک ساختمان (l, h, r) است که خط آسمانش دو نقطه‌ی (l, h) و (r, 0) است." />
            <P t="ترکیب: مثل ادغام در مرتب‌سازی ادغامی، دو فهرست را از چپ به راست پیمایش می‌کنیم. h1 ارتفاع فعلی خط چپ و h2 ارتفاع فعلی خط راست است. در کوچک‌ترین x بعدی، ارتفاع مربوط را به‌روز می‌کنیم و max(h1, h2) را می‌گیریم. فقط وقتی این بیشینه عوض شود نقطه‌ای ثبت می‌شود." />
            <P t="اگر دو فهرست هر دو در یک x نقطه داشته باشند، هر دو ارتفاع قبل از مقایسه به‌روز می‌شوند. وقتی یکی تمام شد، ارتفاعش 0 است و باقی‌مانده‌ی دیگری بدون تغییر اضافه می‌شود." />
          </H>
          <H t="مثال کوچک">
            <P t="دو ساختمان (2, 7, 9) و (4, 11, 7): در x=2 ارتفاع 7، در x=4 ارتفاع 11، در x=7 ساختمان دوم تمام می‌شود و ارتفاع به 7 برمی‌گردد، و در x=9 به 0 می‌رسد. حاصل: (2,7) (4,11) (7,7) (9,0)." />
          </H>
        </>}
        analysis={<>
          <H t="زمان">
            <P t="هر خط آسمان برای k ساختمان حداکثر 2k نقطه دارد، چون x هر نقطه یکی از لبه‌هاست. پس ادغام خطی است:" />
            <Formula tex="T(n)=2\,T(n/2)+\Theta(n),\qquad T(1)=\Theta(1)" />
            <P t="در قضیه‌ی اصلی a = 2 و b = 2 است و f(n) = Θ(n) هم‌مرتبه با n است (حالت دوم)، پس:" />
            <Formula tex="T(n)=\Theta(n\log n)" />
            <P t="درخت بازگشت log n سطح دارد و کار هر سطح Θ(n) است. راه ساده در بدترین حالت Θ(n²) است." />
          </H>
          <H t="حافظه">
            <P t="فهرست‌های خروجی Θ(n) و عمق بازگشت Θ(log n) است. پیاده‌سازی بالا به‌خاطر برش‌های B[:mid] هم در مجموعِ مسیر فعال O(n) حافظه می‌گیرد." />
          </H>
        </>}
      />
    </div>
  );
}
