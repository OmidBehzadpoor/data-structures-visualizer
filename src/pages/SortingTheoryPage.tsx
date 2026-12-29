import { Link } from 'react-router-dom';
import { panel } from '../components/ui';

const kinds: [string, string, string, string][] = [
  ['پایدار (متعادل)', 'ترتیب عناصر با مقدار مساوی را بعد از مرتب‌سازی حفظ می‌کند.', 'ناپایدار (نامتعادل)', 'ترتیب عناصر با مقدار مساوی را حفظ نمی‌کند.'],
  ['درجا (in-place)', 'فضای کمکی ثابت دارد و به تعداد عناصر وابسته نیست.', 'برون از جا (out-of-place)', 'فضای کمکی متغیری دارد که به تعداد عناصر آرایه وابسته است.'],
  ['داخلی (internal)', 'همه‌ی عناصر در حافظه‌ی اصلی‌اند؛ مهم‌ترین عمل و تعیین‌کننده‌ی زمان، مقایسه است.', 'خارجی (external)', 'همه‌ی عناصر در حافظه‌ی اصلی نیستند؛ دسترسی به عناصر مهم‌ترین عمل و تعیین‌کننده‌ی زمان است.'],
  ['مقایسه‌ای', 'با مقایسه‌ی عناصر مرتب می‌کند.', 'غیرمقایسه‌ای', 'بدون مقایسه‌ی عناصر مرتب می‌کند.'],
];
const Chips = ({ list }: { list: string[] }) => (
  <span dir="ltr" className="inline-flex gap-1">{list.map((c, i) => <span key={i} className="rounded-lg bg-soft px-2 py-1 font-mono font-bold">{c}</span>)}</span>
);
const L = ({ to, children }: { to: string; children: string }) => <Link to={to} className="font-bold text-brand underline">{children}</Link>;

export default function SortingTheoryPage() {
  return (
    <div className="space-y-5">
      <header><h1 className="text-3xl font-black sm:text-5xl">دسته‌بندی و کران پایین</h1><p dir="ltr" className="text-right text-muted">(Sorting: Classification &amp; Lower Bound)</p></header>
      <section className={panel}>
        <h2 className="text-xl font-bold">چرا مرتب‌سازی؟</h2>
        <p className="leading-8">برای یافتن یک عضو در آرایه‌ی نامرتب باید همه‌ی اعضا را بازبینی کرد. آرایه‌ی مرتب است اگر برای هر <span dir="ltr">i &lt; j</span> داشته باشیم <span dir="ltr">A[i] ≤ A[j]</span>؛ آن‌وقت محدوده‌ی جستجو کوچک‌تر می‌شود. مثلاً برای یافتن ۳ در <Chips list={['1', '2', '3', '4', '5', '7', '9', '10']} /> بررسی نیمه‌ی اول کافی است.</p>
        <p className="leading-8">معمولاً آرایه یک بار مرتب می‌شود و بعد عناصر تازه با الگوریتمی که ترتیب را حفظ می‌کند اضافه می‌شوند.</p>
        <p className="leading-8">الگوریتم باید درست باشد، از منابع به‌خوبی استفاده کند، با برنامه‌های دیگر مسالمت‌آمیز اجرا شود و پیاده‌سازی‌اش آسان باشد. دو عمل اصلی مرتب‌سازی آرایه <b>مقایسه</b> و <b>جابه‌جایی</b> است.</p>
      </section>
      <section className={panel}>
        <h2 className="text-xl font-bold">دسته‌بندی الگوریتم‌ها</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {kinds.flatMap(([a, ad, b, bd]) => [[a, ad], [b, bd]]).map(([t, d]) => (
            <div key={t} className="rounded-2xl border border-line p-4"><h3 className="font-bold text-brand">{t}</h3><p className="leading-8">{d}</p></div>
          ))}
        </div>
        <p className="leading-8">مثال پایداری: اگر <Chips list={['5a', '3', '5b']} /> مرتب شود، خروجی <Chips list={['3', '5a', '5b']} /> ترتیب دو عدد ۵ را حفظ کرده، ولی <Chips list={['3', '5b', '5a']} /> حفظ نکرده است.</p>
      </section>
      <section className={panel}>
        <h2 className="text-xl font-bold">روش‌های دیگر مرتب‌سازی</h2>
        <ul className="list-disc space-y-1 ps-5 leading-8">
          <li><b>تقسیم و حل:</b> <L to="/merge-sort">مرتب‌سازی ادغامی</L> و <L to="/quick-sort">مرتب‌سازی سریع</L>.</li>
          <li><b>مرتب‌سازی خطی:</b> <L to="/counting-sort">شمارشی</L> و <L to="/radix-sort">مبنایی</L>.</li>
          <li><b>ساختمان داده‌ی ویژه:</b> <L to="/heap">مرتب‌سازی هرمی</L>.</li>
        </ul>
      </section>
      <section className={panel}>
        <h2 className="text-xl font-bold">کران پایین مرتب‌سازی</h2>
        <ul className="list-disc space-y-2 ps-5 leading-8">
          <li>زمان اجرای <b>هر</b> الگوریتم مرتب‌سازی <span dir="ltr">Ω(n)</span> است.</li>
          <li>زمان اجرای هر الگوریتم مرتب‌سازی <b>مقایسه‌ای</b>، هم در بدترین حالت و هم در حالت میانگین، <span dir="ltr">Ω(n log n)</span> است.</li>
        </ul>
      </section>
    </div>
  );
}
