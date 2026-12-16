import { useState, type ReactNode } from 'react';

/** عنوان یک بخش با دکمه‌ی «؟» که توضیح همان بخش را باز و بسته می‌کند. */
export default function Heading({ n, title, help, size = 'text-lg' }: { n?: string; title: ReactNode; help?: string; size?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-2">
      <h2 className={`flex items-center gap-3 ${size} font-bold`}>
        {n && <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-bg">{n}</span>}
        {title}
        {help && (
          <button type="button" aria-expanded={open} aria-label="راهنمای این بخش" title="راهنمای این بخش" onClick={() => setOpen(!open)}
            className={`grid size-7 shrink-0 place-items-center rounded-full border border-line text-sm font-black ${open ? 'bg-brand text-bg' : 'text-brand hover:bg-soft'}`}>؟</button>
        )}
      </h2>
      {help && open && <p role="note" className="rounded-2xl bg-soft px-4 py-2 text-sm leading-7">{help}</p>}
    </div>
  );
}
