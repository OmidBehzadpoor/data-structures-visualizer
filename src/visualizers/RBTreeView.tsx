import { AnimatePresence, motion } from 'motion/react';
import type { RB, RBState } from '../algorithms/redBlack';

const DX = 42, DY = 58;
/** فاصله‌ی ریشه از لبه‌ی بالا؛ کلیدی که برای مقایسه بالاتر نگه داشته می‌شود هم داخل کادر می‌ماند */
const TOP = 66, SIDE = 100, UP = 34;
type P = { k: number; red: boolean; x: number; y: number; parent?: number };

/** چیدمان میان‌ترتیب؛ هر گره با کلیدش شناخته می‌شود تا در چرخش و حذف «سُر بخورد» نه این‌که از نو ساخته شود */
export function layout(root?: RB) {
  const out: P[] = [];
  let i = 0, depth = 0;
  const walk = (n: RB | undefined, d: number, parent?: number) => {
    if (!n) return;
    walk(n.l, d + 1, n.k);
    depth = Math.max(depth, d);
    out.push({ k: n.k, red: n.red, x: i++ * DX, y: TOP + d * DY, parent });
    walk(n.r, d + 1, n.k);
  };
  walk(root, 0);
  return { nodes: out, width: i * DX, height: TOP + (depth + 1) * DY };
}

/** اندازه‌ی ثابت صحنه برای کل یک اجرا، تا قاب وسط انیمیشن نپرد */
export const stageSize = (states: RBState[]) => states.reduce((s, st) => {
  const l = layout(st.root);
  return { w: Math.max(s.w, l.width + SIDE), h: Math.max(s.h, l.height + 16) };
}, { w: 480, h: TOP + 60 });

export default function RBTreeView({ state, hl, size = stageSize([state]), duration = 0.5 }: { state: RBState; hl: string[]; size?: { w: number; h: number }; duration?: number }) {
  const { nodes, width } = layout(state.root);
  const left = (size.w - width) / 2 + DX / 2;
  const at = new Map(nodes.map((n) => [n.k, { ...n, x: n.x + left }]));
  const items = [...at.values()];
  const { incoming, extra, doomed } = state;
  const near = incoming && at.get(incoming.at);
  if (near) items.push({ k: incoming!.k, red: true, x: near.x + (incoming!.k < near.k ? -UP : UP), y: near.y - UP });
  let mark: { x: number; y: number } | undefined = extra?.key !== undefined ? at.get(extra.key) : undefined;
  const hole = extra?.parent !== undefined ? at.get(extra.parent) : undefined;
  if (hole) mark = { x: hole.x + (extra!.side === 'l' ? -26 : 26), y: hole.y + 40 };
  const t = { duration, ease: 'easeInOut' as const };
  const desc = nodes.map((n) => `${n.k} ${n.red ? 'قرمز' : 'سیاه'}`).join('، ');
  return (
    <svg style={{ direction: 'ltr' }} viewBox={`0 0 ${size.w} ${size.h}`} className="stage mx-auto w-full max-w-3xl rounded-2xl" role="img" aria-label={state.root ? `درخت قرمز-سیاه: ${desc}` : 'درخت خالی'}>
      <AnimatePresence>
        {items.filter((n) => n.parent !== undefined).map((n) => {
          const p = at.get(n.parent!)!, v = { x1: p.x, y1: p.y, x2: n.x, y2: n.y };
          return <motion.line key={`e${n.k}`} initial={{ ...v, opacity: 0 }} animate={{ ...v, opacity: 1 }} exit={{ opacity: 0 }} transition={t} strokeWidth={hl.includes(String(n.k)) && hl.includes(String(n.parent)) ? 6 : 2} stroke={hl.includes(String(n.k)) && hl.includes(String(n.parent)) ? '#ffc247' : undefined} className={hl.includes(String(n.k)) && hl.includes(String(n.parent)) ? '' : 'stroke-st-edge'} />;
        })}
      </AnimatePresence>
      <AnimatePresence>
        {items.map((n) => (
          <motion.g key={n.k} initial={{ x: n.x, y: n.y - 20, opacity: 0, scale: 0.6 }} animate={{ x: n.x, y: n.y, opacity: n.k === doomed ? 0.4 : 1, scale: 1 }} exit={{ opacity: 0, scale: 0.2, y: n.y + 30 }} transition={t}>
            <motion.circle r="18" initial={false} animate={{ fill: n.red ? '#ff3b3b' : '#050505' }} transition={t} className="stroke-rb-ring" strokeWidth={n.red ? 1.5 : 4} strokeDasharray={n.k === doomed ? '5 4' : undefined} />
            <text y="5" textAnchor="middle" fill="#fff" fontSize={String(n.k).length > 2 ? 12 : 15} fontWeight="bold">{n.k}</text>
          </motion.g>
        ))}
      </AnimatePresence>
      {/* حلقه‌های نشانگر جدا از گره‌ها هستند تا از گره‌ای به گره‌ی بعد سُر بخورند */}
      <AnimatePresence>
        {hl.map((k) => at.get(Number(k))).filter((n) => n !== undefined).map((n, i) => (
          <motion.circle key={`ring${i}`} r="24" fill="none" stroke="#ffc247" strokeWidth="4" initial={{ cx: n.x, cy: n.y, opacity: 0 }} animate={{ cx: n.x, cy: n.y, opacity: 1 }} exit={{ opacity: 0 }} transition={t} />
        ))}
      </AnimatePresence>
      {mark && (
        <motion.g initial={{ x: mark.x, y: mark.y, opacity: 0 }} animate={{ x: mark.x, y: mark.y, opacity: 1 }} transition={t}>
          {/* خانه‌ی خالی (NIL) که سیاهِ اضافه دارد به شکل گره سیاه کوچک کشیده می‌شود */}
          {hole && <circle r="9" fill="#050505" />}
          <circle r={hole ? 15 : 23} fill="none" stroke="#9ca3af" strokeWidth="6" />
        </motion.g>
      )}
      {!state.root && <text x={size.w / 2} y="60" textAnchor="middle" className="fill-st3" fontSize="16">درخت خالی است</text>}
    </svg>
  );
}
