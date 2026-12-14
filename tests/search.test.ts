import { describe, expect, it } from 'vitest';
import { parseEdges, search, type Adj } from '../src/algorithms/search';
import { lessons } from '../src/content/treeGraph';

const adj = (t: string, d = false) => (parseEdges(t, d) as { adj: Adj }).adj;
const last = (a: Adj, s: string, e: string, m: 'bfs' | 'dfs') => search(a, s, e, m).at(-1)!.state;

describe('جستجو', () => {
  it('ترتیب مثال درس', () => {
    const g = adj(lessons.graph.edges);
    expect(last(g, 'a', '', 'dfs').order.join('')).toBe('abdcefgh');
    expect(last(g, 'a', '', 'bfs').order.join('')).toBe('abcdefgh');
  });
  it('درخت درس خوانده می‌شود', () => {
    expect(last(adj(lessons.tree.edges, true), 'C', '', 'bfs').order).toHaveLength(16);
  });
  it('هر شروع و هر مقصد', () => {
    const g = adj(lessons.graph.edges);
    for (const s of Object.keys(g)) for (const m of ['bfs', 'dfs'] as const) {
      expect(new Set(last(g, s, '', m).order).size).toBe(8);
      for (const e of Object.keys(g)) expect(last(g, s, e, m).found).toBe(true);
    }
  });
  it('تک‌رأس، تکراری، بدون مسیر، دور', () => {
    expect(last(adj('a'), 'a', '', 'bfs').order).toEqual(['a']);
    expect(adj('a-b a-b').a).toEqual(['b']);
    expect(last(adj('a-b c'), 'a', 'c', 'dfs').found).toBe(false);
    expect(last(adj('a-a'), 'a', '', 'dfs').order).toEqual(['a']);
  });
  it('ورودی خالی، نامعتبر، زیاد', () => {
    for (const t of ['', 'a--b', Array.from({ length: 17 }, (_, i) => i).join(' ')])
      expect(parseEdges(t, false)).toHaveProperty('error');
  });
});
