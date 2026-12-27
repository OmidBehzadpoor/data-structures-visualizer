import { useMemo, useState } from 'react';
import { useOutcomeSound } from '../audio/useOutcomeSound';
import { CHECK_UP_TO, checkBound, fns, log10Fns, MAX_N, pairs, sampleNs, type FnKey, type Mode } from '../algorithms/growth';
import Block from '../components/Block';
import Formula from '../components/Formula';
import Tabs from '../components/Tabs';

const panel = 'space-y-3 rounded-3xl border border-line bg-panel p-4 sm:p-6';
const field = 'w-24 rounded-xl border border-line bg-bg px-3 py-2 font-mono';
const modeName: Record<Mode, string> = { O: 'O (کران بالا)', Omega: 'Ω (کران پایین)', Theta: 'Θ (کران دقیق)' };
const keys = Object.keys(fns) as FnKey[];
const num = (s: string) => (s.trim() === '' ? NaN : Number(s));

const W = 700, H = 340, L = 66, R = 18, T = 16, B = 46;
const sci = (lg: number) => {
  if (lg < 6) return Math.round(10 ** lg).toLocaleString('en');
  if (lg >= 1e5) return `10^${Math.round(lg).toLocaleString('en')}`;
  let e = Math.floor(lg), m = +(10 ** (lg - e)).toFixed(1);
  if (m >= 10) { m = 1; e += 1; }
  return `${m.toFixed(1)}×10^${e}`;
};
const short = (v: number) => (v >= 1e9 ? `${+(v / 1e9).toPrecision(2)}G` : v >= 1e6 ? `${+(v / 1e6).toPrecision(2)}M` : v >= 1e3 ? `${+(v / 1e3).toPrecision(2)}K` : String(+v.toPrecision(2)));
const explosive = (k: FnKey) => k === 'exp' || k === 'fact';

function Chart({ chosen, N, log, logX }: { chosen: FnKey[]; N: number; log: boolean; logX: boolean }) {
  const ns = useMemo(() => sampleNs(N, logX), [N, logX]);
  const lgs = chosen.map((k) => log10Fns[k](N));
  const calm = chosen.filter((k) => !explosive(k));
  // بالای محور عمودی: در حالت لگاریتمی بزرگ‌ترین مقدار؛ در حالت خطی بزرگ‌ترین تابع غیرانفجاری (۲ⁿ و n! از بالا بریده می‌شوند)
  const topLg = log ? Math.max(1, ...lgs) : Math.max(...(calm.length ? calm : chosen).map((k) => log10Fns[k](calm.length ? N : Math.min(N, 15))));
  const top = log ? Math.ceil(topLg) : 10 ** topLg;
  const X = (n: number) => L + (logX ? Math.log(n) / Math.log(N) : (n - 1) / Math.max(N - 1, 1)) * (W - L - R);
  const Y = (lg: number) => {
    const v = log ? Math.min(Math.max(lg, 0), top) : Math.min(10 ** lg, top);
    return T + (1 - v / top) * (H - T - B);
  };
  const yTicks = log ? Array.from({ length: Math.floor(top / Math.max(1, Math.ceil(top / 6))) + 1 }, (_, i) => i * Math.max(1, Math.ceil(top / 6))) : [0, 0.25, 0.5, 0.75, 1].map((t) => t * top);
  const xTicks = logX ? [...new Set([1, ...[10, 100, 1e3, 1e4, 1e5, 1e6].filter((v) => v < N), N])] : [1, ...[1, 2, 3, 4].map((i) => Math.round((N * i) / 4))].filter((v, i, a) => a.indexOf(v) === i);
  return (
    <svg style={{ direction: 'ltr' }} viewBox={`0 0 ${W} ${H}`} className="stage w-full rounded-2xl" role="img" aria-label={`نمودار رشد ${chosen.map((k) => fns[k].label).join('، ')} برای n از ۱ تا ${N}`}>
      {yTicks.map((t) => (
        <g key={t}>
          <line x1={L} x2={W - R} y1={Y(log ? t : t > 0 ? Math.log10(t) : -Infinity)} y2={Y(log ? t : t > 0 ? Math.log10(t) : -Infinity)} className="stroke-st-edge" strokeOpacity="0.25" />
          <text x={L - 8} y={Y(log ? t : t > 0 ? Math.log10(t) : -Infinity) + 4} className="fill-st3" fontSize="12" textAnchor="end">{log ? (t === 0 ? '1' : `10^${t}`) : short(t)}</text>
        </g>
      ))}
      {xTicks.map((t) => (
        <g key={t}>
          <line x1={X(t)} x2={X(t)} y1={T} y2={H - B} className="stroke-st-edge" strokeOpacity="0.12" />
          <text x={X(t)} y={H - B + 18} className="fill-st3" fontSize="12" textAnchor="middle">{t.toLocaleString('en')}</text>
        </g>
      ))}
      <text x={W / 2} y={H - 6} className="fill-st3" fontSize="12" textAnchor="middle">n{logX ? ' (مقیاس لگاریتمی)' : ''}</text>
      <text x="14" y={H / 2} className="fill-st3" fontSize="12" textAnchor="middle" transform={`rotate(-90 14 ${H / 2})`}>{log ? 'f(n) (لگاریتمی)' : 'f(n)'}</text>
      {chosen.map((k) => (
        <polyline key={k} fill="none" stroke={fns[k].color} strokeWidth="3" strokeLinejoin="round" points={ns.filter((n) => (log ? log10Fns[k](n) <= top : 10 ** log10Fns[k](n) <= top * 1.0001)).map((n) => `${X(n).toFixed(1)},${Y(log10Fns[k](n)).toFixed(1)}`).join(' ')} />
      ))}
    </svg>
  );
}

