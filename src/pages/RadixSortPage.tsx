import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { radixCue } from '../audio/cues';
import { digitAt, MAX_RADIX_VALUE, positionNames, radixCode, radixPasses, radixSteps, type RadixState } from '../algorithms/radixSort';
import { parseInput } from '../algorithms/parseInput';
import type { Step } from '../algorithms/types';
import CodeBlock from '../components/CodeBlock';
import Formula from '../components/Formula';
import StepLab from '../components/StepLab';
import Tabs from '../components/Tabs';
import { panel } from '../components/ui';

const demo = [170, 45, 75, 90, 802, 24, 2, 66];
const presets: [string, number[]][] = [
  ['مثال کلاسیک', demo],
  ['تکراری‌ها (پایداری)', [31, 12, 31, 52, 12, 31, 72, 52]],
  ['همه‌ی رقم‌ها متفاوت', [329, 457, 657, 839, 436, 720, 355]],
  ['طول رقم‌های متفاوت', [7, 912, 38, 5, 640, 99, 101, 3]],
  ['از قبل مرتب', [3, 14, 25, 36, 47, 58, 69, 80, 91]],
  ['وارونه', [90, 80, 70, 60, 50, 40, 30, 20, 10]],
];

/** عدد با صفرهای پیشین کم‌رنگ؛ رقم بررسی‌شده با مربع سفید مشخص می‌شود. */
function Num({ x, y, v, D, w, fill, pass, mark, faded }: { x: number; y: number; v: number; D: number; w: number; fill: string; pass: number; mark: boolean; faded?: boolean }) {
  const text = String(v), pad = D - text.length, dw = Math.min(11, (w - 4) / D), x0 = x + (w - D * dw) / 2;
  return (
    <g opacity={faded ? 0.25 : 1}>
      <rect x={x} y={y} width={w} height="28" rx="6" fill={fill} />
      {Array.from({ length: D }, (_, k) => {
        const hot = mark && D - 1 - k === pass;
        return (
          <g key={k}>
            {hot && <rect x={x0 + k * dw} y={y + 3} width={dw} height="22" rx="3" fill="#fff" />}
            <text x={x0 + k * dw + dw / 2} y={y + 20} textAnchor="middle" fill="#0d1436" fontSize="14" fontWeight="bold" fontFamily="monospace" opacity={k < pad ? 0.35 : 1}>
              {k < pad ? '0' : text[k - pad]}
            </text>
          </g>
        );
      })}
    </g>
  );
}

export function RadixView({ step }: { step: Step<RadixState> }) {
  const { arr, taken, queues, out, pass, digits: D, phase } = step.state;
  const n = arr.length, unit = Math.min(52, 640 / n), start = (640 - n * unit) / 2, w = Math.min(42, unit - 4), col = 64;
  const deep = Math.max(4, ...queues.map((q) => q.length)), base = 54 + deep * 32, mark = phase === 'distribute' || phase === 'collect';
  const label = phase === 'done' ? `مرتب شد: ${arr.join(' ')}` : `دور ${pass + 1} از ${D}؛ ${taken} عدد در صف‌ها و ${out.length} عدد در خروجی`;
  return (
    <div>
      <p className="mb-1 flex flex-wrap justify-between gap-x-4 text-sm font-bold">
        <span>{phase === 'done' ? 'پایان مرتب‌سازی' : `دور ${(pass + 1).toLocaleString('fa-IR')} از ${D.toLocaleString('fa-IR')}`}</span>
        <span>{phase === 'done' ? 'همه‌ی رقم‌ها بررسی شدند' : `رقم بررسی‌شده: ${positionNames[pass]}`}</span>
      </p>
      <svg direction="ltr" viewBox={`0 0 640 ${base + 80}`} className="w-full" role="img" aria-label={label}>
        {arr.map((v, i) => (
          <Num key={i} x={start + i * unit + (unit - w) / 2} y={2} v={v} D={D} w={w} pass={pass} mark={mark} faded={phase === 'collect' || (phase === 'distribute' && i < taken)}
            fill={step.highlight.includes(`a${i}`) ? '#ffc247' : phase === 'done' ? '#35d6a4' : '#6f86ff'} />
        ))}
        {queues.map((q, i) => {
          const hot = step.highlight.includes(`q${i}`);
          return (
            <g key={i}>
              <path d={`M${i * col + 6} 44V${base}H${(i + 1) * col - 6}V44`} fill="none" stroke={hot ? '#ffc247' : undefined} className={hot ? '' : 'stroke-st-edge'} strokeWidth={hot ? 3 : 1.5} />
              {q.map((v, j) => <Num key={j} x={i * col + (col - w) / 2} y={base - 32 * (j + 1)} v={v} D={D} w={w} pass={pass} mark={mark} fill={step.highlight.includes(`d${i}-${j}`) ? '#ffc247' : '#6f86ff'} />)}
              <text x={i * col + col / 2} y={base + 19} textAnchor="middle" className="fill-st1" fontSize="15" fontWeight="bold">{i}</text>
            </g>
          );
        })}
        {arr.map((_, i) => {
          const v = out[i];
          return v === undefined
            ? <rect key={i} x={start + i * unit + (unit - w) / 2} y={base + 44} width={w} height="28" rx="6" fill="none" className="stroke-st-edge" strokeDasharray="3 3" />
            : <Num key={i} x={start + i * unit + (unit - w) / 2} y={base + 44} v={v} D={D} w={w} pass={pass} mark={false} fill={step.highlight.includes(`o${i}`) ? '#ffc247' : '#35d6a4'} />;
        })}
      </svg>
      <p className="stage-note mt-1 text-center text-xs">مربع سفید: رقمی که در این دور بررسی می‌شود · هر ستون یک صف است: عدد تازه از بالا وارد می‌شود و پایین‌ترین عدد اول خارج می‌شود · ردیف پایین: آرایه‌ی تازه</p>
    </div>
  );
}

