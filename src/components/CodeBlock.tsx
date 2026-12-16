import { useEffect, useRef } from 'react';

export default function CodeBlock({ code, activeLine }: { code: string; activeLine?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const anim = useRef(0);
  const mounted = useRef(false);
  // خط فعال تا وقتی در میانه‌ی کادر است جای کد ثابت می‌ماند؛ فقط وقتی به لبه نزدیک شد، با حرکت نرم به میانه می‌آید
  useEffect(() => {
    const el = box.current;
    const line = el?.querySelector<HTMLElement>('[aria-current="step"]');
    if (!el || !line) return;
    const top = line.offsetTop;
    const bottom = top + line.offsetHeight;
    const margin = el.clientHeight * 0.2;
    if (top >= el.scrollTop + margin && bottom <= el.scrollTop + el.clientHeight - margin) return;
    cancelAnimationFrame(anim.current);
    const from = el.scrollTop;
    const to = Math.min(el.scrollHeight - el.clientHeight, Math.max(0, top - el.clientHeight / 2 + line.offsetHeight / 2));
    const dist = to - from;
    const first = !mounted.current;
    mounted.current = true;
    // بار اول (باز شدن صفحه) بی‌انیمیشن؛ بعد از آن نرم
    if (first || Math.abs(dist) < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.scrollTop = to; return; }
    const duration = Math.min(520, 220 + Math.abs(dist) * 0.6);
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / duration);
      el.scrollTop = from + dist * (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
      if (t < 1) anim.current = requestAnimationFrame(tick);
    };
    anim.current = requestAnimationFrame(tick);
  }, [activeLine]);
  useEffect(() => () => cancelAnimationFrame(anim.current), []);
  return (
    <div ref={box} dir="ltr" className="relative max-h-[28rem] overflow-auto rounded-2xl bg-code ring-1 ring-[var(--code-ring)] py-3 text-left font-mono text-[13px] leading-7 text-st2">
      <div className="min-w-max">
        {code.split('\n').map((line, i) => {
          const active = activeLine === i + 1;
          return (
            <div key={i} aria-current={active ? 'step' : undefined}
              className={`flex whitespace-pre border-l-4 pr-4 ${active ? 'border-compare bg-st-hl text-st1' : 'border-transparent'}`}>
              <span className="w-9 shrink-0 select-none pr-3 text-right text-st4">{active ? '▶' : i + 1}</span>
              <span>{line}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
