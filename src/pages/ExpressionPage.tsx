import { useCallback, useState, type ReactNode } from 'react';
import { exprCode, expressionSteps, show, tokenize, type ExprState } from '../algorithms/expression';
import type { Step } from '../algorithms/types';
import CodeBlock from '../components/CodeBlock';
import StepLab from '../components/StepLab';
import Tabs from '../components/Tabs';
import { panel } from '../components/ui';

const Box = ({ x, y, w, t, fill }: { x: number; y: number; w: number; t: string; fill: string }) => (
  <g><rect x={x} y={y} width={w} height="28" rx="6" fill={fill} /><text x={x + w / 2} y={y + 19} textAnchor="middle" fill="#0d1436" fontWeight="bold" fontSize={t.length > 6 ? 10 : 13}>{show(t)}</text></g>
);

function View({ step }: { step: Step<ExprState> }) {
  const { tokens, postfix, stack, phase, at, depth } = step.state;
  const unit = Math.min(48, 640 / tokens.length), left = (640 - unit * tokens.length) / 2;
  const floor = 90 + depth * 32, outY = floor + 56;
  const row = (list: string[], y: number, hot: number) => list.map((t, i) => <Box key={i} x={left + i * unit + 1} y={y} w={unit - 2} t={t} fill={i === hot ? '#ffc247' : y > 50 ? '#35d6a4' : '#6f86ff'} />);
  return (
    <svg direction="ltr" viewBox={`0 0 640 ${outY + 40}`} className="w-full" role="img" aria-label={`پشته ${stack.length} عضو دارد؛ خروجی پسوندی: ${postfix.join(' ')}`}>
      <text x="320" y="14" textAnchor="middle" className="fill-st2" fontSize="13">عبارت میانوندی</text>
      {row(tokens, 22, phase === 'convert' ? at : -1)}
      <text x="320" y="74" textAnchor="middle" className="fill-st1" fontSize="13" fontWeight="bold">{phase === 'convert' ? 'پشته‌ی عملگرها' : 'پشته‌ی عددها'}</text>
      <path d={`M262 82V${floor + 4}H378V82`} fill="none" className="stroke-st-edge" strokeWidth="2" />
      {stack.map((t, i) => <Box key={i} x={270} y={floor - (i + 1) * 31 + 2} w={100} t={t} fill={i === stack.length - 1 ? '#ffc247' : '#6f86ff'} />)}
      <text x="320" y={outY - 10} textAnchor="middle" className="fill-st2" fontSize="13">خروجی پسوندی</text>
      {row(postfix, outY, phase === 'eval' ? at : -1)}
    </svg>
  );
}