const S = ({ t, children }: { t: string; children: ReactNode }) => <section className={panel}><h2 className="text-xl font-black">{t}</h2><div className="space-y-3">{children}</div></section>;
const P = ({ children }: { children: ReactNode }) => <p className="leading-8">{children}</p>;
const L = ({ children }: { children: ReactNode }) => <span dir="ltr" className="whitespace-nowrap font-mono">{children}</span>;
const Ul = ({ items }: { items: ReactNode[] }) => <ul className="list-disc space-y-1 ps-5 leading-8">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>;
const Table = ({ head, rows, mono = [] }: { head: string[]; rows: string[][]; mono?: number[] }) => (
  <div className="overflow-x-auto"><table className="w-full text-center">
    <thead><tr>{head.map((h) => <th key={h} scope="col" className="border border-line bg-soft p-2">{h}</th>)}</tr></thead>
    <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i} className={`border border-line p-2 ${mono.includes(i) ? 'font-mono' : ''}`} dir={mono.includes(i) ? 'ltr' : undefined}><bdi>{c}</bdi></td>)}</tr>)}</tbody>
  </table></div>
);
const Fig = ({ t, children }: { t: string; children: ReactNode }) => <figure className="min-w-0"><figcaption className="mb-1 font-bold">{t}</figcaption><div className="stage rounded-2xl p-2">{children}</div></figure>;
const Quiz = ({ items }: { items: [string, ReactNode][] }) => <>{items.map(([q, a]) => (
  <details key={q} className="rounded-2xl bg-soft px-4 py-2"><summary className="cursor-pointer font-bold">{q}</summary><div className="mt-2 space-y-2 leading-8">{a}</div></details>
))}</>;
const Row = ({ label, values }: { label: string; values: number[] }) => (
  <div className="grid items-center gap-x-4 sm:grid-cols-[11rem_1fr]">
    <span className="font-bold">{label}</span>
    <span dir="ltr" className="text-left font-mono">{values.join('   ')}</span>
  </div>
);

const still = (s: Step<RadixState>): Step<RadixState> => ({ ...s, highlight: [] });
const example = radixSteps(demo);
const exPasses = radixPasses(demo);
const afterPass = (p: number) => still(example.find((s) => s.state.pass === p && s.state.phase === 'collect' && s.state.out.length === 0)!);
const endOfPass = (p: number) => still(example.filter((s) => s.state.phase === 'ready' && s.state.taken === 0)[p + 1]!);

/** هزینه‌ی مرتب‌سازی مبنایی برای مبناهای مختلف: d دور، هر دور n + b کار */
const rounds = (m: number, b: number) => { let d = 0, p = 1; while (p <= m) { p *= b; d++; } return Math.max(d, 1); };
const toLatin = (s: string) => s.replace(/[۰-۹]/g, (c) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[,،\s]/g, '');
const bases = [2, 4, 10, 16, 256, 1024, 65536];
const field = 'min-w-0 flex-1 rounded-xl border border-line bg-bg px-4 py-2 font-mono';

