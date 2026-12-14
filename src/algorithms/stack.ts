import type { Op } from './parseOps';
import { recorder } from './recorder';

export type StackState = { cells: string[]; num: number; maxSize: number; output: string[]; failed: boolean; op: string };

export const stackSpec = { push: 1, pop: 0, top: 0, size: 0, is_full: 0, is_empty: 0 };
export const MAX_CAPACITY = 10;

const cell = (i: number) => `cell-${i}`;
const py = (b: boolean) => (b ? 'True' : 'False');

// شماره‌ی خط‌ها مطابق کد کلاس Stack در درس (نمایش‌داده‌شده در صفحه)
export function stackSteps(maxSize: number, ops: Op[]) {
  const s: StackState = { cells: Array<string>(maxSize).fill('0'), num: 0, maxSize, output: [], failed: false, op: '' };
  const { steps, push } = recorder<StackState>();
  const fail = (line: number, error: string) => {
    s.failed = true;
    push(s, line, `خطا: ${error} — مثل برنامه‌ی درس، اجرا با exception متوقف شد.`);
  };
  const print = (text: string) => s.output.push(text);

  push(s, 2, `st = Stack(${maxSize}) ساخته شد: آرایه‌ی S پر از 0 و num برابر 0 است.`);
  for (const { name, args } of ops) {
    const item = args[0] ?? '';
    s.op = args.length ? `${name}(${item})` : `${name}()`;
    if (name === 'push') {
      push(s, 8, `${s.op}: آیا num (${s.num}) ≥ max_size (${maxSize}) است؟`);
      if (s.num >= maxSize) return fail(9, 'Stack overflow'), steps;
      s.cells[s.num] = item;
      push(s, 10, `${item} در S[${s.num}] نوشته شد.`, [cell(s.num)]);
      s.num += 1;
      push(s, 11, `num یکی زیاد شد و برابر ${s.num} است.`, [cell(s.num - 1)]);
    } else if (name === 'pop') {
      push(s, 14, `${s.op}: آیا num == 0 است؟ (num = ${s.num})`);
      if (s.num === 0) return fail(15, 'Stack empty'), steps;
      s.num -= 1;
      push(s, 16, `num یکی کم شد و برابر ${s.num} است.`, [cell(s.num)]);
      print(`pop() → ${s.cells[s.num]}`);
      push(s, 17, `${s.cells[s.num]} برگردانده شد. (مقدار در S می‌ماند، اما دیگر جزو پشته نیست.)`, [cell(s.num)]);
    } else if (name === 'top') {
      push(s, 20, `${s.op}: آیا num == 0 است؟ (num = ${s.num})`);
      if (s.num === 0) return fail(21, 'Stack empty'), steps;
      print(`top() → ${s.cells[s.num - 1]}`);
      push(s, 22, `S[num-1] یعنی ${s.cells[s.num - 1]} بدون حذف برگردانده شد.`, [cell(s.num - 1)]);
    } else if (name === 'size') {
      print(`size() → ${s.num}`);
      push(s, 25, `تعداد عناصر پشته: ${s.num}`);
    } else if (name === 'is_full') {
      print(`is_full() → ${py(s.num >= maxSize)}`);
      push(s, 28, `num >= max_size ⇒ ${py(s.num >= maxSize)}`);
    } else {
      print(`is_empty() → ${py(s.num === 0)}`);
      push(s, 31, `num == 0 ⇒ ${py(s.num === 0)}`);
    }
  }
  s.op = '';
  push(s, 0, 'همه‌ی دستورها اجرا شدند.');
  return steps;
}
