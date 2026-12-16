import type { ReactNode } from 'react';
import Heading from './Help';

export default function Block({ n, title, hint, help, children }: { n: string; title: ReactNode; hint?: string; help?: string; children: ReactNode }) {
  return (
    <section className="space-y-3 rounded-3xl border border-line bg-panel p-4 sm:p-6">
      <Heading n={n} title={title} help={help} />
      {hint && <p className="text-sm text-muted">{hint}</p>}
      {children}
    </section>
  );
}
