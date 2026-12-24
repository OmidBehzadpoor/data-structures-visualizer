import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';

type Props = { sim: ReactNode; lesson: ReactNode; analysis?: ReactNode };
const names = { sim: 'شبیه‌ساز', lesson: 'توضیح', analysis: 'تحلیل' } as const;

export default function Tabs(p: Props) {
  const [tab, setTab] = useState<keyof typeof names>('sim');
  const keys = (Object.keys(names) as (keyof typeof names)[]).filter((k) => p[k]);
  const id = useId();
  // الگوی استاندارد تب‌ها: با جهت‌نماها (راست‌به‌چپ) و Home/End جابه‌جا می‌شود و Tab فقط روی تب فعال می‌ایستد
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = keys.indexOf(tab), n = keys.length;
    const to = e.key === 'ArrowLeft' ? (i + 1) % n : e.key === 'ArrowRight' ? (i - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    setTab(keys[to]!);
    e.currentTarget.querySelectorAll<HTMLButtonElement>('[role=tab]')[to]?.focus();
  };
  return (
    <>
      <div role="tablist" onKeyDown={onKeyDown} className="flex w-max max-w-full gap-1 overflow-x-auto overscroll-x-contain rounded-full border border-line bg-panel p-1">
        {keys.map((k) => (
          <button key={k} type="button" role="tab" id={`${id}-tab-${k}`} aria-controls={`${id}-panel-${k}`} tabIndex={tab === k ? 0 : -1} aria-selected={tab === k} onClick={() => setTab(k)}
            className={`shrink-0 rounded-full px-4 py-1.5 ${tab === k ? 'bg-brand font-bold text-bg' : 'hover:bg-soft'}`}>{names[k]}</button>
        ))}
      </div>
      {/* پنهان می‌شوند نه حذف، تا مرحله‌ی شبیه‌ساز از دست نرود */}
      {keys.map((k) => <div key={k} role="tabpanel" id={`${id}-panel-${k}`} aria-labelledby={`${id}-tab-${k}`} hidden={tab !== k} className="space-y-5">{p[k]}</div>)}
    </>
  );
}
