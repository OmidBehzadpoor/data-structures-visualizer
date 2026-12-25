import type { ComponentType, ReactNode } from 'react';
import { avlSteps, type AvlState, type TreeOp } from '../algorithms/avl';
import { btreeSteps, type BState } from '../algorithms/btree';
import type { Step } from '../algorithms/types';
import CodeBlock from '../components/CodeBlock';
import Formula from '../components/Formula';
import { panel } from '../components/ui';

// متن درس و تحلیل بخش علاقه‌مندان (خارج از درس)
type AV = ComponentType<{ step: Step<AvlState> }>;
type BV = ComponentType<{ step: Step<BState> }>;
const ops = (ins: number[], del: number[] = []): TreeOp[] => [
  ...ins.map((k) => ({ name: 'insert' as const, k })), ...del.map((k) => ({ name: 'delete' as const, k })),
];
const still = <S,>(s: Step<S>): Step<S> => ({ ...s, highlight: [] });

const S = ({ t, children }: { t: string; children: ReactNode }) => <section className={panel}><h2 className="text-xl font-black">{t}</h2>{children}</section>;
const P = ({ children }: { children: ReactNode }) => <p className="leading-8">{children}</p>;
const L = ({ items }: { items: ReactNode[] }) => <ul className="list-disc space-y-1 ps-5 leading-8">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>;
const Fig = ({ t, children }: { t: string; children: ReactNode }) => <figure className="min-w-0"><figcaption className="mb-1 font-bold">{t}</figcaption><div className="stage rounded-2xl p-2">{children}</div></figure>;
const Two = ({ children }: { children: ReactNode }) => <div className="grid gap-3 md:grid-cols-2">{children}</div>;
const Table = ({ head, rows }: { head: string[]; rows: string[][] }) => (
  <div className="overflow-x-auto"><table className="w-full text-center">
    <thead><tr>{head.map((h) => <th key={h} className="border border-line bg-soft p-2">{h}</th>)}</tr></thead>
    <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i} className="border border-line p-2"><bdi>{c}</bdi></td>)}</tr>)}</tbody>
  </table></div>
);
const Quiz = ({ items }: { items: [string, string][] }) => <>{items.map(([q, a]) => (
  <details key={q} className="rounded-2xl bg-soft px-4 py-2"><summary className="cursor-pointer font-bold">{q}</summary><P>{a}</P></details>
))}</>;

export const avlPython = `class Node:
    def __init__(self, key):
        self.key, self.left, self.right, self.h = key, None, None, 1

def h(t):
    return t.h if t else 0

def update(t):
    t.h = 1 + max(h(t.left), h(t.right))

def bf(t):
    return h(t.left) - h(t.right)

def rotate_right(t):
    c = t.left
    t.left, c.right = c.right, t
    update(t); update(c)
    return c

def rotate_left(t):
    c = t.right
    t.right, c.left = c.left, t
    update(t); update(c)
    return c

def balance(t):
    update(t)
    if bf(t) > 1:
        if bf(t.left) < 0:            # LR
            t.left = rotate_left(t.left)
        return rotate_right(t)
    if bf(t) < -1:
        if bf(t.right) > 0:           # RL
            t.right = rotate_right(t.right)
        return rotate_left(t)
    return t

def insert(t, k):
    if not t:
        return Node(k)
    if k < t.key:
        t.left = insert(t.left, k)
    elif k > t.key:
        t.right = insert(t.right, k)
    return balance(t)

def delete(t, k):
    if not t:
        return None
    if k < t.key:
        t.left = delete(t.left, k)
    elif k > t.key:
        t.right = delete(t.right, k)
    else:
        if not t.left or not t.right:
            return t.left or t.right
        s = t.right                   # successor
        while s.left:
            s = s.left
        t.key = s.key
        t.right = delete(t.right, s.key)
    return balance(t)`;

