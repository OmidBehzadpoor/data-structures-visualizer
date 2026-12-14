import type { ReactNode } from 'react';

export default function Block({ n, title, hint, children }: { n: string; title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="space-y-3 rounded-3xl border border-line bg-panel p-4 sm:p-6">
      <h2 className="flex items-center gap-3 text-lg font-bold">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-bg">{n}</span>{title}
      </h2>
      {hint && <p className="text-sm text-muted">{hint}</p>}
      {children}
    </section>
  );
}
