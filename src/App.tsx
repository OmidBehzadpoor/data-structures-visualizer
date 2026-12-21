import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import Icon from './components/Icons';
import SiteSearch from './components/SiteSearch';
import SoundToggle from './components/SoundToggle';
import { installUiSounds } from './audio/uiSounds';
import { chapterGroups } from './content/chapters';
const SortPage = lazy(() => import('./pages/SortPage'));
const ComparePage = lazy(() => import('./pages/ComparePage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const HeapPage = lazy(() => import('./pages/HeapPage'));
const InsertionAnalysisPage = lazy(() => import('./pages/InsertionAnalysisPage'));
const SequentialAnalysisPage = lazy(() => import('./pages/SequentialAnalysisPage'));
const GrowthPage = lazy(() => import('./pages/GrowthPage'));
const RecursionPage = lazy(() => import('./pages/RecursionPage'));
const BubbleSortPage = lazy(() => import('./pages/BubbleSortPage'));
const StackPage = lazy(() => import('./pages/StackPage'));
const QueuePage = lazy(() => import('./pages/QueuePage'));
const LinkedListPage = lazy(() => import('./pages/LinkedListPage'));
const BracketPage = lazy(() => import('./pages/BracketPage'));
const HashPage = lazy(() => import('./pages/HashRbPages').then((m) => ({ default: m.HashPage })));
const RedBlackPage = lazy(() => import('./pages/HashRbPages').then((m) => ({ default: m.RedBlackPage })));
const BstPage = lazy(() => import('./pages/BstPage'));
import HomePage from './pages/HomePage';

const iconButton = 'grid size-10 place-items-center rounded-full border border-line hover:bg-soft';

export default function App() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? 'light');
  const { pathname } = useLocation();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('theme', theme); } catch { /* ذخیره اختیاری است */ }
  }, [theme]);
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => installUiSounds(), []);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-panel px-4 py-2 lg:hidden">
        <Link to="/" className="font-black text-brand">آزمایشگاه الگوریتم</Link>
        <button className={iconButton} onClick={() => setOpen(!open)} aria-expanded={open} aria-label="منوی فصل‌ها">
          <Icon name={open ? 'close' : 'menu'} />
        </button>
      </header>

      <aside className={`${open ? 'fixed inset-x-0 bottom-0 top-[57px] z-20 block' : 'hidden'} overflow-y-auto border-e border-line bg-panel p-4 lg:sticky lg:top-0 lg:block lg:h-screen`}>
        <Link to="/" className="mb-4 hidden text-lg font-black text-brand lg:block">آزمایشگاه الگوریتم</Link>
        <SiteSearch onDone={() => setOpen(false)} />
        <NavLink to="/" end className={({ isActive }) => `mb-3 block rounded-xl px-3 py-2 font-bold ${isActive ? 'bg-brand text-bg' : 'bg-soft'}`}>⌂ صفحه‌ی اصلی</NavLink>
        <div className="mb-4 flex items-center gap-3">
          <button role="switch" aria-checked={theme === 'dark'} aria-label="حالت تیره" dir="ltr" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className={`relative block h-9 w-20 rounded-full border border-line shadow-inner transition-colors ${theme === 'dark' ? 'bg-deep' : 'bg-sky-300'}`}>
          <span className={`absolute top-1 grid size-6 place-items-center rounded-full text-sm shadow-md transition-all duration-300 ${theme === 'dark' ? 'left-12 bg-slate-200' : 'left-1 bg-amber-300'}`}>{theme === 'dark' ? '🌙' : '☀️'}</span>
          <span className={`absolute top-1.5 text-xs ${theme === 'dark' ? 'left-3 text-white' : 'right-3 text-slate-900'}`}>{theme === 'dark' ? '✦ ✧' : '☁'}</span>
        </button>
          <SoundToggle />
        </div>
        <nav aria-label="فصل‌ها">
          {chapterGroups.map((group) => (
            <div key={group.title} className="mb-4">
              <h2 className="text-sm font-black">{group.title}</h2>
              <ul>
                {group.chapters.map((c) => (
                  <li key={c.title}>
                    {c.path
                      ? <NavLink to={c.path} className={({ isActive }) => `block rounded-xl px-3 py-1 text-sm ${isActive ? 'bg-brand font-bold text-bg' : 'text-brand hover:bg-soft'}`}>{c.title}</NavLink>
                      : <span className="block px-3 py-1 text-sm text-muted opacity-70" title="به‌زودی">{c.title}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      <main className="mx-auto w-full min-w-0 max-w-7xl p-4 sm:p-8">
        <Suspense fallback={<p>در حال بارگذاری…</p>}><Routes>
          <Route path="/bubble-sort" element={<BubbleSortPage />} />
          {(['counting', 'insertion', 'selection'] as const).map((k) => <Route key={k} path={`/${k}-sort`} element={<SortPage key={k} kind={k} />} />)}
          <Route path="/compare-sorts" element={<ComparePage />} />
          {(['tree', 'graph'] as const).map((k) => <Route key={k} path={`/${k}`} element={<SearchPage key={k} kind={k} />} />)}
          <Route path="/bst" element={<BstPage />} />
          <Route path="/heap" element={<HeapPage />} />
          <Route path="/stack" element={<StackPage />} />
          <Route path="/queue" element={<QueuePage />} />
          <Route path="/linked-list" element={<LinkedListPage />} />
          <Route path="/bracket-matching" element={<BracketPage />} />
          <Route path="/insertion-analysis" element={<InsertionAnalysisPage />} />
          <Route path="/sequential-analysis" element={<SequentialAnalysisPage />} />
          <Route path="/growth" element={<GrowthPage />} />
          <Route path="/recursion" element={<RecursionPage />} />
          <Route path="/hash" element={<HashPage />} />
          <Route path="/red-black" element={<RedBlackPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes></Suspense>
      </main>
    </div>
  );
}
