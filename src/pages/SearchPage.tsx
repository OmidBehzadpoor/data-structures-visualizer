import { useMemo, useState } from 'react';
import { parseEdges, search, type Adj, type Mode } from '../algorithms/search';
import CodeBlock from '../components/CodeBlock';
import Player from '../player/Player';
import { usePlayer } from '../player/usePlayer';
import { lessons } from '../content/treeGraph';
import Network, { type Pos } from '../visualizers/Network';

const panel = 'min-w-0 space-y-3 rounded-3xl border border-line bg-panel p-4 sm:p-6';
const field = 'rounded-xl border border-line bg-bg px-3 py-2';

function Simulator(p: { adj: Adj; pos?: Pos; directed: boolean; start: string; end: string; mode: Mode; code?: string }) {
  const steps = useMemo(() => search(p.adj, p.start, p.end, p.mode), [p.adj, p.start, p.end, p.mode]);
  const player = usePlayer(steps.length);
  const step = steps[player.index]!;
  const s = step.state;
  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <section className={panel} aria-label="شبیه‌ساز">
        <Network adj={p.adj} pos={p.pos} directed={p.directed} current={s.current} marked={s.marked} waiting={s.frontier} />
        <p className="text-xs">✓ علامت‌خورده · ؟ در حال بررسی · خط‌چین: در انتظار</p>
        <p aria-live="polite" className="rounded-2xl bg-soft p-3 text-center">{step.message}</p>
        <Player player={player} />
      </section>
      <section className={panel}>
        <p>{p.mode === 'bfs' ? 'صف (ابتدا در چپ)' : 'پشته (بالا در راست)'}:</p>
        <p dir="ltr" className="min-h-8 font-mono">[ {s.frontier.join(', ')} ]</p>
        <p>ترتیب ملاقات:</p>
        <p dir="ltr" className="font-mono">{s.order.join(' ')}</p>
        {p.code && <CodeBlock code={p.code} activeLine={step.codeLine} />}
      </section>
    </div>
  );
}

export default function SearchPage({ kind }: { kind: 'tree' | 'graph' }) {
  const lesson = lessons[kind];
  const isTree = kind === 'tree';
  const [text, setText] = useState(lesson.edges);
  const [directed, setDirected] = useState(isTree);
  const [mode, setMode] = useState<Mode>(isTree ? 'bfs' : 'dfs');
  const [start, setStart] = useState(lesson.start);
  const [end, setEnd] = useState(isTree ? 'B' : '');
  const parsed = useMemo(() => parseEdges(text, directed), [text, directed]);
  const adj = 'adj' in parsed ? parsed.adj : undefined;
  const nodes = adj ? Object.keys(adj) : [];
  const from = nodes.includes(start) ? start : nodes[0]!;
  const to = nodes.includes(end) ? end : '';
  const select = (label: string, value: string, set: (v: string) => void, empty?: string) => (
    <label>{label} <select dir="ltr" className={field} value={value} onChange={(e) => set(e.target.value)}>
      {empty && <option value="">{empty}</option>}
      {nodes.map((n) => <option key={n}>{n}</option>)}
    </select></label>
  );
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-black sm:text-5xl">{lesson.title}</h1>
      <section className={panel}>
        {lesson.text.map((t) => <p key={t} className="border-s-4 border-brand ps-3">{t}</p>)}
      </section>
      <section className={panel}>
        {!isTree && <>
          <label className="block">یال‌ها (با فاصله)<input dir="ltr" className={`${field} w-full font-mono`} value={text} onChange={(e) => setText(e.target.value)} /></label>
          <label className="block"><input type="checkbox" checked={directed} onChange={(e) => setDirected(e.target.checked)} /> گراف جهت‌دار (Directed)</label>
        </>}
        <div className="flex flex-wrap gap-3">
          <label>روش <select className={field} value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
            <option value="bfs">سطحی (BFS)</option><option value="dfs">عمقی (DFS)</option>
          </select></label>
          {!isTree && select('شروع', from, setStart)}
          {select('مقصد', to, setEnd, 'پیمایش کامل')}
        </div>
        {'error' in parsed && <p role="alert" className="font-bold text-swap">⚠ {parsed.error}</p>}
      </section>
      {adj && <Simulator key={`${text}|${directed}|${from}|${to}|${mode}`} adj={adj} directed={directed} start={from} end={to} mode={mode}
        pos={text === lesson.edges ? lesson.pos : undefined} code={isTree ? undefined : lesson.code?.(mode)} />}
      {lesson.quiz && <details className={panel}><summary>{lesson.quiz[0]}</summary><p dir="ltr" className="font-mono">{lesson.quiz[1]}</p></details>}
    </div>
  );
}
