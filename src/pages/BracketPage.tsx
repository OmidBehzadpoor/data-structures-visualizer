import Tabs from '../components/Tabs';
import { useCallback, useState } from 'react';
import { bracketSteps, parseExpression } from '../algorithms/brackets';
import CodeBlock from '../components/CodeBlock';
import StepLab from '../components/StepLab';
import { panel } from '../components/ui';
import { bracketLesson, exercise1 } from '../content/structures';
import BracketView from '../visualizers/BracketView';

const presets = [
  { label: 'مثال درس', value: bracketLesson.expression },
  ...exercise1.map((x, i) => ({ label: `تمرین ۱ (${(i + 1).toLocaleString('fa-IR')})`, value: x.text })),
];

export default function BracketPage() {
  const [text, setText] = useState(bracketLesson.expression);
  const [expr, setExpr] = useState(bracketLesson.expression);
  const [error, setError] = useState('');
  const apply = (input: string) => {
    setText(input);
    const r = parseExpression(input);
    if (!r.ok) return setError(r.error);
    setError('');
    setExpr(r.text);
  };
  const build = useCallback(() => bracketSteps(expr), [expr]);
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-black sm:text-5xl">تطبیق پرانتزها</h1>
        <p dir="ltr" className="text-right text-muted">(Parenthesis Matching)</p>
      </header>
      <Tabs
        sim={<>
      <form className={panel} onSubmit={(e) => { e.preventDefault(); apply(text); }}>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input aria-label="عبارت" name="expression" autoComplete="off" spellCheck={false} dir="ltr" value={text} onChange={(e) => setText(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-line bg-bg px-4 py-2 font-mono" />
          <button className="rounded-xl bg-brand px-6 py-2 font-bold text-bg">بررسی این عبارت</button>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          {presets.map((x) => <button type="button" key={x.label} onClick={() => apply(x.value)} className="rounded-full border border-line px-3 py-1 hover:bg-soft">{x.label}</button>)}
        </div>
        {error && <p role="alert" className="font-bold text-swap">⚠ {error}</p>}
      </form>
      <StepLab key={expr} build={build} View={BracketView} />
        </>}
        lesson={<>
      <section className={panel}>
        {bracketLesson.intro.map((t) => <p key={t} className="border-s-4 border-brand ps-3 leading-8">{t}</p>)}
        <CodeBlock code={bracketLesson.expression} />
        {bracketLesson.steps.map((t) => <p key={t} className="border-s-4 border-brand ps-3 leading-8">{t}</p>)}
        <div>
          <h2 className="font-black">تمرین ۱</h2>
          <p className="text-sm text-muted">کدام یک از این رشته‌ها درست (correct) و کدام نادرست (incorrect) است؟</p>
          <ul dir="ltr" className="mt-2 space-y-1 text-left font-mono">
            {exercise1.map((x) => <li key={x.text}><span translate="no">{x.text}</span> → <b>{x.correct ? 'correct' : 'incorrect'}</b></li>)}
          </ul>
        </div>
      </section>
        </>}
      />
    </div>
  );
}
