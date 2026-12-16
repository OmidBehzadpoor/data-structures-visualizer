import { useState } from 'react';
import { evalRecurrence, solveMaster } from '../algorithms/master';
import Block from '../components/Block';
import CodeBlock from '../components/CodeBlock';
import Formula from '../components/Formula';
import Tabs from '../components/Tabs';

const panel = 'space-y-3 rounded-3xl border border-line bg-panel p-4 sm:p-6';
const field = 'w-20 rounded-xl border border-line bg-bg px-3 py-2 font-mono';
// f(n) از میان شکل‌هایی که در درس آمده است انتخاب می‌شود
const fOptions = [
  { label: '1', tex: '1', p: 0, k: 0 }, { label: 'lg n', tex: '\\lg n', p: 0, k: 1 }, { label: 'n', tex: 'n', p: 1, k: 0 },
  { label: 'n lg n', tex: 'n\\lg n', p: 1, k: 1 }, { label: 'n²', tex: 'n^2', p: 2, k: 0 }, { label: 'n² lg n', tex: 'n^2\\lg n', p: 2, k: 1 },
  { label: 'n²/lg n', tex: '\\dfrac{n^2}{\\lg n}', p: 2, k: -1 }, { label: 'n²√n', tex: 'n^2\\sqrt{n}', p: 2.5, k: 0 }, { label: 'n³', tex: 'n^3', p: 3, k: 0 },
];
const presets = [
  { label: '4T(n/2)+n', a: 4, b: 2, f: 2 }, { label: '4T(n/2)+n²', a: 4, b: 2, f: 4 }, { label: '4T(n/2)+n³', a: 4, b: 2, f: 8 },
  { label: '4T(n/2)+n²/lg n', a: 4, b: 2, f: 6 }, { label: '9T(n/3)+n', a: 9, b: 3, f: 2 }, { label: '4T(n/2)+n²√n', a: 4, b: 2, f: 7 },
];
const isInt = (x: number) => Math.abs(x - Math.round(x)) < 1e-9;
const num = (x: number) => (isInt(x) ? String(Math.round(x)) : x.toFixed(3));
/** عبارت‌های لاتین (مثل n^(log_b a)) داخل متن فارسی چپ‌به‌راست و سرجایشان بمانند. */
const Mix = ({ t }: { t: string }) => <>{t.split(/(n\^\(log_b a\)|n\^\d+(?:\.\d+)?|f\(n\)|log_b a)/).map((x, i) => (i % 2 ? <bdi key={i} dir="ltr" className="font-mono">{x}</bdi> : x))}</>;
const cases = ['f(n) از n^(log_b a) با اختلاف چندجمله‌ای کندتر رشد می‌کند.', 'f(n) و n^(log_b a) هم‌مرتبه‌اند.', 'f(n) چندجمله‌ای سریع‌تر رشد می‌کند و شرط منظم‌بودن برقرار است.'];
const factorial = `int fac (int numb) {
  if (numb<=1)
    return 1;
  else
    return numb * fac (numb-1);
}`;
const bsearch = `def binary_search(array, x, down, up):
    if down == up - 1:
        if array[down] == x:
            return "FOUND"
        else:
            return "NOT FOUND"
    mid = (up + down) // 2
    if array[mid] == x:
        return "FOUND"
    elif array[mid] < x:
        return binary_search(array, x, mid, up)
    else:
        return binary_search(array, x, down, mid)`;

