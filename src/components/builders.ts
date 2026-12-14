type Action = { label: string; fields: [string, string?][]; make: (v: string[]) => string };

const one = (label: string, name: string): Action => ({ label, fields: [], make: () => name });

/** دکمه‌های هر ساختار؛ کلید همان عنوان انگلیسی صفحه است. */
export const builders: Record<string, Action[]> = {
  Stack: [
    { label: 'push (افزودن)', fields: [['مقدار']], make: ([v]) => `push ${v}` },
    one('pop (برداشتن)', 'pop'), one('top (دیدن بالا)', 'top'), one('size (تعداد)', 'size'),
  ],
  Queue: [
    { label: 'enqueue (ورود به صف)', fields: [['مقدار']], make: ([v]) => `enqueue ${v}` },
    one('dequeue (خروج)', 'dequeue'), one('front (دیدن ابتدا)', 'front'), one('size (تعداد)', 'size'),
  ],
  'Array and Linked List': [
    { label: 'درج گره', fields: [['مقدار جدید'], ['بعد از (خالی = سر لیست)', 'optional']], make: ([v, after]) => `insert_after ${after ? `find(${after})` : 'head'} ${v}` },
    { label: 'حذف گره', fields: [['مقدار گره']], make: ([v]) => `delete find(${v})` },
    { label: 'جستجو', fields: [['مقدار']], make: ([v]) => `find ${v}` },
    one('size (تعداد)', 'size'),
  ],
};
