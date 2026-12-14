export default function CodeBlock({ code, activeLine }: { code: string; activeLine?: number }) {
  return (
    <div dir="ltr" className="overflow-x-auto rounded-2xl bg-deep py-3 text-left font-mono text-[13px] leading-7 text-slate-200">
      <div className="min-w-max">
        {code.split('\n').map((line, i) => {
          const active = activeLine === i + 1;
          return (
            <div key={i} aria-current={active ? 'step' : undefined}
              className={`flex whitespace-pre border-l-4 pr-4 ${active ? 'border-compare bg-white/15 text-white' : 'border-transparent'}`}>
              <span className="w-9 shrink-0 select-none pr-3 text-right text-slate-400">{active ? '▶' : i + 1}</span>
              <span>{line}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
