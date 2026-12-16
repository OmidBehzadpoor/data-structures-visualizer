import Seq from '../components/Seq';
import { inorder, heightOf, type STree } from '../algorithms/bst';

type Placed = { id: number; label: number; x: number; y: number; parent: number | null };

const STEP_X = 46, STEP_Y = 62, PAD = 34;

// جای افقی هر گره = ردیف آن در پیمایش میان‌ترتیب؛ جای عمودی = عمق
function place(t: STree): Placed[] {
  const out: Placed[] = [];
  let col = 0;
  const walk = (n: STree, depth: number, parent: number | null) => {
    if (!n) return;
    walk(n.left, depth + 1, n.id);
    out.push({ id: n.id, label: n.label, x: PAD + col * STEP_X, y: PAD + depth * STEP_Y, parent });
    col += 1;
    walk(n.right, depth + 1, n.id);
  };
  walk(t, 0, null);
  return out;
}

type Props = { root: STree; path?: number[]; highlight?: string[]; done?: boolean; calls?: number[] };

export default function BstView({ root, path = [], highlight = [], done = false, calls = [] }: Props) {
  const nodes = place(root);
  const at = new Map(nodes.map((n) => [n.id, n]));
  const width = Math.max(320, nodes.length * STEP_X + PAD);
  const height = Math.max(150, (heightOf(root) + 1) * STEP_Y + PAD);
  const sorted = inorder(root).join('  ');
  return (
    <div className="space-y-2">
      <svg style={{ direction: 'ltr' }} viewBox={`0 0 ${width} ${height}`} className="stage mx-auto max-h-[70vh] w-full rounded-2xl"
        role="img" aria-label={root ? `درخت جستجوی دودویی با گره‌های ${sorted}` : 'درخت خالی'}>
        {nodes.filter((n) => n.parent !== null).map((n) => {
          const p = at.get(n.parent!)!;
          const onPath = path.includes(n.id) && path.includes(p.id);
          return <line key={`e${n.id}`} x1={p.x} y1={p.y} x2={n.x} y2={n.y} className={onPath ? 'stroke-st1' : 'stroke-st-edge'} strokeWidth={onPath ? 4 : 2} />;
        })}
        {nodes.map((n) => {
          const now = highlight.includes(String(n.id));
          const order = path.indexOf(n.id) + 1;
          return (
            <g key={n.id}>
              {calls.includes(n.id) && !now && <circle cx={n.x} cy={n.y} r="25" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="4 3" />}
              <circle cx={n.x} cy={n.y} r="19" fill={now ? (done ? '#35d6a4' : '#ffc247') : '#6f86ff'} stroke="#fff" strokeWidth={order ? 3 : 1} />
              <text x={n.x} y={n.y + 5} textAnchor="middle" fill="#0d1436" fontWeight="bold" fontSize={String(n.label).length > 3 ? 12 : 15}>{n.label}</text>
              {now && <text x={n.x} y={n.y + 36} textAnchor="middle" className="fill-st1" fontSize="14" fontWeight="bold">{done ? '✓' : '؟'}</text>}
              {order > 0 && <text x={n.x - 20} y={n.y - 16} textAnchor="middle" className="fill-st1" fontSize="12">{order}</text>}
            </g>
          );
        })}
        {!root && <text x={width / 2} y={height / 2} textAnchor="middle" className="fill-st3" fontSize="16">درخت خالی است</text>}
      </svg>
      <p className="text-center text-xs text-muted">عدد کنار گره: ترتیب بازدید یا چاپ · ؟ در حال بررسی · ✓ نتیجه · خط سفید ضخیم: مسیر طی‌شده · حلقه‌ی خط‌چین: فراخوانی در انتظار</p>
      <Seq className="text-sm" label="میان‌ترتیب (Inorder) درخت فعلی" values={sorted || '—'} />
    </div>
  );
}
