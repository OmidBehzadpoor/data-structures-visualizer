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
import QuickView, { quickColors, quickHighlightIds, quickRoles } from '../visualizers/QuickView';

const fa = (n: number) => n.toLocaleString('fa-IR', { maximumFractionDigits: 0 });
const pivots: { value: Pivot; label: string }[] = [
  { value: 'last', label: 'آخرین عنصر' },
  { value: 'random', label: 'تصادفی' },
  { value: 'median', label: 'میانه‌ی سه' },
];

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

const demo = quickPresets[0]!.values;
const demoSteps = quickSteps(demo, 'last');
const still = (s: Step<QuickState>): Step<QuickState> => ({ ...s, highlight: [], state: { ...s.state, swapping: false, calls: [] } });
const pivotChosen = still(demoSteps.find((s) => s.codeLine === quickLine(8, 'last'))!);
const pivotPlaced = still(demoSteps.find((s) => s.codeLine === quickLine(14, 'last'))!);

/** ردیف‌های اولین partition مثال: برای هر j، تصمیم و آرایه‌ی بعد از آن */
function firstPartition(input: readonly number[]) {
  const a = [...input], p = a.at(-1)!;
  let i = -1;
  const rows: (string | number)[][] = [];
  for (let j = 0; j < a.length - 1; j++) {
    const v = a[j]!, small = v <= p;
    if (small) { i++; [a[i], a[j]] = [a[j]!, a[i]!]; }
    rows.push([j, v, small ? 'بله' : 'نه', i < 0 ? '−۱' : fa(i), a.join('  ')]);
  }
  [a[i + 1], a[a.length - 1]] = [a.at(-1)!, a[i + 1]!];
  rows.push(['پایان', p, 'محور', fa(i + 1), a.join('  ')]);
  return rows;
}

const kinds: [InputKind, string][] = [['random', 'تصادفی'], ['sorted', 'مرتب'], ['reversed', 'وارونه'], ['equal', 'همه برابر']];

