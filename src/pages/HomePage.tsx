import { useEffect, useMemo } from 'react';
import { useReducedMotion } from 'motion/react';
import { Link } from 'react-router-dom';
import { bubbleSortSteps } from '../algorithms/bubbleSort';
import { chapterGroups } from '../content/chapters';
import { usePlayer } from '../player/usePlayer';
import ArrayBars from '../visualizers/ArrayBars';

const demo = [5, 9, 6, 4, 7, 2, 3, 1, 8];

function Demo() {
  const steps = useMemo(() => bubbleSortSteps(demo, false), []);
  const player = usePlayer(steps.length);
  const reduced = useReducedMotion();
  const step = steps[player.index]!;
  const atEnd = player.index === steps.length - 1;

  useEffect(() => {
    if (reduced || player.playing) return;
    const timer = window.setTimeout(player.toggle, atEnd ? 2500 : 500);
    return () => window.clearTimeout(timer);
  }, [player.playing, atEnd, reduced]);

  return <ArrayBars compact items={step.state.items} highlight={step.highlight} swapping={step.state.action === 'swap'} sorted={step.state.sorted} />;
}

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="stage grid items-center gap-6 rounded-[2rem] p-6 text-white sm:p-10 lg:grid-cols-2">
        <div>
          <h1 className="text-4xl font-black leading-snug sm:text-5xl">ساختمان داده و الگوریتم</h1>
          <p className="mt-3 text-lg text-slate-200">مطالب درس را بخوانید، الگوریتم را قدم‌به‌قدم ببینید و داده‌ی خودتان را امتحان کنید.</p>
          <Link to="/bubble-sort" className="mt-6 inline-block rounded-full bg-compare px-7 py-3 font-bold text-deep hover:brightness-105">
            شروع کنید؛ قدم اول را ببینید ←
          </Link>
        </div>
        <Demo />
      </section>

      <section className="grid gap-x-6 gap-y-8 sm:grid-cols-2 xl:grid-cols-4" aria-label="فصل‌ها">
        {chapterGroups.map((group) => (
          <div key={group.title}>
            <h2 className="mb-2 border-b-4 border-brand pb-1 text-xl font-black">{group.title}</h2>
            <ul>
              {group.chapters.map((c) => (
                <li key={c.title} className="border-b border-line">
                  {c.path
                    ? <Link to={c.path} className="flex justify-between py-2 font-bold text-brand hover:underline">{c.title}<span>●</span></Link>
                    : <span className="flex justify-between gap-2 py-2 text-muted">{c.title}<small>به‌زودی</small></span>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
