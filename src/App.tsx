import useScrollFocus from './a11y/useScrollFocus';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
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
const JosephusPage = lazy(() => import('./pages/JosephusPage'));
const DivideConquerPage = lazy(() => import('./pages/DivideConquerPage'));
const MergeSortPage = lazy(() => import('./pages/MergeSortPage'));
const PowerPage = lazy(() => import('./pages/PowerPage'));
const StrassenPage = lazy(() => import('./pages/StrassenPage'));
const QuickSortPage = lazy(() => import('./pages/QuickSortPage'));
const TilingPage = lazy(() => import('./pages/TilingPage'));
const SkylinePage = lazy(() => import('./pages/SkylinePage'));
const CelebrityPage = lazy(() => import('./pages/CelebrityPage'));
const TournamentPage = lazy(() => import('./pages/TournamentPage'));
const PolynomialPage = lazy(() => import('./pages/PolynomialPage'));
const BracketPage = lazy(() => import('./pages/BracketPage'));
const HashPage = lazy(() => import('./pages/HashRbPages').then((m) => ({ default: m.HashPage })));
const RedBlackPage = lazy(() => import('./pages/HashRbPages').then((m) => ({ default: m.RedBlackPage })));
const BstPage = lazy(() => import('./pages/BstPage'));
const AvlPage = lazy(() => import('./pages/ExtraTreePages').then((m) => ({ default: m.AvlPage })));
const ExpressionPage = lazy(() => import('./pages/ExpressionPage'));
const BstSortPage = lazy(() => import('./pages/BstSortPage'));
const SortingTheoryPage = lazy(() => import('./pages/SortingTheoryPage'));
const BucketSortPage = lazy(() => import('./pages/BucketSortPage'));
const RadixSortPage = lazy(() => import('./pages/RadixSortPage'));
const BPlusPage = lazy(() => import('./pages/ExtraTreePages').then((m) => ({ default: m.BPlusPage })));
const BTreePage = lazy(() => import('./pages/ExtraTreePages').then((m) => ({ default: m.BTreePage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
import HomePage from './pages/HomePage';

const iconButton = 'grid size-11 place-items-center rounded-full border border-line hover:bg-soft';

export default function App() {
  useScrollFocus();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? 'light');
  const { pathname } = useLocation();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('theme', theme); } catch { /* ذخیره اختیاری است */ }
    // رنگ نوار مرورگر موبایل هم‌رنگ سربرگ سایت شود
    const panel = getComputedStyle(document.documentElement).getPropertyValue('--panel').trim();
    if (panel) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', panel);
  }, [theme]);
  const menuButton = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);
  const lastPath = useRef(pathname);
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
    const chapter = chapterGroups.flatMap((g) => g.chapters).find((c) => c.path === pathname);
    document.title = chapter ? `${chapter.title} | ساختمان داده و الگوریتم` : 'ساختمان داده و الگوریتم';
    // بعد از رفتن به صفحه‌ی دیگر، فوکوس روی محتوا می‌رود تا کیبورد و صفحه‌خوان از ابتدای آن شروع کنند
    if (lastPath.current !== pathname) { lastPath.current = pathname; document.getElementById('main')?.focus({ preventScroll: true }); }
  }, [pathname]);
  // منوی گوشی: با Escape بسته می‌شود و تا باز است، صفحه‌ی پشت آن نه اسکرول می‌شود و نه فوکوس می‌گیرد
  useEffect(() => {
    if (!open) return;
    const main = document.getElementById('main');
    main?.setAttribute('inert', '');
    document.body.style.overflow = 'hidden';
    menu.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) { setOpen(false); menuButton.current?.focus(); }
    };
    const wide = window.matchMedia('(min-width: 1024px)');
    const onWide = () => { if (wide.matches) setOpen(false); };
    window.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      main?.removeAttribute('inert');
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
    };
  }, [open]);
  useEffect(() => installUiSounds(), []);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      {/* با HashRouter نمی‌شود href="#main" گذاشت (آدرس را عوض می‌کند)، پس فوکوس را دستی می‌بریم */}
      <nav aria-label="پرش" className="absolute"><a href={`#${pathname}`} data-sfx="none" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}
        className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-brand focus:px-4 focus:py-2 focus:font-bold focus:text-bg">پرش به محتوای اصلی</a></nav>
      <header className="safe-top sticky top-0 z-30 flex items-center justify-between border-b border-line bg-panel px-4 py-2 lg:hidden">
        <Link to="/" className="font-black text-brand">آزمایشگاه الگوریتم</Link>
        <button ref={menuButton} className={iconButton} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="chapter-menu" aria-label="منوی فصل‌ها">
          <Icon name={open ? 'close' : 'menu'} />
        </button>
      </header>

      <aside ref={menu} id="chapter-menu" tabIndex={-1} aria-label="منو" onClick={(e) => { if ((e.target as Element).closest('a')) setOpen(false); }}
        className={`${open ? 'fixed inset-x-0 bottom-0 top-[calc(53px+max(0.5rem,env(safe-area-inset-top)))] z-20 block' : 'hidden'} overscroll-contain overflow-y-auto border-e border-line bg-panel p-4 lg:sticky lg:top-0 lg:block lg:h-screen`}>
        <Link to="/" className="mb-4 hidden text-lg font-black text-brand lg:block">آزمایشگاه الگوریتم</Link>
        <SiteSearch onDone={() => setOpen(false)} />
        <NavLink to="/" end className={({ isActive }) => `mb-3 block rounded-xl px-3 py-2 font-bold ${isActive ? 'bg-brand text-bg' : 'bg-soft'}`}><span className="flex items-center gap-2"><Icon name="home" className="size-4" />صفحه‌ی اصلی</span></NavLink>
        <div className="mb-4 flex items-center gap-3">
          <button role="switch" aria-checked={theme === 'dark'} aria-label="حالت تیره" dir="ltr" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className={`relative block h-9 w-20 rounded-full border border-line shadow-inner transition-colors ${theme === 'dark' ? 'bg-deep' : 'bg-sky-300'}`}>
          <span className={`absolute top-1 grid size-6 place-items-center rounded-full shadow-md transition-all duration-300 ${theme === 'dark' ? 'left-12 bg-slate-200 text-slate-800' : 'left-1 bg-amber-300 text-amber-900'}`}><Icon name={theme === 'dark' ? 'moon' : 'sun'} className="size-4" /></span>
          <span className={`absolute top-2.5 opacity-60 ${theme === 'dark' ? 'left-3 text-white' : 'right-3 text-slate-900'}`}><Icon name={theme === 'dark' ? 'sun' : 'moon'} className="size-4" /></span>
        </button>
          <SoundToggle />
        </div>
        <nav aria-label="فصل‌ها">
          {chapterGroups.map((group, gi) => (
            <div key={group.title} role="group" aria-labelledby={`nav-group-${gi}`} className="mb-4">
              <p id={`nav-group-${gi}`} className="text-sm font-black">{group.title}</p>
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

      <main id="main" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-7xl p-4 outline-none sm:p-8">
        <Suspense fallback={<p role="status" className="flex min-h-64 items-center justify-center gap-3 text-muted"><span className="loading-spinner" aria-hidden="true" />در حال بارگذاری…</p>}><Routes>
          <Route path="/bubble-sort" element={<BubbleSortPage />} />
          {(['counting', 'insertion', 'selection'] as const).map((k) => <Route key={k} path={`/${k}-sort`} element={<SortPage key={k} kind={k} />} />)}
          <Route path="/compare-sorts" element={<ComparePage />} />
          {(['tree', 'graph'] as const).map((k) => <Route key={k} path={`/${k}`} element={<SearchPage key={k} kind={k} />} />)}
          <Route path="/bst" element={<BstPage />} />
          <Route path="/heap" element={<HeapPage />} />
          <Route path="/stack" element={<StackPage />} />
          <Route path="/queue" element={<QueuePage />} />
          <Route path="/linked-list" element={<LinkedListPage />} />
          <Route path="/josephus" element={<JosephusPage />} />
          <Route path="/divide-conquer" element={<DivideConquerPage />} />
          <Route path="/merge-sort" element={<MergeSortPage />} />
          <Route path="/power" element={<PowerPage />} />
          <Route path="/strassen" element={<StrassenPage />} />
          <Route path="/quick-sort" element={<QuickSortPage />} />
          <Route path="/tiling" element={<TilingPage />} />
          <Route path="/skyline" element={<SkylinePage />} />
          <Route path="/celebrity" element={<CelebrityPage />} />
          <Route path="/tournament" element={<TournamentPage />} />
          <Route path="/polynomial" element={<PolynomialPage />} />
          <Route path="/bracket-matching" element={<BracketPage />} />
          <Route path="/insertion-analysis" element={<InsertionAnalysisPage />} />
          <Route path="/sequential-analysis" element={<SequentialAnalysisPage />} />
          <Route path="/growth" element={<GrowthPage />} />
          <Route path="/recursion" element={<RecursionPage />} />
          <Route path="/hash" element={<HashPage />} />
          <Route path="/red-black" element={<RedBlackPage />} />
          <Route path="/avl" element={<AvlPage />} />
          <Route path="/b-tree" element={<BTreePage />} />
          <Route path="/b-plus-tree" element={<BPlusPage />} />
          <Route path="/bucket-sort" element={<BucketSortPage />} />
          <Route path="/bst-sort" element={<BstSortPage />} />
          <Route path="/sorting-theory" element={<SortingTheoryPage />} />
          <Route path="/expression" element={<ExpressionPage />} />
          <Route path="/radix-sort" element={<RadixSortPage />} />
          <Route path="/" element={<HomePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes></Suspense>
      </main>
    </div>
  );
}
