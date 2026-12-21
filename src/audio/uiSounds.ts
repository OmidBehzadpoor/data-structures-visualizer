import { play, unlockAudio, type Sfx } from './sfx';

const INTERACTIVE = '[data-sfx],button,a[href],[role=tab],[role=switch],summary';

/** صدای رابط کاربری را با شنونده‌های کلی (بدون دست‌زدن به تک‌تک دکمه‌ها) نصب می‌کند. data-sfx="none" یعنی بی‌صدا و data-sfx="نام" یعنی صدای مشخص. */
export function installUiSounds(): () => void {
  const onGesture = () => unlockAudio();

  // مرحله‌ی capture: پیش از اجرای کنترل‌کننده‌های React، پس وضعیت aria هنوز مال «قبل از کلیک» است.
  const onClick = (e: MouseEvent) => {
    const el = (e.target as Element | null)?.closest<HTMLElement>(INTERACTIVE);
    if (!el || (el as HTMLButtonElement).disabled || el.getAttribute('aria-disabled') === 'true') return;
    const tag = el.dataset.sfx;
    if (tag === 'none') return;
    if (tag) return play(tag as Sfx);
    const role = el.getAttribute('role');
    if (role === 'tab') return play('tab');
    if (role === 'switch') return play(el.getAttribute('aria-checked') === 'true' ? 'toggleOff' : 'toggleOn');
    const expanded = el.getAttribute('aria-expanded');
    if (expanded) return play(expanded === 'true' ? 'close' : 'open');
    if (el.tagName === 'A') return play('nav');
    if (el.hasAttribute('aria-pressed')) return play('select');
    play('click');
  };

  const onChange = (e: Event) => {
    const t = e.target as HTMLInputElement | HTMLSelectElement | null;
    if (!t || t.dataset.sfx === 'none') return;
    if (t instanceof HTMLSelectElement) return play('select');
    if (t instanceof HTMLInputElement && (t.type === 'checkbox' || t.type === 'radio')) play(t.checked ? 'toggleOn' : 'toggleOff');
  };

  // هر پیام خطای تازه (role=alert) صدای خطا دارد.
  let lastError = 0;
  const observer = new MutationObserver((list) => {
    const now = Date.now();
    if (now - lastError < 300) return;
    for (const m of list) for (const n of m.addedNodes) {
      if (n instanceof Element && (n.matches('[role=alert]') || n.querySelector('[role=alert]'))) { lastError = now; return play('error'); }
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });

  document.addEventListener('pointerdown', onGesture, true);
  document.addEventListener('keydown', onGesture, true);
  document.addEventListener('click', onClick, true);
  document.addEventListener('change', onChange, true);
  return () => {
    observer.disconnect();
    document.removeEventListener('pointerdown', onGesture, true);
    document.removeEventListener('keydown', onGesture, true);
    document.removeEventListener('click', onClick, true);
    document.removeEventListener('change', onChange, true);
  };
}
