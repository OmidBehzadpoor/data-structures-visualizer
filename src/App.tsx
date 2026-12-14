import { useEffect, useState } from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';
import BubbleSortPage from './pages/BubbleSortPage';

const chapters = ['مرتب‌سازی حبابی', 'مرتب‌سازی شمارشی', 'مرتب‌سازی درجی', 'مرتب‌سازی انتخابی', 'رشد توابع', 'الگوریتم‌های بازگشتی', 'آرایه و لیست پیوندی', 'پشته و صف', 'درخت', 'درخت جستجوی دودویی', 'هرم و صف اولویت', 'درهم‌سازی', 'گراف', 'درخت قرمز-سیاه'];

function Sidebar({ dark, onToggle }: { dark: boolean; onToggle: () => void }) {
  return <aside className="sidebar">
    <NavLink to="/" className="brand"><span className="brand-mark">λ</span><span><b>الگوریتم</b><small>آزمایشگاه تعاملی</small></span></NavLink>
    <div className="side-label">مسیر یادگیری</div>
    <nav className="chapter-list">{chapters.map((chapter, index) => <NavLink key={chapter} to={index === 0 ? '/bubble-sort' : '#'} className="nav-item"><span className="chapter-number">{String(index + 1).padStart(2, '0')}</span><span>{chapter}</span>{index === 0 && <i>●</i>}</NavLink>)}</nav>
    <div className="sidebar-footer"><div className="progress-ring"><span>۱</span></div><div><b>پیشرفت مسیر</b><small>۱ از ۱۴ فصل فعال</small></div></div>
    <button className="theme-toggle" onClick={onToggle} aria-label={dark ? 'فعال کردن حالت روشن' : 'فعال کردن حالت تاریک'}><span>{dark ? '☀' : '◐'}</span>{dark ? 'حالت روشن' : 'حالت تاریک'}</button>
  </aside>;
}

export default function App() {
  const [dark, setDark] = useState(() => localStorage.getItem('algo-theme') === 'dark');
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; localStorage.setItem('algo-theme', dark ? 'dark' : 'light'); }, [dark]);
  return <div className="app-shell"><Sidebar dark={dark} onToggle={() => setDark((value) => !value)} /><div className="main-shell"><header className="topbar"><div className="breadcrumbs">ساختمان داده <span>/</span> مرتب‌سازی <span>/</span> <b>حبابی</b></div><div className="top-actions"><button className="icon-button" aria-label="جست‌وجو">⌕</button><button className="icon-button" onClick={() => setDark((value) => !value)} aria-label="تغییر حالت">{dark ? '☀' : '◐'}</button><div className="avatar">ا</div></div></header><Routes><Route path="/bubble-sort" element={<BubbleSortPage />} /><Route path="*" element={<main className="home"><div className="home-icon">λ</div><p className="eyebrow">یادگیری تعاملی</p><h1>ساختمان داده و الگوریتم</h1><p>الگوریتم‌ها را ببین، اجرا کن و با هر مرحله عمیق‌تر یاد بگیر.</p><NavLink className="primary" to="/bubble-sort">شروع مسیر یادگیری <span>←</span></NavLink></main>} /></Routes></div></div>;
}
