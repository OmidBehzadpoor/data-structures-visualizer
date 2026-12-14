import { recorder } from './recorder';

export const MAX_EXPR = 80;
export type BracketState = {
  chars: { id: string; ch: string }[];
  stack: { ch: string; pos: number }[];
  pairs: [number, number][]; // [محل پرانتز باز، محل پرانتز بسته]
  status: 'running' | 'ok' | 'error';
};

const OPEN = '([{';
const CLOSE = ')]}';

export function parseExpression(input: string): { ok: true; text: string } | { ok: false; error: string } {
  const text = input.trim();
  if (!text) return { ok: false, error: 'یک عبارت وارد کنید.' };
  if (text.length > MAX_EXPR) return { ok: false, error: `عبارت حداکثر ${MAX_EXPR.toLocaleString('fa-IR')} نویسه باشد.` };
  return { ok: true, text };
}

export function bracketSteps(text: string) {
  const s: BracketState = { chars: [...text].map((ch, i) => ({ id: `ch-${i}`, ch })), stack: [], pairs: [], status: 'running' };
  const { steps, push } = recorder<BracketState>();
  const at = (i: number) => `ch-${i}`;
  push(s, 0, 'عبارت را از چپ به راست بررسی می‌کنیم؛ پشته‌ی محل پرانتزهای باز خالی است.');
  for (let i = 0; i < s.chars.length; i += 1) {
    const ch = s.chars[i]!.ch;
    if (OPEN.includes(ch)) {
      s.stack.push({ ch, pos: i });
      push(s, 0, `پرانتز باز ${ch} در محل ${i + 1} پیدا شد؛ محل آن در پشته نوشته شد.`, [at(i)]);
    } else if (CLOSE.includes(ch)) {
      const top = s.stack.pop();
      if (!top) {
        s.status = 'error';
        push(s, 0, `پرانتز بسته ${ch} در محل ${i + 1} پیدا شد، اما پشته خالی است و پرانتز بازی برایش نیست. عبارت نادرست است.`, [at(i)]);
        return steps;
      }
      if (OPEN.indexOf(top.ch) !== CLOSE.indexOf(ch)) {
        s.status = 'error';
        push(s, 0, `پرانتز بسته ${ch} در محل ${i + 1} با ${top.ch} در محل ${top.pos + 1} هم‌نوع نیست. عبارت نادرست است.`, [at(i), at(top.pos)]);
        return steps;
      }
      s.pairs.push([top.pos, i]);
      push(s, 0, `پرانتز بسته ${ch} در محل ${i + 1} با ${top.ch} در محل ${top.pos + 1} جفت شد (جفت ${s.pairs.length.toLocaleString('fa-IR')}).`, [at(i), at(top.pos)]);
    }
  }
  if (s.stack.length > 0) {
    s.status = 'error';
    push(s, 0, `عبارت تمام شد ولی ${s.stack.length.toLocaleString('fa-IR')} پرانتز باز بدون جفت در پشته مانده است. عبارت نادرست است.`, s.stack.map((x) => at(x.pos)));
  } else {
    s.status = 'ok';
    push(s, 0, 'عبارت تمام شد و پشته خالی است. همه‌ی پرانتزها درست جفت شدند.');
  }
  return steps;
}
