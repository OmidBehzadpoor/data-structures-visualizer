import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { siteSearch } from '../content/siteSearch';

export default function SiteSearch({ onDone }: { onDone?: () => void }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const listId = useId();
  const hits = siteSearch(query);

  // با زدن «/» خارج از کادرهای تایپ، جستجو باز می‌شود
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key === '/' && !el.closest('input,textarea,select,[contenteditable]')) { e.preventDefault(); input.current?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = (path: string) => { navigate(path); setQuery(''); onDone?.(); };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, hits.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter' && hits[active]) go(hits[active].path);
    else if (e.key === 'Escape') setQuery('');
  };

  return (
    <div className="relative mb-3">
      <input ref={input} type="search" role="combobox" aria-expanded={!!query.trim()} aria-controls={listId} aria-autocomplete="list" aria-keyshortcuts="/"
        aria-activedescendant={hits.length ? `${listId}-${active}` : undefined} aria-label="جستجو در فصل‌ها" placeholder="جستجو… (کلید /)"
        autoComplete="off" spellCheck={false} name="site-search" value={query}
        onChange={(e) => { setQuery(e.target.value); setActive(0); }} onKeyDown={onKeyDown}
        className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm" />
      {query.trim() && (
        <ul id={listId} role="listbox" aria-label="نتیجه‌ها" className="absolute inset-x-0 top-full z-40 mt-1 overflow-hidden rounded-xl border border-line bg-panel shadow-lg">
          {hits.length === 0 && <li className="px-3 py-2 text-sm text-muted" aria-live="polite">چیزی پیدا نشد.</li>}
          {hits.map((h, i) => (
            <li key={h.path} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
              <button type="button" onClick={() => go(h.path)} onMouseEnter={() => setActive(i)}
                className={`block w-full px-3 py-2 text-start text-sm ${i === active ? 'bg-brand text-bg' : 'hover:bg-soft'}`}>
                {h.title} <span className={i === active ? 'text-xs opacity-80' : 'text-xs text-muted'}>· {h.group}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
