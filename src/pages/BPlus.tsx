import { motion } from 'motion/react';
import { glide } from '../visualizers/smooth';
import { bplusCode, bplusSteps, type PNode, type PState } from '../algorithms/bplus';
import type { Step } from '../algorithms/types';
import CodeBlock from '../components/CodeBlock';
import { panel } from '../components/ui';

const C = 32, G = 24;
export function BPlusView({ step }: { step: Step<PState> }) {
  const boxes: { x: PNode; cx: number; d: number }[] = [];
  let cursor = 0, depth = 0;
  const place = (x: PNode, d: number): number => {
    depth = Math.max(depth, d);
    let cx: number;
    if (!x.kids.length) { const w = Math.max(x.keys.length, 1) * C; cx = cursor + w / 2; cursor += w + G; }
    else { const k = x.kids.map((c) => place(c, d + 1)); cx = (k[0]! + k.at(-1)!) / 2; }
    boxes.push({ x, cx, d });
    return cx;
  };
  place(step.state.root, 0);
  const width = Math.max(360, cursor + 24), shift = (width - cursor + G) / 2, y = (d: number) => 16 + d * 76;
  const at = new Map(boxes.map((b) => [b.x.id, b]));
  const leafs = boxes.filter((b) => !b.x.kids.length);
  return (
    <svg direction="ltr" viewBox={`0 0 ${width} ${y(depth) + 48}`} className="w-full" role="img" aria-label={`درخت B+ با ${step.state.n} کلید و ${depth + 1} سطح`}>
      {boxes.flatMap(({ x, cx, d }) => x.kids.map((c, i) => (
        <motion.line key={`e${c.id}`} initial={{ opacity: 0, x1: shift + cx + (i - x.keys.length / 2) * C, y1: y(d) + C, x2: shift + at.get(c.id)!.cx, y2: y(d + 1) }} animate={{ opacity: 1, x1: shift + cx + (i - x.keys.length / 2) * C, y1: y(d) + C, x2: shift + at.get(c.id)!.cx, y2: y(d + 1) }} transition={glide} className="stroke-st-edge" strokeWidth="2" />
      )))}
      {leafs.slice(0, -1).map((b, i) => {
        const x1 = shift + b.cx + (Math.max(b.x.keys.length, 1) * C) / 2, yy = y(depth) + C / 2;
        return <path key={`l${i}`} d={`M${x1} ${yy}h${G - 3}m-6 -5l6 5l-6 5`} fill="none" stroke="#35d6a4" strokeWidth="2.5" />;
      })}
      {boxes.map(({ x, cx, d }) => {
        const n = Math.max(x.keys.length, 1);
        return (
          <g key={x.id} style={{ transform: `translate(${shift + cx - (n * C) / 2}px, ${y(d)}px)`, transition: 'transform .5s ease' }}>
            {Array.from({ length: n }, (_, i) => {
              const k = x.keys[i], mark = step.highlight.includes(String(k));
              return (
                <g key={i}>
                  <rect x={i * C} width={C} height={C} fill={mark ? '#ffc247' : x.kids.length ? '#6f86ff' : '#35d6a4'} stroke="#0d1436" strokeWidth="1.5" />
                  <text x={i * C + C / 2} y="21" textAnchor="middle" fill="#0d1436" fontWeight="bold" fontSize="13">{k ?? ''}</text>
                </g>
              );
            })}
            {step.highlight.includes(`n${x.id}`) && <rect x="-4" y="-4" width={n * C + 8} height={C + 8} rx="6" fill="none" stroke="#ffc247" strokeWidth="3" />}
          </g>
        );
      })}
    </svg>
  );
}

const H = ({ t, children }: { t: string; children: React.ReactNode }) => (
  <section className={panel}><h2 className="text-xl font-bold">{t}</h2><div className="space-y-3 leading-8">{children}</div></section>
);
const Table = ({ head, rows }: { head: string[]; rows: string[][] }) => (
  <div className="overflow-x-auto"><table className="w-full text-center">
    <thead><tr className="bg-soft">{head.map((h) => <th key={h} scope="col" className="p-2">{h}</th>)}</tr></thead>
    <tbody>{rows.map((r) => <tr key={r[0]} className="border-t border-line">{r.map((c, i) => <td key={i} className="p-2">{c}</td>)}</tr>)}</tbody>
  </table></div>
);

const sample = bplusSteps(3, [5, 15, 25, 35, 45, 55].map((k) => ({ name: 'insert', k }))).at(-1)!;

