import type { Step } from './types';
export type Adj = Record<string, string[]>;
export type Mode = 'bfs' | 'dfs';
export type SearchState = { current?: string; marked: string[]; frontier: string[]; order: string[]; found: boolean };

export function parseEdges(text: string, directed: boolean, max = 16): { adj: Adj } | { error: string } {
  const parts = text.trim().split(/[\s,،]+/).filter(Boolean);
  if (!parts.length) return { error: 'دست‌کم یک یال یا رأس وارد کنید.' };
  const adj: Adj = Object.create(null);
  for (const p of parts) {
    if (!/^[a-z0-9]{1,2}'?(-[a-z0-9]{1,2}'?)?$/i.test(p)) return { error: `«${p}» نامعتبر است. نمونه: a-b` };
    const [u, v] = p.split('-') as [string, string?];
    adj[u] ??= [];
    if (v === undefined) continue;
    adj[v] ??= [];
    if (!adj[u]!.includes(v)) adj[u]!.push(v);
    if (!directed && !adj[v]!.includes(u)) adj[v]!.push(u);
  }
  // در گراف، همسایه‌ها به ترتیب الفبا؛ در درخت ترتیب ورودی (چپ به راست) حفظ می‌شود
  if (!directed) for (const list of Object.values(adj)) list.sort();
  return Object.keys(adj).length > max ? { error: `حداکثر ${max.toLocaleString('fa-IR')} رأس مجاز است.` } : { adj };
}

/** همان شبه‌کد درس: علامت‌گذاری پس از برداشتن؛ ترتیب adj ترتیب ملاقات است. end خالی یعنی پیمایش کامل. */
export function search(adj: Adj, start: string, end: string, mode: Mode): Step<SearchState>[] {
  const s: SearchState = { marked: [], frontier: [start], order: [], found: false };
  const steps: Step<SearchState>[] = [];
  const box = mode === 'bfs' ? 'صف' : 'پشته';
  const add = (codeLine: number, message: string) =>
    steps.push({ state: structuredClone(s), highlight: s.current ? [s.current] : [], codeLine, message });
  add(2, `رأس شروع ${start} وارد ${box} می‌شود.`);
  while (s.frontier.length && !s.found) {
    const v = mode === 'bfs' ? s.frontier.shift()! : s.frontier.pop()!;
    s.current = v;
    if (!s.order.includes(v)) s.order.push(v);
    add(4, `${v} از ${box} برداشته می‌شود.`);
    if (v === end) { s.found = true; add(6, `رأس مقصد ${end} پیدا شد.`); break; }
    const again = s.marked.includes(v);
    if (!again) s.marked.push(v);
    const next = (adj[v] ?? []).filter((u) => !s.marked.includes(u));
    s.frontier.push(...(mode === 'bfs' ? next : [...next].reverse()));
    add(9, again ? `${v} قبلاً علامت خورده بود${next.length ? `؛ ${next.join('، ')} دوباره به ${box} اضافه می‌شود` : '؛ چیزی اضافه نمی‌شود'}.` : next.length ? `${v} علامت می‌خورد و ${next.join('، ')} به ${box} اضافه می‌شود.` : `${v} علامت می‌خورد؛ همسایه‌ی علامت‌نخورده‌ای ندارد.`);
  }
  s.current = undefined;
  if (!s.found) add(end ? 12 : 10, end ? 'مسیری وجود ندارد.' : 'پیمایش کامل شد.');
  return steps;
}
