import Icon from '../components/Icons';
import type { usePlayer } from './usePlayer';

const round = 'grid size-11 place-items-center rounded-full border border-line bg-panel hover:bg-soft';

export default function Player({ player }: { player: ReturnType<typeof usePlayer> }) {
  const { index, length, playing, speed } = player;
  return (
    <div aria-label="پخش‌کننده‌ی مراحل">
      <div dir="ltr">
        <input type="range" aria-label="مرحله" className="w-full accent-(--brand)" min={0} max={length - 1} value={index}
          onChange={(e) => player.seek(Number(e.target.value))} />
        <div className="mt-2 flex items-center justify-center gap-2">
          <button className={round} onClick={() => player.seek(0)} disabled={index === 0} aria-label="شروع دوباره" title="شروع دوباره"><Icon name="restart" /></button>
          <button className={round} onClick={() => player.seek(index - 1)} disabled={index === 0} aria-label="قدم قبل" title="قدم قبل"><Icon name="prev" /></button>
          <button onClick={player.toggle} aria-label={playing ? 'توقف' : 'پخش'} title={playing ? 'توقف' : 'پخش'}
            className="grid size-14 place-items-center rounded-full bg-brand text-bg shadow-lg shadow-brand/30 hover:brightness-110">
            <Icon name={playing ? 'pause' : 'play'} />
          </button>
          <button className={round} onClick={() => player.seek(index + 1)} disabled={index === length - 1} aria-label="قدم بعد" title="قدم بعد"><Icon name="next" /></button>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
        <span>مرحله {(index + 1).toLocaleString('fa-IR')} از {length.toLocaleString('fa-IR')}</span>
        <div className="flex items-center gap-1" role="group" aria-label="سرعت">
          سرعت
          {[0.5, 1, 2, 4].map((s) => (
            <button key={s} dir="ltr" aria-pressed={speed === s} onClick={() => player.setSpeed(s)}
              className={`rounded-lg px-2 ${speed === s ? 'bg-brand font-bold text-bg' : 'hover:bg-soft'}`}>{s}×</button>
          ))}
        </div>
      </div>
    </div>
  );
}
