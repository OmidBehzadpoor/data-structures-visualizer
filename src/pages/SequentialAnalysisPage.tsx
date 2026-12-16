import { useState } from 'react';
import { countOps, type LoopAlgo } from '../algorithms/loopCount';
import Block from '../components/Block';
import CodeBlock from '../components/CodeBlock';
import Formula from '../components/Formula';
import Tabs from '../components/Tabs';

const panel = 'space-y-3 rounded-3xl border border-line bg-panel p-4 sm:p-6';
const algos: Record<LoopAlgo, { name: string; code: string; max: number; answer: string; tex: string }> = {
  mystry: {
    name: 'Mystry', max: 30, answer: 'O(n³)',
    code: `Mystry(n)
1  for i ← 1 to n-1
2    do for j ← i+1 to n
3      do for k ← 1 to j
4        do some O(1) statements`,
    tex: String.raw`\sum_{i=1}^{n-1}\sum_{j=i+1}^{n}\sum_{k=1}^{j} C = \sum_{i=1}^{n-1}\sum_{j=i+1}^{n} j = O(n^3)`,
  },
  veryOdd: {
    name: 'VeryOdd', max: 60, answer: 'O(n²)',
    code: `VeryOdd(n)
1  for i ← 1 to n
2    do if odd(i)
3      then for j ← 1 to n
4        do x ← x + 1
5      for k ← 1 to i
6        do y ← y + 1`,
    tex: String.raw`\sum_{i=1}^{n}\sum_{j=1}^{n} C + \sum_{i=1}^{n}\sum_{k=1}^{i} C = \sum_{i=1}^{n} n + \sum_{i=1}^{n} i = O(n^2)`,
  },
  halving: {
    name: 'حلقه‌ی while', max: 10, answer: 'O(log n)',
    code: `i = n;
while i >= 1 do
    i = i / 2;`,
    tex: String.raw`n=2^m \;\Rightarrow\; \text{تعداد تکرار} \sim \log_2 n`,
  },
};

export default function SequentialAnalysisPage() {
  const [algo, setAlgo] = useState<LoopAlgo>('mystry');
  const [text, setText] = useState('8');
  const a = algos[algo];
  const halving = algo === 'halving';
  const n = Number(text);
  // برای while فقط توان‌های ۲ (n = 2^m) ورودی معتبر است
  const ok = Number.isInteger(n) && n >= 1 && n <= (halving ? 2 ** a.max : a.max) && (!halving || Number.isInteger(Math.log2(n)));
  const sizes = halving ? Array.from({ length: 8 }, (_, i) => 2 ** i) : Array.from({ length: 10 }, (_, i) => i + 1);
  const counts = sizes.map((s) => countOps(algo, s));
  const top = Math.max(...counts, 1);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-black sm:text-5xl">تحلیل الگوریتم‌های ترتیبی</h1>
        <p dir="ltr" className="text-right text-muted">(Analysis of Sequential Algorithms)</p>
      </header>
      <Tabs
        sim={<>
          <Block n="۱" title="یک الگوریتم را انتخاب کنید" help="هر گزینه یک الگوریتم از تمرین‌های درس است و کدش زیر دکمه‌ها نمایش داده می‌شود.">
            <div className="flex flex-wrap gap-2">
              {(Object.keys(algos) as LoopAlgo[]).map((k) => (
                <button key={k} aria-pressed={algo === k} onClick={() => { setAlgo(k); setText(k === 'halving' ? '8' : '5'); }}
                  className={`rounded-full border border-line px-4 py-1 ${algo === k ? 'bg-brand font-bold text-bg' : 'bg-panel'}`}>{algos[k].name}</button>
              ))}
            </div>
            <CodeBlock code={a.code} />
          </Block>
          <Block n="۲" title="n را بنویسید و تعداد اجرای دستورها را ببینید" help="n را بنویسید تا تعداد دفعات اجرای دستورهای ساده‌ی الگوریتم شمرده شود. نمودار پایین رشد این تعداد را برای nهای کوچک‌تر نشان می‌دهد." hint={halving ? 'n باید توانی از ۲ باشد (۱، ۲، ۴، ۸، …).' : `n عددی بین ۱ تا ${a.max.toLocaleString('fa-IR')}.`}>
            <label className="flex items-center gap-3">n
              <input dir="ltr" inputMode="numeric" value={text} onChange={(e) => setText(e.target.value)} className="w-28 rounded-xl border border-line bg-bg px-3 py-2 font-mono" />
            </label>
            {ok
              ? <p className="text-xl">تعداد اجرا: <b>{countOps(algo, n).toLocaleString('fa-IR')}</b></p>
              : <p role="alert" className="font-bold text-swap">⚠ {halving ? 'n را توانی از ۲ (تا ۱۰۲۴) بنویسید.' : `یک عدد صحیح بین ۱ تا ${a.max} بنویسید.`}</p>}
            <ul dir="ltr" className="flex items-end gap-2 overflow-x-auto pb-1" aria-label="رشد تعداد اجرا">
              {sizes.map((s, i) => (
                <li key={s} className="flex w-12 shrink-0 flex-col items-center gap-1 text-xs">
                  <b>{counts[i]}</b>
                  <div className="w-full rounded-t-lg bg-brand" style={{ height: `${(counts[i]! / top) * 110 + 6}px` }} />
                  <span className="text-muted">n={s}</span>
                </li>
              ))}
            </ul>
          </Block>
        </>}
        lesson={<section className={panel}>
          {[
            'اگر p1 و p2 دو قطعه برنامه‌ی مستقل با زمان‌های T1(n) و T2(n) باشند، زمان اجرای متوالی آن‌ها برابر مقدار بیشینه‌ی این دو است.',
            'در ساختار if … then … else، زمان اجرا برابر بیشینه‌ی زمان دو قسمت است.',
            'حلقه‌ی for: زمان اجرا مجموع زمان دورهای حلقه است.',
            'حلقه‌ی while: زمان اجرا به تعداد دفعات تکرار شرط و زمان بدنه بستگی دارد.',
          ].map((t) => <p key={t} className="border-s-4 border-brand ps-3 leading-8">{t}</p>)}
        </section>}
        analysis={<section className={panel}>
          <h2 className="text-lg font-bold">{a.name}: {a.answer}</h2>
          <Formula tex={a.tex} />
        </section>}
      />
    </div>
  );
}
