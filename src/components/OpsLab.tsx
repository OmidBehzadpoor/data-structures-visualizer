import Tabs from '../components/Tabs';
import { useCallback, useState, type ComponentType, type ReactNode } from 'react';
import { parseOps, type Op } from '../algorithms/parseOps';
import type { Step } from '../algorithms/types';
import { panel } from './ui';
import StepLab from './StepLab';

type Preset = { label: string; ops: string; size?: number };
type Props<S extends object> = {
  title: string;
  en: string;
  lesson: ReactNode;
  code: string;
  spec: Record<string, number>;
  help: string;
  presets: Preset[];
  capacity?: { min: number; max: number; initial: number };
  validate?: (ops: Op[]) => string | null;
  run: (ops: Op[], size: number) => Step<S>[];
  View: ComponentType<{ step: Step<S> }>;
};

const faDigits = (n: number) => n.toLocaleString('fa-IR');

// صفحه‌ی مشترک ساختارهایی که با فهرست دستورها اجرا می‌شوند (پشته، صف، لیست پیوندی)
export default function OpsLab<S extends object>(p: Props<S>) {
  const first = p.presets[0]!;
  const [text, setText] = useState(first.ops);
  const [size, setSize] = useState(String(first.size ?? p.capacity?.initial ?? 0));
  const [error, setError] = useState('');
  const [applied, setApplied] = useState<{ ops: Op[]; size: number }>(() => {
    const r = parseOps(first.ops, p.spec);
    return { ops: r.ok ? r.ops : [], size: first.size ?? p.capacity?.initial ?? 0 };
  });

  const apply = (input: string, sizeText: string) => {
    setText(input);
    setSize(sizeText);
    let n = 0;
    if (p.capacity) {
      n = /^\d+$/.test(sizeText.trim()) ? Number(sizeText) : NaN;
      if (!(n >= p.capacity.min && n <= p.capacity.max)) return setError(`ظرفیت باید عددی صحیح بین ${faDigits(p.capacity.min)} تا ${faDigits(p.capacity.max)} باشد.`);
    }
    const r = parseOps(input, p.spec);
    if (!r.ok) return setError(r.error);
    const problem = p.validate?.(r.ops);
    if (problem) return setError(problem);
    setError('');
    setApplied({ ops: r.ops, size: n });
  };

  const { ops, size: capacity } = applied;
  const build = useCallback(() => p.run(ops, capacity), [p.run, ops, capacity]);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-black sm:text-5xl">{p.title}</h1>
        <p dir="ltr" className="text-right text-muted">({p.en})</p>
      </header>
      <Tabs lesson={p.lesson} sim={<>
      <form className={panel} onSubmit={(e) => { e.preventDefault(); apply(text, size); }}>
        <p className="text-sm text-muted">{p.help}</p>
        <div className="flex flex-col gap-2 sm:flex-row">
          {p.capacity && (
            <label className="flex items-center gap-2 text-sm">ظرفیت
              <input dir="ltr" inputMode="numeric" autoComplete="off" name="capacity" value={size} onChange={(e) => setSize(e.target.value)} className="w-16 rounded-xl border border-line bg-bg px-3 py-2 font-mono" />
            </label>
          )}
          <input aria-label="دستورها" name="ops" autoComplete="off" spellCheck={false} dir="ltr" value={text} onChange={(e) => setText(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-line bg-bg px-4 py-2 font-mono" />
          <button className="rounded-xl bg-brand px-6 py-2 font-bold text-bg">اجرا با این دستورها</button>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          {p.presets.map((x) => (
            <button type="button" key={x.label} onClick={() => apply(x.ops, String(x.size ?? size))} className="rounded-full border border-line px-3 py-1 hover:bg-soft">{x.label}</button>
          ))}
        </div>
        {error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}
      </form>
      <StepLab key={`${text}|${capacity}|${ops.length}|${JSON.stringify(ops)}`} build={build} View={p.View} code={p.code} codeNote="" />
      </>} />
    </div>
  );
}
