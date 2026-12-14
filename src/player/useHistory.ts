import { useEffect, useState } from 'react';

/** آخرین وضعیت‌ها در مرورگر ذخیره می‌شوند تا بشود ادامه داد یا برگشت. */
export function useHistory<T>(key: string, initial: T, valid: (v: unknown) => boolean) {
  const [list, setList] = useState<T[]>(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '');
      if (Array.isArray(saved) && saved.length && saved.every(valid)) return saved as T[];
    } catch { /* چیزی ذخیره نشده */ }
    return [initial];
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(list)); } catch { /* ذخیره اختیاری است */ }
  }, [key, list]);
  return {
    value: list.at(-1)!,
    canUndo: list.length > 1,
    push: (v: T) => setList((l) => [...l.slice(-30), v]),
    undo: () => setList((l) => (l.length > 1 ? l.slice(0, -1) : l)),
    reset: () => setList([initial]),
  };
}
