import { useEffect, useState } from 'react';
import type { Step } from '../algorithms/types';

type Props<T> = { steps: Step<T>[]; onStep: (step: Step<T>) => void };
export default function Player<T>({ steps, onStep }: Props<T>) {
  const [index, setIndex] = useState(0); const [playing, setPlaying] = useState(false); const [speed, setSpeed] = useState(700);
  useEffect(() => { onStep(steps[index]); }, [index, steps, onStep]);
  useEffect(() => { if (!playing) return; const timer = window.setInterval(() => setIndex((current) => { if (current >= steps.length - 1) { setPlaying(false); return current; } return current + 1; }), speed); return () => window.clearInterval(timer); }, [playing, speed, steps.length]);
  const reset = () => { setPlaying(false); setIndex(0); };
  return <div className="player" aria-label="پخش‌کننده مراحل">
    <div className="player-buttons"><button className="play-button" onClick={() => setPlaying((value) => !value)}>{playing ? 'Ⅱ' : '▶'}</button><button className="secondary-control" onClick={() => setIndex((value) => Math.min(value + 1, steps.length - 1))}>قدم بعد <span>→</span></button><button className="secondary-control" onClick={() => setIndex((value) => Math.max(value - 1, 0))}>قدم قبل <span>←</span></button><button className="reset-control" onClick={reset}>↻</button></div>
    <label className="speed-control"><span>سرعت</span><select value={speed} onChange={(event) => setSpeed(Number(event.target.value))}><option value={1100}>آرام</option><option value={700}>معمولی</option><option value={350}>سریع</option></select></label><span className="step-count">مرحله <b>{index + 1}</b> از {steps.length}</span>
  </div>;
}
