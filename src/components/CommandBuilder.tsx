import { useState } from 'react';
import { builders } from './builders';

const input = 'min-w-24 flex-1 rounded-xl border border-line bg-bg px-3 py-2';

/** nodes: مقدار گره‌های فعلی لیست به ترتیب؛ گره‌ها با شماره‌ی جایگاه انتخاب می‌شوند تا مقدار تکراری مشکلی نسازد. */
export default function CommandBuilder({ kind, onAdd, nodes = [] }: { kind: string; onAdd: (command: string) => void; nodes?: string[] }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  return (
    <div className="grid gap-2 lg:grid-cols-2">
      {builders[kind]!.map((a) => (
        <form key={a.label} className="flex flex-wrap items-center gap-2" onSubmit={(e) => {
          e.preventDefault();
          const v = a.fields.map(([, type], i) => (values[a.label + i] ?? (type === 'nodeOrHead' ? '' : '')).trim());
          if (a.fields.some(([, type], i) => type === 'node' && v[i] === '')) return setMessage(nodes.length ? 'اول یک گره را انتخاب کنید.' : 'لیست خالی است؛ اول یک گره درج کنید.');
          if (a.fields.some(([, type], i) => !type && !v[i])) return setMessage('اول کادر کنار دکمه را پر کنید.');
          if (v.some((x) => /[\s,،()]/.test(x))) return setMessage('مقدار باید یک کلمه یا عدد، بدون فاصله و ویرگول باشد.');
          setMessage('');
          setValues({});
          onAdd(a.make(v));
        }}>
          <button className="w-56 shrink-0 rounded-xl bg-brand px-4 py-2 font-bold text-bg">{a.label}</button>
          {a.fields.map(([placeholder, type], i) => type === 'node' || type === 'nodeOrHead' ? (
            <select key={placeholder} aria-label={placeholder} className={input} value={values[a.label + i] ?? ''}
              onChange={(e) => setValues({ ...values, [a.label + i]: e.target.value })}>
              <option value="">{type === 'nodeOrHead' ? 'سر لیست (head)' : nodes.length ? 'یک گره انتخاب کنید…' : 'لیست خالی است'}</option>
              {nodes.map((data, idx) => <option key={idx} value={idx}>{`گره ${(idx + 1).toLocaleString('fa-IR')}: ${data}`}</option>)}
            </select>
          ) : (
            <input key={placeholder} aria-label={placeholder} placeholder={placeholder} className={input}
              value={values[a.label + i] ?? ''} onChange={(e) => setValues({ ...values, [a.label + i]: e.target.value })} />
          ))}
        </form>
      ))}
      {message && <p role="alert" className="col-span-full font-bold text-swap">⚠ {message}</p>}
    </div>
  );
}
