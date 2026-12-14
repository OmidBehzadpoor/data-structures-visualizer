import type { Lesson as LessonData } from '../content/structures';
import { panel } from './ui';

function Operations({ items }: { title: string; items: [string, string][] }) {
  return (
    <div className="pt-2">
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
    <section className={panel} aria-label="نکته‌ها">
      <h2 className="text-lg font-bold">نکته‌های کلیدی</h2>
      <ul className="list-disc space-y-1 ps-5">{lesson.intro.map((t) => <li key={t}>{t}</li>)}</ul>
      {[lesson.operations, extra].map((o) => o && (
        <details key={o.title} className="rounded-2xl bg-soft px-4 py-2">
          <summary className="cursor-pointer font-bold">{o.title.replace(/[:：]$/, '')}</summary>
          <Operations {...o} />
        </details>
      ))}
    </section>
  );
}
