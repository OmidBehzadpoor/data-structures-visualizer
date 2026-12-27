import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { countCompares, quickLine, quickSteps, type Pivot, type QuickState } from '../algorithms/quickSort';
import { parseInput } from '../algorithms/parseInput';
import type { Step } from '../algorithms/types';
import { quickCue } from '../audio/cues';
import CodeBlock from '../components/CodeBlock';
import Formula from '../components/Formula';
import StepLab from '../components/StepLab';
import Tabs from '../components/Tabs';
import { panel } from '../components/ui';
import { MAX_EXPERIMENT, MAX_QUICK_ITEMS, caseTable, expectedCompares, experimentInput, quickCode, quickPresets, threeWayCode, type InputKind } from '../content/quickSort';
import { barsFrame } from '../gif/frames';
import { bidi } from '../text/bidi';
import QuickView, { quickColors, quickHighlightIds, quickLegend, quickRange, quickRoles, quickStats } from '../visualizers/QuickView';

const fa = (n: number) => n.toLocaleString('fa-IR', { maximumFractionDigits: 0 });
const pivots: { value: Pivot; label: string; extra?: boolean }[] = [
  { value: 'first', label: 'اولین عنصر (روش درس)' },
  { value: 'random', label: 'تصادفی' },
  { value: 'last', label: 'آخرین عنصر' },
  { value: 'median', label: 'میانه‌ی سه', extra: true },
];

const Badge = () => <span className="ms-1 rounded-full border border-compare px-2 py-0.5 text-xs font-bold">برای علاقه‌مندان</span>;
/** مطالبی که در درس نیامده: بسته و با برچسب، تا با متن اصلی قاطی نشوند */
const Extra = ({ t, children }: { t: string; children: ReactNode }) => (
  <details className="min-w-0 rounded-3xl border-2 border-dashed border-line p-4 sm:p-6">
    <summary className="cursor-pointer text-lg font-black">{t} <Badge /></summary>
    <div className="mt-3 space-y-3">{children}</div>
  </details>
);

const S = ({ t, children }: { t: string; children: ReactNode }) => <section className={panel}><h2 className="text-xl font-black">{t}</h2><div className="space-y-3">{children}</div></section>;
const P = ({ t }: { t: string }) => <p className="leading-8">{bidi(t)}</p>;
const Ul = ({ items }: { items: string[] }) => <ul className="list-disc space-y-1 ps-5 leading-8">{items.map((x) => <li key={x}>{bidi(x)}</li>)}</ul>;
const Table = ({ head, rows, caption }: { head: string[]; rows: (string | number)[][]; caption?: string }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-center">
      {caption && <caption className="pb-2 text-sm text-muted">{caption}</caption>}
      <thead><tr>{head.map((h) => <th key={h} scope="col" className="border border-line bg-soft p-2">{bidi(h)}</th>)}</tr></thead>
      <tbody>{rows.map((r, k) => <tr key={k}>{r.map((c, i) => <td key={i} className="border border-line p-2"><bdi>{typeof c === 'number' ? fa(c) : bidi(c)}</bdi></td>)}</tr>)}</tbody>
    </table>
  </div>
);
const Fig = ({ t, step }: { t: string; step: Step<QuickState> }) => <figure className="min-w-0"><figcaption className="mb-1 font-bold">{t}</figcaption><div className="stage rounded-2xl p-3"><QuickView step={step} /></div></figure>;

const demo = quickPresets[0]!.values; // مثال درس
const demoSteps = quickSteps(demo, 'first');
const still = (s: Step<QuickState>): Step<QuickState> => ({ ...s, highlight: [], state: { ...s.state, swapping: false, calls: [] } });
const pivotChosen = still(demoSteps.find((s) => s.codeLine === quickLine('pivot', 'first'))!);
const pivotPlaced = still(demoSteps.find((s) => s.codeLine === quickLine('place', 'first'))!);

