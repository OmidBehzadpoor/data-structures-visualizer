import { recorder } from './recorder';

export type JosephusState = {
  total: number; // تعداد نفرات اول کار
  k: number; // نفر k‌ام بیرون می‌رود
  alive: number[]; // نفرهای باقی‌مانده به ترتیب دایره
  order: number[]; // ترتیب بیرون‌رفته‌ها
  cur: number | null; // اشاره‌گر cur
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
  const s: JosephusState = { total: n, k, alive, order: [], cur: null, target: null, pointer: null, count: 0, num: n, status: '', output: [] };
  const { steps, push } = recorder<JosephusState>();
  const next = (id: number) => alive[(alive.indexOf(id) + 1) % alive.length]!;
  const hi = (...ids: (number | null)[]) => ids.filter((x): x is number => x !== null).map(person);

  push(s, 7, `${n} نفر دور دایره ایستاده‌اند و از 1 تا ${n} شماره دارند. هر بار نفر ${k}‌ام بیرون می‌رود.`);
  s.cur = n;
  push(s, 12, `نفرها را حلقوی به هم وصل می‌کنیم: next هر نفر به نفر بعدی اشاره می‌کند و آخرین نفر (${n}) به نفر 1 برمی‌گردد. cur روی آخرین نفر است؛ یعنی شمارش از نفر بعدش (1) شروع می‌شود.`, hi(n));

  while (alive.length > 1) {
    s.pointer = null; s.target = null; s.count = 0;
    push(s, 14, `${alive.length} نفر مانده‌اند، پس یک دور شمارش دیگر.`, hi(s.cur));
    for (let j = 1; j < k; j++) {
      s.cur = next(s.cur!);
      s.count = j;
      push(s, 16, `شمارش ${j}: cur یک قدم جلو رفت و روی نفر ${s.cur} آمد.`, hi(s.cur));
    }
    const cur = s.cur!;
    const removed = next(cur);
    s.target = removed;
    s.pointer = [cur, removed];
    s.count = k;
    push(s, 17, `نفر بعد از cur، یعنی نفر ${removed}، شمارش ${k}‌ام است و باید بیرون برود.`, hi(cur, removed));
    alive.splice(alive.indexOf(removed), 1);
    s.order.push(removed);
    s.num = alive.length;
    s.output.push(`#${s.order.length}  → ${removed}`);
    s.pointer = [cur, next(cur)];
    push(s, 18, `cur.next = removed.next؛ نفر ${removed} از دایره جدا شد و حالا next نفر ${cur} به نفر ${next(cur)} اشاره می‌کند.`, hi(cur, next(cur)));
  }
  s.pointer = null; s.target = null; s.count = 0;
  push(s, 14, 'cur.next همان cur است؛ یعنی فقط یک نفر مانده و حلقه تمام می‌شود.', hi(s.cur));
  s.status = 'ok';
  s.output.push(`باقی‌مانده → ${s.cur}`);
  push(s, 19, `نفر ${s.cur} تا آخر در دایره می‌ماند.`, hi(s.cur));
  return steps;
}
