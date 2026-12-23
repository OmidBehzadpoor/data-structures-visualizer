import type { LNode, ListState } from '../algorithms/linkedList';
import type { Step } from '../algorithms/types';

const W = 96, H = 44, GAP = 52, TOP = 90, ROW = 150;

type Pos = { x: number; y: number };

// گره‌ها از head با next پیمایش می‌شوند؛ گره‌های بدون اتصال در ردیف پایین می‌آیند.
function layout(nodes: Record<string, LNode>) {
  const pos: Record<string, Pos> = {};
  let id: string | null = 'head', col = 0;
  while (id && !pos[id] && nodes[id]) { pos[id] = { x: col * (W + GAP) + 20, y: TOP }; col += 1; id = nodes[id]!.next; }
  let free = 0;
  for (const key of Object.keys(nodes)) if (!pos[key]) { pos[key] = { x: free * (W + GAP) + 20, y: TOP + ROW }; free += 1; }
  return { pos, cols: Math.max(col, free) };
}

function route(a: Pos, b: Pos, kind: 'next' | 'prev') {
  const next = kind === 'next';
  if (a.y !== b.y) {
    const dx = next ? 14 : -14, down = b.y > a.y;
    return `M ${a.x + W / 2 + dx} ${down ? a.y + H : a.y} L ${b.x + W / 2 + dx} ${down ? b.y : b.y + H}`;
  }
  const y = a.y + (next ? 14 : 30);
  if (next && b.x - a.x === W + GAP) return `M ${a.x + W} ${y} H ${b.x}`;
  if (!next && a.x - b.x === W + GAP) return `M ${a.x} ${y} H ${b.x + W}`;
  return next
    ? `M ${a.x + W / 2 + 20} ${a.y} V ${a.y - 36} H ${b.x + W / 2 - 20} V ${b.y}`
    : `M ${a.x + W / 2 - 20} ${a.y + H} V ${a.y + H + 44} H ${b.x + W / 2 + 20} V ${b.y + H}`;
}

export default function LinkedListView({ step }: { step: Step<ListState> }) {
  const { nodes, marks, n, op } = step.state;
  const { pos, cols } = layout(nodes);
  const rows = Object.values(pos).some((p) => p.y > TOP) ? 2 : 1;
  const width = Math.max(cols, 3) * (W + GAP) + 20;
  const height = TOP + (rows - 1) * ROW + H + 64;
  return (
    <div dir="ltr" className="space-y-2">
      <p className="text-center text-sm">{op ? <>دستور فعلی: <b dir="ltr" className="font-mono">{op}</b></> : 'دستور فعلی: —'} · n = <b className="text-xl">{n}</b></p>
      <div className="overflow-x-auto">
        <svg width={width} height={height} className="mx-auto" role="img" aria-label={`لیست پیوندی با ${n} عنصر`}>
          <defs>
            <marker id="arrow-next" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#ffc247" /></marker>
            <marker id="arrow-prev" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#35d6a4" /></marker>
          </defs>
          {Object.values(nodes).flatMap((node) => (['next', 'prev'] as const).map((kind) => {
            const target = node[kind];
            if (!target || !pos[target]) return null;
            return (
              <path key={`${node.id}-${kind}`} d={route(pos[node.id]!, pos[target]!, kind)} fill="none" strokeWidth={2} strokeLinejoin="round"
                stroke={kind === 'next' ? '#ffc247' : '#35d6a4'} strokeDasharray={kind === 'prev' ? '6 4' : undefined} markerEnd={`url(#arrow-${kind})`} />
            );
          }))}
          {Object.values(nodes).map((node) => {
            const p = pos[node.id]!;
            const active = step.highlight.includes(node.id);
            const loose = node.next === null && node.prev === null && node.id !== 'head';
            const tags = marks.filter(([, id]) => id === node.id).map(([name]) => name).join(', ');
            return (
              <g key={node.id}>
                <rect x={p.x} y={p.y} width={W} height={H} rx={10} fill={active ? '#ffc247' : '#6f86ff'} stroke="#ffffffb0" strokeWidth={active ? 3 : 1} strokeDasharray={loose ? '5 3' : undefined} />
                <text x={p.x + W / 2} y={p.y + H / 2 + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill={active ? '#111a45' : '#fff'}>
                  {node.id === 'head' ? 'head' : (node.data ?? '').slice(0, 9)}
                </text>
                {tags && <text x={p.x + W / 2} y={p.y + H + 18} textAnchor="middle" fontSize="13" fontWeight="700" className="fill-st1">▲ {tags}</text>}
              </g>
            );
          })}
        </svg>
      </div>
      <p dir="rtl" className="stage-note text-center text-xs text-st3">خط‌چین سبز: prev · خط زرد: next · گره‌ی خط‌چین: هنوز به لیست وصل نشده</p>
    </div>
  );
}