/** ردیف‌های اولین PARTITION مثال درس (اندیس‌ها از ۱) */
function firstPartition(input: readonly number[]) {
  const a = [...input], x = a[0]!;
  let i = 0;
  const rows: (string | number)[][] = [];
  for (let j = 1; j < a.length; j++) {
    const v = a[j]!, small = v <= x;
    if (small) { i++; [a[i], a[j]] = [a[j]!, a[i]!]; }
    rows.push([j + 1, v, small ? 'بله' : 'نه', i + 1, a.join('  ')]);
  }
  [a[0], a[i]] = [a[i]!, a[0]!];
  rows.push(['پایان', x, 'محور', i + 1, a.join('  ')]);
  return rows;
}

const kinds: [InputKind, string][] = [['random', 'تصادفی'], ['sorted', 'مرتب'], ['reversed', 'وارونه'], ['equal', 'همه برابر']];

function Experiment() {
  const [n, setN] = useState(500);
  const [kind, setKind] = useState<InputKind>('sorted');
  const rows = useMemo(() => {
    const a = experimentInput(kind, n);
    return pivots.map((p) => ({ label: p.extra ? `${p.label} ★` : p.label, count: countCompares(a, p.value, 5) }));
  }, [n, kind]);
  const worst = (n * (n - 1)) / 2, nlog = n * Math.log2(n);
  return (
    <div className="space-y-3">
      <div role="group" aria-label="نوع ورودی" className="flex flex-wrap gap-2 text-sm">
        {kinds.map(([k, label]) => <button type="button" key={k} aria-pressed={kind === k} onClick={() => setKind(k)} className={`rounded-full border px-3 py-1 ${kind === k ? 'border-brand bg-brand font-bold text-bg' : 'border-line hover:bg-soft'}`}>{label}</button>)}
      </div>
      <label className="flex flex-wrap items-center gap-3 font-bold">تعداد عددها: {fa(n)}
        <input type="range" min="10" max={MAX_EXPERIMENT} step="10" value={n} onChange={(e) => setN(Number(e.target.value))} aria-label="تعداد عددها در آزمایش" className="min-w-48 flex-1" />
      </label>
      <div className="space-y-2">
        {rows.map((r) => (
          <div key={r.label} className="grid grid-cols-[7rem_1fr_6rem] items-center gap-2 text-sm">
            <span className="font-bold">{r.label}</span>
            <span className="h-4 rounded-full bg-soft"><span className="block h-4 rounded-full bg-bar" style={{ width: `${Math.max(1, (100 * r.count) / worst)}%` }} /></span>
            <span className="text-left">{fa(r.count)}</span>
          </div>
        ))}
      </div>
      <p className="text-sm text-muted">★ خارج از درس. طول کامل نوار برابر بدترین حالت n(n−1)/2 = {fa(worst)} است. برای مقایسه، n·log₂n برابر {fa(nlog)} است. عددها همین حالا در مرورگر شمرده می‌شوند.</p>
    </div>
  );
}

function CaseTable() {
  const rows = useMemo(() => caseTable(), []);
  return <Table caption="تعداد مقایسه‌ها (ورودی تصادفی: میانگین ۲۰۰ اجرا)" head={['n', 'تصادفی، محور اول', 'مرتب، محور اول', 'مرتب، محور تصادفی', 'مرتب، میانه‌ی سه', 'فرمول 2(n+1)Hₙ − 4n', 'n log₂n']}
    rows={rows.map((r) => [r.n, r.average, r.worst, r.sortedRandomPivot, r.sortedMedianPivot, expectedCompares(r.n), r.nlogn])} />;
}

