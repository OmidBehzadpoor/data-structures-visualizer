import { useCallback, useState, type ReactNode } from 'react';
import { bucketCode, bucketSteps, type BucketState } from '../algorithms/bucketSort';
import { parseInput } from '../algorithms/parseInput';
import type { Step } from '../algorithms/types';
import CodeBlock from '../components/CodeBlock';
import StepLab from '../components/StepLab';
import Tabs from '../components/Tabs';
import { panel } from '../components/ui';

const Cell = ({ x, y, v, fill, w = 30, faded }: { x: number; y: number; v?: number; fill: string; w?: number; faded?: boolean }) => (
  <g opacity={faded ? 0.25 : 1}>
    <rect x={x} y={y} width={w} height="24" rx="5" fill={v === undefined ? 'none' : fill} className={v === undefined ? 'stroke-st-edge' : ''} />
    {v !== undefined && <text x={x + w / 2} y={y + 17} textAnchor="middle" fill="#0d1436" fontSize="12" fontWeight="bold">{v}</text>}
  </g>
);

function View({ step }: { step: Step<BucketState> }) {
  const { input, taken, buckets, out } = step.state;
  const n = input.length, k = buckets.length, unit = 640 / n, col = 640 / k;
  const deep = Math.max(5, ...buckets.map((b) => b.length));
  const base = 70 + deep * 28, width = Math.min(30, unit - 2);
  return (
    <svg direction="ltr" viewBox={`0 0 640 ${base + 70}`} className="w-full" role="img" aria-label={`${n} عدد و ${k} سطل؛ ${out.length} عدد در خروجی`}>
      {input.map((v, i) => <Cell key={i} x={i * unit + 1} y={4} v={v} w={width} fill="#6f86ff" faded={i < taken} />)}
      {buckets.map((b, i) => {
        const hot = step.highlight.includes(`b${i}`);
        return (
          <g key={i}>
            <path d={`M${i * col + 4} 44V${base}H${(i + 1) * col - 4}V44`} fill="none" stroke={hot ? '#ffc247' : undefined} className={hot ? '' : 'stroke-st-edge'} strokeWidth={hot ? 3 : 1.5} />
            {b.map((v, j) => <Cell key={j} x={i * col + col / 2 - 15} y={base - 28 * (j + 1)} v={v} fill={step.highlight.includes(`v${i}-${j}`) ? '#ffc247' : '#6f86ff'} />)}
            <text x={i * col + col / 2} y={base + 18} textAnchor="middle" className="fill-st2" fontSize="13">{i + 1}</text>
          </g>
        );
      })}
      {input.map((_, i) => <Cell key={i} x={i * unit + 1} y={base + 34} v={out[i]} w={width} fill="#35d6a4" />)}
    </svg>
  );
}

const H = ({ t, children }: { t: string; children: ReactNode }) => (
  <section className={panel}><h2 className="text-xl font-bold">{t}</h2><div className="space-y-3 leading-8">{children}</div></section>
);
const L = ({ children }: { children: string }) => <span dir="ltr">{children}</span>;
const demo = [29, 25, 3, 49, 9, 37, 21, 43, 12, 46];
const field = 'min-w-0 flex-1 rounded-xl border border-line bg-bg px-4 py-2 font-mono';

