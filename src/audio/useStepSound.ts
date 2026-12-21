import { useEffect, useRef } from 'react';
import type { Step } from '../algorithms/types';
import type { CueFn } from './cues';
import { play } from './sfx';

/**
 * با هر تغییر مرحله‌ی پخش‌کننده، صدای همان مرحله را پخش می‌کند.
 * - مرحله‌ی اولیه (هنگام باز شدن صفحه) صدایی ندارد.
 * - رفتن به عقب یا پرش چندمرحله‌ای (مثلاً کشیدن نوار) فقط یک صدای ملایم دارد.
 * - رسیدن به مرحله‌ی آخر در حال جلو رفتن، صدای پایان را می‌دهد، مگر اینکه همان مرحله خطا باشد.
 */
export function useStepSound<S>(index: number, steps: Step<S>[], cue: CueFn<S>) {
  const prevIndex = useRef(index);
  useEffect(() => {
    const before = prevIndex.current;
    prevIndex.current = index;
    if (before === index) return;
    if (index < before) return play('back');
    if (index - before > 1) return play('tick', index / Math.max(steps.length - 1, 1));
    const cur = steps[index], prev = steps[before];
    if (!cur) return;
    const c = cue(cur, prev);
    if (index === steps.length - 1 && c?.sfx !== 'error') return play('done');
    if (c) play(c.sfx, c.pitch);
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps
}