const quiz: [string, string][] = [
  ['بعد از اولین PARTITION چه چیزی قطعی است؟', 'محور سر جای نهایی خودش است؛ همه‌ی عددهای چپش کوچک‌تر یا مساوی و همه‌ی عددهای راستش بزرگ‌ترند. اما هیچ‌کدام از دو طرف لزوماً مرتب نیستند.'],
  ['برای [6, 10, 13, 5, 8, 3, 2, 11] با محور اول، بعد از اولین PARTITION آرایه چیست؟', 'محور 6 است و آرایه [2, 5, 3, 6, 8, 13, 10, 11] می‌شود؛ 6 در خانه‌ی 4 سر جای نهایی خود است.'],
  ['چرا آرایه‌ی از قبل مرتب (صعودی یا نزولی) برای محور اول بدترین حالت است؟', 'چون محور همیشه کوچک‌ترین یا بزرگ‌ترین عدد است و یک طرف هیچ عضوی ندارد. تعداد مقایسه‌ها n(n−1)/2 می‌شود.'],
  ['اگر محور همیشه آرایه را به نسبت ۱ به ۹ تقسیم کند، زمان چه می‌شود؟', 'باز هم Θ(n log n). هر سطح حداکثر cn کار دارد و عمق حداکثر log₁₀⁄₉ n است.'],
  ['چرا در نسخه‌ی تصادفی هیچ ورودی خاصی بدترین حالت را نمی‌سازد؟', 'چون محور با عدد تصادفی انتخاب می‌شود، نه بر اساس جای عددها؛ بدترین حالت فقط به بدشانسی مولد تصادفی بستگی دارد.'],
  ['فرق اصلی با مرتب‌سازی ادغامی چیست؟', 'در ادغامی کار اصلی در ترکیب است و تقسیم ساده است؛ در سریع کار اصلی در تقسیم است و ترکیبی لازم نیست. ادغامی حافظه‌ی کمکی می‌خواهد و سریع درجاست.'],
];

