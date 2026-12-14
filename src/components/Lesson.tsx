import type { Lesson as LessonData } from '../content/structures';
import { panel } from './ui';

function Operations({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <div>
      <p className="mb-2 border-s-4 border-brand ps-3 leading-8">{title}</p>
      <dl className="grid gap-x-4 gap-y-1 sm:grid-cols-[max-content_1fr]">
        {items.map(([name, text]) => (
          <div key={name} className="contents">
            <dt dir="ltr" className="text-left font-mono font-bold text-brand" translate="no">{name}</dt>
            <dd className="mb-2 sm:mb-0">{text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default function Lesson({ lesson, extra }: { lesson: LessonData; extra?: { title: string; items: [string, string][] } }) {
  return (
    <section className={panel} aria-label="درس">
      {lesson.intro.map((t) => <p key={t} className="border-s-4 border-brand ps-3 leading-8">{t}</p>)}
      {lesson.operations && <Operations {...lesson.operations} />}
      {lesson.more?.map((t) => <p key={t} className="border-s-4 border-brand ps-3 leading-8">{t}</p>)}
      {extra && <Operations {...extra} />}
    </section>
  );
}
