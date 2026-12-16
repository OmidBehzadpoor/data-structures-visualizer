/** 'optional' = می‌تواند خالی بماند؛ 'node' = انتخاب یک گره از لیست؛ 'nodeOrHead' = گره یا سر لیست */
type Kind = 'optional' | 'node' | 'nodeOrHead';
type Action = { label: string; fields: [string, Kind?][]; make: (v: string[]) => string };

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
    { label: 'درج گره', fields: [['مقدار جدید'], ['بعد از کدام گره', 'nodeOrHead']], make: ([v, after]) => `insert_after ${after === '' ? 'head' : `get(${after})`} ${v}` },
    { label: 'حذف گره', fields: [['کدام گره', 'node']], make: ([i]) => `delete get(${i})` },
    { label: 'جستجو', fields: [['مقدار']], make: ([v]) => `find ${v}` },
    one('size (تعداد)', 'size'),
  ],
};
