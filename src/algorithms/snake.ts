// بازی صفحه‌ی ۴۰۴: بدن مار یک صف (FIFO) است؛ سر وارد ته صف می‌شود و دم از ابتدای صف خارج می‌شود
export type P = [number, number];
export type Snake = {
  body: P[]; // body[0] ابتدای صف (دم)، آخرین عنصر سر مار
  dir: P;
  turns: P[]; // صف کلیدهای زده‌شده که هنوز اجرا نشده‌اند
  food: P;
  dead: boolean;
  left: P | null; // خانه‌ای که در قدم قبل dequeue شد
};
export const SIZE = 15;
const same = (a: P, b: P) => a[0] === b[0] && a[1] === b[1];

export function food(body: P[], rand = Math.random): P {
  const free: P[] = [];
  for (let x = 0; x < SIZE; x++) for (let y = 0; y < SIZE; y++) if (!body.some((b) => same(b, [x, y]))) free.push([x, y]);
  return free[Math.floor(rand() * free.length)] ?? [-1, -1];
}

export const start = (rand = Math.random): Snake => {
  const body: P[] = [[3, 7], [4, 7], [5, 7]];
  return { body, dir: [1, 0], turns: [], food: food(body, rand), dead: false, left: null };
};

/** چرخش را در صف می‌گذارد؛ برگشت روی خود و جهت تکراری نادیده گرفته می‌شود */
export function turn(s: Snake, d: P): Snake {
  const last = s.turns.at(-1) ?? s.dir;
  if (s.turns.length >= 2 || same(d, last) || same(d, [-last[0], -last[1]])) return s;
  return { ...s, turns: [...s.turns, d] };
}

/** یک قدم: enqueue(سر جدید) و اگر غذا نخورده، dequeue() */
export function move(s: Snake, rand = Math.random): Snake {
  if (s.dead) return s;
  const [next, ...turns] = s.turns;
  const dir = next ?? s.dir;
  const [hx, hy] = s.body.at(-1)!;
  const head: P = [hx + dir[0], hy + dir[1]];
  const eats = same(head, s.food);
  const rest = eats ? s.body : s.body.slice(1);
  if (head.some((v) => v < 0 || v >= SIZE) || rest.some((b) => same(b, head))) return { ...s, dir, turns, dead: true };
  const body = [...rest, head];
  return { body, dir, turns, dead: false, left: eats ? null : s.body[0]!, food: eats ? food(body, rand) : s.food };
}