export default function RecursionPage() {
  const [a, setA] = useState(4);
  const [b, setB] = useState(2);
  const [fi, setFi] = useState(4);
  const f = fOptions[fi]!;
  const res = solveMaster({ a, b, p: f.p, k: f.k });
  const rows = Array.from({ length: 8 }, (_, i) => i + 1);
  const stepper = 'grid size-10 place-items-center rounded-xl border border-line text-xl font-bold hover:bg-soft disabled:opacity-40';
  const Num = ({ label, value, min, max, set }: { label: string; value: number; min: number; max: number; set: (n: number) => void }) => (
    <div className="flex items-center gap-2">{label}
      <button className={stepper} aria-label={`${label} کمتر`} disabled={value <= min} onClick={() => set(value - 1)}>−</button>
      <b className="w-8 text-center text-xl">{value.toLocaleString('fa-IR')}</b>
      <button className={stepper} aria-label={`${label} بیشتر`} disabled={value >= max} onClick={() => set(value + 1)}>＋</button>
    </div>
  );
  const compare = res.applies && res.caseNo === 1 ? 'کندتر از' : res.applies && res.caseNo === 3 ? 'تندتر از' : 'هم‌مرتبه با';

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-black sm:text-5xl">بازگشت و قضیه‌ی اصلی</h1>
        <p dir="ltr" className="text-right text-muted">(Recursion and the Master Theorem)</p>
      </header>
      <Tabs
        sim={<>
          <Block n="۱" title="رابطه‌ی بازگشتی‌تان را بسازید" help="رابطه همیشه به شکل T(n) = a·T(n/b) + f(n) است. a تعداد زیرمسئله‌ها و b ضریب کوچک‌شدن اندازه است؛ f(n) هزینه‌ی کار اضافه در هر مرحله است. مقدارها را با دکمه‌ها عوض کنید یا یک مثال درس را بزنید.">
            <div className="flex flex-wrap gap-2">
              {presets.map((x) => <button key={x.label} className="rounded-full border border-line px-3 py-1 text-sm hover:bg-soft" onClick={() => { setA(x.a); setB(x.b); setFi(x.f); }}>مثال: {x.label}</button>)}
            </div>
            <div className="rounded-2xl bg-soft p-3 text-xl"><Formula tex={`T(n)=${a}\\,T\\!\\left(\\tfrac{n}{${b}}\\right)+${f.tex}`} /></div>
            <div className="flex flex-wrap gap-x-8 gap-y-3">
              <Num label="a (تعداد زیرمسئله)" value={a} min={1} max={20} set={setA} />
              <Num label="b (تقسیم n بر)" value={b} min={2} max={10} set={setB} />
            </div>
            <div>
              <p className="mb-1">f(n) برابر است با:</p>
              <div dir="ltr" role="group" aria-label="f(n)" className="flex flex-wrap gap-2">
                {fOptions.map((o, i) => <button key={o.label} aria-pressed={fi === i} onClick={() => setFi(i)} className={`rounded-xl border border-line px-3 py-1 font-mono ${fi === i ? 'bg-brand font-bold text-bg' : 'hover:bg-soft'}`}>{o.label}</button>)}
              </div>
            </div>
          </Block>
          <Block n="۲" title="حل مرحله‌به‌مرحله" help="قضیه‌ی اصلی می‌گوید n^(log_b a) را با f(n) مقایسه کنید. هر ردیف زیر یک گام از همین مقایسه است و جواب نهایی در آخر می‌آید.">
            <ol className="space-y-3">
              <li className="rounded-2xl bg-soft p-3"><b>گام ۱ — <Mix t="n^(log_b a) را حساب کنید." /></b>
                <p dir="ltr" className="mt-1 text-left font-mono">log_{b} {a} {isInt(res.logba) ? '=' : '≈'} {num(res.logba)} ⇒ n^{num(res.logba)}</p></li>
              <li className="rounded-2xl bg-soft p-3"><b>گام ۲ — <Mix t="f(n) را با آن مقایسه کنید." /></b>
                <p className="mt-1">{res.applies
                  ? <>f(n) = <bdi dir="ltr" className="font-mono">{f.label}</bdi> از <bdi dir="ltr" className="font-mono">n^{num(res.logba)}</bdi> <b>{compare}</b> است.</>
                  : <>f(n) = <bdi dir="ltr" className="font-mono">{f.label}</bdi> هم‌مرتبه‌ی <bdi dir="ltr" className="font-mono">n^{num(res.logba)}</bdi> است ولی با ضریب <bdi dir="ltr" className="font-mono">1/lg n</bdi> کوچک‌تر می‌شود.</>}</p></li>
              <li className="rounded-2xl bg-soft p-3"><b>گام ۳ — حالت قضیه‌ی اصلی.</b>
                <p className="mt-1">{res.applies ? <>حالت {res.caseNo.toLocaleString('fa-IR')}: <Mix t={cases[res.caseNo - 1]!} /></> : <>در هیچ‌کدام از سه حالت نمی‌گنجد. <Mix t={res.reason} /></>}</p>
                {res.applies && res.caseNo === 3 && <p className="mt-1">شرط منظم‌بودن: c = <bdi dir="ltr" className="font-mono">{res.regularity!.toFixed(3)}</bdi> کوچک‌تر از ۱ است ✓</p>}</li>
            </ol>
            {res.applies
              ? <p dir="ltr" className="rounded-2xl bg-brand p-4 text-center text-2xl font-black text-bg">T(n) = {res.text}</p>
              : <p role="status" className="rounded-2xl border-2 border-swap p-4 text-center text-lg font-bold text-swap">✗ قضیه‌ی اصلی این رابطه را حل نمی‌کند.</p>}
            {res.applies && (
              <details>
                <summary className="cursor-pointer text-sm text-muted">بررسی عددی: آیا جواب درست است؟</summary>
                <table dir="ltr" className="mt-2 w-full text-center">
                  <caption className="mb-1 text-right text-sm text-muted">مقدار دقیق T(n) با T(1)=1؛ ستون آخر باید به یک عدد ثابت نزدیک شود.</caption>
                  <thead className="text-muted"><tr><th>n</th><th>T(n)</th><th>T(n) / جواب</th></tr></thead>
                  <tbody>{rows.map((m) => {
                    const t = evalRecurrence({ a, b, p: f.p, k: f.k }, m);
                    return <tr key={m} className="border-t border-line"><td>{b ** m}</td><td>{t.toLocaleString('en', { maximumFractionDigits: 0 })}</td><td>{(t / res.theta(b ** m)).toFixed(3)}</td></tr>;
                  })}</tbody>
                </table>
              </details>
            )}
          </Block>
        </>}
        lesson={<section className={panel}>
          <p className="border-s-4 border-brand ps-3 leading-8">الگوریتم بازگشتی روی یک یا چند زیرمسئله‌ی کوچک‌تر از همان نوع، خودش را فرا می‌خواند. تابع فاکتوریل:</p>
          <CodeBlock code={factorial} />
          <p className="border-s-4 border-brand ps-3 leading-8">در جستجوی دودویی، هر بار عنصر وسط با x مقایسه می‌شود و جستجو فقط در نیمه‌ی مناسب ادامه می‌یابد.</p>
          <CodeBlock code={bsearch} />
          <p className="border-s-4 border-brand ps-3 leading-8">روش‌های حل رابطه‌ی بازگشتی: حدس و استقرا، تکرار با جایگذاری، درخت‌های بازگشت، تغییر متغیر، قضیه‌ی اصلی.</p>
        </section>}
        analysis={<section className={panel}>
          <h2 className="text-lg font-bold">قضیه‌ی اصلی</h2>
          <Formula tex={String.raw`T(n)=a\,T(n/b)+f(n),\qquad f(n)\ge 0,\; a\ge 1,\; b>1`} />
          <ol className="list-decimal space-y-2 ps-6 leading-8">
            <li dir="ltr" className="text-left">f(n) = O(n^(log_b a − ε)) ⇒ T(n) = Θ(n^(log_b a))</li>
            <li dir="ltr" className="text-left">f(n) = Θ(n^(log_b a) lg^k n), k ≥ 0 ⇒ T(n) = Θ(n^(log_b a) lg^(k+1) n)</li>
            <li dir="ltr" className="text-left">f(n) = Ω(n^(log_b a + ε)) and a·f(n/b) ≤ c·f(n), c &lt; 1 ⇒ T(n) = Θ(f(n))</li>
          </ol>
          <h2 className="text-lg font-bold">مثال: درخت بازگشت</h2>
          <Formula tex={String.raw`T(n)=T(n/4)+T(n/2)+n^2 \;\Rightarrow\; \text{Total}=n^2\left(1+\tfrac{5}{16}+\left(\tfrac{5}{16}\right)^2+\cdots\right)=\Theta(n^2)`} />
          <h2 className="text-lg font-bold">مثال: تغییر متغیر</h2>
          <Formula tex={String.raw`T(n)=2T(\sqrt n)+\lg n,\; m=\lg n \;\Rightarrow\; S(m)=2S(m/2)+m \;\Rightarrow\; T(n)\in O(\lg n\,\lg\lg n)`} />
        </section>}
      />
    </div>
  );
}