const PRESETS = [10, 30, 100, 1000, 10000, 100000];

export default function GrowthPage() {
  const [chosen, setChosen] = useState<FnKey[]>(['one', 'log', 'n', 'nlog', 'n2']);
  const [nText, setNText] = useState('30');
  const [log, setLog] = useState(false);
  const [logX, setLogX] = useState(false);
  const N = Number(nText.trim());
  const nOk = /^\d+$/.test(nText.trim()) && N >= 5 && N <= MAX_N;
  const [pi, setPi] = useState(0);
  const base = pairs[pi]!;
  const [mode, setMode] = useState<Mode>(base.mode);
  const [c, setC] = useState(String(base.c));
  const [c2, setC2] = useState(String(base.c2));
  const [n0, setN0] = useState(String(base.n0));
  const pick = (i: number) => { const p = pairs[i]!; setPi(i); setMode(p.mode); setC(String(p.c)); setC2(String(p.c2)); setN0(String(p.n0)); };
  const valid = [c, n0, ...(mode === 'Theta' ? [c2] : [])].every((s) => Number.isFinite(num(s))) && num(c) > 0 && num(n0) >= 1 && Number.isInteger(num(n0)) && num(n0) <= CHECK_UP_TO && (mode !== 'Theta' || num(c2) > 0);
  const result = valid ? checkBound({ ...base, mode, c: num(c), c2: num(c2), n0: num(n0) }) : null;
  useOutcomeSound(result ? result.ok : null);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-black sm:text-5xl">رشد توابع</h1>
        <p dir="ltr" className="text-right text-muted">(Growth of Functions)</p>
      </header>
      <Tabs
        sim={<>
          <Block n="۱" title="رشد توابع را مقایسه کنید" help="هر دکمه یک تابع را روی نمودار روشن یا خاموش می‌کند. «مقیاس لگاریتمی» کمک می‌کند توابع بسیار تند مثل 2ⁿ و n! هم روی نمودار جا شوند." hint="تابع‌ها را روشن و خاموش کنید و n را تا یک میلیون ببرید. در محور خطی، ۲ⁿ و n! از بالا بریده می‌شوند؛ محور لگاریتمی همه را کامل نشان می‌دهد و چندجمله‌ای‌ها را در محور n لگاریتمی خط راست می‌بینید.">
            <div className="flex flex-wrap gap-2">
              {keys.map((k) => (
                <button key={k} aria-pressed={chosen.includes(k)} onClick={() => setChosen(chosen.includes(k) ? chosen.filter((x) => x !== k) : [...chosen, k])}
                  className="rounded-full border-2 px-3 py-1 font-bold" style={{ borderColor: fns[k].color, background: chosen.includes(k) ? fns[k].color : undefined, color: chosen.includes(k) ? '#111a45' : undefined }}><bdi dir="ltr">{fns[k].label}</bdi></button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <label>n تا <input aria-label="بیشینه‌ی n" inputMode="numeric" dir="ltr" className="w-28 rounded-xl border border-line bg-bg px-3 py-2 font-mono" value={nText} onChange={(e) => setNText(e.target.value)} /></label>
              {PRESETS.map((v) => <button key={v} aria-pressed={N === v} className={`rounded-full border border-line px-3 py-1 text-sm ${N === v ? 'bg-brand font-bold text-bg' : ''}`} onClick={() => setNText(String(v))}>{v.toLocaleString('fa-IR')}</button>)}
              <label><input type="checkbox" checked={log} onChange={(e) => setLog(e.target.checked)} /> محور عمودی لگاریتمی</label>
              <label><input type="checkbox" checked={logX} onChange={(e) => setLogX(e.target.checked)} /> محور n لگاریتمی</label>
            </div>
            {!nOk && <p role="alert" className="font-bold text-swap">⚠ n باید عددی صحیح بین ۵ و {MAX_N.toLocaleString('fa-IR')} باشد.</p>}
            {nOk && chosen.length > 0 && <>
              <Chart chosen={chosen} N={N} log={log} logX={logX} />
              <div className="overflow-x-auto"><table dir="ltr" className="w-full border-collapse text-center font-mono text-sm">
                <caption className="pb-1 text-right text-muted">مقدار توابع در n = {N.toLocaleString('en')}</caption>
                <tbody><tr>{chosen.map((k) => <th key={k} scope="col" className="border border-line bg-soft p-1" style={{ borderBottom: `4px solid ${fns[k].color}` }}><bdi dir="ltr">{fns[k].label}</bdi></th>)}</tr>
                  <tr>{chosen.map((k) => <td key={k} className="border border-line p-1">{sci(log10Fns[k](N))}</td>)}</tr></tbody>
              </table></div>
            </>}
            {!chosen.length && <p className="text-muted">حداقل یک تابع را روشن کنید.</p>}
          </Block>
          <Block n="۲" title="آیا f(n) از مرتبه‌ی g(n) است؟" help="اگر نابرابری برای همه‌ی nهای بزرگ‌تر از n₀ برقرار باشد، f از مرتبه‌ی g است. c و n₀ را عوض کنید تا ببینید چه مقدارهایی جواب می‌دهند و کدام نه." hint={`یک مثال انتخاب کنید و c و n₀ را عوض کنید. بررسی تا n = ${CHECK_UP_TO.toLocaleString('fa-IR')} انجام می‌شود.`}>
            <div className="flex flex-wrap gap-2">
              {pairs.map((p, i) => <button key={p.label} aria-pressed={pi === i} onClick={() => pick(i)} className={`rounded-full border border-line px-3 py-1 text-sm ${pi === i ? 'bg-brand font-bold text-bg' : ''}`}>{p.label}</button>)}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <select aria-label="نماد" className="rounded-xl border border-line bg-bg px-3 py-2" value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
                {(Object.keys(modeName) as Mode[]).map((m) => <option key={m} value={m}>{modeName[m]}</option>)}
              </select>
              <label dir="ltr">{mode === 'Theta' ? 'c₁' : 'c'} <input className={field} inputMode="decimal" value={c} onChange={(e) => setC(e.target.value)} /></label>
              {mode === 'Theta' && <label dir="ltr">c₂ <input className={field} inputMode="decimal" value={c2} onChange={(e) => setC2(e.target.value)} /></label>}
              <label dir="ltr">n₀ <input className={field} inputMode="numeric" value={n0} onChange={(e) => setN0(e.target.value)} /></label>
            </div>
            {!result && <p role="alert" className="font-bold text-swap">⚠ c باید عددی مثبت و n₀ عددی صحیح بین ۱ و {CHECK_UP_TO.toLocaleString('fa-IR')} باشد.</p>}
            {result?.ok && <p className="text-lg font-bold text-emerald-700 dark:text-sorted">✓ برای همه‌ی nها از {n0} تا {CHECK_UP_TO.toLocaleString('fa-IR')} برقرار است.</p>}
            {result && !result.ok && <p className="text-lg font-bold text-swap">✗ برای n = {result.n.toLocaleString('fa-IR')} برقرار نیست؛ c یا n₀ را عوض کنید.</p>}
          </Block>
        </>}
        lesson={<section className={panel}>
          {[
            'o: «<» ، Big O: «≤» ، Ω: «≥» ، ω: «>» ، Θ: «=» (مقایسه‌ی رشد f(n) با g(n)).',
            'تابع g(n) از مرتبه‌ی O(f(n)) است اگر برای n بزرگ‌تر از n₀ ثابتی مثل c باشد که g(n) ≤ c·f(n).',
            'Ω کران پایین است: g(n) ≥ c·f(n). Θ کران بالا و پایین را با هم دارد: c₁f(n) ≤ g(n) ≤ c₂f(n).',
            'مرتبه‌ی چندجمله‌ای برابر بزرگ‌ترین توان آن است؛ ثابت‌ها از مرتبه‌ی O(1) هستند.',
            'ضریب ثابت روی مرتبه‌ی رشد اثر ندارد.',
          ].map((t) => <p key={t} className="border-s-4 border-brand ps-3 leading-8">{t}</p>)}
          <ul dir="ltr" className="space-y-1 rounded-2xl bg-soft p-3 font-mono text-sm">
            <li>n⁴ + 100n² + 10n + 50 → O(n⁴)</li><li>10n³ + 2n² → O(n³)</li><li>n³ − n² → O(n³)</li><li>10, 1273 → O(1)</li>
          </ul>
        </section>}
        analysis={<section className={panel}>
          <h2 className="text-lg font-bold">استفاده از حد</h2>
          <Formula tex={String.raw`\lim_{n\to\infty}\frac{f(n)}{g(n)}=\begin{cases} c>0 & f(n)=\Theta(g(n))\\ 0 & f(n)=o(g(n))\\ \infty & f(n)=\omega(g(n))\end{cases}`} />
          <p className="leading-8">حد باید وجود داشته باشد.</p>
          <h2 className="text-lg font-bold">مثال</h2>
          <Formula tex={String.raw`\lim_{n\to\infty}\frac{5n^3+3n}{n^2}=\lim_{n\to\infty}\frac{5n^3}{n^2}+\lim_{n\to\infty}\frac{3n}{n^2}=\infty \;\Rightarrow\; 5n^3+3n\in\Omega(n^2)`} />
          <h2 className="text-lg font-bold">همه‌ی توابع قابل مقایسه نیستند</h2>
          <Formula tex={String.raw`f(n)=\begin{cases}n & \text{زوج}\\ 1 & \text{فرد}\end{cases}\quad g(n)=\begin{cases}1 & \text{زوج}\\ n & \text{فرد}\end{cases}`} />
          <p className="leading-8">این دو تابع نه O یکدیگرند و نه Ω یکدیگر.</p>
        </section>}
      />
    </div>
  );
}