function Experiment() {
  const [n, setN] = useState(500);
  const [kind, setKind] = useState<InputKind>('sorted');
  const rows = useMemo(() => {
    const a = experimentInput(kind, n);
    return pivots.map((p) => ({ label: p.label, count: countCompares(a, p.value, 5) }));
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
      <p className="text-sm text-muted">طول کامل نوار برابر بدترین حالت n(n−1)/2 = {fa(worst)} است. برای مقایسه، n·log₂n برابر {fa(nlog)} است. عددها همین حالا در مرورگر شمرده می‌شوند.</p>
    </div>
  );
}

function CaseTable() {
  const rows = useMemo(() => caseTable(), []);
  return <Table caption="تعداد مقایسه‌ها (ورودی تصادفی: میانگین ۲۰۰ اجرا)" head={['n', 'تصادفی، محور آخر', 'مرتب، محور آخر', 'مرتب، محور تصادفی', 'مرتب، میانه‌ی سه', 'فرمول 2(n+1)Hₙ − 4n', 'n log₂n']}
    rows={rows.map((r) => [r.n, r.average, r.worst, r.sortedRandomPivot, r.sortedMedianPivot, expectedCompares(r.n), r.nlogn])} />;
}

const quiz: [string, string][] = [
  ['بعد از اولین partition چه چیزی قطعی است؟', 'محور سر جای نهایی خودش است؛ همه‌ی عددهای چپش کوچک‌تر یا مساوی و همه‌ی عددهای راستش بزرگ‌ترند. اما هیچ‌کدام از دو طرف لزوماً مرتب نیستند.'],
  ['برای [7, 2, 9, 4, 3, 8, 6, 5] با محور آخر، بعد از اولین partition آرایه چیست؟', 'محور ۵ است و آرایه [2, 4, 3, 5, 9, 8, 6, 7] می‌شود. ۵ در خانه‌ی شماره‌ی ۳ سر جای نهایی خود است.'],
  ['چرا آرایه‌ی از قبل مرتب برای محورِ «آخرین عنصر» بدترین حالت است؟', 'چون آخرین عدد همیشه بزرگ‌ترین است؛ یک طرف n−1 عدد می‌گیرد و طرف دیگر هیچ. عمق بازگشت n و تعداد مقایسه‌ها n(n−1)/2 می‌شود.'],
  ['اگر محور همیشه آرایه را به نسبت ۹ به ۱ تقسیم کند، زمان چه می‌شود؟', 'باز هم Θ(n log n). هر سطح حداکثر n کار دارد و عمق حدود log₁₀⁄₉ n است که فقط یک ضریب ثابت با log₂n فرق دارد.'],
  ['همه‌ی عددها برابرند؛ محور تصادفی کمکی می‌کند؟', 'نه. هر محوری برابر بقیه است و شرط ≤ همه را به یک طرف می‌فرستد. راه حل، partition سه‌بخشی است که برابرها را کنار می‌گذارد.'],
  ['فرق اصلی با مرتب‌سازی ادغامی چیست؟', 'در ادغامی کار اصلی در ترکیب است و تقسیم ساده است؛ در سریع کار اصلی در تقسیم است و ترکیبی لازم نیست. ادغامی حافظه‌ی کمکی می‌خواهد و سریع درجاست.'],
];

export default function QuickSortPage() {
  const [text, setText] = useState(demo.join(' '));
  const [values, setValues] = useState(demo);
  const [pivot, setPivot] = useState<Pivot>('last');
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
                </label>
              ))}
            </fieldset>
            {error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}
          </form>
          <StepLab key={`${values.join(',')}-${pivot}`} build={build} View={QuickView} code={code} cue={quickCue} gif={gif} />
        </>}
        lesson={<>
          <S t="ایده">
            <P t="فرض کنید می‌خواهید دانشجوهای یک کلاس را به ترتیب قد بچینید. یک نفر را انتخاب می‌کنید و می‌گویید هر کس کوتاه‌تر است سمت راست او برود و هر کس بلندتر است سمت چپ. همان لحظه جای آن یک نفر برای همیشه مشخص شده است، و حالا همین کار را جداگانه برای هر دو گروه تکرار می‌کنید. این دقیقاً مرتب‌سازی سریع است." />
            <Ul items={[
              'تقسیم: یک عدد را به‌عنوان محور (pivot) برمی‌داریم و آرایه را طوری جابه‌جا می‌کنیم که عددهای کوچک‌تر یا مساوی محور سمت چپ و بزرگ‌ترها سمت راست آن بروند. محور دقیقاً سر جای نهایی‌اش قرار می‌گیرد.',
              'حل: همین کار را بازگشتی روی قسمت چپ و قسمت راست محور انجام می‌دهیم. بازه‌ی خالی یا یک‌عضوی خودش مرتب است.',
              'ترکیب: کاری لازم نیست، چون وقتی دو طرف مرتب شدند کل آرایه مرتب است.',
            ]} />
          </S>
          <S t="مرحله‌ی partition">
            <ol className="list-decimal space-y-2 ps-5 leading-8">
              {[
                'محور آخرین عدد بازه است (در نسخه‌های دیگر، اول عدد انتخابی را با آخر جابه‌جا می‌کنیم).',
                'i مرز کوچک‌ترهاست: هر چه تا خانه‌ی i قرار دارد کوچک‌تر یا مساوی محور است. اول کار i یکی قبل از شروع بازه است.',
                'j از اول بازه تا قبل از محور جلو می‌رود. اگر A[j] ≤ pivot بود، i را یکی زیاد می‌کنیم و A[i] را با A[j] جابه‌جا می‌کنیم.',
                'آخر کار محور را با A[i+1] جابه‌جا می‌کنیم. حالا محور بین دو گروه است.',
              ].map((t) => <li key={t}>{bidi(t)}</li>)}
            </ol>
            <P t="چرا درست است؟ در تمام مدت حلقه این چهار بخش برقرار است: خانه‌های lo تا i کوچک‌تر یا مساوی محورند، خانه‌های i+1 تا j−1 بزرگ‌تر از محورند، خانه‌های j تا hi−1 هنوز دیده نشده‌اند و خانه‌ی hi خود محور است. با تمام شدن حلقه بخش دیده‌نشده خالی می‌شود و جابه‌جایی آخر محور را بین دو گروه می‌گذارد." />
          </S>
          <S t="ردگیری اولین partition">
            <div className="grid gap-3 md:grid-cols-2">
              <Fig t="محور انتخاب شد (۵)" step={pivotChosen} />
              <Fig t="محور سر جای نهایی نشست" step={pivotPlaced} />
            </div>
            <Table head={['j', 'A[j]', 'A[j] ≤ 5؟', 'i', 'آرایه بعد از این قدم']} rows={firstPartition(demo)} />
          </S>
          <S t="کد (Python)">
            <CodeBlock code={quickCode('last')} />
            <P t="برای مرتب کردن کل آرایه quick_sort(A, 0, len(A) - 1) را صدا بزنید. این شیوه‌ی partition به نام Lomuto شناخته می‌شود. شیوه‌ی دیگری هم به نام Hoare وجود دارد که دو اشاره‌گر را از دو سر آرایه به سمت هم می‌برد و معمولاً جابه‌جایی کمتری انجام می‌دهد، ولی محور را لزوماً سر جای نهایی نمی‌گذارد." />
          </S>
          <S t="انتخاب محور">
            <Table head={['روش', 'کار', 'خطر']} rows={[
              ['آخرین (یا اولین) عنصر', 'ساده‌ترین', 'ورودی مرتب یا وارونه آن را به n² می‌کشاند'],
              ['تصادفی', 'یک عدد تصادفی را محور می‌کند', 'بدترین حالت فقط با بدشانسی بسیار کم‌احتمال رخ می‌دهد'],
              ['میانه‌ی سه', 'میانه‌ی اول، وسط و آخر', 'ورودی مرتب را خوب تقسیم می‌کند، ولی ورودی‌های خاصی هنوز n² می‌سازند'],
            ]} />
            <P t="در شبیه‌ساز دکمه‌ی «از قبل مرتب» را بزنید و محور را عوض کنید. درخت بازگشت زیر صحنه با محور آخر به یک زنجیر بلند و با دو روش دیگر به درختی پهن و کوتاه تبدیل می‌شود." />
          </S>
          <S t="عددهای تکراری و partition سه‌بخشی">
            <P t="وقتی عددهای برابر زیادند، partition دوبخشی همه‌ی برابرها را به یک طرف می‌فرستد و زمان به n² نزدیک می‌شود. راه حل این است که آرایه را سه بخش کنیم: کوچک‌تر از محور، برابر محور و بزرگ‌تر از محور. بخش برابرها سر جایش است و دیگر وارد بازگشت نمی‌شود." />
            <CodeBlock code={threeWayCode} />
          </S>
          <S t="کی از آن استفاده کنیم؟">
            <Ul items={[
              'وقتی سرعت در عمل مهم است و حافظه‌ی اضافه نمی‌خواهیم: درجا کار می‌کند و دسترسی‌هایش پشت سر هم است، پس با حافظه‌ی نهان (cache) خوب کنار می‌آید.',
              'وقتی پایداری لازم است (حفظ ترتیب اولیه‌ی عناصر برابر) مناسب نیست؛ مرتب‌سازی ادغامی انتخاب بهتری است.',
              'وقتی تضمین بدترین حالت n log n لازم است، کتابخانه‌ها ترکیبی به کار می‌برند: اگر عمق بازگشت زیاد شد به مرتب‌سازی هرمی می‌روند (introsort) و بازه‌های کوچک را با مرتب‌سازی درجی مرتب می‌کنند.',
              'ایده‌ی partition برای پیدا کردن k‌امین کوچک‌ترین عدد هم به کار می‌رود (quickselect) که فقط یک طرف را دنبال می‌کند و میانگینش خطی است.',
            ]} />
            <p className="leading-8">برای دیدن روش تقسیم و حل با ترکیب، <Link className="font-bold text-brand underline" to="/merge-sort">مرتب‌سازی ادغامی</Link> را ببینید.</p>
          </S>
          <S t="خودآزمایی">
            {quiz.map(([q, a]) => (
              <details key={q} className="rounded-2xl bg-soft px-4 py-2"><summary className="cursor-pointer font-bold">{bidi(q)}</summary><P t={a} /></details>
            ))}
          </S>
        </>}
        analysis={<>
          <S t="هزینه‌ی partition">
            <P t="partition روی بازه‌ای به طول n هر عدد به جز محور را دقیقاً یک بار با محور مقایسه می‌کند (n−1 مقایسه) و حداکثر n جابه‌جایی دارد، پس Θ(n) است. زمان کل به این بستگی دارد که محور بازه را چگونه تقسیم کند. اگر k عدد سمت چپ محور بروند:" />
            <Formula tex="T(n)=T(k)+T(n-k-1)+\Theta(n)" />
          </S>
          <S t="بهترین حالت">
            <P t="محور هر بار آرایه را تقریباً نصف می‌کند. درخت بازگشت حدود log₂n سطح دارد و هر سطح روی هم حداکثر n کار می‌کند:" />
            <Formula tex="T(n)=2T(n/2)+\Theta(n)=\Theta(n\log n)" />
          </S>
          <S t="بدترین حالت">
            <P t="محور هر بار کوچک‌ترین یا بزرگ‌ترین عدد است و یک طرف خالی می‌ماند. درخت بازگشت یک زنجیر به طول n می‌شود:" />
            <Formula tex="T(n)=T(n-1)+\Theta(n),\qquad \sum_{m=2}^{n}(m-1)=\frac{n(n-1)}{2}=\Theta(n^2)" />
          </S>
          <S t="حالت میانگین">
            <P t="لازم نیست تقسیم کاملاً نصف باشد. حتی اگر همیشه به نسبت ۹ به ۱ تقسیم شود، عمق حدود log با پایه‌ی 10/9 و زمان همچنان Θ(n log n) است. محاسبه‌ی دقیق برای محور تصادفی و عددهای متمایز: عددها را به ترتیب z₁ < z₂ < … < zₙ بنامید. دو عدد zᵢ و zⱼ فقط وقتی با هم مقایسه می‌شوند که از میان zᵢ تا zⱼ اولین محور یکی از همین دو باشد؛ احتمال آن 2/(j−i+1) است. با جمع روی همه‌ی جفت‌ها:" />
            <Formula tex="E[C]=\sum_{i<j}\frac{2}{j-i+1}=2(n+1)H_n-4n\approx 1.39\,n\log_2 n" />
            <P t="پس به طور متوسط فقط حدود ۳۹ درصد بیشتر از بهترین حالت مقایسه انجام می‌شود." />
            <CaseTable />
          </S>
          <S t="آزمایش کنید">
            <P t="نوع ورودی و اندازه را عوض کنید و ببینید سه روش انتخاب محور چند مقایسه انجام می‌دهند." />
            <Experiment />
          </S>
          <S t="حافظه و پایداری">
            <Ul items={[
              'آرایه‌ی کمکی ندارد، اما پشته‌ی بازگشت لازم است: به طور میانگین O(log n) و در بدترین حالت O(n).',
              'اگر فقط روی طرف کوچک‌تر بازگشت کنیم و طرف بزرگ‌تر را در یک حلقه ادامه دهیم، عمق پشته حتی در بدترین حالت O(log n) می‌ماند (زمان همان n² است).',
              'پایدار نیست. مثال: در آرایه‌ی 3a, 3b, 1 محور 1 است؛ جابه‌جایی آخر 1 را با 3a عوض می‌کند و نتیجه 1, 3b, 3a می‌شود.',
            ]} />
          </S>
          <S t="مقایسه با مرتب‌سازی‌های دیگر">
            <Table head={['روش', 'بهترین', 'میانگین', 'بدترین', 'حافظه‌ی کمکی', 'پایدار']} rows={[
              ['سریع', 'n log n', 'n log n', 'n²', 'log n (میانگین)', 'خیر'],
              ['ادغامی', 'n log n', 'n log n', 'n log n', 'n', 'بله'],
              ['هرمی', 'n log n', 'n log n', 'n log n', '۱', 'خیر'],
              ['درجی', 'n', 'n²', 'n²', '۱', 'بله'],
            ]} />
          </S>
        </>}
      />
    </div>
  );
}
