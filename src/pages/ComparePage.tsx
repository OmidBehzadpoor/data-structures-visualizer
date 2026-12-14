import average from '../assets/compare-18.png';
import sorted from '../assets/compare-19.png';
import reversed from '../assets/compare-20.png';

const charts = [['حالت میانگین', average], ['حالت مرتب', sorted], ['حالت مرتب معکوس‌شده', reversed]] as const;

export default function ComparePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-black sm:text-5xl">مقایسه‌ی الگوریتم‌های مرتب‌سازی</h1>
      {charts.map(([title, src]) => (
        <figure key={title} className="rounded-3xl border border-line bg-panel p-4">
          <figcaption className="mb-2 text-xl font-bold">{title}</figcaption>
          <a href={src} target="_blank" rel="noreferrer">
            <img src={src} alt={`نمودار زمان بر حسب اندازه‌ی آرایه در ${title}`} className="w-full rounded-xl bg-white" />
          </a>
        </figure>
      ))}
    </div>
  );
}
