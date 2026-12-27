import { useEffect, useRef, useState, type RefObject } from 'react';

type Actions = { index: number; length: number; busy: boolean; seek: (i: number) => void; toggle: () => void };
const ZOOM = 0.85, SMALL = 0.7, SWIPE = 50;

/**
 * کیبورد، کشیدن انگشت و بزرگ‌نمایی صحنه‌ی شبیه‌ساز. bar همان نوار دکمه‌های پخش است.
 * ← → قدم قبل و بعد (هم‌جهت دکمه‌ها)؛ وقتی فوکوس داخل شبیه‌ساز است: Space/K پخش و توقف، Home/End اول و آخر.
 */
export function useStageControls(bar: RefObject<HTMLDivElement | null>, actions: Actions) {
  const latest = useRef(actions);
  latest.current = actions;
  const [zoomed, setZoomed] = useState(false);
  const [small, setSmall] = useState(false);
  const panel = () => bar.current?.closest('section') ?? bar.current?.parentElement?.parentElement ?? null;
  const stage = () => panel()?.querySelector<HTMLElement>('.stage') ?? null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const { index, length, busy, seek, toggle } = latest.current;
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || busy) return;
      if (!bar.current?.getClientRects().length) return; // تبِ پنهان
      const el = e.target as HTMLElement;
      if (el.closest?.('input,textarea,select,[contenteditable],[role="tablist"],[data-scroll],aside')) return;
      const inside = !!panel()?.contains(el);
      if (!inside && el !== document.body && el.id !== 'main') return;
      if (e.key === 'ArrowRight') seek(index + 1);
      else if (e.key === 'ArrowLeft') seek(index - 1);
      else if (inside && e.key === 'Home') seek(0);
      else if (inside && e.key === 'End') seek(length - 1);
      else if (inside && (e.key === ' ' || e.key === 'k') && !el.closest('button,a,summary')) toggle();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [bar]);

  // صحنه با Tab قابل فوکوس است و با کشیدن انگشت مرحله عوض می‌شود
  useEffect(() => {
    const el = stage();
    if (!el) return;
    el.tabIndex = 0;
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', 'صحنه‌ی شبیه‌ساز');
    let from: { x: number; y: number } | null = null;
    const start = (e: TouchEvent) => {
      const t = e.touches[0]!;
      // وقتی صحنه بزرگ شده، کشیدن برای جابه‌جا کردن تصویر است
      from = e.touches.length === 1 && !el.dataset.zoom && !(e.target as Element).closest('button,input,a') ? { x: t.clientX, y: t.clientY } : null;
    };
    const end = (e: TouchEvent) => {
      if (!from) return;
      const t = e.changedTouches[0]!, dx = t.clientX - from.x, dy = t.clientY - from.y;
      from = null;
      if (Math.abs(dx) < SWIPE || Math.abs(dx) < 2 * Math.abs(dy)) return;
      const { index, busy, seek } = latest.current;
      if (!busy) seek(index + (dx < 0 ? 1 : -1));
    };
    el.addEventListener('touchstart', start, { passive: true });
    el.addEventListener('touchend', end, { passive: true });
    return () => { el.removeEventListener('touchstart', start); el.removeEventListener('touchend', end); };
  }, []);

  // اگر شکل روی صفحه‌ی کوچک خیلی ریز شده باشد، دکمه‌ی بزرگ‌نمایی پیشنهاد می‌شود
  useEffect(() => {
    const el = stage();
    if (!el || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const svg = el.querySelector<SVGSVGElement>('svg[role=img]');
      const width = svg?.viewBox.baseVal?.width ?? 0;
      if (!svg || !width || !el.clientWidth) return;
      el.style.setProperty('--zoom-w', `${Math.round(width * ZOOM)}px`);
      if (!el.dataset.zoom) setSmall(svg.getBoundingClientRect().width / width < SMALL);
    };
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const el = stage();
    if (!el) return;
    if (zoomed) {
      el.dataset.zoom = '1';
      el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    } else delete el.dataset.zoom;
  }, [zoomed]);

  return { canZoom: small || zoomed, zoomed, toggleZoom: () => setZoomed((z) => !z) };
}
