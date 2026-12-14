export type Chapter = { title: string; path?: string }; // بدون path یعنی هنوز ساخته نشده
export type ChapterGroup = { title: string; chapters: Chapter[] };

export const chapterGroups: ChapterGroup[] = [
  { title: 'مرتب‌سازی', chapters: [
    { title: 'مرتب‌سازی حبابی', path: '/bubble-sort' },
    { title: 'مرتب‌سازی شمارشی' },
    { title: 'مرتب‌سازی درجی' },
    { title: 'مرتب‌سازی انتخابی' },
  ] },
  { title: 'تحلیل الگوریتم', chapters: [
    { title: 'تحلیل مرتب‌سازی درجی' },
    { title: 'رشد توابع' },
    { title: 'تحلیل الگوریتم‌های ترتیبی' },
    { title: 'بازگشت و قضیه‌ی اصلی' },
  ] },
  { title: 'داده‌ساختارها', chapters: [
    { title: 'آرایه و لیست پیوندی' },
    { title: 'پشته و صف' },
    { title: 'درهم‌سازی' },
  ] },
  { title: 'درخت و گراف', chapters: [
    { title: 'درخت' },
    { title: 'درخت جستجوی دودویی' },
    { title: 'هرم و صف اولویت' },
    { title: 'گراف' },
    { title: 'درخت قرمز-سیاه' },
  ] },
];