const H = ({ t, children }: { t: string; children: ReactNode }) => (
  <section className={panel}><h2 className="text-xl font-bold">{t}</h2><div className="space-y-3 leading-8">{children}</div></section>
);
const Code = ({ children }: { children: string }) => <span dir="ltr" className="inline-block font-mono">{children}</span>;
const Table = ({ head, rows }: { head: string[]; rows: ReactNode[][] }) => (
  <div className="overflow-x-auto"><table className="w-full text-center">
    <thead><tr className="bg-soft">{head.map((h) => <th key={h} scope="col" className="p-2">{h}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-line">{r.map((c, j) => <td key={j} className="p-2">{c}</td>)}</tr>)}</tbody>
  </table></div>
);
const presets = ['3 + 4 * 2', '(3 + 4) * 2', '2 ^ 3 ^ 2', '100 / (2 + 3) - 4 * 2', '8 / (4 - 4)'];

export default function ExpressionPage() {
  const [text, setText] = useState('(5 + 3) * 2 - 8 / 4');
  const [tokens, setTokens] = useState(() => ['(', '5', '+', '3', ')', '*', '2', '-', '8', '/', '4']);
  const [error, setError] = useState('');
  const apply = (raw: string) => {
    setText(raw);
    const r = tokenize(raw);
    if (!r.ok) return setError(r.error);
    setError(''); setTokens(r.tokens);
  };
  const build = useCallback(() => expressionSteps(tokens), [tokens]);
  return (
    <div className="space-y-5">
      <header><h1 className="text-3xl font-black sm:text-5xl">ارزیابی عبارت با پشته</h1><p dir="ltr" className="text-right text-muted">(Infix → Postfix → Value)</p></header>
      <Tabs
        sim={<>
          <form className={panel} onSubmit={(e) => { e.preventDefault(); apply(text); }}>
            <div className="flex flex-wrap items-center gap-2">
              <input aria-label="عبارت ریاضی" dir="ltr" value={text} onChange={(e) => setText(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-line bg-bg px-4 py-2 font-mono" />
              <button className="rounded-xl bg-brand px-6 py-2 font-bold text-bg">اجرا</button>
            </div>
            <div className="flex flex-wrap gap-2 text-sm">
              {presets.map((p) => <button type="button" dir="ltr" key={p} onClick={() => apply(p)} className="rounded-full border border-line px-3 py-1 font-mono hover:bg-soft">{p}</button>)}
            </div>
            {error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}
          </form>
          <StepLab key={tokens.join(' ')} build={build} View={View} code={exprCode} />
        </>}
        lesson={<>
          <H t="سه شیوه‌ی نوشتن یک عبارت">
            <p>ما عملگر را بین دو عملوند می‌نویسیم. این شکل برای انسان آشناست، ولی کامپیوتر برای فهمیدن ترتیب کارها باید اولویت‌ها و پرانتزها را در نظر بگیرد. در شکل <b>پسوندی</b> عملگر بعد از عملوندهایش می‌آید و دیگر نه پرانتز لازم است و نه قاعده‌ی اولویت.</p>
            <Table head={['شیوه', 'مثال', 'ویژگی']} rows={[
              ['میانوندی', <Code key="a">(3 + 4) * 2</Code>, 'پرانتز و اولویت لازم دارد'], ['پیشوندی', <Code key="b">* + 3 4 2</Code>, 'عملگر قبل از عملوندها'], ['پسوندی', <Code key="c">3 4 + 2 *</Code>, 'با یک پیمایش حساب می‌شود'],
            ]} />
          </H>
          <H t="مرحله‌ی اول: تبدیل به پسوندی">
            <p>ترتیب عددها در دو شکل یکی است و فقط جای عملگرها عوض می‌شود. پس عددها را فوراً می‌نویسیم و عملگرها را در پشته نگه می‌داریم تا نوبتشان برسد. این روش به الگوریتم «محوطه‌ی مانور» (Shunting-yard) از دیکسترا معروف است.</p>
            <ul className="list-disc ps-5">
              <li><b>عدد:</b> مستقیم به خروجی.</li>
              <li><b>پرانتز باز:</b> روی پشته.</li>
              <li><b>پرانتز بسته:</b> عملگرها را تا رسیدن به پرانتز باز بیرون می‌آوریم.</li>
              <li><b>عملگر:</b> تا وقتی عملگر بالای پشته اولویت بیشتر یا برابر دارد، آن را به خروجی می‌بریم؛ بعد عملگر تازه را می‌گذاریم.</li>
              <li><b>پایان ورودی:</b> هرچه در پشته مانده بیرون می‌آید.</li>
            </ul>
            <p>اولویت از زیاد به کم: توان، سپس ضرب و تقسیم، سپس جمع و تفریق. توان از راست شرکت‌پذیر است، یعنی <Code>2 ^ 3 ^ 2</Code> برابر <Code>2 ^ 9</Code> است؛ به همین دلیل توانِ تازه، توانِ قبلی را از پشته بیرون نمی‌کند.</p>
          </H>
          <H t="مرحله‌ی دوم: محاسبه‌ی عبارت پسوندی">
            <p>این بار پشته عددها را نگه می‌دارد. با دیدن هر عملگر دو عدد برمی‌داریم، حساب می‌کنیم و نتیجه را برمی‌گردانیم. عددی که اول بیرون می‌آید عملوند <b>دوم</b> است؛ در تفریق و تقسیم این ترتیب مهم است.</p>
            <CodeBlock code={exprCode} />
          </H>
          <H t="کجا به کار می‌رود؟">
            <p>مترجم‌ها و مفسرها، ماشین‌حساب‌ها و فرمول‌های صفحه‌گسترده همین ایده را به کار می‌برند. بعضی ماشین‌های مجازی، مثل ماشین مجازی جاوا، دستورهایشان را بر پایه‌ی پشته اجرا می‌کنند که همان ترتیب پسوندی است.</p>
          </H>
        </>}
        analysis={<>
          <H t="زمان">
            <p>هر نشانه یک بار خوانده می‌شود. در تبدیل، هر عملگر حداکثر یک بار وارد پشته و یک بار از آن خارج می‌شود. حلقه‌ی داخلی ممکن است در یک قدم چند عملگر را بیرون بیاورد، ولی مجموع همه‌ی این بیرون آوردن‌ها از تعداد عملگرها بیشتر نمی‌شود. پس با تحلیل سرشکن، کل کار <Code>O(n)</Code> است.</p>
            <Table head={['مرحله', 'زمان', 'حافظه']} rows={[['تبدیل به پسوندی', 'O(n)', 'O(n)'], ['محاسبه', 'O(n)', 'O(n)'], ['کل', 'O(n)', 'O(n)']]} />
          </H>
          <H t="حافظه">
            <p>بیشترین اندازه‌ی پشته به تو در تویی عبارت بستگی دارد. در عبارتی مثل <Code>1 + 2 + 3 + 4</Code> پشته‌ی عملگرها هیچ‌وقت بیش از یک عضو ندارد، ولی در <Code>2 ^ 2 ^ 2 ^ 2</Code> یا پرانتزهای تو در تو، عملگرها روی هم جمع می‌شوند و حافظه متناسب با طول عبارت می‌شود.</p>
          </H>
          <H t="چرا دو مرحله؟">
            <p>اگر بخواهیم عبارت میانوندی را مستقیم و بدون پشته حساب کنیم، باید هر بار دنبال عملگر با اولویت بالاتر بگردیم و عبارت را دوباره پیمایش کنیم که در بدترین حالت <Code>O(n²)</Code> می‌شود. جدا کردن تبدیل از محاسبه این مزیت را هم دارد که یک عبارت را یک بار تبدیل و بارها با مقدارهای مختلف حساب کنیم.</p>
          </H>
        </>}
      />
    </div>
  );
}