function BaseCalculator() {
  const [nText, setN] = useState('1000000'), [mText, setM] = useState('4294967295');
  const n = Number(toLatin(nText)), m = Number(toLatin(mText));
  const ok = /^\d+$/.test(toLatin(nText)) && /^\d+$/.test(toLatin(mText)) && n >= 1 && n <= 1e9 && m <= 1e12;
  const rows = ok ? bases.map((b) => { const d = rounds(m, b); return { b, d, t: d * (n + b) }; }) : [];
  const best = rows.length ? Math.min(...rows.map((r) => r.t)) : 0, cmp = n * Math.log2(Math.max(n, 2));
  const f = (x: number) => Math.round(x).toLocaleString('fa-IR');
  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm font-bold">تعداد عددها (n)<input dir="ltr" inputMode="numeric" value={nText} onChange={(e) => setN(e.target.value)} className={field} /></label>
        <label className="flex flex-col gap-1 text-sm font-bold">بزرگ‌ترین مقدار (m)<input dir="ltr" inputMode="numeric" value={mText} onChange={(e) => setM(e.target.value)} className={field} /></label>
      </div>
      {!ok && <p role="alert" className="font-bold text-swap">⚠ n را بین ۱ تا ۱٬۰۰۰٬۰۰۰٬۰۰۰ و m را بین ۰ تا ۱۰¹² (عدد صحیح) وارد کنید.</p>}
      {ok && (
        <div className="overflow-x-auto"><table className="w-full text-center">
          <thead><tr>{['مبنای b', 'تعداد دور d', 'کار کل d·(n+b)', 'نسبت به n·log₂n'].map((h) => <th key={h} scope="col" className="border border-line bg-soft p-2">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.b} className={r.t === best ? 'bg-st-hl font-bold' : ''}>
                <td className="border border-line p-2">{r.b.toLocaleString('fa-IR')}</td>
                <td className="border border-line p-2">{r.d.toLocaleString('fa-IR')}</td>
                <td className="border border-line p-2">{f(r.t)}{r.t === best ? ' ✓' : ''}</td>
                <td className="border border-line p-2">{(r.t / cmp).toLocaleString('fa-IR', { maximumFractionDigits: 2 })}</td>
              </tr>
            ))}
            <tr className="bg-soft"><td className="border border-line p-2" colSpan={2}>مرتب‌سازی مقایسه‌ای (حدود n·log₂n)</td><td className="border border-line p-2">{f(cmp)}</td><td className="border border-line p-2">۱</td></tr>
          </tbody>
        </table></div>
      )}
      <p className="text-sm text-muted">عددها «تعداد کارهای ابتدایی» هستند، نه ثانیه؛ ردیف علامت‌دار کم‌هزینه‌ترین مبنا برای ورودی شماست.</p>
    </div>
  );
}

