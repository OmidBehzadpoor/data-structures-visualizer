import { useEffect, useState } from 'react';

export function usePlayer(length: number, initial = 0, autoplay = false) {
  const [index, setIndex] = useState(Math.min(initial, length - 1));
  const [playing, setPlaying] = useState(autoplay || initial > 0);
  const [speed, setSpeed] = useState(1);
  const atEnd = index >= length - 1;

  useEffect(() => {
    if (!playing) return;
    if (atEnd) { setPlaying(false); return; }
    const timer = window.setTimeout(() => setIndex((i) => i + 1), 800 / speed);
    return () => window.clearTimeout(timer);
  }, [playing, index, speed, atEnd]);

  const seek = (to: number) => {
    setPlaying(false);
    setIndex(Math.max(0, Math.min(length - 1, to)));
  };
  const toggle = () => {
    if (atEnd) setIndex(0);
    setPlaying((p) => !p);
  };
  return { index, playing, speed, setSpeed, seek, toggle, length };
}
