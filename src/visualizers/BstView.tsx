import { AnimatePresence, motion } from 'motion/react';
import Seq from '../components/Seq';
import { glide } from './smooth';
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

/** اندازه‌ی ثابت صحنه برای همه‌ی مرحله‌های یک اجرا، تا قاب هنگام حرکت تنگ و گشاد نشود */
export const bstStage = (roots: STree[]) => roots.reduce((s, r) => ({
  w: Math.max(s.w, place(r).length * STEP_X + PAD), h: Math.max(s.h, (heightOf(r) + 1) * STEP_Y + PAD),
}), { w: 320, h: 150 });

type Props = { root: STree; path?: number[]; highlight?: string[]; done?: boolean; calls?: number[]; size?: { w: number; h: number }; showInorder?: boolean };

export default function BstView({ root, path = [], highlight = [], done = false, calls = [], size, showInorder = true }: Props) {
  const nodes = place(root);
  const at = new Map(nodes.map((n) => [n.id, n]));
  const { w: width, h: height } = size ?? bstStage([root]);
  const sorted = inorder(root).join('  ');
  // در صفحه‌ی مرتب‌سازی، ترتیب میان‌ترتیب همان جواب است؛ آنجا گره‌ها به ترتیب درج نام برده می‌شوند
  const spoken = showInorder ? sorted : [...nodes].sort((a, b) => a.id - b.id).map((n) => n.label).join('  ');
  return (
    <div className="space-y-2">
      <svg style={{ direction: 'ltr' }} viewBox={`0 0 ${width} ${height}`} className="stage mx-auto max-h-[70vh] w-full rounded-2xl"
        role="img" aria-label={root ? `درخت جستجوی دودویی با گره‌های ${spoken}` : 'درخت خالی'}>
        <AnimatePresence>
          {nodes.filter((n) => n.parent !== null).map((n) => {
            const p = at.get(n.parent!)!;
            const onPath = path.includes(n.id) && path.includes(p.id);
            const v = { x1: p.x, y1: p.y, x2: n.x, y2: n.y };
            return <motion.line key={`e${n.id}`} initial={{ ...v, opacity: 0 }} animate={{ ...v, opacity: 1 }} exit={{ opacity: 0 }} transition={glide} className={onPath ? 'stroke-st1' : 'stroke-st-edge'} strokeWidth={onPath ? 4 : 2} />;
          })}
        </AnimatePresence>
        <AnimatePresence>
        {nodes.map((n) => {
          const now = highlight.includes(String(n.id));
          const order = path.indexOf(n.id) + 1;
          return (
            <motion.g key={n.id} initial={{ x: n.x, y: n.y - 22, opacity: 0 }} animate={{ x: n.x, y: n.y, opacity: 1 }} exit={{ opacity: 0, scale: 0.3 }} transition={glide}>
              {calls.includes(n.id) && !now && <circle r="25" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="4 3" />}
              <motion.circle r="19" initial={false} animate={{ fill: now ? (done ? '#35d6a4' : '#ffc247') : '#6f86ff' }} stroke="#fff" strokeWidth={order ? 3 : 1} />
              <text y={5} textAnchor="middle" fill="#0d1436" fontWeight="bold" fontSize={String(n.label).length > 3 ? 12 : 15}>{n.label}</text>
              {now && <text y={36} textAnchor="middle" className="fill-st1" fontSize="14" fontWeight="bold">{done ? '✓' : '؟'}</text>}
              {order > 0 && <text x={-20} y={-16} textAnchor="middle" className="fill-st1" fontSize="12">{order}</text>}
            </motion.g>
          );
        })}
        </AnimatePresence>
        {/* حلقه‌ی گره‌ی در حال بررسی از گره‌ای به گره‌ی بعد سُر می‌خورد */}
        <AnimatePresence>
          {nodes.filter((n) => highlight.includes(String(n.id))).map((n, i) => (
            <motion.circle key={`ring${i}`} r="25" fill="none" stroke={done ? '#35d6a4' : '#ffc247'} strokeWidth="3" initial={{ cx: n.x, cy: n.y, opacity: 0 }} animate={{ cx: n.x, cy: n.y, opacity: 1 }} exit={{ opacity: 0 }} transition={glide} />
          ))}
        </AnimatePresence>
        {!root && <text x={width / 2} y={height / 2} textAnchor="middle" className="fill-st3" fontSize="16">درخت خالی است</text>}
      </svg>
      <p className="text-center text-xs text-muted">عدد کنار گره: ترتیب بازدید یا چاپ · ؟ در حال بررسی · ✓ نتیجه · خط سفید ضخیم: مسیر طی‌شده · حلقه‌ی خط‌چین: فراخوانی در انتظار</p>
      {showInorder && <Seq className="text-sm" label="میان‌ترتیب (Inorder) درخت فعلی" values={sorted || '—'} />}
    </div>
  );
}
