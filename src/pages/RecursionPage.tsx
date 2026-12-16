import { useState } from 'react';
import { evalRecurrence, solveMaster } from '../algorithms/master';
import Block from '../components/Block';
import CodeBlock from '../components/CodeBlock';
import Formula from '../components/Formula';
import Tabs from '../components/Tabs';

const panel = 'space-y-3 rounded-3xl border border-line bg-panel p-4 sm:p-6';
const field = 'w-20 rounded-xl border border-line bg-bg px-3 py-2 font-mono';
const presets = [
  { label: '4T(n/2)+n', a: 4, b: 2, p: 1, k: 0 },
  { label: '4T(n/2)+n²', a: 4, b: 2, p: 2, k: 0 },
  { label: '4T(n/2)+n³', a: 4, b: 2, p: 3, k: 0 },
  { label: '4T(n/2)+n²/lg n', a: 4, b: 2, p: 2, k: -1 },
  { label: '9T(n/3)+n', a: 9, b: 3, p: 1, k: 0 },
  { label: '4T(n/2)+n²√n', a: 4, b: 2, p: 2.5, k: 0 },
];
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
  const [v, setV] = useState({ a: '4', b: '2', p: '2', k: '0' });
  const set = (key: keyof typeof v) => (e: { target: { value: string } }) => setV({ ...v, [key]: e.target.value });
  const [a, b, p, k] = [Number(v.a), Number(v.b), Number(v.p), Number(v.k)];
  const valid = [a, b, p, k].every(Number.isFinite) && Number.isInteger(a) && a >= 1 && a <= 50 && Number.isInteger(b) && b >= 2 && b <= 10 && p >= 0 && p <= 5 && Number.isInteger(k) && k >= -3 && k <= 3 && v.a !== '' && v.b !== '' && v.p !== '' && v.k !== '';
  const res = valid ? solveMaster({ a, b, p, k }) : null;
  const rows = valid ? Array.from({ length: 8 }, (_, i) => i + 1) : [];

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-black sm:text-5xl">بازگشت و قضیه‌ی اصلی</h1>
        <p dir="ltr" className="text-right text-muted">(Recursion and the Master Theorem)</p>
      </header>
      <Tabs
        sim={<>
          <Block n="۱" title="رابطه‌ی بازگشتی را بنویسید" help="a تعداد زیرمسئله‌ها، b ضریب کوچک‌شدن اندازه، p توان n و k توان lg n در f(n) است. مثلاً 4T(n/2)+n² یعنی a=4، b=2، p=2 و k=0." hint="شکل رابطه: T(n) = a·T(n/b) + n^p · lg^k n. یک مثال درس را انتخاب کنید یا مقدارها را عوض کنید.">
            <div className="flex flex-wrap gap-2">
              {presets.map((x) => <button key={x.label} className="rounded-full border border-line px-3 py-1 text-sm hover:bg-soft" onClick={() => setV({ a: String(x.a), b: String(x.b), p: String(x.p), k: String(x.k) })}>{x.label}</button>)}
            </div>
            <div dir="ltr" className="flex flex-wrap items-center gap-3">
              {(['a', 'b', 'p', 'k'] as const).map((key) => <label key={key}>{key} <input aria-label={key} className={field} inputMode="decimal" value={v[key]} onChange={set(key)} /></label>)}
            </div>
            {!valid && <p role="alert" className="font-bold text-swap">⚠ a عدد صحیح ۱ تا ۵۰، b عدد صحیح ۲ تا ۱۰، p بین ۰ و ۵ و k عدد صحیح بین ‎−۳ و ۳ باشد.</p>}
          </Block>
          {res && (
            <Block n="۲" title="جواب" help="حالت قضیه‌ی اصلی و جواب نوشته می‌شود. جدول پایین T(n) را دقیق حساب می‌کند؛ اگر جواب درست باشد، ستون آخر به یک عدد ثابت نزدیک می‌شود.">
              <Formula tex={`T(n)=${a}\\,T(n/${b}) + n^{${p}}${k === 0 ? '' : `\\lg^{${k}} n`}`} />
              <p>log<sub>b</sub>a = <b dir="ltr">{res.logba.toFixed(3)}</b></p>
              {res.applies
                ? <><p className="text-xl font-bold text-sorted" dir="ltr">✓ حالت {res.caseNo}: T(n) = {res.text}</p><p>{cases[res.caseNo - 1]}</p>
                    {res.caseNo === 3 && <p>شرط منظم‌بودن: c = <b dir="ltr">{res.regularity!.toFixed(3)}</b> &lt; 1 ✓</p>}</>
                : <p role="status" className="text-lg font-bold text-swap">✗ قضیه‌ی اصلی اینجا کاربرد ندارد. {res.reason}</p>}
              {res.applies && (
                <table dir="ltr" className="w-full text-center">
                  <caption className="mb-1 text-right text-sm text-muted">مقدار دقیق T(n) با T(1)=1 و نسبتش به جواب؛ نسبت به یک عدد ثابت میل می‌کند.</caption>
                  <thead className="text-muted"><tr><th>n</th><th>T(n)</th><th>T(n) / Θ</th></tr></thead>
                  <tbody>{rows.map((m) => {
                    const t = evalRecurrence({ a, b, p, k }, m);
                    return <tr key={m} className="border-t border-line"><td>{b ** m}</td><td>{t.toLocaleString('en', { maximumFractionDigits: 0 })}</td><td>{(t / res.theta(b ** m)).toFixed(3)}</td></tr>;
                  })}</tbody>
                </table>
              )}
            </Block>
          )}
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