export function BPlusLesson() {
  return <>
    <H t="B+ tree چه مشکلی را حل می‌کند؟">
      <p>وقتی داده آن‌قدر زیاد است که در حافظه‌ی اصلی جا نمی‌شود، روی دیسک می‌ماند. دیسک داده را صفحه‌صفحه می‌خواند و هر بار خواندن، در مقایسه با کار پردازنده، بسیار کند است. پس هدف این است که برای رسیدن به یک کلید، صفحه‌های کمی خوانده شوند.</p>
      <p>درخت دودویی در هر گره فقط یک کلید دارد و ارتفاعش زیاد می‌شود. B+ tree در هر گره تعداد زیادی کلید نگه می‌دارد، هر گره را به اندازه‌ی یک صفحه‌ی دیسک می‌گیرد و درختی کوتاه و پهن می‌سازد. به همین دلیل ایندکس بسیاری از پایگاه‌داده‌ها و فایل‌سیستم‌ها بر پایه‌ی آن است.</p>
    </H>
    <H t="ساختار">
      <BPlusView step={sample} />
      <ul className="list-disc ps-5">
        <li><b>گره‌های داخلی</b> (آبی) فقط راهنما هستند و داده‌ای ندارند؛ می‌گویند از کدام شاخه برویم.</li>
        <li><b>برگ‌ها</b> (سبز) همه‌ی کلیدها و داده‌هایشان را نگه می‌دارند و همه در یک عمق‌اند.</li>
        <li><b>برگ‌ها به هم وصل‌اند</b>، پس می‌توان کلیدها را به ترتیب و بدون برگشتن به بالا خواند.</li>
        <li>در درخت مرتبه‌ی m هر گره حداکثر m فرزند و m−1 کلید دارد. جز ریشه، هر گره باید دست‌کم نیمه‌پر باشد.</li>
      </ul>
    </H>
    <H t="عمل‌ها">
      <p><b>جست‌وجو:</b> از ریشه شروع می‌کنیم. اگر کلید از راهنما کوچک‌تر بود به چپ و اگر بزرگ‌تر یا برابر بود به راست می‌رویم. حتی اگر کلید را در گره داخلی ببینیم، تا برگ ادامه می‌دهیم، چون داده آنجاست.</p>
      <p><b>درج:</b> کلید همیشه در برگ قرار می‌گیرد. اگر برگ سرریز شود، دو نیم می‌شود و کوچک‌ترین کلید نیمه‌ی راست به پدر <b>کپی</b> می‌شود. اگر پدر هم سرریز شود، کلید وسطش به بالا <b>منتقل</b> می‌شود. درخت فقط وقتی قد می‌کشد که ریشه دو نیم شود.</p>
      <p><b>حذف:</b> کلید از برگ برداشته می‌شود. اگر برگ از نیمه خالی‌تر شد، اول از خواهر کناری قرض می‌گیرد و اگر خواهر هم چیزی اضافه نداشت، دو گره ادغام می‌شوند. ممکن است یک کلید حذف‌شده هنوز به‌عنوان راهنما بالا بماند؛ این اشکالی ندارد، چون راهنما فقط مسیر را نشان می‌دهد.</p>
      <p><b>پیمایش بازه:</b> برای همه‌ی کلیدهای بین a و b، یک بار a را جست‌وجو می‌کنیم و بعد روی برگ‌های به‌هم‌وصل جلو می‌رویم تا از b بگذریم.</p>
      <CodeBlock code={bplusCode} />
    </H>
  </>;
}

export function BPlusAnalysis() {
  return <>
    <H t="ارتفاع">
      <p>هر گره داخلی (جز ریشه) دست‌کم ⌈m/2⌉ فرزند دارد. پس تعداد گره‌ها در هر سطح دست‌کم ⌈m/2⌉ برابر می‌شود و ارتفاع با n کلید از مرتبه‌ی <span dir="ltr">O(log_⌈m/2⌉ n)</span> است. هرچه m بزرگ‌تر باشد، درخت کوتاه‌تر است.</p>
      <p>مثلاً با m=100 و گره‌های پر، سه سطح تا ۹۹۰ هزار کلید و چهار سطح تا ۹۹ میلیون کلید را جا می‌دهد.</p>
    </H>
    <H t="زمان">
      <Table head={['عمل', 'صفحه‌های دیسک', 'کار پردازنده']} rows={[
        ['جست‌وجو', 'O(h)', 'O(log n)'], ['درج', 'O(h)', 'O(m·h)'], ['حذف', 'O(h)', 'O(m·h)'], ['بازه با k جواب', 'O(h + k/m)', 'O(log n + k)'],
      ]} />
      <p>h ارتفاع درخت است. داخل هر گره با جست‌وجوی دودویی <span dir="ltr">O(log m)</span> مقایسه لازم است و حاصل آن در h سطح همان <span dir="ltr">O(log n)</span> می‌شود. در درج و حذف، جابه‌جا کردن کلیدهای یک گره <span dir="ltr">O(m)</span> طول می‌کشد.</p>
      <p>شکافتن گره‌ها زیاد رخ نمی‌دهد: هر گره تازه دست‌کم حدود m/2 کلید جا دارد، پس به‌طور سرشکن هر درج فقط <span dir="ltr">O(1/m)</span> شکافتن دارد.</p>
    </H>
    <H t="حافظه">
      <p>چون گره‌ها دست‌کم نیمه‌پرند، حافظه <span dir="ltr">O(n)</span> است. برخی کلیدها یک بار هم به‌عنوان راهنما تکرار می‌شوند، ولی تعدادشان در برابر برگ‌ها کم است.</p>
    </H>
    <H t="مقایسه با B-tree">
      <Table head={['ویژگی', 'B-tree', 'B+ tree']} rows={[
        ['جای داده', 'همه‌ی گره‌ها', 'فقط برگ‌ها'], ['پایان جست‌وجو', 'گاهی زودتر از برگ', 'همیشه در برگ'],
        ['کلید در هر صفحه‌ی داخلی', 'کمتر (داده جا می‌گیرد)', 'بیشتر'], ['پیمایش بازه', 'رفت‌وبرگشت در درخت', 'حرکت روی برگ‌ها'],
      ]} />
      <p>B-tree وقتی خوب است که کلید دلخواه زود و در سطح‌های بالا پیدا شود. B+ tree زمان یکنواخت‌تر، درخت کوتاه‌تر و خواندن ترتیبی سریع می‌دهد.</p>
    </H>
  </>;
}
