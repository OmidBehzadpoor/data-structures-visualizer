import { useState } from 'react';
import { CHECK_UP_TO, checkBound, fns, pairs, type FnKey, type Mode } from '../algorithms/growth';
import Block from '../components/Block';
import Formula from '../components/Formula';
import Tabs from '../components/Tabs';

const panel = 'space-y-3 rounded-3xl border border-line bg-panel p-4 sm:p-6';
const field = 'w-24 rounded-xl border border-line bg-bg px-3 py-2 font-mono';
const modeName: Record<Mode, string> = { O: 'O (کران بالا)', Omega: 'Ω (کران پایین)', Theta: 'Θ (کران دقیق)' };
const keys = Object.keys(fns) as FnKey[];
const num = (s: string) => (s.trim() === '' ? NaN : Number(s));

function Chart({ chosen, max, log }: { chosen: FnKey[]; max: number; log: boolean }) {
  const ns = Array.from({ length: max }, (_, i) => i + 1);
  const all = chosen.flatMap((k) => ns.map((n) => fns[k].f(n)));
  const top = log ? Math.log10(Math.max(...all, 10)) : max * max;
  const y = (v: number) => 230 - Math.min(1, (log ? Math.log10(Math.max(v, 1)) : v) / top) * 210;
  return (
    <svg style={{ direction: 'ltr' }} viewBox="0 0 620 260" className="stage w-full rounded-2xl" role="img" aria-label="نمودار رشد توابع">
      {chosen.map((k) => (
        <polyline key={k} fill="none" stroke={fns[k].color} strokeWidth="3" points={ns.map((n) => `${30 + ((n - 1) / Math.max(max - 1, 1)) * 570},${y(fns[k].f(n))}`).join(' ')} />
      ))}
      <text x="30" y="252" fill="#cbd5f5" fontSize="12">n=1</text>
      <text x="600" y="252" fill="#cbd5f5" fontSize="12" textAnchor="end">n={max}</text>
    </svg>
  );
}

export default function GrowthPage() {
  const [chosen, setChosen] = useState<FnKey[]>(['one', 'log', 'n', 'nlog', 'n2']);
  const [max, setMax] = useState(30);
  const [log, setLog] = useState(false);
  const [pi, setPi] = useState(0);
  const base = pairs[pi]!;
  const [mode, setMode] = useState<Mode>(base.mode);
  const [c, setC] = useState(String(base.c));
  const [c2, setC2] = useState(String(base.c2));
  const [n0, setN0] = useState(String(base.n0));
  const pick = (i: number) => { const p = pairs[i]!; setPi(i); setMode(p.mode); setC(String(p.c)); setC2(String(p.c2)); setN0(String(p.n0)); };
  const valid = [c, n0, ...(mode === 'Theta' ? [c2] : [])].every((s) => Number.isFinite(num(s))) && num(c) > 0 && num(n0) >= 1 && Number.isInteger(num(n0)) && num(n0) <= CHECK_UP_TO && (mode !== 'Theta' || num(c2) > 0);
  const result = valid ? checkBound({ ...base, mode, c: num(c), c2: num(c2), n0: num(n0) }) : null;

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-black sm:text-5xl">رشد توابع</h1>
        <p dir="ltr" className="text-right text-muted">(Growth of Functions)</p>
      </header>
      <Tabs
        sim={<>
          <Block n="۱" title="رشد توابع را مقایسه کنید" hint="تابع‌ها را روشن و خاموش کنید. در حالت خطی، نمودار از n² بالاتر بریده می‌شود؛ حالت لگاریتمی همه را نشان می‌دهد.">
            <div className="flex flex-wrap gap-2">
              {keys.map((k) => (
                <button key={k} aria-pressed={chosen.includes(k)} onClick={() => setChosen(chosen.includes(k) ? chosen.filter((x) => x !== k) : [...chosen, k])}
                  className="rounded-full border-2 px-3 py-1 font-bold" style={{ borderColor: fns[k].color, background: chosen.includes(k) ? fns[k].color : undefined, color: chosen.includes(k) ? '#111a45' : undefined }}>{fns[k].label}</button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2">n تا <input type="range" min={5} max={50} value={max} onChange={(e) => setMax(Number(e.target.value))} /> <b>{max.toLocaleString('fa-IR')}</b></label>
              <label><input type="checkbox" checked={log} onChange={(e) => setLog(e.target.checked)} /> مقیاس لگاریتمی</label>
            </div>
            {chosen.length ? <Chart chosen={chosen} max={max} log={log} /> : <p className="text-muted">حداقل یک تابع را روشن کنید.</p>}
          </Block>
          <Block n="۲" title="آیا f(n) از مرتبه‌ی g(n) است؟" hint={`یک مثال انتخاب کنید و c و n₀ را عوض کنید. بررسی تا n = ${CHECK_UP_TO.toLocaleString('fa-IR')} انجام می‌شود.`}>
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
            {result?.ok && <p className="text-lg font-bold text-sorted">✓ برای همه‌ی nها از {n0} تا {CHECK_UP_TO.toLocaleString('fa-IR')} برقرار است.</p>}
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
