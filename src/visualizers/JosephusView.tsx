import type { JosephusState } from '../algorithms/josephus';
import type { Step } from '../algorithms/types';

const CX = 300, CY = 215, R = 160;

// شماره‌ها مثل شکل اسلاید: نفر ۱ بالا و شماره‌ها در جهت حرکت عقربه‌های ساعت زیاد می‌شوند
export default function JosephusView({ step }: { step: Step<JosephusState> }) {
  const { total, k, alive, order, cur, prev, target, pointer, count, num, status } = step.state;
  const r = total > 20 ? 13 : 17;
  const at = (id: number, radius = R): [number, number] => {
    const a = -Math.PI / 2 + ((id - 1) / total) * 2 * Math.PI;
    return [CX + radius * Math.cos(a), CY + radius * Math.sin(a)];
  };
  const fill = (id: number) => (status === 'ok' && alive[0] === id ? '#35d6a4' : id === target ? '#ff6b81' : id === cur ? '#ffc247' : id === prev ? '#c4a5ff' : '#6f86ff');
  // پیکان next از اولی به دومی، کمی کوتاه تا زیر دایره‌ها نرود
  const arrow = pointer && (() => {
    const [x1, y1] = at(pointer[0]), [x2, y2] = at(pointer[1]);
    const d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    return { x1: x1 + ux * (r + 3), y1: y1 + uy * (r + 3), x2: x2 - ux * (r + 7), y2: y2 - uy * (r + 7) };
  })();
  return (
    <div dir="ltr">
      <svg viewBox="0 0 600 430" className="mx-auto block w-full max-w-[600px]" role="img"
        aria-label={`دایره‌ی ${total} نفره؛ باقی‌مانده: ${alive.join('، ')}${order.length ? `؛ حذف‌شده‌ها به ترتیب: ${order.join('، ')}` : ''}`}>
        <defs><marker id="jo-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ffc247" /></marker></defs>
        <circle cx={CX} cy={CY} r={R} fill="none" className="stroke-st-edge" strokeWidth="1.5" strokeDasharray="3 6" />
        <text x={CX} y={CY - 14} textAnchor="middle" className="fill-st2" fontSize="15" fontWeight="bold">{`${num} نفر در دایره`}</text>
        <text x={CX} y={CY + 10} textAnchor="middle" className="fill-st3" fontSize="14">{`k = ${k}`}</text>
        {count > 0 && <text x={CX} y={CY + 34} textAnchor="middle" className="fill-st1" fontSize="15" fontWeight="bold">{`شمارش ${count} از ${k}`}</text>}
        {arrow && <line {...arrow} stroke="#ffc247" strokeWidth="2.5" markerEnd="url(#jo-arrow)" />}
        {Array.from({ length: total }, (_, i) => i + 1).map((id) => {
          const [x, y] = at(id);
          const out = order.indexOf(id);
          if (out >= 0) {
            const [ox, oy] = at(id, R + r + 16);
            return (
              <g key={id}>
                <circle cx={x} cy={y} r={r} fill="none" className="stroke-st-dash" strokeWidth="1.5" strokeDasharray="4 3" />
                <text x={x} y={y + 5} textAnchor="middle" className="fill-st4" fontSize={r > 14 ? 14 : 12}>{id}</text>
                <path d={`M ${x - r * 0.6} ${y - r * 0.6} L ${x + r * 0.6} ${y + r * 0.6} M ${x + r * 0.6} ${y - r * 0.6} L ${x - r * 0.6} ${y + r * 0.6}`} stroke="#ff6b81" strokeWidth="2.2" strokeLinecap="round" />
                <text x={ox} y={oy + 4} textAnchor="middle" fill="#ff6b81" fontSize="12" fontWeight="bold">{out + 1}</text>
              </g>
            );
          }
          const now = id === cur || id === prev;
          return (
            <g key={id}>
              <circle cx={x} cy={y} r={r} fill={fill(id)} stroke="#fff" strokeWidth={now ? 3 : 1.5} />
              <text x={x} y={y + 5} textAnchor="middle" fill="#0d1436" fontWeight="bold" fontSize={r > 14 ? 14 : 12}>{id}</text>
            </g>
          );
        })}
        {([['cur', cur], ['prev', prev === cur ? null : prev]] as const).map(([name, id]) => {
          if (id === null || order.includes(id)) return null;
          const [x, y] = at(id, R - r - 14);
          return <text key={name} x={x} y={y + 4} textAnchor="middle" className="fill-st1" fontSize="12" fontWeight="bold">{name}</text>;
        })}
      </svg>
      <p dir="rtl" className="stage-note text-center text-xs text-st3">زرد: cur (در حال شمارش) · بنفش: prev (نفر قبلی) · صورتی: نفر k‌ام (بیرون می‌رود) · ✕ خط‌چین: حذف‌شده، با عدد قرمز ترتیب حذف · سبز: بازمانده · پیکان: next</p>
    </div>
  );
}
