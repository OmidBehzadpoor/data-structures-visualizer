import { Link } from 'react-router-dom';
import Formula from '../components/Formula';
import { panel } from '../components/ui';

const phases = [
  { title: 'تقسیم (Divide)', text: 'مسئله‌ی بزرگ را به چند مسئله‌ی کوچک‌تر از همان نوع می‌شکنیم. معمولاً بازگشتی و تا جایی که دیگر نشود تقسیم کرد.', tone: 'border-blue-400 bg-blue-500/10' },
  { title: 'حل (Conquer)', text: 'مسئله‌های کوچکِ پایین‌ترین سطح را حل می‌کنیم.', tone: 'border-emerald-400 bg-emerald-500/10' },
  { title: 'ترکیب (Combine)', text: 'جواب مسئله‌های کوچک را کنار هم می‌گذاریم تا جواب مسئله‌ی بزرگ‌تر ساخته شود و همین‌طور بالا می‌رویم تا به مسئله‌ی اصلی برسیم.', tone: 'border-rose-400 bg-rose-500/10' },
];
const here = [
  { to: '/merge-sort', title: 'مرتب‌سازی ادغامی' },
  { to: '/power', title: 'مسئله‌ی توان' },
  { to: '/strassen', title: 'ضرب ماتریس و استراسن' },
];
const extras = [{ to: '/quick-sort', title: 'مرتب‌سازی سریع' }];
const others = ['ضرب چندجمله‌ای‌ها', 'مسئله‌ی کاشی‌کاری', 'مسئله‌ی آسمان‌خراش‌ها', 'زمان‌بندی تورنمنت', 'مسئله‌ی آدم مشهور'];

export default function DivideConquerPage() {
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-black sm:text-5xl">روش تقسیم و حل</h1>
        <p dir="ltr" className="text-right text-muted">(Divide and Conquer)</p>
      </header>
      <section className={panel}>
        <h2 className="text-lg font-bold">تقسیم و حل چیست؟</h2>
        <p className="leading-8">برای حل مسئله‌ها چند روش طراحی الگوریتم داریم: استقرا، تقسیم و حل، برنامه‌ریزی پویا، حریصانه و جست‌وجوی فضای حالت. تقسیم و حل یک روش بالا به پایین است: جواب نمونه‌ی بزرگ مسئله را با رفتن سراغ نمونه‌های کوچک‌تر و حل کردن آن‌ها به‌دست می‌آوریم.</p>
        <div className="grid gap-3 sm:grid-cols-3">
          {phases.map((p, i) => (
            <div key={p.title} className={`rounded-2xl border-2 p-4 ${p.tone}`}>
              <p className="font-bold">{`${(i + 1).toLocaleString('fa-IR')}. ${p.title}`}</p>
              <p className="mt-1 leading-7">{p.text}</p>
            </div>
          ))}
        </div>
      </section>
      <section className={panel}>
        <h2 className="text-lg font-bold">مسئله‌هایی که با تقسیم و حل حل می‌شوند</h2>
        <p className="leading-8">در این سایت این‌ها را می‌توانید قدم‌به‌قدم ببینید:</p>
        <ul className="flex flex-wrap gap-2">
          {here.map((h) => <li key={h.to}><Link to={h.to} className="inline-block rounded-full bg-brand px-4 py-1.5 font-bold text-bg">{h.title}</Link></li>)}
        </ul>
        <p className="leading-8">بیرون از مطالب درس، برای علاقه‌مندان:</p>
        <ul className="flex flex-wrap gap-2">
          {extras.map((h) => <li key={h.to}><Link to={h.to} className="inline-block rounded-full border border-line px-4 py-1.5 font-bold hover:bg-soft">{h.title}</Link></li>)}
        </ul>
        <p className="leading-8">نمونه‌های دیگری هم در درس نام برده شده‌اند که شبیه‌ساز ندارند: {others.join('، ')}.</p>
      </section>
      <section className={panel}>
        <h2 className="text-lg font-bold">تحلیل زمان با رابطه‌ی بازگشتی</h2>
        <p className="leading-8">فرض کنید ورودی اندازه‌ی n دارد. آن را به a زیرمسئله تقسیم می‌کنیم که اندازه‌ی هر کدام 1/b ورودی است و هزینه‌ی مرحله‌ی ترکیب f(n) است. زمان الگوریتم از این رابطه به‌دست می‌آید:</p>
        <Formula tex="T(n)=a\,T(n/b)+f(n)" />
        <p className="leading-8">برای حل این رابطه چند روش داریم و یکی از آن‌ها قضیه‌ی اصلی (Master Theorem) است. در سه صفحه‌ی بالا هم از همین رابطه استفاده شده است. می‌توانید خودتان با <Link to="/recursion" className="font-bold text-brand underline">صفحه‌ی بازگشت و قضیه‌ی اصلی</Link> جواب رابطه‌ها را حساب کنید.</p>
      </section>
    </div>
  );
}
