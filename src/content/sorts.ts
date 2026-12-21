import { countingSteps, insertionSteps, selectionSteps } from '../algorithms/sorts';

export const sorts = {
  counting: {
    title: 'مرتب‌سازی شمارشی', en: 'Counting Sort', run: countingSteps,
    example: [1, 2, 2, 2, 1, 3, 3, 1, 2, 4, 5],
    code: `A = [1, 2, 2, 2, 1, 3, 3, 1, 2, 4, 5]
m = max(A)
Count = [0] * (m + 1) # The count of each item in A
for x in A:
    Count[x] += 1
print(Count)
A = []
for i in range(m+1):
    A += [i] * Count[i]
print(A)`,
    lesson: [
      'این الگوریتم فقط در صورتی قابل‌استفاده است که از مقدار بزرگترین عدد آرایه آگاه باشیم.',
      'استفاده از یک آرایه‌ی کمکی به نام Count برای شمارش تعداد تکرار هر عدد و Count[i]: تکرار عدد آرایه i',
      'شرایط استفاده از این روش: ورودی به صورت گسسته و قابل شمارش باشد.',
      'تعداد دسته‌ها m و تعداد عددهای ورودی n: باید n>>m باشد.',
    ],
    pseudo: '', formula: '',
  },
  insertion: {
    title: 'مرتب‌سازی درجی', en: 'Insertion Sort', run: insertionSteps,
    example: [5, 2, -3, 4, 6, -7, 1, 9, 12, 5, -6],
    code: `A = [5, 2, -3, 4, 6, -7, 1, 9, 12, 5, -6]
for k in range(1, len(A)):      # Insert all elements 2 to n
    item = A[k]                 # The k'th element to be inserted
    i = k                  # i will hold the position of insertion
    while i > 0 and A[i-1] > item:
        A[i] = A[i-1]                        # Shift to right
        i -= 1
    A[i] = item                                  # Insertion
    print(A)                               # Comment this line
print(A)`,
    lesson: [
      'در هر مرحله فرض می‌کنیم آرایه از اندیس صفر تا i مرتب شده و عنصر i+1 ام را به ترتیب با عناصر i ام تا صفرم مقایسه می‌کنیم تا مکان مناسب آن را پیدا کنیم.',
      'مرتب‌سازی درجی را یک مرتب‌سازی مقایسه‌ای می‌نامیم، چرا که در آن برای بدست آوردن ترتیب نهایی عناصر فقط از مقایسه‌کردن آن‌ها بهره بردیم.',
      'پیچیدگی زمانی این الگوریتم کاملاً وابسته به نوع داده ورودی است.',
      'اگر آرایه از پیش مرتب شده باشد الگوریتم در زمان خطی انجام می‌شود؛ چراکه هر عنصر فقط با عنصر قبلی خود مقایسه شده‌است.',
      'در بدترین حالت اگر آرایه به صورت وارونه مرتب شده باشد: مرتبه‌ی زمانی آن O(n²)',
    ],
    pseudo: `Procedure Insertion-sort(A[1 .. n])
For i=2 to n do
    key = A[i]
      //Insert A[i] into the sorted sequence A[1….i-1]
    j=i-1
    while (j>0 && A[j]>key)
          A[j+1] = A[j]
          j--
    A[j+1] = key`,
    formula: '',
  },
  selection: {
    title: 'مرتب‌سازی انتخابی', en: 'Selection Sort', run: selectionSteps,
    example: [6, 8, 3, 5, 9, 10, 7, 2, 4, 1],
    code: `#Selection Sort
def Selection_sort(A):
    n = len(A)
    for i in range(n-1):
        index = i           # The index of min remaining item
        for j in range(i+1, n):
            if A[index] > A[j]:  # Finding min remaining item
                index = j
        A[i], A[index] = A[index], A[i]               # Swap
    return A`,
    lesson: [
      'ایده این الگوریتم: برای مرتب کردن یک آرایه کافیست که کوچک‌ترین عنصر آن را پیدا کرده، جای آن را با اولین عنصر در لیست عوض کنیم. در دور دوم از بین اعداد باقیمانده کمترین عنصر را می‌یابیم و جای آن را با عنصر خانه‌ی دوم عوض می‌کنیم. به همین ترتیب در مرحله‌ی i اعداد خانه‌های i تا n-i را چک می‌کنیم و کوچک‌ترین عدد را با عدد قرار گرفته در خانه‌ی i جابه‌جا می‌کنیم.',
      'پیچیدگی زمانی الگوریتم مرتب‌سازی انتخابی مستقل از نوع داده‌ی ورودی است.',
      'برای پیدا کردن کوچک‌ترین عنصر همه‌ی n-1 عنصر بررسی می‌شوند و برای دومین کوچک‌ترین عنصر n-2 عنصر بررسی می‌شوند و … . پس نهایتاً تعداد مقایسه‌ها برابر است با:',
    ],
    pseudo: '',
    formula: String.raw`(n-1)+(n-2)+\dots+2+1=\frac{n(n-1)}{2}=\theta(n^2)`,
  },
};
export type SortKey = keyof typeof sorts;

/** خط اول کد (A = [...]) را با داده‌ی واقعی ورودی کاربر جایگزین می‌کند؛ تعداد خط‌ها ثابت می‌ماند. */
export const withInput = (code: string, values: readonly number[]) =>
  code.replace(/^A = \[[^\n]*\]/, `A = [${values.join(', ')}]`);
