import type { Adj } from '../algorithms/search';
export type Pos = Record<string, [number, number]>;

export default function Network({ adj, pos, directed, current, marked, waiting }:
  { adj: Adj; pos?: Pos; directed: boolean; current?: string; marked: string[]; waiting: string[] }) {
  const ids = Object.keys(adj);
  const at = (id: string): [number, number] => {
    if (pos) return pos[id]!;
    const a = (ids.indexOf(id) / ids.length) * 2 * Math.PI;
    return [300 + 170 * Math.cos(a), 200 + 170 * Math.sin(a)];
  };
  return (
    <svg style={{ direction: 'ltr' }} viewBox={`0 0 ${Math.max(600, ...Object.values(pos ?? {}).map(([x]) => x + 24))} 400`} className="stage w-full rounded-2xl" role="img" aria-label={`رأس‌ها: ${ids.join('، ')}`}>
      <defs><marker id="arrow" viewBox="0 0 10 10" refX="24" refY="5" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" orient="auto"><path d="M0 0L10 5L0 10z" className="fill-st-edge" /></marker></defs>
      {ids.flatMap((u) => adj[u]!.filter((v) => directed || u < v).map((v) => (
        <line key={`${u}-${v}`} x1={at(u)[0]} y1={at(u)[1]} x2={at(v)[0] - ((at(v)[0] - at(u)[0]) * (directed ? 8 : 0)) / Math.hypot(at(v)[0] - at(u)[0], at(v)[1] - at(u)[1] || 1)} y2={at(v)[1] - ((at(v)[1] - at(u)[1]) * (directed ? 8 : 0)) / Math.hypot(at(v)[0] - at(u)[0], at(v)[1] - at(u)[1] || 1)} className="stroke-st-edge" strokeWidth="2" markerEnd={directed ? 'url(#arrow)' : undefined} />
      )))}
      {ids.map((id) => {
        const [x, y] = at(id);
        const now = id === current, done = marked.includes(id);
        return (
          <g key={id}>
            <circle cx={x} cy={y} r="20" fill={now ? '#ffc247' : done ? '#35d6a4' : '#6f86ff'} stroke="#fff" strokeWidth="3" strokeDasharray={waiting.includes(id) ? '5 4' : undefined} />
            <text x={x} y={y + 5} textAnchor="middle" fill="#0d1436" fontWeight="bold">{id.replace("'", '')}{now ? '؟' : done ? '✓' : ''}</text>
          </g>
        );
      })}
    </svg>
  );
}
