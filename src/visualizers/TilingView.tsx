import type { TilingState } from '../algorithms/tiling';
import type { Step } from '../algorithms/types';

const PALETTE = ['#6f86ff', '#35d6a4', '#ff6b81', '#c4a5ff', '#ffa45c', '#4dd0e1', '#d4e157', '#f48fb1'];
const S = 480, PAD = 10;

export default function TilingView({ step }: { step: Step<TilingState> }) {
  const { size, cells, colors, region, count, status } = step.state;
  const w = S / size;
  const xy = (i: number) => PAD + i * w;
  const get = (r: number, c: number) => (r < 0 || c < 0 || r >= size || c >= size ? null : cells[r * size + c]!);
  // خط ضخیم بین دو کاشی متفاوت، تا شکل L هر کاشی دیده شود
  let border = '';
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
    const t = get(r, c)!;
    if (t <= 0) continue;
    if (get(r - 1, c) !== t) border += `M${xy(c)} ${xy(r)}h${w}`;
    if (get(r + 1, c) !== t) border += `M${xy(c)} ${xy(r + 1)}h${w}`;
    if (get(r, c - 1) !== t) border += `M${xy(c)} ${xy(r)}v${w}`;
    if (get(r, c + 1) !== t) border += `M${xy(c + 1)} ${xy(r)}v${w}`;
  }
  return (
    <div dir="ltr">
      <svg viewBox={`0 0 ${S + 2 * PAD} ${S + 2 * PAD + 24}`} className="mx-auto block w-full max-w-[520px]" role="img"
        aria-label={`صفحه‌ی ${size} در ${size}؛ ${count} کاشی گذاشته شده است`}>
        {cells.map((t, i) => {
          const r = Math.floor(i / size), c = i % size, hot = step.highlight.includes(`c${r}-${c}`);
          return (
            <g key={i} data-cell={`${r},${c}`} className="cursor-pointer">
              <rect x={xy(c)} y={xy(r)} width={w} height={w} fill={t === -1 ? '#0d1436' : t > 0 ? PALETTE[colors[t]!]! : 'transparent'} className="stroke-st-edge" strokeWidth="0.6" />
              {t === -1 && <path d={`M${xy(c) + w * 0.25} ${xy(r) + w * 0.25}l${w * 0.5} ${w * 0.5}m0 ${-w * 0.5}l${-w * 0.5} ${w * 0.5}`} stroke="#fff" strokeWidth={Math.max(2, w / 14)} strokeLinecap="round" />}
              {hot && t > 0 && <rect x={xy(c) + 2} y={xy(r) + 2} width={w - 4} height={w - 4} fill="none" stroke="#fff" strokeWidth={Math.max(2, w / 16)} />}
            </g>
          );
        })}
        <path d={border} fill="none" stroke="#0d1436" strokeWidth={size > 8 ? 2 : 3} strokeLinecap="square" pointerEvents="none" />
        {region && status !== 'ok' && (
          <g fill="none" stroke="#ffc247" pointerEvents="none">
            <rect x={xy(region.left)} y={xy(region.top)} width={region.size * w} height={region.size * w} strokeWidth="5" />
            <path d={`M${xy(region.left + region.size / 2)} ${xy(region.top)}v${region.size * w}M${xy(region.left)} ${xy(region.top + region.size / 2)}h${region.size * w}`} strokeWidth="2.5" strokeDasharray="7 5" />
          </g>
        )}
        <text x={PAD} y={S + 2 * PAD + 18} className="fill-st1" fontSize="16" fontWeight="bold">{`کاشی‌ها: ${count.toLocaleString('fa-IR')} از ${((size * size - 1) / 3).toLocaleString('fa-IR')}`}</text>
      </svg>
      <p dir="rtl" className="stage-note text-center text-xs text-st3">خانه‌ی تیره با ✕: خانه‌ی خالی · کادر زرد: بازه‌ی فعلی و چهار ربع آن · برای عوض کردن خانه‌ی خالی روی یک خانه بزنید</p>
    </div>
  );
}