const cases: [string, number[], string][] = [
  ['LL', [30, 20, 10], 'درج در زیردرخت چپِ فرزند چپ؛ یک چرخش راست.'],
  ['RR', [10, 20, 30], 'درج در زیردرخت راستِ فرزند راست؛ یک چرخش چپ.'],
  ['LR', [30, 10, 20], 'درج در زیردرخت راستِ فرزند چپ؛ اول چرخش چپ روی فرزند، بعد چرخش راست.'],
  ['RL', [10, 30, 20], 'درج در زیردرخت چپِ فرزند راست؛ اول چرخش راست روی فرزند، بعد چرخش چپ.'],
];

export function AvlLesson({ View }: { View: AV }) {
  const tree = (ins: number[], del: number[] = []) => <View step={still(avlSteps(ops(ins, del)).at(-1)!)} />;
  const before = (ins: number[]) => <View step={still(avlSteps(ops(ins)).find((s) => s.message.includes('نامتوازن'))!)} />;
  return (
    <div className="space-y-5">
      <S t="چرا AVL؟">
        <P>زمان جستجو، درج و حذف در درخت جستجوی دودویی O(h) است (h ارتفاع). اگر کلیدها مرتب وارد شوند، درخت شبیه لیست پیوندی می‌شود و h برابر n است. AVL (اثر Adelson-Velsky و Landis، ۱۹۶۲) بعد از هر تغییر خودش را متوازن می‌کند تا h از مرتبه‌ی log n بماند.</P>
      </S>
      <S t="تعریف و ضریب توازن">
        <P>AVL یک درخت جستجوی دودویی است که در <b>هر</b> گره آن، اختلاف ارتفاع دو زیردرخت حداکثر ۱ است. ارتفاع را تعداد سطح‌ها می‌گیریم: درخت خالی ۰ و برگ ۱.</P>
        <Formula tex="bf(v)=h(v.left)-h(v.right)\in\{-1,0,+1\}" />
      </S>
      <S t="چرخش">
        <P>چرخش جای پدر و یک فرزند را عوض می‌کند، ترتیب میان‌ترتیب (inorder) را نگه می‌دارد و فقط چند اشاره‌گر را تغییر می‌دهد، پس O(1) است.</P>
      </S>
      <S t="چهار حالت نامتوازنی">
        <P>از محل تغییر به سمت ریشه بالا می‌رویم. در اولین گرهی که ضریب توازنش ۲ یا منفی ۲ شده، دو حرف اول مسیر به سمت زیردرخت بلند، حالت را مشخص می‌کند.</P>
        {cases.map(([name, ks, text]) => (
          <div key={name} className="space-y-2">
            <P><b dir="ltr">{name}</b>: {text}</P>
            <Two><Fig t="قبل">{before(ks)}</Fig><Fig t="بعد">{tree(ks)}</Fig></Two>
          </div>
        ))}
      </S>
      <S t="درج">
        <L items={['مثل درخت جستجوی دودویی، کلید را به‌صورت برگ درج کنید.', 'در مسیر برگشت به ریشه، ارتفاع و ضریب توازن هر گره را به‌روز کنید.', 'در اولین گره نامتوازن، چرخش مناسب را انجام دهید. ارتفاع آن زیردرخت به مقدار قبل از درج برمی‌گردد، پس هر درج حداکثر یک اصلاح (تکی یا دوتایی) لازم دارد.']} />
        <P>مثال: درج 30، 20، 10 (حالت LL)، بعد 40، 50 (حالت RR) و در آخر 25 (حالت RL در ریشه).</P>
        <Two><Fig t="بعد از 30 20 10 40 50">{tree([30, 20, 10, 40, 50])}</Fig><Fig t="بعد از درج 25">{tree([30, 20, 10, 40, 50, 25])}</Fig></Two>
      </S>
      <S t="حذف">
        <L items={['گره بدون فرزند یا با یک فرزند مستقیم حذف می‌شود.', 'گره با دو فرزند: کلید پسین (کوچک‌ترین کلید زیردرخت راست) جایش می‌نشیند و پسین حذف می‌شود.', 'در مسیر برگشت، هر گره نامتوازن اصلاح می‌شود. برخلاف درج، اصلاح ممکن است ارتفاع را کم کند و لازم باشد تا ریشه، O(log n) بار، تکرار شود.', 'اگر فرزندِ سمت بلند ضریب توازن صفر داشته باشد (فقط در حذف پیش می‌آید)، یک چرخش تکی کافی است.']} />
        <Two><Fig t="قبل">{tree([20, 10, 30, 40])}</Fig><Fig t="بعد از حذف 10">{tree([20, 10, 30, 40], [10])}</Fig></Two>
      </S>
      <S t="تحلیل ارتفاع">
        <P>بدترین حالت، درختی است که برای ارتفاع h کمترین گره را دارد. اگر N(h) این تعداد باشد، یک زیردرخت ریشه ارتفاع h−1 و دیگری h−2 دارد:</P>
        <Formula tex="N(h)=1+N(h-1)+N(h-2),\quad N(0)=0,\ N(1)=1" />
        <Table head={['h', '1', '2', '3', '4', '5', '6', '7']} rows={[['N(h)', '1', '2', '4', '7', '12', '20', '33']]} />
        <P>چون N(h−1) از N(h−2) کمتر نیست، تعداد گره‌ها هر دو سطح دست‌کم دو برابر می‌شود:</P>
        <Formula tex="N(h)>2N(h-2)\;\Rightarrow\; n\ge N(h)\ge 2^{h/2}-1\;\Rightarrow\; h\le 2\log_2(n+1)" />
        <P>کران دقیق‌تر از رابطه‌ی N(h) با دنباله‌ی فیبوناچی به دست می‌آید:</P>
        <Formula tex="N(h)=F_{h+2}-1\;\Rightarrow\; h<1.4405\,\log_2(n+2)" />
        <P>از طرف دیگر هر درخت دودویی دست‌کم به ارتفاع log₂(n+1) نیاز دارد، پس h = Θ(log n).</P>
      </S>
      <S t="تحلیل زمان و حافظه">
        <Table head={['عمل', 'AVL', 'BST در بدترین حالت']} rows={[['جستجو', 'O(log n)', 'O(n)'], ['درج', 'O(log n)', 'O(n)'], ['حذف', 'O(log n)', 'O(n)'], ['ساختن با n درج', 'O(n log n)', 'O(n²)'], ['پیمایش میان‌ترتیب', 'O(n)', 'O(n)'], ['حافظه', 'O(n)', 'O(n)']]} />
        <P>مقایسه با درخت قرمز-سیاه: ارتفاع آن حداکثر 2log₂(n+1) است. AVL سخت‌گیرتر و کوتاه‌تر است، پس جستجو در آن معمولاً سریع‌تر است. قرمز-سیاه در عوض حداکثر سه چرخش در هر حذف دارد و برای تغییرهای پرتعداد مناسب‌تر است.</P>
      </S>
      <S t="کد (Python)"><CodeBlock code={avlPython} /></S>
      <S t="خودآزمایی">
        <Quiz items={[
          ['کلیدهای 1 تا 7 را به ترتیب در AVL درج کنید. ریشه و ارتفاع چیست؟', 'ریشه 4 و ارتفاع 3 است (فرزندها 2 و 6). در BST معمولی ارتفاع 7 می‌شد. چهار چرخش RR انجام می‌شود، هنگام درج 3، 5، 6 و 7.'],
          ['درج 50، 20، 35 چه حالتی می‌سازد؟', 'حالت LR: اول چرخش چپ روی 20 و بعد چرخش راست روی 50. ریشه 35 می‌شود.'],
          ['کمترین تعداد گره در AVL با ارتفاع 5 چند است؟', 'N(5) = 1 + N(4) + N(3) = 1 + 7 + 4 = 12.'],
        ]} />
      </S>
    </div>
  );
}

