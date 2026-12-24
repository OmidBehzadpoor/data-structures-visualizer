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
      <section className="home-hero stage grid items-center gap-6 rounded-[2rem] p-6 text-st1 sm:p-10 lg:grid-cols-2">
        <div>
          <h1 className="text-4xl font-black leading-snug sm:text-5xl">ساختمان داده و الگوریتم</h1>
          <p className="mt-3 text-lg text-st2">مطالب درس را بخوانید، الگوریتم را قدم‌به‌قدم ببینید و داده‌ی خودتان را امتحان کنید.</p>
          <Link to="/bubble-sort" className="mt-6 inline-block rounded-full bg-compare px-7 py-3 font-bold text-deep hover:brightness-105">
            شروع کنید؛ قدم اول را ببینید ←
          </Link>
        </div>
        <Demo />
      </section>

      <section className="space-y-4" aria-labelledby="chapters-title">
        <h2 id="chapters-title" className="text-2xl font-black">فصل‌ها</h2>
        <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {chapterGroups.map((group) => (
            <article key={group.title} className="home-chapter-card rounded-3xl border border-line bg-panel p-4 shadow-sm sm:p-5">
              <h3 className="mb-3 border-b-2 border-brand/70 pb-2 text-lg font-black">{group.title}</h3>
              <ul>
                {group.chapters.map((c) => (
                  <li key={c.title} className="border-b border-line last:border-b-0">
                    {c.path
                      ? <Link to={c.path} className="home-chapter-link group flex min-h-11 items-center justify-between gap-3 rounded-xl px-2 py-2 font-bold text-brand">{c.title}<span className="chapter-arrow shrink-0" aria-hidden="true">←</span></Link>
                      : <span className="flex min-h-11 items-center justify-between gap-2 px-2 py-2 text-muted">{c.title}<small className="rounded-full bg-soft px-2 py-0.5 text-xs">به‌زودی</small></span>}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
