import { useEffect, useRef } from 'react';
import { play } from './sfx';

/** برای صفحه‌های تحلیل که نتیجه را لحظه‌ای نشان می‌دهند: فقط وقتی درست/نادرست بودن نتیجه عوض شود صدا پخش می‌شود (نه با هر کلید). null یعنی ورودی نامعتبر است و صدایی ندارد. */
export function useOutcomeSound(ok: boolean | null | undefined) {
  const prev = useRef(ok);
  useEffect(() => {
    const before = prev.current;
    prev.current = ok;
    if (before === ok || ok == null) return;
    play(ok ? 'success' : 'error');
  }, [ok]);
}
