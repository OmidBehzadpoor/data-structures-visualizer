import { recorder } from './recorder';
import type { Step } from './types';
export type HashMode = 'chain' | 'linear' | 'quadratic' | 'double';
export const hashChainCode = `CHAINED-HASH-INSERT(T, x)
  insert x at the head of list T[h(key[x])]

CHAINED-HASH-DELETE(T, x)
  delete x from the list T[h(key[x])]

CHAINED-HASH-SEARCH(T, k)
  search for an element with key k in list T[h(k)]`;
export type Probe = { c1: number; c2: number };
const mod = (a: number, m: number) => ((a % m) + m) % m;
/** h(k,i) برای آدرس‌دهی باز؛ h2(k) = 1 + (k mod 11) مطابق مثال درس */
export const probe = (mode: HashMode, m: number, k: number, i: number, { c1, c2 }: Probe) => {
  const h = mod(k, m);
  return mode === 'quadratic' ? mod(h + c1 * i + c2 * i * i, m) : mode === 'double' ? mod(h + i * (1 + mod(k, 11)), m) : mod(h + i, m);
};
export type HashState = { slots: string[][] }; // open: [] خالی، ['D'] حذف‌شده، [k] پر
export type HashOp = { name: string; k: number };
export const MAX_SLOTS = 13;

/** h(k) = k mod m؛ در کاوش خطی: h(k,i) = (h(k) + i) mod m */
export function hashSteps(mode: HashMode, m: number, ops: HashOp[], pr: Probe = { c1: 1, c2: 1 }): Step<HashState>[] {
  const st: HashState = { slots: Array.from({ length: m }, () => []) };
  const { steps, push } = recorder<HashState>();
  push(st, 0, `جدول خالی با ${m} خانه؛ h(k) = k mod ${m}`);
  for (const { name, k } of ops) {
    const h = ((k % m) + m) % m;
    const L = mode === 'chain' ? ({ insert: 2, delete: 5, search: 8 } as Record<string, number>)[name] ?? 0 : 0;
    push(st, L, `${name} ${k}: h(${k}) = ${h}`, [String(h)]);
    if (mode === 'chain') {
      const list = st.slots[h]!, at = list.indexOf(String(k));
      if (name === 'insert') { list.unshift(String(k)); push(st, L, `${k} به ابتدای لیست خانه‌ی ${h} اضافه شد.`, [String(h)]); }
      else if (name === 'search') push(st, L, at < 0 ? `${k} در لیست خانه‌ی ${h} نیست.` : `${k} در لیست خانه‌ی ${h} پیدا شد.`, [String(h)]);
      else { if (at >= 0) list.splice(at, 1); push(st, L, at < 0 ? `${k} در لیست خانه‌ی ${h} نیست.` : `${k} از لیست خانه‌ی ${h} حذف شد.`, [String(h)]); }
      continue;
    }
    let free = -1, done = false;
    for (let i = 0; i < m && !done; i++) {
      const j = probe(mode, m, k, i, pr), c = st.slots[j]![0];
      if (c === String(k)) {
        if (name === 'search') push(st, L, `${k} در خانه‌ی ${j} پیدا شد.`, [String(j)]);
        if (name === 'delete') { st.slots[j] = ['D']; push(st, L, `${k} حذف شد و «deleted» جایش ماند.`, [String(j)]); }
        if (name === 'insert') push(st, L, `${k} از قبل در خانه‌ی ${j} است.`, [String(j)]);
        done = true;
      } else if (c === undefined || c === 'D') {
        if (c === 'D' && free < 0) free = j;
        if (c === undefined) {
          if (name === 'insert') { const t = free >= 0 ? free : j; st.slots[t] = [String(k)]; push(st, L, `خانه‌ی ${t} خالی است؛ ${k} درج شد.`, [String(t)]); }
          else push(st, L, `به خانه‌ی خالی ${j} رسیدیم؛ ${k} در جدول نیست.`, [String(j)]);
          done = true;
        } else push(st, L, `خانه‌ی ${j} «deleted» است؛ کاوش ادامه می‌یابد.`, [String(j)]);
      } else push(st, L, `خانه‌ی ${j} پر است (${c})؛ کاوش بعدی (i = ${i + 1}).`, [String(j)]);
    }
    if (!done) {
      if (name === 'insert' && free >= 0) { st.slots[free] = [String(k)]; push(st, L, `${k} در خانه‌ی ${free} درج شد.`, [String(free)]); }
      else push(st, L, name === 'insert' ? 'جدول پر است.' : `${k} در جدول نیست.`);
    }
  }
  return steps;
}