export default function QuickSortPage() {
  const [text, setText] = useState(demo.join(' '));
  const [values, setValues] = useState(demo);
  const [pivot, setPivot] = useState<Pivot>('first');
  const [error, setError] = useState('');
  const apply = (raw: string) => {
    setText(raw);
    const r = parseInput(raw);
    if (!r.ok) return setError(r.error);
    if (r.values.length > MAX_QUICK_ITEMS) return setError(`حداکثر ${fa(MAX_QUICK_ITEMS)} عدد وارد کنید.`);
    setError('');
    setValues(r.values);
  };
  const build = useCallback(() => quickSteps(values, pivot), [values, pivot]);
  const code = quickCode(pivot);
  const gif = useCallback((step: Step<QuickState>) => {
    const roles = quickRoles(step);
    return barsFrame(step.state.items, quickHighlightIds(step), step.state.swapping, 0, step.message, (item, k) => {
      const r = roles(item, k);
      return { fill: quickColors[r.role as keyof typeof quickColors], mark: r.mark, faded: r.faded };
    }, {
      range: quickRange(step.state),
      stats: quickStats(step.state),
      legend: quickLegend.map(([role, label]) => [quickColors[role], label]),
    });
  }, []);
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-black sm:text-5xl">مرتب‌سازی سریع</h1>
        <p dir="ltr" className="text-right text-muted">(Quick Sort)</p>
      </header>
      <Tabs
        sim={<>
          <form className={panel} onSubmit={(e) => { e.preventDefault(); apply(text); }}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label htmlFor="quick-input" className="font-bold">آرایه</label>
              <input id="quick-input" name="quick-input" dir="ltr" value={text} onChange={(e) => setText(e.target.value)} placeholder="7 2 9 4 3"
                className="min-w-0 flex-1 rounded-xl border border-line bg-bg px-4 py-2 font-mono" />
              <button className="rounded-xl bg-brand px-6 py-2 font-bold text-bg">اجرا</button>
            </div>
            <div role="group" aria-label="نمونه‌داده" className="flex flex-wrap gap-2 text-sm">
              {quickPresets.map((p) => <button type="button" key={p.label} onClick={() => apply(p.values.join(' '))} className="rounded-full border border-line px-3 py-1 hover:bg-soft">{p.label}</button>)}
            </div>
            <fieldset className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <legend className="mb-1 font-bold">محور (pivot)</legend>
              {pivots.map((p) => (
                <label key={p.value} className="flex min-h-11 cursor-pointer items-center gap-2">
                  <input type="radio" name="pivot" checked={pivot === p.value} onChange={() => setPivot(p.value)} />
                  {p.label}
                  {p.extra && <Badge />}
                </label>
              ))}
            </fieldset>
            {error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}
          </form>
          <StepLab key={`${values.join(',')}-${pivot}`} build={build} View={QuickView} code={code} cue={quickCue} gif={gif} />
        </>}
        lesson={<>
          <S t="ایده">
            <Ul items={[
              'تقسیم: یک عضو مثل x را از آرایه انتخاب می‌کنیم و آرایه را طوری دو بخش می‌کنیم که یک بخش کوچک‌تر یا مساوی x و بخش دیگر بزرگ‌تر از آن باشد. x دقیقاً سر جای نهایی‌اش قرار می‌گیرد.',
              'حل: هر کدام از دو بخش را به صورت بازگشتی مرتب می‌کنیم.',
              'ترکیب: کار خاصی لازم نیست.',
              'هزینه‌ی عمل تقسیم خطی است: Θ(n).',
            ]} />
            <P t="مرتب‌سازی سریع آرایه را درجا مرتب می‌کند (مثل مرتب‌سازی درجی) و برخلاف مرتب‌سازی ادغامی به حافظه‌ی اضافی برای عناصر نیاز ندارد. پیاده‌سازی‌های سریعی دارد و به همین دلیل بسیار به کار می‌رود." />
          </S>
          <S t="PARTITION (محور: اولین عنصر)">
            <P t="محور x = A[p] است. i از p شروع می‌شود و j از p+1 تا q جلو می‌رود. در هر لحظه آرایه چهار بخش دارد: x در خانه‌ی p، عددهای ≤ x از p+1 تا i، عددهای بزرگ‌تر از x از i+1 تا j−1 و عددهای دیده‌نشده از j تا q." />
            <P t="اگر A[j] ≤ x بود، i را یکی زیاد می‌کنیم و A[i] را با A[j] جابه‌جا می‌کنیم. آخر کار A[p] را با A[i] عوض می‌کنیم تا محور سر جای نهایی‌اش برود و i را برمی‌گردانیم." />
            <CodeBlock code={quickCode('first')} />
            <P t="فراخوانی اول: QUICKSORT(A, 1, n)" />
          </S>
          <S t="ردگیری مثال درس">
            <div className="grid gap-3 md:grid-cols-2">
              <Fig t="محور انتخاب شد (6)" step={pivotChosen} />
              <Fig t="محور سر جای نهایی نشست" step={pivotPlaced} />
            </div>
            <Table head={['j', 'A[j]', 'A[j] ≤ 6؟', 'i', 'آرایه بعد از این قدم']} rows={firstPartition(demo)} />
          </S>
          <S t="انتخاب محور">
            <Table head={['روش', 'کار', 'بدترین حالت']} rows={[
              ['اولین عنصر', 'x = A[p]', 'آرایه‌ی مرتب (صعودی یا نزولی)'],
              ['تصادفی', 'عنصر تصادفی را با A[p] عوض می‌کنیم', 'هیچ ورودی خاصی؛ فقط بدشانسی'],
              ['آخرین عنصر (Lomuto)', 'x = A[q]', 'آرایه‌ی مرتب'],
            ]} />
            <h3 className="font-bold">محور تصادفی: RANDOM-PARTITION</h3>
            <CodeBlock code={quickCode('random').split('\n\n')[1]!} />
            <h3 className="font-bold">محور آخرین عنصر</h3>
            <CodeBlock code={quickCode('last').split('\n\n')[1]!} />
            <P t="در شبیه‌ساز نمونه‌ی «از قبل مرتب» را بزنید و محور را عوض کنید. درخت بازگشت زیر صحنه با محور اول یک زنجیر بلند می‌شود و با محور تصادفی پهن و کوتاه." />
          </S>
          <S t="جمع‌بندی">
            <Ul items={[
              'مرتب‌سازی سریعِ تصادفی از نظر هزینه با مرتب‌سازی ادغامی هم‌رتبه است.',
              'چون به حافظه‌ی اضافی برای عناصر نیاز ندارد، معمولاً انتخاب اول برای مرتب‌سازی است و در عمل از ادغامی سریع‌تر اجرا می‌شود.',
              'درجا است، ولی برای بازگشت به پشته نیاز دارد که اندازه‌ی آن بسته به محور بین log n و n است.',
              'پایدار نیست؛ یعنی ترتیب اولیه‌ی عناصر برابر ممکن است به هم بخورد.',
            ]} />
            <p className="leading-8">برای دیدن روش تقسیم و حل با ترکیب، <Link className="font-bold text-brand underline" to="/merge-sort">مرتب‌سازی ادغامی</Link> را ببینید.</p>
          </S>
          <S t="خودآزمایی">
            {quiz.map(([q, a]) => (
              <details key={q} className="rounded-2xl bg-soft px-4 py-2"><summary className="cursor-pointer font-bold">{bidi(q)}</summary><P t={a} /></details>
            ))}
          </S>
          <Extra t="محور «میانه‌ی سه»">
            <P t="به جای یک عنصر، میانه‌ی اول، وسط و آخر بازه را محور می‌کنیم. ورودی مرتب را خوب تقسیم می‌کند، ولی ورودی‌های خاصی هنوز n² می‌سازند." />
            <CodeBlock code={quickCode('median').split('\n\n')[1]!} />
          </Extra>
          <Extra t="عددهای تکراری و partition سه‌بخشی">
            <P t="وقتی عددهای برابر زیادند، partition دوبخشی همه‌ی برابرها را به یک طرف می‌فرستد و زمان به n² نزدیک می‌شود. راه حل این است که آرایه را سه بخش کنیم: کوچک‌تر از محور، برابر محور و بزرگ‌تر از محور. بخش برابرها سر جایش است و دیگر وارد بازگشت نمی‌شود." />
            <CodeBlock code={threeWayCode} />
          </Extra>
          <Extra t="شیوه‌ی Hoare و کاربردهای دیگر">
            <Ul items={[
              'شیوه‌ی Hoare دو اشاره‌گر را از دو سر آرایه به سمت هم می‌برد و معمولاً جابه‌جایی کمتری انجام می‌دهد، ولی محور را لزوماً سر جای نهایی نمی‌گذارد.',
              'کتابخانه‌ها برای تضمین n log n ترکیبی به کار می‌برند: اگر عمق بازگشت زیاد شد به مرتب‌سازی هرمی می‌روند (introsort) و بازه‌های کوچک را درجی مرتب می‌کنند.',
              'ایده‌ی partition برای پیدا کردن k‌امین کوچک‌ترین عدد هم به کار می‌رود (quickselect).',
              'مثال ناپایداری با محور آخر: در 3a, 3b, 1 محور 1 است؛ جابه‌جایی آخر 1 را با 3a عوض می‌کند و نتیجه 1, 3b, 3a می‌شود.',
            ]} />
          </Extra>
        </>}
        analysis={<>
          <S t="فرض‌ها و هزینه‌ها">
            <P t="فرض می‌کنیم اعضای آرایه تکراری نیستند. انتخاب محور زمان ثابت O(1) دارد، تقسیم زمان خطی O(n)، و بقیه‌ی زمان مال دو فراخوانی بازگشتی است. اگر i تعداد عناصر بخش اول باشد:" />
            <Formula tex="T(N)=T(i)+T(N-i-1)+cN" />
          </S>
          <S t="بدترین حالت">
            <P t="آرایه از قبل مرتب است و تقسیم همیشه حول کمترین یا بیشترین مقدار انجام می‌شود؛ یکی از دو بخش هیچ عضوی ندارد. درخت بازگشت زنجیری به ارتفاع n است:" />
            <Formula tex="T(n)=T(0)+T(n-1)+cn=\Theta\!\left(\sum_{k=1}^{n}k\right)=\Theta(n^2)" />
            <P t="تعداد مقایسه‌ها در این حالت n(n−1)/2 است." />
          </S>
          <S t="بهترین حالت">
            <P t="دو بخش تقریباً هم‌اندازه‌اند (محور همیشه میانه‌ی آرایه است) و اندازه‌ی مسئله هر بار نصف می‌شود:" />
            <Formula tex="T(n)=2T(n/2)+cn=\Theta(n\log n)" />
            <Formula tex="\frac{T(N)}{N}=\frac{T(N/2)}{N/2}+c=\dots=\frac{T(1)}{1}+c\log N" />
          </S>
          <S t="تقسیم ۱۰٪ و ۹۰٪">
            <P t="اگر همیشه ۱۰٪ عناصر در یک بخش و ۹۰٪ در بخش دیگر بیفتند، چه می‌شود؟" />
            <Formula tex="T(n)=T(n/10)+T(9n/10)+cn" />
            <P t="در درخت بازگشت، جمع کار هر سطح حداکثر cn است. کوتاه‌ترین شاخه عمق log₁₀ n و بلندترین عمق log₁₀⁄₉ n دارد و تعداد برگ‌ها O(n) است:" />
            <Formula tex="cn\log_{10}n\;\le\;T(n)\;\le\;cn\log_{10/9}n\quad\Rightarrow\quad T(n)=\Theta(n\lg n)" />
          </S>
          <S t="مرتب‌سازی سریع تصادفی">
            <P t="هزینه‌ی الگوریتم را عمل تقسیم تعیین می‌کند؛ با انتخاب تصادفی محور امیدواریم بیشتر تقسیم‌ها متوازن باشند:" />
            <Ul items={[
              'زمان اجرا مستقل از مقادیر و توزیع ورودی است.',
              'هیچ ورودی خاصی بدترین حالت را نمی‌سازد.',
              'احتمال وقوع بدترین حالت فقط به مولد اعداد (شبه‌)تصادفی بستگی دارد.',
            ]} />
          </S>
          <S t="خلاصه">
            <Table head={['بهترین حالت', 'متوسط', 'بدترین حالت']} rows={[['O(n log n)', 'O(n log n)', 'O(n²)']]} />
          </S>
          <Extra t="محاسبه‌ی دقیق میانگین">
            <P t="عددها را به ترتیب z₁ < z₂ < … < zₙ بنامید. دو عدد zᵢ و zⱼ فقط وقتی با هم مقایسه می‌شوند که از میان zᵢ تا zⱼ اولین محور یکی از همین دو باشد؛ احتمال آن 2/(j−i+1) است. با جمع روی همه‌ی جفت‌ها:" />
            <Formula tex="E[C]=\sum_{i<j}\frac{2}{j-i+1}=2(n+1)H_n-4n\approx 1.39\,n\log_2 n" />
            <CaseTable />
          </Extra>
          <Extra t="آزمایش تعداد مقایسه‌ها">
            <P t="نوع ورودی و اندازه را عوض کنید و ببینید روش‌های انتخاب محور چند مقایسه انجام می‌دهند." />
            <Experiment />
          </Extra>
          <Extra t="عمق پشته و مقایسه با روش‌های دیگر">
            <P t="اگر فقط روی طرف کوچک‌تر بازگشت کنیم و طرف بزرگ‌تر را در یک حلقه ادامه دهیم، عمق پشته حتی در بدترین حالت O(log n) می‌ماند (زمان همان n² است)." />
            <Table head={['روش', 'بهترین', 'میانگین', 'بدترین', 'حافظه‌ی کمکی', 'پایدار']} rows={[
              ['سریع', 'n log n', 'n log n', 'n²', 'log n (میانگین)', 'خیر'],
              ['ادغامی', 'n log n', 'n log n', 'n log n', 'n', 'بله'],
              ['هرمی', 'n log n', 'n log n', 'n log n', '۱', 'خیر'],
              ['درجی', 'n', 'n²', 'n²', '۱', 'بله'],
            ]} />
          </Extra>
        </>}
      />
    </div>
  );
}
