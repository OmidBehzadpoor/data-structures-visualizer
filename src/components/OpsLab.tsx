import Tabs from '../components/Tabs';
import { useCallback, useState, type ComponentType, type ReactNode } from 'react';
import { parseOps, type Op } from '../algorithms/parseOps';
import type { Step } from '../algorithms/types';
import { panel } from './ui';
import Block from './Block';
import CommandBuilder from './CommandBuilder';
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
  /** مقدار گره‌های فعلی برای فهرست انتخاب (لیست پیوندی) */
  nodeLabels?: (state: S) => string[];
  /** چیزی که زیر عنوان و بالای تب‌ها نشان داده می‌شود (مثلاً انتخاب نوع لیست) */
  above?: ReactNode;
  View: ComponentType<{ step: Step<S> }>;
};

const chip = 'rounded-full border border-line px-3 py-1 hover:bg-soft';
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

  const [start, setStart] = useState(0);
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
    setStart(0);
    setApplied({ ops: r.ops, size: n });
  };

  const { ops, size: capacity } = applied;
  const build = useCallback(() => p.run(ops, capacity), [p.run, ops, capacity]);

  const labels = p.nodeLabels ? p.nodeLabels(p.run(ops, capacity).at(-1)!.state) : undefined;
  const commands = text.split(/[,،\n]+/).map((c) => c.trim()).filter(Boolean);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-black sm:text-5xl">{p.title}</h1>
        <p dir="ltr" className="text-right text-muted">({p.en})</p>
      </header>
      {p.above}
      <Tabs lesson={p.lesson} sim={<>
      <Block n="۱" title="یک عمل را اجرا کنید" help="هر دکمه یک دستور را به فهرست عمل‌ها اضافه و همان لحظه اجرا می‌کند و فقط همان عمل جدید پخش می‌شود. اگر کنار دکمه کادر یا فهرست هست، اول آن را پر یا انتخاب کنید." hint="مقدار را بنویسید و دکمه را بزنید. هر عمل روی نتیجه‌ی قبلی انجام می‌شود.">
        <CommandBuilder kind={p.en} nodes={labels} onAdd={(command) => {
          const before = p.run(applied.ops, applied.size).length - 1;
          const next = [...(text === 'size' ? [] : commands), command].join(', ');
          if (parseOps(next, p.spec).ok) { apply(next, size); setStart(before); } else apply(next, size);
        }} />
        {error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}
      </Block>
      <Block n="۲" title="عمل‌های انجام‌شده" help="دستورهایی که تا الان اجرا شده‌اند، به ترتیب. «حذف آخرین عمل» آخرین دستور را برمی‌دارد، «از نو» همه را پاک می‌کند و دکمه‌های «نمونه» یک فهرست آماده‌ی درس را بارگذاری می‌کنند.">
        <ol dir="ltr" className="flex flex-wrap gap-2 font-mono text-sm">
          {text !== 'size' && commands.map((c, i) => <li key={i} className="rounded-lg bg-soft px-2 py-1">{c}</li>)}
        </ol>
        <div className="flex flex-wrap gap-2 text-sm">
          <button type="button" disabled={commands.length < 2} onClick={() => apply(commands.slice(0, -1).join(', '), size)} className={chip}>↶ حذف آخرین عمل</button>
          <button type="button" onClick={() => apply('size', size)} className={chip}>از نو (خالی)</button>
          {p.presets.map((x) => <button type="button" key={x.label} onClick={() => apply(x.ops, String(x.size ?? size))} className={chip}>نمونه: {x.label}</button>)}
        </div>
        {p.capacity && (
          <label className="flex items-center gap-2 text-sm">ظرفیت
            <input dir="ltr" inputMode="numeric" value={size} onChange={(e) => apply(text, e.target.value)} className="w-20 rounded-xl border border-line bg-bg px-3 py-1" />
          </label>
        )}
      </Block>
      <StepLab key={`${text}|${capacity}|${JSON.stringify(ops)}`} start={start} build={build} View={p.View} code={p.code} />
      </>} />
    </div>
  );
}
