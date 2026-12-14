import { useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import Guide from './Guide';

type Props = { sim: ReactNode; lesson: ReactNode; analysis?: ReactNode };
const names = { sim: 'شبیه‌ساز', lesson: 'توضیح', analysis: 'تحلیل' } as const;

export default function Tabs(p: Props) {
  const [tab, setTab] = useState<keyof typeof names>('sim');
  const { pathname } = useLocation();
  const keys = (Object.keys(names) as (keyof typeof names)[]).filter((k) => p[k]);
  return (
    <>
      <div role="tablist" className="flex w-max gap-1 rounded-full border border-line bg-panel p-1">
        {keys.map((k) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={`rounded-full px-4 py-1.5 ${tab === k ? 'bg-brand font-bold text-bg' : 'hover:bg-soft'}`}>{names[k]}</button>
        ))}
      </div>
      {/* پنهان می‌شوند نه حذف، تا مرحله‌ی شبیه‌ساز از دست نرود */}
      {keys.map((k) => <div key={k} hidden={tab !== k} className="space-y-5">{k === 'sim' && <Guide path={pathname} />}{p[k]}</div>)}
    </>
  );
}
