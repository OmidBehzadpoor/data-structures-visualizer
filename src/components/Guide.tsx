const back = 'دکمه‌ی «برگشت» آخرین تغییر را لغو می‌کند.';
const commands = 'دستورها را در کادر بنویسید، با ویرگول جدا کنید و دکمه‌ی «اجرا» را بزنید. دستورها به ترتیب روی یک ساختار اجرا می‌شوند.';
const guides: Record<string, [string, string?][]> = {
  '/tree': [['برای افزودن گره: «پدر» را انتخاب کنید، نام فرزند (یک یا دو حرف انگلیسی یا عدد) را بنویسید و «افزودن فرزند» را بزنید.'], ['کادر پایین: هر «پدر-فرزند» یک یال است و یال‌ها با فاصله جدا می‌شوند. سپس «اعمال یال‌ها».', 'A-B A-C B-D'], [back]],
  '/graph': [['برای افزودن یال: دو رأس را در دو کادر بنویسید و «افزودن یال» را بزنید. رأسی که وجود ندارد ساخته می‌شود.'], ['یا همه را یک‌جا بنویسید: a-d یعنی یالی بین a و d؛ یک حرف تنها یعنی رأس بدون یال.', 'a-b a-d b-c e'], [back]],
  '/heap': [['اول آرایه را بنویسید و «ساخت هرم جدید» را بزنید.', '4 10 3 5 1'], ['بعد «عمل» را انتخاب کنید (برای درج، کلید را هم بنویسید) و «اجرا» را بزنید. هر عمل روی هرم قبلی انجام می‌شود.'], [back]],
  '/linked-list': [[commands], ['افزودن گره: اول محل (بعد از کدام گره) و بعد مقدار. head سر لیست است.', 'insert_after head ali, insert_after find(ali) sara'], ['حذف و جستجو:', 'delete find(ali), find sara, get 0, size']],
  '/stack': [[commands], ['مثال:', 'push 5, push 8, top, pop, size']],
  '/queue': [[commands], ['مثال:', 'enqueue 5, enqueue 8, front, dequeue, size']],
};

export default function Guide({ path }: { path: string }) {
  const items = guides[path];
  if (!items) return null;
  return (
    <details className="mb-5 rounded-2xl border border-line bg-soft px-4 py-3">
      <summary className="cursor-pointer font-bold">❓ چطور داده‌ی خودم را وارد کنم؟</summary>
      <ul className="mt-2 list-disc space-y-2 ps-5">
        {items.map(([text, example]) => (
          <li key={text}>{text}{example && <code dir="ltr" className="mt-1 block select-all rounded-lg bg-panel px-3 py-1 text-left">{example}</code>}</li>
        ))}
      </ul>
    </details>
  );
}
