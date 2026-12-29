export type Chapter = { title: string; path?: string }; // بدون path یعنی هنوز ساخته نشده
export type ChapterGroup = { title: string; chapters: Chapter[] };

export const chapterGroups: ChapterGroup[] = [
  { title: 'مرتب‌سازی', chapters: [
    { title: 'مرتب‌سازی حبابی', path: '/bubble-sort' },
    { title: 'مرتب‌سازی شمارشی', path: '/counting-sort' },
    { title: 'مرتب‌سازی درجی', path: '/insertion-sort' },
    { title: 'مرتب‌سازی انتخابی', path: '/selection-sort' },
    { title: 'مقایسه‌ی مرتب‌سازی‌ها', path: '/compare-sorts' },
    { title: 'مرتب‌سازی درختی', path: '/bst-sort' },
    { title: 'دسته‌بندی و کران پایین', path: '/sorting-theory' },
  ] },
  { title: 'تحلیل الگوریتم', chapters: [
    { title: 'تحلیل مرتب‌سازی درجی', path: '/insertion-analysis' },
    { title: 'رشد توابع', path: '/growth' },
    { title: 'تحلیل الگوریتم‌های ترتیبی', path: '/sequential-analysis' },
    { title: 'بازگشت و قضیه‌ی اصلی', path: '/recursion' },
  ] },
  { title: 'داده‌ساختارها', chapters: [
    { title: 'آرایه و لیست پیوندی', path: '/linked-list' },
    { title: 'مسئله‌ی ژوزف', path: '/josephus' },
    { title: 'پشته', path: '/stack' },
    { title: 'صف', path: '/queue' },
    { title: 'تطبیق پرانتزها', path: '/bracket-matching' },
    { title: 'درهم‌سازی', path: '/hash' },
  ] },
  { title: 'درخت و گراف', chapters: [
    { title: 'درخت', path: '/tree' },
    { title: 'درخت جستجوی دودویی', path: '/bst' },
    { title: 'هرم و صف اولویت', path: '/heap' },
    { title: 'گراف', path: '/graph' },
    { title: 'درخت قرمز-سیاه', path: '/red-black' },
  ] },
  { title: 'تقسیم و حل', chapters: [
    { title: 'مقدمه‌ی تقسیم و حل', path: '/divide-conquer' },
    { title: 'مرتب‌سازی ادغامی', path: '/merge-sort' },
    { title: 'مرتب‌سازی سریع', path: '/quick-sort' },
    { title: 'مسئله‌ی توان', path: '/power' },
    { title: 'ضرب ماتریس و استراسن', path: '/strassen' },
  ] },
  { title: 'برای علاقه‌مندان', chapters: [
    { title: 'درخت AVL', path: '/avl' },
    { title: 'درخت B-tree', path: '/b-tree' },
    { title: 'درخت B+ tree', path: '/b-plus-tree' },
    { title: 'مرتب‌سازی سطلی', path: '/bucket-sort' },
    { title: 'مرتب‌سازی مبنایی', path: '/radix-sort' },
    { title: 'کاشی‌کاری', path: '/tiling' },
    { title: 'آسمان‌خراش‌ها', path: '/skyline' },
    { title: 'آدم مشهور', path: '/celebrity' },
    { title: 'زمان‌بندی تورنمنت', path: '/tournament' },
    { title: 'ضرب چندجمله‌ای‌ها', path: '/polynomial' },
    { title: 'ارزیابی عبارت با پشته', path: '/expression' },
  ] },
];
