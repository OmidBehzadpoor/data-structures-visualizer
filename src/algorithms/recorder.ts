import type { Step } from './types';

// ثبت مرحله‌ها: از هر وضعیت یک کپی مستقل نگه می‌دارد
export function recorder<T>() {
  const steps: Step<T>[] = [];
  const push = (state: T, codeLine: number, message: string, highlight: string[] = []) =>
    steps.push({ state: structuredClone(state), highlight, codeLine, message });
  return { steps, push };
}
