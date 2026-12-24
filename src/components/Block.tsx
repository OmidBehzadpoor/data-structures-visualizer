import type { ReactNode } from 'react';
import Heading from './Help';
import { panel } from './ui';

export default function Block({ n, title, hint, help, children }: { n: string; title: ReactNode; hint?: string; help?: string; children: ReactNode }) {
  return (
    <section className={panel}>
      <Heading n={n} title={title} help={help} />
      {hint && <p className="text-sm text-muted">{hint}</p>}
      {children}
    </section>
  );
}
