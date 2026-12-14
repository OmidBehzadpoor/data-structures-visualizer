export const exampleInput = [5, 12, 3, 4, 7, 1, 0, 6, 19, 8, 13, 4, 2, 10, 16];

export const simpleCode = `A = [5, 12, 3, 4, 7, 1, 0, 6, 19, 8, 13, 4, 2, 10, 16]
n = len(A)
for i in range(n - 1):
    for j in range(n - 1, i, -1):
        if A[j] < A[j - 1]:
            A[j], A[j - 1] = A[j - 1], A[j]  # Swap a bubble
    print(A)`;

export const improvedCode = `A = [5, 12, 3, 4, 7, 1, 0, 6, 19, 8, 13, 4, 2, 10, 16]
print(A)
n = len(A)
for i in range(n-1):
    bubble_found = False
    for j in range(n-1, i, -1):
        if A[j] < A[j-1]:
            A[j],A[j-1] = A[j-1], A[j]
            bubble_found = True
    if not bubble_found:     # Stopping when array is sorted
        break
    print(A)`;

export const analysisCode = `for i in range(n - 1):
    for j in range(n - 1, i, -1):
        if A[j] < A[j - 1]:
            A[j], A[j - 1] = A[j - 1], A[j]  # Swap a bubble`;

export const lesson = [
  { title: 'حباب‌گیری', text: 'بر پایه‌ی تکرار یک روند خاص که ما آن را «حباب‌گیری» می‌نامیم، کار می‌کند.' },
  { title: 'روند کار', text: 'روند حباب‌گیری بسیار ساده است: در این روش هر بار از انتهای لیست شروع به جستجوی عددی می‌کنیم که از عدد قبل خود کوچک‌تر باشد.' },
  { title: 'تعداد دورها', text: 'برای مرتب‌سازی کل آرایه به طول n حداکثر به n−1 دور جستجوی لیست برای حباب‌ها نیاز داریم. چرا که بعد از اولین دور، کوچک‌ترین عدد لیست حتما به ابتدای لیست می‌رسد، و به همین‌صورت پس از i امین دور جستجو، i امین عدد کوچکتر لیست به جایگاه خود می‌رسد.' },
  { title: 'بهبود', text: 'برای بهبود این الگوریتم می‌توانیم در اولین دوری که حباب پیدا نکردیم اجرای الگوریتم را متوقف کنیم.' },
];

export const costRows = [
  { line: 'for i', times: 'n-1' },
  { line: 'for j', times: '(n-1)*(n-i)' },
  { line: 'if', times: '(n-1)*(n-i)' },
  { line: 'swap', times: '(n-1)*(n-i)', atMost: true },
];

export const derivation = String.raw`\begin{aligned}
T(n) &= \sum_{i=1}^{n-1}\sum_{i+1}^{n} O(1) \\
&= \sum_{i=1}^{n-1} c(n-i) \\
&= c\left[n(n-1)-\frac{n(n-1)}{2}\right] = c\,\frac{n(n-1)}{2} = O(n^2)
\end{aligned}`;
