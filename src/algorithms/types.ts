export type Item = { id: string; value: number };

export type Step<T> = {
  state: T; // کپی مستقل داده در این لحظه
  highlight: string[]; // شناسه‌ی عناصر رنگی
  codeLine: number; // خط فعال کد
  message: string; // توضیح فارسی
};
