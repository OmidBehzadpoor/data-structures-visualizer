import type { SListState } from '../algorithms/singlyList';
import type { Step } from '../algorithms/types';

const W = 84, H = 44, GAP = 44, TOP = 70, ROW = 130, X0 = 110;

export default function SinglyListView({ step }: { step: Step<SListState> }) {
  const { nodes, head, marks, n, op } = step.state;
  const chain: string[] = [];
  for (let id = head; id && !chain.includes(id) && nodes[id]; id = nodes[id]!.next) chain.push(id);
  const loose = Object.keys(nodes).filter((id) => !chain.includes(id));
  const at = (id: string): [number, number] => {
    const c = chain.indexOf(id);
    return c >= 0 ? [X0 + c * (W + GAP), TOP] : [X0 + loose.indexOf(id) * (W + GAP), TOP + ROW];
  };
  // SVG هیچ‌وقت از اندازه‌ی طبیعی‌اش بزرگ‌تر نمی‌شود (وگرنه لیست کوتاه گره‌های غول‌پیکر می‌سازد)
  const width = Math.max(chain.length, loose.length, 1) * (W + GAP) + X0 + 60;
  const tags = (id: string) => marks.filter(([, m]) => m === id).map(([v]) => v).join(', ');
  return (
    <div dir="ltr" className="overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${loose.length ? TOP + ROW + 90 : TOP + 90}`} style={{ maxWidth: width, minWidth: Math.min(width, 700) }} className="mx-auto block w-full" role="img"
        aria-label={`لیست پیوندی ساده: ${chain.map((id) => nodes[id]!.data).join(' ← ') || 'خالی'}`}>
        <defs><marker id="sl-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ffc247" /></marker></defs>
        <text x={width / 2} y="22" textAnchor="middle" className="fill-st2" fontSize="14" fontFamily="monospace">{op ? `${op} · ` : ''}n = {n}</text>
        <rect x="14" y={TOP} width="64" height={H} rx="8" fill="#a78bfa" stroke="#fff" />
        <text x="46" y={TOP + 27} textAnchor="middle" fill="#0d1436" fontWeight="bold">Head</text>
        <path d={chain.length ? `M 78 ${TOP + H / 2} H ${X0 - 4}` : `M 78 ${TOP + H / 2} H ${X0 - 30}`} stroke="#ffc247" strokeWidth="2" fill="none" markerEnd={chain.length ? 'url(#sl-arrow)' : undefined} />
        {!chain.length && <text x={X0 - 22} y={TOP + H / 2 + 5} className="fill-st2" fontSize="16">∅ NULL</text>}
        {[...chain, ...loose].map((id) => {
          const [x, y] = at(id), nd = nodes[id]!, hot = step.highlight.includes(id), isLoose = loose.includes(id);
          const nx = nd.next;
          return (
            <g key={id}>
              <rect x={x} y={y} width={W} height={H} rx="8" fill={hot ? '#ffc247' : '#6f86ff'} stroke="#fff" strokeWidth={hot ? 3 : 1.5} strokeDasharray={isLoose ? '5 4' : undefined} />
              <line x1={x + W - 24} y1={y} x2={x + W - 24} y2={y + H} stroke="#0d1436" strokeOpacity=".4" />
              <text x={x + (W - 24) / 2} y={y + 27} textAnchor="middle" fill="#0d1436" fontWeight="bold">{nd.data.slice(0, 7)}</text>
              {nx === null
                ? <text x={x + W - 12} y={y + 28} textAnchor="middle" fill="#0d1436" fontSize="18">∅</text>
                : <path d={nodes[nx] && at(nx)[1] === y ? `M ${x + W - 12} ${y + H / 2} H ${at(nx)[0] - 4}` : `M ${x + W - 12} ${y + H / 2} L ${at(nx)[0] + W / 2} ${at(nx)[1] + (at(nx)[1] > y ? 0 : H)}`}
                    stroke="#ffc247" strokeWidth="2" fill="none" markerEnd="url(#sl-arrow)" />}
              {tags(id) && <text x={x + W / 2} y={y + H + 20} textAnchor="middle" className="fill-st1" fontWeight="bold">▲ {tags(id)}</text>}
            </g>
          );
        })}
      </svg>
      <p dir="rtl" className="stage-note text-center text-xs text-st3">خانه‌ی راست هر گره: اشاره‌گر next · ∅ یعنی NULL · خط‌چین: گره‌ی هنوز وصل‌نشده</p>
    </div>
  );
}
