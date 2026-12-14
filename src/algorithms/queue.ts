import type { Op } from './parseOps';
import { recorder } from './recorder';

export type QueueState = { cells: string[]; num: number; first: number; maxSize: number; output: string[]; failed: boolean; op: string };

export const queueSpec = { enqueue: 1, dequeue: 0, front: 0, is_empty: 0, size: 0, is_full: 0 };

const cell = (i: number) => `cell-${i}`;
const py = (b: boolean) => (b ? 'True' : 'False');

// شماره‌ی خط‌ها مطابق کد کلاس Queue در درس (نمایش‌داده‌شده در صفحه)
export function queueSteps(maxSize: number, ops: Op[]) {
  const s: QueueState = { cells: Array<string>(maxSize).fill('0'), num: 0, first: 0, maxSize, output: [], failed: false, op: '' };
  const { steps, push } = recorder<QueueState>();
  const fail = (line: number, error: string) => {
    s.failed = true;
    push(s, line, `خطا: ${error} — مثل برنامه‌ی درس، اجرا با exception متوقف شد.`);
  };
  const print = (text: string) => s.output.push(text);

  push(s, 2, `q = Queue(${maxSize}) ساخته شد: آرایه‌ی Q پر از 0 است و num و first برابر 0 هستند.`);
  for (const { name, args } of ops) {
    const item = args[0] ?? '';
    s.op = args.length ? `${name}(${item})` : `${name}()`;
    if (name === 'enqueue') {
      push(s, 9, `${s.op}: آیا num (${s.num}) ≥ max_size (${maxSize}) است؟`);
      if (s.num >= maxSize) return fail(10, 'Queue overflow'), steps;
      const at = (s.num + s.first) % maxSize;
      s.cells[at] = item;
      push(s, 11, `${item} در Q[(${s.num} + ${s.first}) % ${maxSize}] یعنی Q[${at}] نوشته شد.`, [cell(at)]);
      s.num += 1;
      push(s, 12, `num یکی زیاد شد و برابر ${s.num} است.`, [cell(at)]);
    } else if (name === 'dequeue') {
      push(s, 15, `${s.op}: آیا num == 0 است؟ (num = ${s.num})`);
      if (s.num === 0) return fail(16, 'Queue empty'), steps;
      const taken = s.cells[s.first]!;
      push(s, 17, `item = Q[${s.first}] که برابر ${taken} است.`, [cell(s.first)]);
      const old = s.first;
      s.first = (s.first + 1) % maxSize;
      push(s, 18, `first برابر (${old} + 1) % ${maxSize} یعنی ${s.first} شد.`, [cell(old)]);
      s.num -= 1;
      push(s, 19, `num یکی کم شد و برابر ${s.num} است.`, [cell(old)]);
      print(`dequeue() → ${taken}`);
      push(s, 20, `${taken} برگردانده شد.`, [cell(old)]);
    } else if (name === 'front') {
      push(s, 23, `${s.op}: آیا num == 0 است؟ (num = ${s.num})`);
      if (s.num === 0) return fail(24, 'Queue empty'), steps;
      print(`front() → ${s.cells[s.first]}`);
      push(s, 25, `Q[first] یعنی ${s.cells[s.first]} بدون حذف برگردانده شد.`, [cell(s.first)]);
    } else if (name === 'is_empty') {
      print(`is_empty() → ${py(s.num === 0)}`);
      push(s, 28, `num == 0 ⇒ ${py(s.num === 0)}`);
    } else if (name === 'size') {
      print(`size() → ${s.num}`);
      push(s, 31, `تعداد عناصر صف: ${s.num}`);
    } else {
      print(`is_full() → ${py(s.num >= maxSize)}`);
      push(s, 34, `num >= max_size ⇒ ${py(s.num >= maxSize)}`);
    }
  }
  s.op = '';
  push(s, 0, 'همه‌ی دستورها اجرا شدند.');
  return steps;
}
