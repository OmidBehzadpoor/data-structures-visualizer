import { useState } from 'react';
import { builders } from './builders';

const input = 'w-40 rounded-xl border border-line bg-bg px-3 py-2';

export default function CommandBuilder({ kind, onAdd }: { kind: string; onAdd: (command: string) => void }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  return (
    <div className="space-y-2">
      {builders[kind]!.map((a) => (
        <form key={a.label} className="flex flex-wrap items-center gap-2" onSubmit={(e) => {
          e.preventDefault();
          const v = a.fields.map((_, i) => (values[a.label + i] ?? '').trim());
          if (a.fields.some(([, optional], i) => !v[i] && !optional)) return setMessage('اول کادر کنار دکمه را پر کنید.');
          if (v.some((x) => /[\s,،()]/.test(x))) return setMessage('مقدار باید یک کلمه یا عدد، بدون فاصله و ویرگول باشد.');
          setMessage('');
          setValues({});
          onAdd(a.make(v));
        }}>
          <button className="w-48 rounded-xl bg-brand px-4 py-2 font-bold text-bg">{a.label}</button>
          {a.fields.map(([placeholder], i) => (
            <input key={placeholder} aria-label={placeholder} placeholder={placeholder} className={input}
              value={values[a.label + i] ?? ''} onChange={(e) => setValues({ ...values, [a.label + i]: e.target.value })} />
          ))}
        </form>
      ))}
      {message && <p role="alert" className="font-bold text-swap">⚠ {message}</p>}
    </div>
  );
}
