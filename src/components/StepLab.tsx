import { useMemo, type ComponentType } from 'react';
import type { Step } from '../algorithms/types';
import Player from '../player/Player';
import { usePlayer } from '../player/usePlayer';
import CodeBlock from './CodeBlock';
import { panel } from './ui';

type Props<S extends object> = {
  build: () => Step<S>[];
  View: ComponentType<{ step: Step<S> }>;
  code?: string;
  codeNote?: string;
  start?: number;
};

// شبیه‌ساز مشترک: صحنه + توضیح + پخش‌کننده در یک ستون، کد و خروجی در ستون دیگر
export default function StepLab<S extends object>({ build, View, code, codeNote, start = 0 }: Props<S>) {
  const steps = useMemo(build, [build]);
  const player = usePlayer(steps.length, start);
  const step = steps[player.index]!;
  const output = (step.state as { output?: string[] }).output ?? [];
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <section className={panel} aria-label="شبیه‌ساز">
        <div className="stage rounded-2xl p-3 text-slate-200"><View step={step} /></div>
        <p aria-live={player.playing ? 'off' : 'polite'} className="rounded-2xl bg-soft p-3 text-center text-lg">{step.message}</p>
        <Player player={player} />
      </section>
      <section className={panel}>
        {code && <CodeBlock code={code} activeLine={step.codeLine} />}
        {codeNote && <p className="text-xs text-muted">{codeNote}</p>}
        {output.length > 0 && (
          <div dir="ltr" className="max-h-52 overflow-auto rounded-2xl bg-soft p-3 text-left font-mono text-xs" aria-label="خروجی">
            {output.map((r, i) => <div key={i} className="whitespace-nowrap">{r}</div>)}
          </div>
        )}
      </section>
    </div>
  );
}
