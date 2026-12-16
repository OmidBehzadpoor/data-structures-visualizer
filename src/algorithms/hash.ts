import { recorder } from './recorder';
import type { Step } from './types';
export type HashMode = 'chain' | 'linear' | 'quadratic' | 'double';
export const hashChainCode = `CHAINED-HASH-INSERT(T, x)
  insert x at the head of list T[h(key[x])]

CHAINED-HASH-DELETE(T, x)
  delete x from the list T[h(key[x])]

CHAINED-HASH-SEARCH(T, k)
  search for an element with key k in list T[h(k)]`;
// شبه‌کد آدرس‌دهی باز مطابق اسلاید؛ شرط deleted در درج همان «اصلاح» گفته‌شده در اسلاید است
export const hashOpenCode = `HASH-INSERT(T, k)
  i ← 0
  repeat j ← h(k, i)
      if T[j] = null or T[j] = “deleted”
        then T[j] ← k
             return j
        else i ← i + 1
  until i = m
  error “hash table overflow”

HASH-SEARCH(T, k)
  i ← 0
  repeat j ← h(k, i)
      if T[j] = k
        then return j
      i ← i + 1
  until T[j] = null or i = m
  return null

HASH-DELETE(T, k)
  j ← HASH-SEARCH(T, k)
  if j ≠ null
    then T[j] ← “deleted”`;
const openLines = hashOpenCode.split('\n');
/** شماره‌ی خط (از ۱) اولین خطی که text دارد، بعد از سرِ بخش section. */
const openLine = (section: string, text: string) => {
  const from = openLines.findIndex((l) => l.startsWith(section));
  return openLines.findIndex((l, i) => i >= from && l.includes(text)) + 1;
};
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
    const section = name === 'insert' ? 'HASH-INSERT' : name === 'search' ? 'HASH-SEARCH' : 'HASH-DELETE';
    // حذف اول HASH-SEARCH را اجرا می‌کند
    const walk = name === 'insert' ? 'HASH-INSERT' : 'HASH-SEARCH';
    let done = false;
    for (let i = 0; i < m && !done; i++) {
      const j = probe(mode, m, k, i, pr), c = st.slots[j]![0], at = [String(j)];
      if (name === 'insert') {
        if (c === undefined || c === 'D') {
          st.slots[j] = [String(k)];
          push(st, openLine(walk, 'then T[j] ← k'), `خانه‌ی ${j} ${c === 'D' ? '«deleted»' : 'خالی'} است؛ ${k} درج شد.`, at);
          done = true;
        } else push(st, openLine(walk, 'else i ← i + 1'), `خانه‌ی ${j} پر است (${c})؛ کاوش بعدی (i = ${i + 1}).`, at);
      } else if (c === String(k)) {
        if (name === 'search') push(st, openLine(walk, 'then return j'), `${k} در خانه‌ی ${j} پیدا شد.`, at);
        else { st.slots[j] = ['D']; push(st, openLine(section, '“deleted”'), `${k} حذف شد و «deleted» جایش ماند.`, at); }
        done = true;
      } else if (c === undefined) {
        push(st, openLine(walk, 'return null'), `به خانه‌ی خالی ${j} رسیدیم؛ ${k} در جدول نیست.`, at);
        done = true;
      } else push(st, openLine(walk, 'i ← i + 1'), `خانه‌ی ${j} ${c === 'D' ? '«deleted» است' : `پر است (${c})`}؛ کاوش بعدی (i = ${i + 1}).`, at);
    }
    if (!done) {
      if (name !== 'insert') push(st, openLine(walk, 'return null'), `پس از ${m} کاوش، ${k} پیدا نشد.`);
      else {
        // کاوش درجه‌دوم یا دوگانه ممکن است به همه‌ی خانه‌ها نرسد
        const free = st.slots.filter((x) => !x.length || x[0] === 'D').length;
        push(st, openLine(walk, 'hash table overflow'), `hash table overflow: پس از ${m} کاوش جایی برای ${k} پیدا نشد${free ? `، با اینکه ${free} خانه‌ی آزاد هست؛ دنباله‌ی کاوش جایگشتی از همه‌ی خانه‌ها نیست` : '؛ جدول پر است'}.`);
      }
    }
  }
  return steps;
}