export const btreePython = `from bisect import bisect_left

class Node:
    def __init__(self, keys=None, kids=None):
        self.keys, self.kids = keys or [], kids or []

def search(t, k):
    i = bisect_left(t.keys, k)
    if i < len(t.keys) and t.keys[i] == k:
        return True
    return bool(t.kids) and search(t.kids[i], k)

def split(t):
    mid = len(t.keys) // 2
    right = Node(t.keys[mid + 1:], t.kids[mid + 1:])
    up = t.keys[mid]
    del t.keys[mid:], t.kids[mid + 1:]
    return up, right

def insert_into(t, k, m):
    i = bisect_left(t.keys, k)
    if i < len(t.keys) and t.keys[i] == k:
        return
    if not t.kids:
        t.keys.insert(i, k)
    else:
        child = t.kids[i]
        insert_into(child, k, m)
        if len(child.keys) == m:        # overflow
            up, right = split(child)
            t.keys.insert(i, up)
            t.kids.insert(i + 1, right)

def insert(root, k, m):
    insert_into(root, k, m)
    if len(root.keys) == m:             # new root
        up, right = split(root)
        return Node([up], [root, right])
    return root`;

export function BTreeLesson({ View }: { View: BV }) {
  const tree = (ins: number[], del: number[] = []) => <View step={still(btreeSteps(3, ops(ins, del)).at(-1)!)} />;
  const seven = [10, 20, 30, 40, 50, 60, 70];
  return (
    <div className="space-y-5">
      <S t="چرا B-tree؟">
        <P>خواندن از دیسک بسیار کندتر از حافظه‌ی اصلی است و دیسک داده را بلوک‌به‌بلوک می‌خواند. در درخت دودویی هر گره می‌تواند یک خواندن جدا بخواهد. B-tree (اثر Bayer و McCreight) در هر گره کلیدهای زیادی می‌گذارد (یک گره ≈ یک بلوک)، پس درخت بسیار کوتاه می‌شود. پایگاه‌داده‌ها و سیستم‌فایل‌ها از خانواده‌ی B-tree استفاده می‌کنند.</P>
      </S>
      <S t="تعریف (B-tree مرتبه‌ی m، با m دست‌کم 3)">
        <L items={['هر گره حداکثر m فرزند و m−1 کلید دارد و کلیدهایش مرتب‌اند.', 'هر گره غیر از ریشه دست‌کم ⌈m/2⌉−1 کلید دارد (اگر برگ نباشد، ⌈m/2⌉ فرزند).', 'ریشه دست‌کم یک کلید دارد (مگر درخت خالی باشد).', 'گره داخلی با k کلید، k+1 فرزند دارد. کلیدهای فرزند i بین کلید i−1 و کلید i پدرند.', 'همه‌ی برگ‌ها هم‌عمق‌اند.']} />
        <P>B-tree مرتبه‌ی 3 را درخت 2-3 هم می‌نامند. بعضی کتاب‌ها به‌جای m از «درجه‌ی کمینه‌ی t» استفاده می‌کنند.</P>
      </S>
      <S t="جستجو">
        <P>از ریشه شروع کنید. درون گره، جای کلید را (با جستجوی دودویی) پیدا کنید. اگر بود، تمام است؛ وگرنه به فرزند همان بازه بروید. اگر در برگ هم نبود، کلید در درخت نیست.</P>
      </S>
      <S t="درج و شکستن گره">
        <L items={['کلید همیشه در یک برگ درج می‌شود.', 'اگر گره m کلید پیدا کرد (سرریز)، کلید میانی به پدر می‌رود و بقیه دو گره می‌شوند.', 'پدر هم ممکن است سرریز کند. اگر ریشه بشکند، ریشه‌ی جدید ساخته می‌شود؛ ارتفاع فقط از همین راه زیاد می‌شود و برگ‌ها هم‌عمق می‌مانند.']} />
        <P>مثال با m=3: درج 10 تا 70 (ده‌تاده‌تا).</P>
        <Two><Fig t="بعد از 10 20 30">{tree(seven.slice(0, 3))}</Fig><Fig t="بعد از 40 50">{tree(seven.slice(0, 5))}</Fig></Two>
        <Fig t="بعد از 60 70: برگ و سپس ریشه می‌شکنند">{tree(seven)}</Fig>
      </S>
      <S t="حذف: قرض گرفتن و ادغام">
        <L items={['اگر کلید در گره داخلی است، آن را با پسینش (در یک برگ) عوض کنید و از برگ حذف کنید.', 'اگر گره کمتر از حد مجاز کلید داشت و برادرِ کناری کلید اضافه داشت، قرض بگیرید: کلید پدر پایین می‌آید و یک کلید برادر بالا می‌رود.', 'وگرنه گره، برادر و کلید بینشان در پدر ادغام می‌شوند. پدر یک کلید از دست می‌دهد و ممکن است همین کار بالاتر تکرار شود.', 'اگر ریشه خالی شد، تنها فرزندش ریشه می‌شود و ارتفاع یکی کم می‌شود.']} />
        <Two><Fig t="قرض گرفتن: قبل">{tree(seven.slice(0, 4))}</Fig><Fig t="بعد از حذف 10">{tree(seven.slice(0, 4), [10])}</Fig></Two>
        <P>در درخت هفت‌کلیدی بالا، حذف 70 دو ادغام پشت سر هم می‌سازد:</P>
        <Fig t="بعد از حذف 70">{tree(seven, [70])}</Fig>
      </S>
      <S t="تحلیل ارتفاع">
        <P>h را تعداد سطح‌ها و t را ⌈m/2⌉ بگیرید. کم‌پرترین درخت: ریشه یک کلید و دو فرزند دارد و هر گره دیگر t−1 کلید و t فرزند. پس در سطح دوم 2 گره، در سوم 2t گره و همین‌طور تا آخر:</P>
        <Formula tex="n\ge 1+(t-1)\sum_{i=0}^{h-2}2t^{i}=2t^{h-1}-1\;\Rightarrow\; h\le \log_t\frac{n+1}{2}+1" />
        <P>پرترین درخت در هر گره m−1 کلید دارد:</P>
        <Formula tex="n\le m^{h}-1\;\Rightarrow\; h\ge \log_m(n+1)" />
        <P>نمونه: با یک میلیارد کلید و m=1000، ارتفاع فقط 3 یا 4 است. درخت دودویی دست‌کم 30 سطح لازم دارد.</P>
      </S>
      <S t="تحلیل زمان و حافظه">
        <Table head={['عمل', 'خواندن/نوشتن گره', 'کار پردازنده']} rows={[['جستجو', 'O(log_m n)', 'O(log n)'], ['درج', 'O(log_m n)', 'O(m log_m n)'], ['حذف', 'O(log_m n)', 'O(m log_m n)']]} />
        <P>در جستجو، جستجوی دودویی درون هر گره O(log m) و تعداد سطح‌ها O(log_m n) است. در درج و حذف، جابه‌جا کردن کلیدهای یک گره O(m) است. حافظه O(n) است و گره‌های غیرریشه تقریباً دست‌کم نیمه‌پرند.</P>
      </S>
      <S t="B-tree و B+ tree">
        <Table head={['ویژگی', 'B-tree', 'B+ tree']} rows={[['محل داده‌ها', 'همه‌ی گره‌ها', 'فقط برگ‌ها'], ['گره داخلی', 'کلید و داده', 'فقط کلید راهنما'], ['برگ‌ها', 'جدا از هم', 'به هم پیوند دارند'], ['پیمایش بازه‌ای', 'با پیمایش درخت', 'با دنبال کردن برگ‌ها']]} />
        <P>شبیه‌ساز این صفحه B-tree است، نه B+ tree.</P>
      </S>
      <S t="کد جستجو و درج (Python)"><CodeBlock code={btreePython} /></S>
      <S t="خودآزمایی">
        <Quiz items={[
          ['B-tree مرتبه‌ی 5 با سه سطح حداکثر چند کلید دارد؟', '5³ − 1 = 124 کلید.'],
          ['همان درخت حداقل چند کلید دارد؟', 't = 3 است: 2×3² − 1 = 17 کلید.'],
          ['با m=3 کلیدهای 1 تا 7 را درج کنید.', 'ریشه 4، سطح دوم 2 و 6، و برگ‌ها 1، 3، 5 و 7.'],
        ]} />
      </S>
    </div>
  );
}
