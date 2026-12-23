import { recorder } from './recorder';

export type JosephusState = {
  total: number; // تعداد نفرات اول کار
  k: number; // نفر k‌ام بیرون می‌رود
  alive: number[]; // نفرهای باقی‌مانده به ترتیب دایره
  order: number[]; // ترتیب بیرون‌رفته‌ها
  cur: number | null; // کسی که الان شمرده می‌شود
  prev: number | null; // نفر قبل از cur (برای حذف لازم است)
  target: number | null; // نفر k‌ام که بیرون می‌رود
  pointer: [number, number] | null; // پیکان next از اولی به دومی
  count: number; // شمارش فعلی در این دور (۰ یعنی هنوز شروع نشده)
  num: number; // تعداد باقی‌مانده‌ها (صدای ساختارها از همین می‌فهمد کسی کم شده)
  status: '' | 'ok';
  output: string[];
};

export const person = (id: number) => `p-${id}`;

// شماره‌ی خط‌ها مطابق josephusCode (محتوا/josephus.ts)
export function josephusSteps(n: number, k: number) {
  const alive = Array.from({ length: n }, (_, i) => i + 1);
  const s: JosephusState = { total: n, k, alive, order: [], cur: null, prev: null, target: null, pointer: null, count: 0, num: n, status: '', output: [] };
  const { steps, push } = recorder<JosephusState>();
  const next = (id: number) => alive[(alive.indexOf(id) + 1) % alive.length]!;
  const hi = (...ids: (number | null)[]) => ids.filter((x): x is number => x !== null).map(person);

  push(s, 7, `${n} نفر دور دایره ایستاده‌اند و از 1 تا ${n} شماره دارند. هر بار نفر ${k}‌ام بیرون می‌رود.`);
  s.prev = n;
  push(s, 12, `نفرها را حلقوی به هم وصل می‌کنیم: next هر نفر به نفر بعدی اشاره می‌کند و آخرین نفر (${n}) به نفر 1 برمی‌گردد. prev روی آخرین نفر است.`, hi(n));
  s.cur = 1;
  s.pointer = [n, 1];
  push(s, 13, 'cur روی نفر 1 قرار می‌گیرد؛ شمارش از او شروع می‌شود.', hi(1));

  while (alive.length > 1) {
    s.target = null; s.count = 0; s.pointer = [s.prev!, s.cur!];
    push(s, 15, `${alive.length} نفر مانده‌اند، پس یک دور شمارش دیگر.`, hi(s.cur));
    for (let j = 1; j <= k; j++) {
      if (j > 1) { s.prev = s.cur; s.cur = next(s.cur!); }
      s.count = j;
      s.pointer = [s.prev!, s.cur!];
      s.target = j === k ? s.cur : null;
      push(s, j === 1 ? 16 : 18, `شمارش ${j}: نفر ${s.cur}.${j === k ? ` شمارش به ${k} رسید، پس نفر ${s.cur} باید بیرون برود.` : ''}`, hi(s.cur));
    }
    const removed = s.cur!, prev = s.prev!, after = next(removed);
    alive.splice(alive.indexOf(removed), 1);
    s.order.push(removed);
    s.num = alive.length;
    s.output.push(`#${s.order.length}  → ${removed}`);
    s.pointer = [prev, after];
    push(s, 19, `prev.next = cur.next؛ نفر ${removed} از دایره جدا شد و حالا next نفر ${prev} به نفر ${after} اشاره می‌کند.`, hi(prev, after));
    s.cur = after; s.target = null; s.count = 0; s.pointer = [prev, after];
    push(s, 20, `cur = cur.next؛ شمارش دور بعد از نفر ${after} شروع می‌شود.`, hi(after));
  }
  s.pointer = null; s.target = null; s.count = 0; s.prev = null;
  push(s, 15, 'cur.next همان cur است؛ یعنی فقط یک نفر مانده و حلقه تمام می‌شود.', hi(s.cur));
  s.status = 'ok';
  s.output.push(`باقی‌مانده → ${s.cur}`);
  push(s, 21, `نفر ${s.cur} تا آخر در دایره می‌ماند.`, hi(s.cur));
  return steps;
}
