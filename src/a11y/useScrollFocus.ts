import { useEffect } from 'react';

/** کادرهای اسکرول‌دار (کد، فرمول، آرایه، جدول) را با کیبورد قابل فوکوس می‌کند */
export default function useScrollFocus() {
  useEffect(() => {
    let timer = 0;
    const scrolls = (v: string) => v === 'auto' || v === 'scroll';
    const mark = () => {
      for (const el of document.querySelectorAll<HTMLElement>('main :is(div, pre, figure, section, p, span, ol, ul)')) {
        const x = el.scrollWidth > el.clientWidth + 1, y = el.scrollHeight > el.clientHeight + 1;
        const marked = el.hasAttribute('data-scroll');
        if (!x && !y) { if (marked) { el.removeAttribute('data-scroll'); el.removeAttribute('tabindex'); } continue; }
        if (marked || el.hasAttribute('tabindex')) continue;
        const cs = getComputedStyle(el);
        if ((x && scrolls(cs.overflowX)) || (y && scrolls(cs.overflowY))) { el.tabIndex = 0; el.setAttribute('data-scroll', ''); }
      }
    };
    const later = () => { clearTimeout(timer); timer = window.setTimeout(mark, 200); };
    const watch = new MutationObserver(later);
    watch.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'open'] });
    window.addEventListener('resize', later);
    later();
    return () => { watch.disconnect(); window.removeEventListener('resize', later); clearTimeout(timer); };
  }, []);
}
