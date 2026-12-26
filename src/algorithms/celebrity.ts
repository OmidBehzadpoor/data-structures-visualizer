import { recorder } from './recorder';

export type CelebrityState = {
  m: boolean[][]; // m[a][b]: آیا a شخص b را می‌شناسد؟
  stack: number[];
  ask: [number, number] | null;
  cand: number | null;
  questions: number;
  result: number | null | undefined; // undefined: هنوز معلوم نیست
};

export const celebrityCode = `def celebrity(n):
    S = list(range(n))
    while len(S) > 1:
        a = S.pop()
        b = S.pop()
        if knows(a, b):
            S.append(b)    # a is out
        else:
            S.append(a)    # b is out
    c = S.pop()
    for i in range(n):
        if i != c:
            if knows(c, i) or not knows(i, c):
                return None
    return c`;

export function celebritySteps(m: boolean[][]) {
  const n = m.length;
  const s: CelebrityState = { m, stack: Array.from({ length: n }, (_, i) => i), ask: null, cand: null, questions: 0, result: undefined };
  const { steps, push } = recorder<CelebrityState>();
  const say = (line: number, msg: string) => push(s, line, msg, []);
  const p = (i: number) => `\u2066P${i}\u2069`;
  const knows = (a: number, b: number) => { s.ask = [a, b]; s.questions++; return m[a]![b]!; };

  say(2, 'همه‌ی افراد را در پشته می‌گذاریم.');
  while (s.stack.length > 1) {
    const a = s.stack.pop()!, b = s.stack.pop()!;
    const yes = knows(a, b);
    s.stack.push(yes ? b : a);
    say(yes ? 7 : 9, yes
      ? `${p(a)} شخص ${p(b)} را می‌شناسد، پس ${p(a)} مشهور نیست و حذف می‌شود.`
      : `${p(a)} شخص ${p(b)} را نمی‌شناسد، پس ${p(b)} مشهور نیست و حذف می‌شود.`);
  }
  const c = s.stack.pop()!;
  s.cand = c;
  s.ask = null;
  say(10, `فقط ${p(c)} مانده است. او نامزد است و باید بررسی شود.`);
  for (let i = 0; i < n; i++) {
    if (i === c) continue;
    let bad = '';
    if (knows(c, i)) bad = `${p(c)} شخص ${p(i)} را می‌شناسد`;
    else if (!knows(i, c)) bad = `${p(i)} شخص ${p(c)} را نمی‌شناسد`;
    if (bad) {
      s.result = null;
      say(14, `${bad}؛ پس آدم مشهوری وجود ندارد.`);
      return steps;
    }
    say(13, `${p(i)} نامزد را می‌شناسد و نامزد او را نمی‌شناسد.`);
  }
  s.ask = null;
  s.result = c;
  say(15, `${p(c)} آدم مشهور است.`);
  return steps;
}
