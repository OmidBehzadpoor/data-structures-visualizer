import { recorder } from './recorder';

export type JosephusState = {
  total: number; // تعداد نفرات اول کار
  alive: number[]; // نفرهای باقی‌مانده به ترتیب دایره
  order: number[]; // ترتیب حذف‌شده‌ها
  passOf: number[]; // شماره‌ی «دور» (Pass) هر حذف، هم‌اندازه‌ی order
  cur: number | null; // نفری که روی او ایستاده‌ایم (شمارش اول)
  target: number | null; // نفر دوم که حذف می‌شود
  pointer: [number, number] | null; // پیکان next از اولی به دومی
  pass: number;
  num: number; // تعداد باقی‌مانده‌ها (صدای ساختارها از همین می‌فهمد کسی کم شده)
  status: '' | 'ok';
  output: string[];
};

export const person = (id: number) => `p-${id}`;

/**
 * شماره‌ی خط‌ها مطابق josephusCode (محتوا/josephus.ts).
 * «دور» مثل شکل اسلاید: هر وقت شمارش از آخر دایره رد شود و به شماره‌های کوچک‌تر برسد، دور جدید شروع می‌شود.
 */
export function josephusSteps(n: number) {
  const alive = Array.from({ length: n }, (_, i) => i + 1);
  const s: JosephusState = { total: n, alive, order: [], passOf: [], cur: null, target: null, pointer: null, pass: 1, num: n, status: '', output: [] };
  const { steps, push } = recorder<JosephusState>();
  const next = (id: number) => alive[(alive.indexOf(id) + 1) % alive.length]!;
  const hi = (...ids: (number | null)[]) => ids.filter((x): x is number => x !== null).map(person);

  push(s, 7, `n = ${n} نفر دور دایره ایستاده‌اند و از 1 تا ${n} شماره دارند.`);
  push(s, 12, `لیست حلقوی ساخته شد: next هر نفر به نفر بعدی اشاره می‌کند و آخرین نفر (${n}) به نفر 1 برمی‌گردد.`);
  s.cur = 1;
  s.pointer = null;
  push(s, 14, 'cur برابر نفر 1 شد؛ شمارش از او شروع می‌شود.', hi(1));

  let lastRemoved = 0;
  while (alive.length > 1) {
    s.pointer = null; s.target = null;
    push(s, 15, `cur.next خودِ cur نیست (${alive.length} نفر مانده‌اند)، پس ادامه می‌دهیم.`, hi(s.cur));
    const cur = s.cur!;
    const removed = next(cur);
    s.target = removed;
    s.pointer = [cur, removed];
    push(s, 16, `removed = cur.next ⇒ نفر ${cur} رد می‌شود (شمارش اول) و نفر ${removed} شمارش دوم است.`, hi(cur, removed));
    if (removed < lastRemoved) s.pass += 1; // دور جدید
    alive.splice(alive.indexOf(removed), 1);
    s.order.push(removed); s.passOf.push(s.pass);
    s.num = alive.length;
    s.output.push(`#${s.order.length}  → ${removed}  (Pass ${s.pass})`);
    lastRemoved = removed;
    s.pointer = [cur, next(cur)];
    push(s, 17, `cur.next = removed.next ⇒ نفر ${removed} از لیست جدا شد (دور ${s.pass}). حالا next نفر ${cur} به نفر ${next(cur)} اشاره می‌کند.`, hi(cur, next(cur)));
    s.cur = next(cur); s.target = null; s.pointer = null;
    push(s, 18, `cur = cur.next ⇒ شمارش از نفر ${s.cur} ادامه می‌یابد.`, hi(s.cur));
  }
  push(s, 15, 'cur.next همان cur است؛ فقط یک نفر مانده، پس حلقه تمام می‌شود.', hi(s.cur));
  s.status = 'ok'; s.target = null;
  s.output.push(`Final → ${s.cur}`);
  push(s, 19, `return cur.id ⇒ نفر ${s.cur} در دایره می‌ماند (بازمانده).`, hi(s.cur));
  return steps;
}
