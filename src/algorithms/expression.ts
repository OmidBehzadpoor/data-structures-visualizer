import { recorder } from './recorder';

export type ExprState = {
  tokens: string[]; postfix: string[]; stack: string[];
  phase: 'convert' | 'eval'; at: number; depth: number;
  num: number; failed: boolean; status: '' | 'ok';
};

export const exprCode = `def to_postfix(tokens):
    stack, out = [], []
    for t in tokens:
        if t.isdigit(): out.append(t)
        elif t == '(': stack.append(t)
        elif t == ')':
            while stack[-1] != '(': out.append(stack.pop())
            stack.pop()
        else:
            while stack and goes_first(stack[-1], t): out.append(stack.pop())
            stack.append(t)
    while stack: out.append(stack.pop())
    return out

def evaluate(postfix):
    stack = []
    for t in postfix:
        if t.isdigit(): stack.append(int(t))
        else:
            b, a = stack.pop(), stack.pop()
            stack.append(apply(a, t, b))
    return stack.pop()`;

const PREC: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 3 };
export const MAX_TOKENS = 25;
const isNum = (t: string) => /^\d+$/.test(t);
const sign = (t: string) => ({ '*': '×', '/': '÷', '-': '−' })[t] ?? t;
export const show = sign;

export function tokenize(text: string): { ok: true; tokens: string[] } | { ok: false; error: string } {
  const clean = text.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[×x]/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  const rest = clean.replace(/\d+|[-+*/^()]|\s+/g, '');
  const tokens = clean.match(/\d+|[-+*/^()]/g) ?? [];
  const fail = (error: string) => ({ ok: false as const, error });
  if (rest) return fail(`نویسه‌ی «${rest[0]}» مجاز نیست. فقط عدد صحیح، + - * / ^ و پرانتز.`);
  if (!tokens.length) return fail('یک عبارت بنویسید.');
  if (tokens.length > MAX_TOKENS) return fail('عبارت خیلی بلند است (حداکثر ۲۵ نشانه).');
  let open = 0, wantOperand = true;
  for (const t of tokens) {
    if (isNum(t) || t === '(') {
      if (!wantOperand) return fail(`پیش از «${t}» یک عملگر کم است.`);
      if (t === '(') open++; else wantOperand = false;
    } else {
      if (wantOperand) return fail(`پیش از «${t}» یک عدد کم است (منفی تک‌عملوندی را به شکل 0 - 5 بنویسید).`);
      if (t === ')') { if (!open--) return fail('یک پرانتز بسته‌ی اضافه دارید.'); } else wantOperand = true;
    }
  }
  if (wantOperand) return fail('عبارت ناتمام است.');
  return open ? fail('یک پرانتز بسته نشده است.') : { ok: true, tokens };
}

export function expressionSteps(tokens: string[]) {
  const s: ExprState = { tokens, postfix: [], stack: [], phase: 'convert', at: -1, depth: 1, num: 0, failed: false, status: '' };
  let d = 0;
  for (const t of tokens) { if (!isNum(t) && t !== ')') d++; else if (t === ')') d--; s.depth = Math.max(s.depth, d); }
  s.depth = Math.max(s.depth, Math.ceil(tokens.length / 2), 4);
  const { steps, push } = recorder<ExprState>();
  const say = (line: number, msg: string) => { s.num = s.stack.length; push(s, line, msg); };
  const out = () => s.postfix.push(s.stack.pop()!);
  say(2, 'پشته و خروجی خالی‌اند. عبارت را از چپ به راست می‌خوانیم.');
  tokens.forEach((t, i) => {
    s.at = i;
    if (isNum(t)) { s.postfix.push(t); say(4, `${t} عدد است و مستقیم به خروجی می‌رود.`); }
    else if (t === '(') { s.stack.push(t); say(5, 'پرانتز باز روی پشته می‌رود و مرز یک زیرعبارت را نشان می‌دهد.'); }
    else if (t === ')') {
      while (s.stack.at(-1) !== '(') { out(); say(7, `${sign(s.postfix.at(-1)!)} از پشته به خروجی رفت.`); }
      s.stack.pop(); say(8, 'به پرانتز باز رسیدیم؛ آن را دور می‌اندازیم.');
    } else {
      // توان از راست شرکت‌پذیر است، پس با هم‌اولویت خودش بیرون نمی‌آید
      for (let top = s.stack.at(-1); top && top !== '(' && (PREC[top]! > PREC[t]! || (PREC[top] === PREC[t] && t !== '^')); top = s.stack.at(-1)) {
        out(); say(10, `${sign(top)} باید زودتر از ${sign(t)} انجام شود، پس به خروجی می‌رود.`);
      }
      s.stack.push(t); say(11, `${sign(t)} روی پشته منتظر عملوند دومش می‌ماند.`);
    }
  });
  s.at = -1;
  while (s.stack.length) { out(); say(12, `ورودی تمام شد؛ ${sign(s.postfix.at(-1)!)} از پشته به خروجی رفت.`); }
  s.phase = 'eval';
  say(16, 'عبارت پسوندی آماده است. حالا با یک پشته‌ی خالی آن را حساب می‌کنیم.');
  for (let i = 0; i < s.postfix.length; i++) {
    const t = s.postfix[i]!;
    s.at = i;
    if (isNum(t)) { s.stack.push(t); say(18, `${t} روی پشته رفت.`); continue; }
    const b = Number(s.stack.pop()), a = Number(s.stack.pop());
    say(20, `عملگر ${sign(t)}: اول b = ${b} و بعد a = ${a} برداشته شدند.`);
    const v = t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : t === '/' ? a / b : a ** b;
    if (!Number.isFinite(v)) { s.failed = true; say(21, t === '/' ? 'تقسیم بر صفر تعریف نشده است.' : 'حاصل خارج از محدوده‌ی عددهاست.'); return steps; }
    s.stack.push(String(Math.round(v * 1e4) / 1e4));
    say(21, `${a} ${sign(t)} ${b} = ${s.stack.at(-1)} و روی پشته رفت.`);
  }
  s.at = -1; s.status = 'ok';
  say(22, `تنها عدد باقی‌مانده در پشته جواب است: ${s.stack[0]}`);
  return steps;
}
