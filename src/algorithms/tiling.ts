import { recorder } from './recorder';

export type TilingState = {
  size: number;
  cells: number[]; // ۰ خالی، −۱ خانه‌ی سوراخ، عدد مثبت شماره‌ی کاشی
  colors: number[]; // رنگ هر کاشی (اندیس = شماره‌ی کاشی)؛ کاشی‌های همسایه هم‌رنگ نمی‌شوند
  region: { top: number; left: number; size: number } | null;
  count: number;
  status: '' | 'ok';
  output: string[];
};

export const COLORS = 8;

/** هر بار کاشی L شکل وسط بازه گذاشته می‌شود و هر ربع با یک «سوراخ» بازگشتی پر می‌شود */
export function tilingSteps(size: number, holeR: number, holeC: number) {
  const cells = Array<number>(size * size).fill(0);
  cells[holeR * size + holeC] = -1;
  const s: TilingState = { size, cells, colors: [-1], region: null, count: 0, status: '', output: [] };
  const { steps, push } = recorder<TilingState>();
  const at = (r: number, c: number) => `c${r}-${c}`;

  const colorFor = (mine: [number, number][], id: number) => {
    const used = new Set<number>();
    for (const [r, c] of mine) for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
      const rr = r + dr, cc = c + dc;
      if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
      const t = cells[rr * size + cc]!;
      if (t > 0 && t !== id) used.add(s.colors[t]!);
    }
    for (let k = 0; k < COLORS; k++) { const col = (id + k) % COLORS; if (!used.has(col)) return col; }
    return id % COLORS;
  };

  push(s, 25, `صفحه‌ی ${size}×${size} با یک خانه‌ی خالی در سطر ${holeR + 1} و ستون ${holeC + 1}. باید بقیه را با کاشی‌های L شکل بپوشانیم.`, [at(holeR, holeC)]);

  const tile = (top: number, left: number, n: number, hr: number, hc: number) => {
    if (n === 1) return;
    const half = n / 2, midR = top + half, midC = left + half;
    s.region = { top, left, size: n };
    push(s, 8, `بازه‌ی ${n}×${n} را به چهار ربع ${half}×${half} تقسیم می‌کنیم. خانه‌ی خالی در یکی از آن‌هاست.`, [at(hr, hc)]);
    const quads: [number, number, number, number][] = [
      [top, left, midR - 1, midC - 1], [top, midC, midR - 1, midC],
      [midR, left, midR, midC - 1], [midR, midC, midR, midC],
    ];
    const id = ++s.count;
    const holes: [number, number][] = [], placed: [number, number][] = [];
    for (const [r, c, cr, cc] of quads) {
      if (r <= hr && hr < r + half && c <= hc && hc < c + half) holes.push([hr, hc]);
      else { holes.push([cr, cc]); placed.push([cr, cc]); }
    }
    s.colors[id] = colorFor(placed, id);
    for (const [r, c] of placed) cells[r * size + c] = id;
    s.output.push(`#${id}: ${placed.map(([r, c]) => `(${r + 1},${c + 1})`).join(' ')}`);
    push(s, 16, `کاشی شماره‌ی ${id} را وسط می‌گذاریم تا سه ربع دیگر هم هر کدام یک خانه‌ی پرشده داشته باشند. حالا هر چهار ربع همان مسئله‌ی کوچک‌ترند.`, placed.map(([r, c]) => at(r, c)));
    quads.forEach(([r, c], i) => tile(r, c, half, holes[i]![0], holes[i]![1]));
  };
  tile(0, 0, size, holeR, holeC);

  s.region = null; s.status = 'ok';
  push(s, 25, `تمام شد: کل صفحه به‌جز خانه‌ی خالی با ${s.count} کاشی پوشانده شد.`);
  return steps;
}
