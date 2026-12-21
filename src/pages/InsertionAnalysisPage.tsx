import { useState } from 'react';
import { play } from '../audio/sfx';
import { analyzeInsertion } from '../algorithms/insertionAnalysis';
import { parseInput } from '../algorithms/parseInput';
import Block from '../components/Block';
import Formula from '../components/Formula';
import Tabs from '../components/Tabs';

const field = 'rounded-xl border border-line bg-bg px-3 py-2';
const chip = 'rounded-full border border-line px-3 py-1 text-sm hover:bg-soft';
const example = [5, 2, 4, 6, 1, 3];
const presets = [
  { label: 'بهترین حالت (مرتب)', make: () => [1, 2, 3, 7, 9, 14, 15] },
  { label: 'بدترین حالت (وارونه)', make: () => [15, 14, 9, 7, 3, 2, 1] },
  { label: 'مثال درس', make: () => example },
  { label: 'تصادفی', make: () => Array.from({ length: 8 }, () => 1 + Math.floor(Math.random() * 30)) },
];
const tex = {
  total: String.raw`\begin{aligned}T(n) &= c_1 n + c_2(n-1) + c_3(n-1) + c_4\sum_{j=2}^{n} t_j \\ &\quad + c_5\sum_{j=2}^{n}(t_j-1) + c_6\sum_{j=2}^{n}(t_j-1) + c_7(n-1)\end{aligned}`,
  short: String.raw`T(n) = An + B + C\sum_{j=2}^{n} t_j`,
  best: String.raw`t_j = 1 \;\Rightarrow\; T(n) = an + b = \Theta(n)`,
  worst: String.raw`\begin{aligned}t_j = j \;\Rightarrow\; T(n) &= c_1 n + c_2(n-1) + c_3(n-1) + c_4\left(\frac{n(n+1)}{2}-1\right) \\ &\quad + c_5\,\frac{n(n-1)}{2} + c_6\,\frac{n(n-1)}{2} + c_7(n-1) \\ &= an^2 + bn + c = \Theta(n^2)\end{aligned}`,
};

export default function InsertionAnalysisPage() {
  const [text, setText] = useState(example.join(' '));
  const [values, setValues] = useState(example);
  const [error, setError] = useState('');
  const apply = (input: string) => {
    setText(input);
    const r = parseInput(input);
    if (!r.ok) return setError(r.error);
    setError('');
    setValues(r.values);
    play('sorted'); // نتیجه‌ی تحلیل تازه نشان داده شد
  };
  const { rows, counts } = analyzeInsertion(values);
  const maxT = Math.max(1, ...rows.map((r) => r.t));
  const n = values.length;

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-black sm:text-5xl">تحلیل مرتب‌سازی درجی</h1>
        <p dir="ltr" className="text-right text-muted">(Insertion Sort Analysis)</p>
      </header>
      <Tabs
        sim={<>
          <Block n="۱" title="آرایه را بنویسید" help="عددها را با فاصله یا ویرگول بنویسید. «بهترین حالت» آرایه‌ی مرتب و «بدترین حالت» آرایه‌ی وارونه است." hint="t_j یعنی شرط while در دور j چند بار اجرا می‌شود. بهترین و بدترین حالت را با دکمه‌ها ببینید.">
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); apply(text); }}>
              <input aria-label="آرایه" dir="ltr" value={text} onChange={(e) => setText(e.target.value)} className={`${field} min-w-0 flex-1 font-mono`} />
              <button className="rounded-xl bg-brand px-5 py-2 font-bold text-bg">محاسبه</button>
            </form>
            <div className="flex flex-wrap gap-2">{presets.map((p) => <button key={p.label} className={chip} onClick={() => apply(p.make().join(' '))}>{p.label}</button>)}</div>
            {error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}
          </Block>
          <Block n="۲" title={`مقدار t_j در هر دور (n = ${n.toLocaleString('fa-IR')})`} help="t_j تعداد دفعاتی است که شرط while در دور j اجرا می‌شود. هر ستون یک دور را نشان می‌دهد و عدد بالایش t_j است.">
            {rows.length === 0 ? <p className="text-muted">برای دیدن دورها حداقل دو عدد لازم است.</p> : (
              <ul dir="ltr" className="flex items-end gap-2 overflow-x-auto pb-1">
                {rows.map((r) => (
                  <li key={r.j} className="flex w-12 shrink-0 flex-col items-center gap-1">
                    <b>{r.t}</b>
                    <div className="w-full rounded-t-lg bg-brand" style={{ height: `${(r.t / maxT) * 120 + 8}px` }} />
                    <span className="text-xs text-muted">j={r.j}</span>
                  </li>
                ))}
              </ul>
            )}
          </Block>
          <Block n="۳" title="تعداد اجرای هر خط" help="برای هر خط الگوریتم، تعداد کل دفعات اجرا روی آرایه‌ی شما نوشته شده است. هزینه‌ی هر اجرا مقدار ثابت c است." hint="هر خط در مجموع چند بار اجرا می‌شود؛ هزینه‌ی هر اجرا c است.">
            <table dir="ltr" className="w-full text-left">
              <thead className="text-muted"><tr><th className="p-1">line</th><th>cost</th><th>times</th></tr></thead>
              <tbody>{counts.map(([line, c, times]) => (
                <tr key={line} className="border-t border-line"><td className="p-1 font-mono">{line}</td><td>{c}</td><td className="font-bold">{times}</td></tr>
              ))}</tbody>
            </table>
          </Block>
        </>}
        lesson={<section className="space-y-3 rounded-3xl border border-line bg-panel p-4 sm:p-6">
          <p className="border-s-4 border-brand ps-3 leading-8">بهترین حالت (Best Case): حد پایینی از زمان اجرا؛ کمترین زمان اجرا روی ورودی‌هایی به اندازه‌ی n.</p>
          <p className="border-s-4 border-brand ps-3 leading-8">بدترین حالت (Worst Case): حد بالایی از زمان اجرا؛ بیشترین زمان اجرا روی ورودی‌هایی به اندازه‌ی n.</p>
          <p className="border-s-4 border-brand ps-3 leading-8">حالت میانگین (Average Case): متوسط زمان اجرا روی همه‌ی ورودی‌های به اندازه‌ی n، با فرض اینکه همه‌ی ترتیب‌های ورودی احتمال برابر دارند.</p>
        </section>}
        analysis={<section className="space-y-4 rounded-3xl border border-line bg-panel p-4 sm:p-6">
          <p>t_j: تعداد دفعاتی که شرط while در دور j اجرا می‌شود.</p>
          <Formula tex={tex.total} />
          <Formula tex={tex.short} />
          <h2 className="text-lg font-bold">بهترین حالت: آرایه از قبل مرتب است</h2>
          <Formula tex={tex.best} />
          <h2 className="text-lg font-bold">بدترین حالت: آرایه وارونه است</h2>
          <Formula tex={tex.worst} />
          <h2 className="text-lg font-bold">حالت میانگین</h2>
          <p className="leading-8">هر ترتیب و وارونه‌ی آن روی هم n(n−1)/2 جابه‌جایی دارند، پس به‌طور متوسط حدود n²/4 جابه‌جایی انجام می‌شود.</p>
        </section>}
      />
    </div>
  );
}
