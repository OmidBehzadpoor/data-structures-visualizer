import { bidi } from '../text/bidi';
import { useMemo, type ComponentType } from 'react';
import type { Step } from '../algorithms/types';
import Player from '../player/Player';
import { structCue, type CueFn } from '../audio/cues';
import { useStepSound } from '../audio/useStepSound';
import { usePlayer } from '../player/usePlayer';
import Heading from './Help';
import CodeBlock from './CodeBlock';
import { panel } from './ui';

type Props<S extends object> = {
  build: () => Step<S>[];
  View: ComponentType<{ step: Step<S> }>;
  code?: string;
  codeNote?: string;
  /** متن راهنمای کادر کد، وقتی کدِ خود درس نیست */
  codeHelp?: string;
  start?: number;
  /** صدای هر مرحله؛ پیش‌فرض برای پشته، صف، لیست و پرانتزها مناسب است */
  cue?: CueFn<S>;
  /** فریم GIF برای صحنه‌هایی که SVG نیستند */
  gif?: (step: Step<S>) => HTMLCanvasElement;
};

// شبیه‌ساز مشترک: صحنه + توضیح + پخش‌کننده در یک ستون، کد و خروجی در ستون دیگر
export default function StepLab<S extends object>({ build, View, code, codeNote, codeHelp, start = 0, cue, gif }: Props<S>) {
  const steps = useMemo(build, [build]);
  const player = usePlayer(steps.length, start);
  useStepSound(player.index, steps, cue ?? (structCue as unknown as CueFn<S>));
  const step = steps[player.index]!;
  const output = (step.state as { output?: string[] }).output ?? [];
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <section className={panel} aria-label="شبیه‌ساز">
        <Heading title="شبیه‌ساز" help="صحنه‌ی ساختار است. «پخش» مرحله‌ها را خودکار اجرا می‌کند؛ با دکمه‌های قدم بعد و قدم قبل یا نوار زیرش خودتان مرحله را انتخاب می‌کنید. گره‌ها یا خانه‌های رنگی همان‌هایی‌اند که در این مرحله بررسی می‌شوند و جمله‌ی زیر صحنه می‌گوید چه اتفاقی افتاد." />
        <div className="stage rounded-2xl p-3 text-st2"><View step={step} /></div>
        <p aria-live={player.playing ? 'off' : 'polite'} className="rounded-2xl bg-soft p-3 text-center text-lg">{bidi(step.message)}</p>
        <Player player={player} gif={gif && ((i) => gif(steps[i]!))} />
      </section>
      <section className={panel}>
        {code && <Heading title="کد" help={codeHelp ?? "کد درس است. خط روشن‌شده همان دستوری است که در مرحله‌ی فعلی اجرا می‌شود، پس می‌توانید مرحله‌ها را با کد تطبیق دهید."} />}
        {code && <CodeBlock code={code} activeLine={step.codeLine} />}
        {codeNote && <p className="text-xs text-muted">{codeNote}</p>}
        {output.length > 0 && <Heading title="خروجی" help="نتیجه‌ی دستورهایی مثل find، get و size که تا این مرحله اجرا شده‌اند، به ترتیب." />}
        {output.length > 0 && (
          <div dir="ltr" className="max-h-52 overflow-auto rounded-2xl bg-soft p-3 text-left font-mono text-xs" aria-label="خروجی">
            {output.map((r, i) => <div key={i} className="whitespace-nowrap">{bidi(r)}</div>)}
          </div>
        )}
      </section>
    </div>
  );
}