export default function RadixSortPage() {
  const [text, setText] = useState(demo.join(' '));
  const [values, setValues] = useState(demo);
  const [error, setError] = useState('');
  const apply = (raw: string) => {
    setText(raw);
    const r = parseInput(raw);
    if (!r.ok) return setError(r.error);
    if (r.values.length > 20) return setError('حداکثر ۲۰ عدد وارد کنید.');
    if (r.values.some((v) => v < 0)) return setError('در این صفحه عددهای صحیح نامنفی (۰ تا ۹۹۹) وارد کنید؛ در بخش «توضیح» آمده که عددهای منفی چگونه مرتب می‌شوند.');
    setError(''); setValues(r.values);
  };
  const build = useCallback(() => radixSteps(values), [values]);
  const passes = useMemo(() => radixPasses(values), [values]);
  return (
    <div className="space-y-5">
      <header><h1 className="text-3xl font-black sm:text-5xl">مرتب‌سازی مبنایی</h1><p dir="ltr" className="text-right text-muted">(Radix Sort)</p></header>
      <Tabs
        sim={<>
          <form className={panel} onSubmit={(e) => { e.preventDefault(); apply(text); }}>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input aria-label="آرایه" dir="ltr" value={text} onChange={(e) => setText(e.target.value)} className={field} />
              <button className="rounded-xl bg-brand px-6 py-2 font-bold text-bg">اجرا با این داده</button>
            </div>
            <div role="group" aria-label="نمونه‌داده" className="flex flex-wrap gap-2 text-sm">
              {presets.map(([label, v]) => <button type="button" key={label} onClick={() => apply(v.join(' '))} className="rounded-full border border-line px-3 py-1 hover:bg-soft">{label}</button>)}
            </div>
            <p className="text-xs text-muted">تا ۲۰ عدد صحیح بین ۰ و ۹۹۹ (حداکثر سه رقم) را با فاصله یا ویرگول جدا کنید.</p>
            {error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}
          </form>
          <StepLab key={values.join()} build={build} View={RadixView} code={radixCode} cue={radixCue} />
          <section className={panel} aria-label="آرایه بعد از هر دور">
            <h2 className="text-lg font-bold">آرایه بعد از هر دور</h2>
            <div className="space-y-1">
              {passes.map((a, i) => <Row key={i} label={i === 0 ? 'ورودی' : `بعد از دور ${i} (${positionNames[i - 1]})`} values={a} />)}
            </div>
            <p className="text-sm text-muted">هر ردیف بر اساس رقم‌هایی که تا آن دور بررسی شده‌اند مرتب است؛ در ردیف آخر همه‌ی رقم‌ها به حساب آمده‌اند.</p>
          </section>
        </>}
        lesson={<>
          <S t="ایده">
            <P>فرض کنید یک بسته کارت دارید که روی هر کدام یک شماره‌ی سه‌رقمی نوشته شده است و می‌خواهید آن‌ها را مرتب کنید، بدون اینکه هیچ دو کارتی را با هم مقایسه کنید. راهش این است: کارت‌ها را فقط بر اساس <b>رقم یکان</b> در ده دسته (۰ تا ۹) بگذارید و دسته‌ها را به ترتیب روی هم جمع کنید. حالا همین کار را با <b>رقم دهگان</b> و بعد با <b>رقم صدگان</b> تکرار کنید. بعد از سومین بار، کارت‌ها مرتب‌اند.</P>
            <P>مرتب‌سازی مبنایی (Radix Sort) دقیقاً همین است. «مبنا» همان تعداد رقم‌های ممکن است: در دستگاه ده‌دهی، ده. الگوریتم هیچ‌وقت دو عدد را با هم مقایسه نمی‌کند؛ فقط به رقم‌ها نگاه می‌کند و عددها را در صف‌ها می‌چیند. ماشین‌های مرتب‌ساز کارت‌های منگنه‌ای قدیمی هم به همین روش کار می‌کردند.</P>
          </S>
          <S t="یک دور چه کار می‌کند؟">
            <Ul items={[
              <><b>پخش:</b> آرایه را از اول تا آخر می‌خوانیم و هر عدد را ته صفی می‌گذاریم که شماره‌اش برابر رقم موردنظر آن عدد است. برای رقم یکان، عدد <L>802</L> به صف ۲ می‌رود. ۱۰ صف داریم، از صف ۰ تا صف ۹.</>,
              <><b>جمع‌آوری:</b> صف‌ها را از صف ۰ تا صف ۹ خالی می‌کنیم و هر صف را از جلو به ته می‌خوانیم و در آرایه‌ی تازه می‌نویسیم. این آرایه ورودی دور بعد است.</>,
              <><b>رقم بعدی:</b> یک رقم به سمت چپ می‌رویم (از یکان به دهگان، از دهگان به صدگان، …) و تا رسیدن به پرارزش‌ترین رقم بزرگ‌ترین عدد تکرار می‌کنیم.</>,
            ]} />
            <P>عددهایی که رقم کم‌تری دارند در رقم‌های بالاترشان صفر فرض می‌شوند. به همین دلیل در شبیه‌ساز صفرهای پیشین کم‌رنگ نوشته شده‌اند: <L>2</L> در حقیقت <L>002</L> است و در دور دوم و سوم به صف ۰ می‌رود.</P>
          </S>
          <S t="یک مثال کامل">
            <P>آرایه‌ی <L>{demo.join(' ')}</L> را در نظر بگیرید. بزرگ‌ترین عدد، <L>802</L>، سه رقم دارد، پس سه دور لازم است.</P>
            <div className="grid gap-3 md:grid-cols-2">
              <Fig t="دور اول، بعد از پخش بر اساس رقم یکان"><RadixView step={afterPass(0)} /></Fig>
              <Fig t="دور اول، بعد از جمع‌آوری"><RadixView step={endOfPass(0)} /></Fig>
            </div>
            <Table head={['وضعیت', 'آرایه']} mono={[1]} rows={exPasses.map((a, i) => [i === 0 ? 'ورودی' : `بعد از دور ${i} (${positionNames[i - 1]})`, a.join('  ')])} />
            <P>به دور دوم دقت کنید. <L>802</L> و <L>2</L> هر دو رقم دهگان ۰ دارند. <L>802</L> در دور اول جلوتر از <L>2</L> قرار گرفته بود (چون هر دو در صف ۲ بودند و ۸۰۲ زودتر وارد شد)، پس در دور دوم هم همان ترتیب را در صف ۰ حفظ می‌کنند. این نکته راز درستی الگوریتم است و در بخش بعدی توضیح داده می‌شود.</P>
          </S>
          <S t="چرا از یکان شروع می‌کنیم و چرا پایداری مهم است؟">
            <P>عجیب است که برای مرتب کردن، اول به کم‌ارزش‌ترین رقم نگاه می‌کنیم. دلیلش این است که هر دور باید <b>پایدار</b> باشد: دو عددی که رقم بررسی‌شده‌ی یکسان دارند، همان ترتیب نسبی را که قبل از دور داشتند حفظ کنند. چون صف‌ها به ترتیب ورود خالی می‌شوند، این شرط خودبه‌خود برقرار است.</P>
            <P>حالا ادعای زیر را ببینید: بعد از دور i، آرایه بر اساس i رقم آخر هر عدد مرتب است. برای i = ۱ واضح است. اگر برای i−۱ درست باشد، در دور i عددها بر اساس رقم i‌ام (از راست) به صف‌ها می‌روند و از صف ۰ تا ۹ بیرون می‌آیند. دو عدد با رقم i‌ام متفاوت به ترتیب همان رقم قرار می‌گیرند. دو عدد با رقم i‌ام برابر، در دور قبل بر اساس i−۱ رقم آخر مرتب بودند و پایداری آن ترتیب را نگه می‌دارد. پس نتیجه بر اساس i رقم آخر مرتب است. بعد از آخرین دور، همه‌ی رقم‌ها به حساب آمده‌اند و آرایه مرتب است.</P>
            <P>یک مثال کوچک: <L>25 15 21</L>. دور اول (یکان) آن را به <L>21 25 15</L> می‌رساند. در دور دوم (دهگان) ۱۵ به صف ۱ و دو عدد ۲۱ و ۲۵ هر دو به صف ۲ می‌روند. اگر ترتیب ۲۱ و ۲۵ در صف ۲ حفظ نشود و جایشان عوض شود، جواب <L>15 25 21</L> می‌شود که غلط است؛ چون رقم یکان ۲۱ از ۲۵ کوچک‌تر است و این اطلاعات فقط به کمک پایداری حفظ شده بود.</P>
            <P>اگر از پرارزش‌ترین رقم شروع کنیم و فقط یک بار هر رقم را پخش کنیم، دور بعد ترتیب دور قبل را به هم می‌ریزد و رقم کم‌ارزش‌تر ترتیب نهایی را تعیین می‌کند، که نادرست است. (نسخه‌ای از الگوریتم که از پرارزش‌ترین رقم شروع می‌کند هم وجود دارد، ولی هر دسته را جداگانه و بازگشتی مرتب می‌کند.)</P>
          </S>
          <S t="کد (Python)">
            <CodeBlock code={radixCode} />
            <P>خط <L>queues[(x // exp) % 10]</L> رقم موردنظر را پیدا می‌کند: تقسیم صحیح بر <L>exp</L> (۱، ۱۰، ۱۰۰، …) رقم‌های کم‌ارزش‌تر را دور می‌اندازد و باقی‌مانده‌ی تقسیم بر ۱۰ رقم آخر را نگه می‌دارد. حلقه تا وقتی ادامه دارد که <L>exp</L> از بزرگ‌ترین عدد بیشتر شود، یعنی به تعداد رقم‌های بزرگ‌ترین عدد. اگر بخواهید صف‌ها واقعی باشند، به‌جای لیست از <L>collections.deque</L> و <L>popleft()</L> استفاده کنید؛ ساختار صف همان است که در بخش «صف» دیده‌اید.</P>
          </S>
          <S t="عددهای منفی و مبناهای دیگر">
            <Ul items={[
              <><b>عددهای منفی:</b> دو راه ساده وجود دارد. راه اول: عددهای منفی و نامنفی را جدا کنید؛ قدرمطلق منفی‌ها را مرتب کنید، آرایه را وارونه کنید و جلوی نامنفی‌های مرتب بگذارید. راه دوم: کوچک‌ترین عدد (مثلاً −۵۰) را از همه کم کنید تا همه نامنفی شوند، مرتب کنید و دوباره جمع کنید.</>,
              <><b>مبنای دیگر:</b> به‌جای ده می‌توان از هر مبنای b استفاده کرد: ۲ (بیت‌به‌بیت)، ۱۶ یا ۲۵۶ (بایت‌به‌بایت). مبنای بزرگ‌تر دور کمتر و صف بیشتر دارد. این تعادل در بخش «تحلیل» بررسی شده است.</>,
              <><b>رشته‌ها و تاریخ‌ها:</b> هر کلیدی که از چند «رقم» با طول ثابت ساخته شود (شماره‌ی ملی، تاریخ به‌صورت سال-ماه-روز، نشانی IP، رشته‌های هم‌طول) را می‌توان به همین شیوه مرتب کرد.</>,
              <><b>اعشار و کلیدهای دلخواه:</b> الگوریتم به رقم‌های صحیح نیاز دارد. برای اعداد اعشاری یا کلیدهای پیچیده‌تر باید ابتدا آن‌ها را به رقم‌های صحیح قابل‌مقایسه تبدیل کرد.</>,
            ]} />
          </S>
          <S t="کی از آن استفاده کنیم؟">
            <P>وقتی کلیدها عدد صحیح (یا رشته‌ی کوتاه با طول ثابت) و تعدادشان زیاد است و تعداد رقم‌هایشان در مقایسه با تعداد عددها کم است. اگر تعداد عددها کم باشد یا کلیدها خیلی بلند باشند (مثلاً صدها رقم)، مرتب‌سازی‌های مقایسه‌ای مثل ادغامی معمولاً بهتر عمل می‌کنند. تحلیل دقیق این تصمیم در بخش «تحلیل» آمده است.</P>
            <P>مرتب‌سازی مبنایی از «مرتب‌سازی شمارشی» استفاده‌ی هوشمندانه می‌کند: هر دور، در واقع یک مرتب‌سازی شمارشی روی یک رقم (با دامنه‌ی ۰ تا b−۱) است. با مرتب‌سازی شمارشی که دامنه‌ی بزرگ <L>m</L> دارد (حافظه‌ی O(m) می‌خواهد) فرق این است که اینجا هیچ‌وقت آرایه‌ای به بزرگی بزرگ‌ترین عدد نمی‌سازیم. با <Link className="font-bold text-brand underline" to="/bucket-sort">مرتب‌سازی سطلی</Link> هم شباهت دارد، اما سطل‌ها بر اساس رقم‌اند نه بازه‌ی مقدار.</P>
          </S>
          <S t="خودآزمایی">
            <Quiz items={[
              ['دور اول (رقم یکان) روی 329 457 657 839 436 720 355 چه آرایه‌ای می‌سازد؟', <p key="a">صف ۰: ۷۲۰، صف ۵: ۳۵۵، صف ۶: ۴۳۶، صف ۷: ۴۵۷ و ۶۵۷ (به همین ترتیب ورود)، صف ۹: ۳۲۹ و ۸۳۹. نتیجه: <L>720 355 436 457 657 329 839</L>. بعد از دور دوم <L>720 329 436 839 355 457 657</L> و بعد از دور سوم <L>329 355 436 457 657 720 839</L> می‌شود.</p>],
              ['اگر هر دور پایدار نباشد چه اتفاقی می‌افتد؟', <p key="a">ترتیبی که دور قبل برای عددهای هم‌رقم ساخته بود از بین می‌رود و آرایه‌ی نهایی ممکن است مرتب نباشد. مثلاً ۲۱ و ۲۵ در دور دهگان هر دو به صف ۲ می‌روند و فقط پایداری باعث می‌شود ۲۱ جلوی ۲۵ بماند.</p>],
              ['مرتب‌سازی مبنایی روی آرایه‌ای از ۳ عدد سه‌رقمی چند بار صف را پر می‌کند؟', <p key="a">سه دور، در هر دور ۳ عدد وارد صف‌ها می‌شوند؛ جمعاً ۹ ورود به صف و ۹ خروج. تعداد دورها فقط به تعداد رقم‌های بزرگ‌ترین عدد بستگی دارد، نه به ترتیب ورودی.</p>],
              ['۱٬۰۰۰٬۰۰۰ عدد کوچک‌تر از ۱۰⁹ را با مبنای ۱۰ و با مبنای ۱۰۰۰ مقایسه کنید.', <p key="a">با مبنای ۱۰: ۹ دور، کار ≈ ۹ × (۱٬۰۰۰٬۰۰۰ + ۱۰) = ۹٬۰۰۰٬۰۹۰. با مبنای ۱۰۰۰: ۳ دور، کار ≈ ۳ × (۱٬۰۰۰٬۰۰۰ + ۱۰۰۰) = ۳٬۰۰۳٬۰۰۰. مبنای بزرگ‌تر سه برابر سریع‌تر است، چون دور کمتری لازم دارد و صف‌های اضافه در برابر n ناچیزند.</p>],
              ['آرایه‌ی [5, 3, 5, 1] یک رقمی است. چند دور لازم است؟', <p key="a">یک دور. بزرگ‌ترین عدد یک رقم دارد؛ بعد از یک پخش و جمع‌آوری <L>1 3 5 5</L> به دست می‌آید.</p>],
            ]} />
          </S>
        </>}
        analysis={<>
          <S t="هزینه‌ی یک دور">
            <Table head={['کار', 'هزینه']} mono={[1]} rows={[
              ['ساختن b صف خالی', 'Θ(b)'],
              ['پخش: خواندن n عدد و گذاشتن هر کدام ته یک صف', 'Θ(n)'],
              ['جمع‌آوری: دیدن b صف و منتقل کردن n عدد', 'Θ(n + b)'],
              ['جمع یک دور', 'Θ(n + b)'],
            ]} />
            <P>پیدا کردن رقم یک عدد (یک تقسیم و یک باقی‌مانده) <L>Θ(1)</L> است. پس هر دور <L>Θ(n + b)</L> طول می‌کشد.</P>
          </S>
          <S t="تعداد دورها و زمان کل">
            <P>تعداد دورها برابر تعداد رقم‌های بزرگ‌ترین عدد <L>m</L> در مبنای <L>b</L> است:</P>
            <Formula tex="d=\lfloor \log_b m\rfloor+1" />
            <Formula tex="T(n)=\Theta\big(d\,(n+b)\big)=\Theta\big((n+b)\log_b m\big)" />
            <P>برای مثال با ۸ عدد حداکثر سه‌رقمی و مبنای ۱۰: <L>d = 3</L> و کار ≈ ۳ × (۸ + ۱۰) = ۵۴ عمل ابتدایی. در شبیه‌ساز می‌بینید که برای هر عدد در هر دور یک بار پخش (۸ × ۳ = ۲۴ بار) انجام می‌شود.</P>
          </S>
          <S t="بهترین، میانگین و بدترین حالت">
            <Table head={['حالت', 'ورودی', 'زمان']} mono={[2]} rows={[
              ['بهترین', 'هر ترتیبی، مثلاً از قبل مرتب', 'Θ(d(n+b))'],
              ['میانگین', 'ترتیب تصادفی', 'Θ(d(n+b))'],
              ['بدترین', 'هر ترتیبی، مثلاً وارونه', 'Θ(d(n+b))'],
            ]} />
            <P>برخلاف مرتب‌سازی درجی که با ترتیب ورودی عوض می‌شود، در اینجا زمان به <b>ترتیب</b> عددها بستگی ندارد؛ فقط به n، به مبنا و به تعداد رقم‌های بزرگ‌ترین عدد بستگی دارد. دکمه‌های «از قبل مرتب» و «وارونه» در شبیه‌ساز را امتحان کنید: تعداد دورها در هر دو یکسان است (۲ دور)، فقط صف‌هایی که پر می‌شوند فرق می‌کنند.</P>
          </S>
          <S t="انتخاب مبنا">
            <P>دو هزینه با هم رقابت می‌کنند. مبنای بزرگ‌تر یعنی دور کمتر (<L>d</L> کوچک‌تر)، ولی هر دور باید b صف را هم بگردد. اگر مقدارها از <L>n^c</L> بزرگ‌تر نشوند و مبنا را برابر <L>n</L> بگیریم:</P>
            <Formula tex="d=\lfloor \log_n n^{c}\rfloor+1=c+1,\qquad T(n)=\Theta\big((c+1)\cdot 2n\big)=\Theta(n)" />
            <P>یعنی برای عددهایی که حداکثر چند‌جمله‌ای‌ای از n هستند، مرتب‌سازی مبنایی خطی است. اگر مبنا را از n خیلی بزرگ‌تر بگیریم (مثلاً <L>b ≫ n</L>) جمله‌ی <L>b</L> غالب می‌شود و زمان بدتر می‌شود. در عمل مبنای توان دو (۲۵۶ یا ۶۵۵۳۶) مناسب است، چون رقم با شیفت و ماسک بیت پیدا می‌شود. ورودی خودتان را امتحان کنید:</P>
            <BaseCalculator />
          </S>
          <S t="مقایسه با کران n log n">
            <P>هر مرتب‌سازی که فقط با مقایسه‌ی دو به دو کار کند، در بدترین حالت دست‌کم <L>Ω(n log n)</L> مقایسه نیاز دارد. این کران برای مرتب‌سازی مبنایی صدق نمی‌کند، چون الگوریتم اصلاً مقایسه نمی‌کند؛ از ساختار رقمی عددها استفاده می‌کند.</P>
            <P>به عنوان نمونه برای n = ۱۰۰۰ عدد سه‌رقمی: مبنایی ≈ ۳ × (۱۰۰۰ + ۱۰) = ۳۰۳۰ و مقایسه‌ای ≈ ۱۰۰۰ × log₂ ۱۰۰۰ ≈ ۹۹۶۶. مبنایی وقتی برنده است که <L>d (n + b) &lt; n log₂ n</L>، یعنی تعداد رقم‌ها از <L>log n</L> کوچک‌تر باشد. برای عددهای ۶۴ بیتی با مبنای ۲۵۶، d = ۸ است و تا حدود هزار عدد مرتب‌سازی‌های مقایسه‌ای رقیب جدی‌اند. در مقدارهای عملی، حافظه‌ی نهان (cache) و پراکندگی نوشتن در صف‌ها هم اثر دارد و اندازه‌گیری واقعی لازم است.</P>
          </S>
          <S t="حافظه و پایداری">
            <Ul items={[
              <>حافظه‌ی کمکی <L>O(n + b)</L>: صف‌ها در مجموع n عدد را نگه می‌دارند و آرایه‌ی تازه n عدد دیگر. الگوریتم درجا (in-place) نیست.</>,
              <>پایدار است، به شرط اینکه هر دور پایدار باشد (که با صف‌ها هست). پایداری برای درستی الگوریتم لازم است، نه یک مزیت اضافه.</>,
              <>در پیاده‌سازی‌های حرفه‌ای به‌جای b صف جدا از یک آرایه‌ی شمارنده با b خانه و یک آرایه‌ی کمکی به اندازه‌ی n استفاده می‌کنند (همان ایده‌ی مرتب‌سازی شمارشی روی یک رقم). حافظه باز هم O(n + b) است، ولی بدون ساختن لیست‌های جدا.</>,
            ]} />
          </S>
          <S t="مقایسه با مرتب‌سازی‌های دیگر">
            <Table head={['روش', 'زمان', 'حافظه‌ی کمکی', 'نیاز اصلی']} mono={[1, 2]} rows={[
              ['شمارشی', 'Θ(n + m)', 'O(m)', 'کوچک بودن بزرگ‌ترین مقدار m'],
              ['سطلی', 'میانگین Θ(n + k)، بدترین Θ(n²)', 'O(n + k)', 'پخش تقریباً یکنواخت'],
              ['مبنایی', 'Θ(d(n + b))', 'O(n + b)', 'کلید با تعداد رقم‌های محدود'],
              ['مقایسه‌ای (ادغامی، هرم)', 'Θ(n log n)', 'O(n) یا O(1)', 'فقط امکان مقایسه'],
            ]} />
          </S>
          <S t="جمع‌بندی">
            <Ul items={[
              'هر دور یک پخش و یک جمع‌آوری پایدار بر اساس یک رقم است؛ زمان هر دور Θ(n + b).',
              'تعداد دورها برابر تعداد رقم‌های بزرگ‌ترین عدد در مبنای انتخابی است: d = ⌊log_b m⌋ + 1.',
              'زمان کل Θ(d(n + b)) است و به ترتیب ورودی وابسته نیست؛ با مبنای مناسب برای مقدارهای چندجمله‌ای خطی می‌شود.',
              'حافظه‌ی O(n + b) نیاز دارد و درجا نیست؛ پایداری دورها شرط درستی است.',
            ]} />
          </S>
        </>}
      />
    </div>
  );
}
