import { useEffect, useRef } from 'react';

export default function CodeBlock({ code, activeLine }: { code: string; activeLine?: number }) {
  const box = useRef<HTMLDivElement>(null);
  // خط فعال داخل خود کادر دیده شود، بدون اینکه صفحه بالا و پایین برود
  useEffect(() => {
    const box_ = box.current;
    const line = box_?.querySelector<HTMLElement>('[aria-current="step"]');
    if (!box_ || !line) return;
    box_.scrollTop = line.offsetTop - box_.clientHeight / 2 + line.offsetHeight / 2;
  }, [activeLine]);
  return (
    <div ref={box} dir="ltr" className="relative max-h-[28rem] overflow-auto rounded-2xl bg-deep py-3 text-left font-mono text-[13px] leading-7 text-slate-200">
      <div className="min-w-max">
        {code.split('\n').map((line, i) => {
          const active = activeLine === i + 1;
          return (
            <div key={i} aria-current={active ? 'step' : undefined}
              className={`flex whitespace-pre border-l-4 pr-4 ${active ? 'border-compare bg-white/15 text-white' : 'border-transparent'}`}>
              <span className="w-9 shrink-0 select-none pr-3 text-right text-slate-400">{active ? '▶' : i + 1}</span>
              <span>{line}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
