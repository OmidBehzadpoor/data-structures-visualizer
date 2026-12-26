import { describe, expect, it } from 'vitest';
import { tilingSteps } from '../src/algorithms/tiling';
import { tilingCode } from '../src/content/tiling';

const last = (n: number, r: number, c: number) => tilingSteps(n, r, c).at(-1)!.state;

function check(n: number, r: number, c: number) {
  const s = last(n, r, c);
  const tiles = new Map<number, [number, number][]>();
  s.cells.forEach((t, i) => { if (t > 0) tiles.set(t, [...(tiles.get(t) ?? []), [Math.floor(i / n), i % n]]); });
  expect(s.cells.filter((t) => t === 0)).toHaveLength(0);
  expect(s.cells.filter((t) => t === -1)).toHaveLength(1);
  expect(s.cells[r * n + c]).toBe(-1);
  expect(tiles.size).toBe((n * n - 1) / 3);
  for (const cells of tiles.values()) { // هر کاشی L است: سه خانه داخل یک مربع ۲×۲
    expect(cells).toHaveLength(3);
    expect(Math.max(...cells.map((x) => x[0])) - Math.min(...cells.map((x) => x[0]))).toBe(1);
    expect(Math.max(...cells.map((x) => x[1])) - Math.min(...cells.map((x) => x[1]))).toBe(1);
  }
  for (let i = 0; i < s.cells.length; i++) for (const j of [i + 1, i + n]) { // کاشی‌های همسایه هم‌رنگ نیستند
    if (j >= s.cells.length || (j === i + 1 && j % n === 0)) continue;
    const a = s.cells[i]!, b = s.cells[j]!;
    if (a > 0 && b > 0 && a !== b) expect(s.colors[a]).not.toBe(s.colors[b]);
  }
}

describe('کاشی‌کاری با تقسیم و حل', () => {
  it('برای همه‌ی جاهای خانه‌ی خالی در 2×2، 4×4 و 8×8', () => {
    for (const n of [2, 4, 8]) for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) check(n, r, c);
  });
  it('16×16 با خانه‌های تصادفی', () => {
    for (let t = 0; t < 40; t++) check(16, Math.floor(Math.random() * 16), Math.floor(Math.random() * 16));
  });
  it('خط‌های روشن‌شده درست‌اند', () => {
    const lines = tilingCode(8, 2, 3).split('\n');
    expect(lines[7]).toContain('quads = [');
    expect(lines[15]).toContain('board[cr][cc] = count');
    expect(lines[24]).toContain('tile(0, 0, n, hole_r, hole_c)');
    expect(new Set(tilingSteps(4, 0, 0).map((x) => x.codeLine))).toEqual(new Set([8, 16, 25]));
  });
});
