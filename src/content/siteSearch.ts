import { chapterGroups } from './chapters';

// واژه‌های هر فصل (فارسی و انگلیسی) برای پیدا شدن در جستجو
const terms: Record<string, string> = {
  '/bubble-sort': 'bubble sort حباب حباب‌گیری swap جابه‌جایی مرتب‌سازی',
  '/counting-sort': 'counting sort شمارشی شمارش آرایه count',
  '/insertion-sort': 'insertion sort درجی درج key کلید',
  '/selection-sort': 'selection sort انتخابی کمینه min',
  '/compare-sorts': 'مقایسه نمودار زمان بهترین بدترین حالت میانگین',
  '/insertion-analysis': 'تحلیل درجی best worst average case بهترین بدترین میانگین tj',
  '/growth': 'رشد توابع big-o o theta omega نماد مجانبی تتا امگا مرتبه',
  '/sequential-analysis': 'تحلیل ترتیبی حلقه for while loop اصل ترتیب',
  '/recursion': 'بازگشت بازگشتی recursion قضیه اصلی master theorem recurrence رابطه',
  '/linked-list': 'linked list آرایه لیست پیوندی گره node next prev',
  '/divide-conquer': 'تقسیم و حل divide and conquer تقسیم حل ترکیب combine رابطه بازگشتی',
  '/merge-sort': 'مرتب‌سازی ادغامی merge sort ادغام تقسیم و حل درخت تقسیم',
  '/power': 'مسئله توان power x به توان n تقسیم و حل log n',
  '/strassen': 'ضرب ماتریس matrix multiplication استراسن strassen هفت ضرب',
  '/polynomial': 'ضرب چندجمله‌ای کاراتسوبا karatsuba polynomial تقسیم و حل علاقه‌مندان',
  '/tournament': 'زمان‌بندی تورنمنت مسابقه tournament scheduling تقسیم و حل علاقه‌مندان',
  '/celebrity': 'آدم مشهور celebrity پشته حذف نامزد علاقه‌مندان',
  '/skyline': 'آسمان‌خراش خط آسمان skyline ادغام تقسیم و حل علاقه‌مندان',
  '/tiling': 'کاشی‌کاری tiling tromino کاشی L شکل تقسیم و حل علاقه‌مندان',
  '/quick-sort': 'مرتب‌سازی سریع quick sort محور pivot partition تقسیم‌بندی تقسیم و حل',
  '/josephus': 'josephus ژوزف مسئله ژوزف لیست حلقوی circular دایره حذف بازمانده',
  '/stack': 'stack پشته lifo push pop top',
  '/queue': 'queue صف fifo enqueue dequeue deque',
  '/bracket-matching': 'پرانتز parenthesis bracket تطبیق پشته',
  '/hash': 'hash درهم‌سازی hashing chaining زنجیره linear probing quadratic double hashing برخورد collision',
  '/tree': 'tree درخت ریشه root برگ leaf عمق ارتفاع bfs dfs پیمایش',
  '/bst': 'binary search tree bst درخت جستجوی دودویی inorder میان‌ترتیب درج حذف',
  '/heap': 'heap هرم صف اولویت priority queue heapsort max heap',
  '/graph': 'graph گراف vertex edge bfs dfs رأس یال مجاورت',
  '/avl': 'avl درخت متوازن چرخش ضریب توازن علاقه مندان',
  '/expression': 'expression infix postfix prefix عبارت ریاضی میانوندی پسوندی پیشوندی پشته shunting yard ماشین حساب',
  '/bst-sort': 'bst sort tree sort مرتب سازی درختی درخت جستجوی دودویی پیمایش میانوندی',
  '/sorting-theory': 'دسته بندی مرتب سازی کران پایین lower bound پایدار stable درجا in place داخلی خارجی مقایسه ای',
  '/bucket-sort': 'bucket sort باکت سورت مرتب سازی سطلی سطل پخش یکنواخت',
  '/radix-sort': 'radix sort رادیکس سورت مرتب سازی مبنایی رقم یکان دهگان صف پایدار lsd مبنا',
  '/b-plus-tree': 'b+ tree bplus بی پلاس درخت ایندکس پایگاه داده برگ بازه range',
  '/b-tree': 'b-tree btree بی تری درخت متوازن سرریز ادغام شکستن گره علاقه مندان',
  '/red-black': 'red black tree قرمز سیاه rotation چرخش fixup',
};

export type SearchHit = { title: string; path: string; group: string };

// یکسان‌سازی نوشتار: ی و ک عربی، نیم‌فاصله، رقم‌های فارسی، حروف بزرگ
export const normalize = (s: string): string =>
  s.toLowerCase()
    .replace(/[يى]/g, 'ی').replace(/[ك]/g, 'ک').replace(/[ةۀ]/g, 'ه')
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[\u200c\u200d_-]+/g, ' ').replace(/[ـً-ٟ]/g, '')
    .replace(/\s+/g, ' ').trim();

const index = chapterGroups.flatMap((g) => g.chapters.filter((c) => c.path).map((c) => {
  const hay = normalize(`${c.title} ${g.title} ${terms[c.path!] ?? ''}`);
  return { hit: { title: c.title, path: c.path!, group: g.title }, hay, compact: hay.replace(/ /g, ''), title: normalize(c.title) };
}));

export function siteSearch(query: string, limit = 6): SearchHit[] {
  const tokens = normalize(query.slice(0, 40)).split(' ').filter(Boolean);
  if (!tokens.length) return [];
  return index
    .filter((e) => tokens.every((t) => e.hay.includes(t) || e.compact.includes(t)))
    .map((e) => ({ e, score: tokens.filter((t) => e.title.includes(t)).length }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ e }) => e.hit);
}