export default function BucketSortPage() {
  const [text, setText] = useState(demo.join(' '));
  const [values, setValues] = useState(demo);
  const [k, setK] = useState(5);
  const [error, setError] = useState('');
  const apply = (raw: string) => {
    setText(raw);
    const r = parseInput(raw);
    if (!r.ok) return setError(r.error);
    if (r.values.length > 20) return setError('حداکثر ۲۰ عدد وارد کنید.');
    setError(''); setValues(r.values);
  };
  const build = useCallback(() => bucketSteps(values, k), [values, k]);
  return (
    <div className="space-y-5">
      <header><h1 className="text-3xl font-black sm:text-5xl">مرتب‌سازی سطلی</h1><p dir="ltr" className="text-right text-muted">(Bucket Sort)</p></header>
      <Tabs
        sim={<>
          <form className={panel} onSubmit={(e) => { e.preventDefault(); apply(text); }}>
            <div className="flex flex-wrap items-center gap-2">
              <input aria-label="آرایه" dir="ltr" value={text} onChange={(e) => setText(e.target.value)} className={field} />
              <button className="rounded-xl bg-brand px-6 py-2 font-bold text-bg">اجرا</button>
            </div>
            <div role="group" aria-label="تعداد سطل" className="flex flex-wrap items-center gap-2 text-sm">
              <b>تعداد سطل</b>
              {[3, 5, 10].map((v) => <button type="button" key={v} aria-pressed={k === v} onClick={() => setK(v)} className={`rounded-full border border-line px-4 py-1 ${k === v ? 'bg-brand font-bold text-bg' : 'hover:bg-soft'}`}>{v.toLocaleString('fa-IR')}</button>)}
              <button type="button" onClick={() => apply(demo.join(' '))} className="rounded-full border border-line px-3 py-1 hover:bg-soft">پراکنده‌ی یکنواخت</button>
              <button type="button" onClick={() => apply('1 2 3 4 5 6 7 8 99')} className="rounded-full border border-line px-3 py-1 hover:bg-soft">بدترین پخش</button>
            </div>
            {error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}
          </form>
          <StepLab key={`${values.join()}-${k}`} build={build} View={View} code={bucketCode} />
        </>}
        lesson={<>
          <H t="ایده">
            <p>فرض کنید صدها برگه‌ی امتحانی با نمره‌ی صفر تا صد دارید. اگر اول آن‌ها را در دسته‌های ده‌نمره‌ای بگذارید، هر دسته کوچک است و راحت مرتب می‌شود. بعد دسته‌ها را به ترتیب روی هم می‌چینید و تمام است.</p>
            <p>مرتب‌سازی سطلی همین کار را می‌کند: بازه‌ی مقدارها را به k قسمت مساوی تقسیم می‌کند و برای هر قسمت یک سطل می‌سازد.</p>
          </H>
          <H t="سه مرحله">
            <ol className="list-decimal ps-5">
              <li><b>پخش:</b> هر عدد x در سطل شماره‌ی <L>(x − lo) · k / (hi − lo + 1)</L> (رو به پایین، با شمارش از صفر) قرار می‌گیرد. کم کردن lo باعث می‌شود اعداد منفی هم درست کار کنند.</li>
              <li><b>مرتب‌سازی هر سطل:</b> معمولاً با مرتب‌سازی درجی، چون برای آرایه‌های کوچک سریع و ساده است.</li>
              <li><b>جمع‌آوری:</b> سطل‌ها از اولی تا آخری پشت هم گذاشته می‌شوند. همه‌ی عددهای سطل i از همه‌ی عددهای سطل i+1 کوچک‌ترند، پس نتیجه مرتب است.</li>
            </ol>
            <CodeBlock code={bucketCode} />
          </H>
          <H t="کی استفاده کنیم؟">
            <p>وقتی داده‌ها در یک بازه‌ی مشخص و تقریباً یکنواخت پخش شده‌اند، مثل نمره‌ها، سن‌ها یا عددهای تصادفی بین صفر و یک. اگر بیشتر داده‌ها دور یک مقدار جمع شوند، تقریباً همه در یک سطل می‌افتند و مزیت روش از بین می‌رود. دکمه‌ی «بدترین پخش» همین را نشان می‌دهد.</p>
          </H>
        </>}
        analysis={<>
          <H t="زمان">
            <p>پیدا کردن کمینه و بیشینه و پخش کردن <L>O(n)</L>، ساختن و جمع‌آوری سطل‌ها <L>O(n + k)</L> است. باقی هزینه، مرتب کردن سطل‌هاست: اگر در سطل i تعداد nᵢ عدد باشد، درجی حدود <L>O(nᵢ²)</L> طول می‌کشد. پس <L>T(n) = O(n + k + Σ nᵢ²)</L>.</p>
            <div className="overflow-x-auto"><table className="w-full text-center">
              <thead><tr className="bg-soft"><th scope="col" className="p-2">حالت</th><th scope="col" className="p-2">وضعیت سطل‌ها</th><th scope="col" className="p-2">زمان</th></tr></thead>
              <tbody>
                {[['بهترین', 'هر سطل تعداد کمی عدد، یا سطل‌های ازقبل‌مرتب', 'O(n + k)'], ['میانگین', 'داده‌ی تصادفی یکنواخت', 'O(n + n²/k + k)'], ['بدترین', 'همه در یک سطل و با ترتیب وارونه', 'O(n² + k)']].map((r) => (
                  <tr key={r[0]} className="border-t border-line"><td className="p-2 font-bold">{r[0]}</td><td className="p-2">{r[1]}</td><td className="p-2" dir="ltr">{r[2]}</td></tr>
                ))}
              </tbody>
            </table></div>
          </H>
          <H t="چرا در حالت میانگین خطی است؟">
            <p>در پخش یکنواخت هر سطل به‌طور متوسط n/k عدد می‌گیرد و امید ریاضی <L>Σ nᵢ²</L> برابر <L>n + n(n−1)/k</L> است. اگر تعداد سطل‌ها را برابر n بگیریم، این مقدار کمتر از 2n می‌شود و کل الگوریتم <L>O(n)</L> است. این با کران <L>Ω(n log n)</L> تناقضی ندارد، چون آن کران برای روش‌هایی است که فقط مقایسه می‌کنند، و اینجا از خود مقدار عدد برای پیدا کردن سطل استفاده می‌شود.</p>
          </H>
          <H t="حافظه و پایداری">
            <p>حافظه‌ی اضافی <L>O(n + k)</L> است، پس درجا نیست. چون عددها به همان ترتیب ورود در سطل می‌نشینند و درجی هم عددهای برابر را جابه‌جا نمی‌کند، روش <b>پایدار</b> است.</p>
            <p>زیاد کردن k سطل‌ها را خلوت‌تر می‌کند، ولی حافظه و هزینه‌ی گشتن سطل‌های خالی را بالا می‌برد؛ انتخاب k نزدیک n معمولاً تعادل خوبی است.</p>
          </H>
        </>}
      />
    </div>
  );
}
