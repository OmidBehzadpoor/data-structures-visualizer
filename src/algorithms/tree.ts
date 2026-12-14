import type { Adj } from './search';

export function findRoot(adj: Adj): string | undefined {
  const children = Object.values(adj).flat();
  const roots = Object.keys(adj).filter((n) => !children.includes(n));
  if (roots.length !== 1 || new Set(children).size !== children.length) return;
  const seen = subtree(adj, roots[0]!);
  return seen.length === Object.keys(adj).length ? roots[0] : undefined;
}
export const subtree = (adj: Adj, node: string): string[] => [node, ...(adj[node] ?? []).flatMap((c) => subtree(adj, c))];

export function layout(adj: Adj, root: string) {
  const pos: Record<string, [number, number]> = {};
  let leaf = 0, deepest = 1;
  const place = (n: string, d: number): number => {
    deepest = Math.max(deepest, d);
    const xs = (adj[n] ?? []).map((c) => place(c, d + 1));
    const x = xs.length ? (xs[0]! + xs.at(-1)!) / 2 : leaf++;
    pos[n] = [x, d];
    return x;
  };
  place(root, 0);
  for (const p of Object.values(pos)) {
    p[0] = ((p[0] + 0.5) / leaf) * Math.max(600, leaf * 44);
    p[1] = 30 + p[1] * Math.min(85, 340 / deepest);
  }
  return pos;
}
