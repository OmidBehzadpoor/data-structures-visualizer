import { useState } from 'react';
import { Link } from 'react-router-dom';

const values = Array.from({ length: 15 }, (_, i) => i + 1);
const maxGuesses = 4;
const fa = (value: number) => value.toLocaleString('fa-IR');

type Round = {
  target: number;
  low: number;
  high: number;
  guesses: number;
  history: number[];
  status: string;
  finished: boolean;
};

function newRound(): Round {
  return {
    target: values[Math.floor(Math.random() * values.length)]!,
    low: values[0]!,
    high: values.at(-1)!,
    guesses: 0,
    history: [],
    status: 'یک عدد را در بازه پیدا کن؛ هر بار، بازه‌ی جستجو کوچک‌تر می‌شود.',
    finished: false,
  };
}

export default function NotFoundPage() {
  const [round, setRound] = useState(newRound);
  const middle = Math.floor((round.low + round.high) / 2);

  function guess(value: number) {
    setRound((current) => {
      if (current.finished || value < current.low || value > current.high) return current;
      const guesses = current.guesses + 1;
      const history = [...current.history, value];
      if (value === current.target) {
        return { ...current, guesses, history, status: `پیداش کردی! جستجوی دودویی عدد ${fa(value)} را با ${fa(guesses)} مقایسه پیدا کرد.`, finished: true };
      }
      if (guesses === maxGuesses) {
        return { ...current, guesses, history, status: `این بار نشد؛ عدد ${fa(current.target)} بود. یک دور دیگر بازی کن!`, finished: true };
      }
      const low = value < current.target ? value + 1 : current.low;
      const high = value > current.target ? value - 1 : current.high;
      return {
        ...current,
        low,
        high,
        guesses,
        history,
        status: value < current.target
          ? `عدد هدف بزرگ‌تر از ${fa(value)} است؛ نیمه‌ی بالایی را جستجو کن.`
          : `عدد هدف کوچک‌تر از ${fa(value)} است؛ نیمه‌ی پایینی را جستجو کن.`,
      };
    });
  }

  return (
    <div className="space-y-8">
      <section className="stage rounded-[2rem] p-6 text-st1 sm:p-10">
        <p className="font-bold text-brand">خطای ۴۰۴ · گره‌ای پیدا نشد</p>
        <h1 className="mt-2 text-4xl font-black leading-snug sm:text-5xl">این مسیر به جایی وصل نیست!</h1>
        <p className="mt-3 max-w-2xl text-lg text-st2">
          صفحه‌ای که دنبالش بودی پیدا نشد؛ اما می‌توانی با یک جستجوی دودویی، عدد گمشده را پیدا کنی.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/" className="rounded-full bg-compare px-6 py-3 font-bold text-deep hover:brightness-105">بازگشت به صفحه‌ی اصلی</Link>
          <Link to="/bst" className="rounded-full border border-st-edge px-6 py-3 font-bold text-st1 hover:bg-soft">دیدن درخت جستجوی دودویی</Link>
        </div>
      </section>

      <section aria-labelledby="game-title" className="rounded-[2rem] border border-line bg-panel p-5 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-brand">بازی کوچک الگوریتمی</p>
            <h2 id="game-title" className="text-2xl font-black sm:text-3xl">عدد گمشده را پیدا کن</h2>
            <p className="mt-1 text-muted">یک عدد از ۱ تا ۱۵ انتخاب شده؛ با جستجوی دودویی در حداکثر ۴ حدس پیدایش کن.</p>
          </div>
          <button type="button" onClick={() => setRound(newRound())} className="rounded-xl border border-line px-4 py-2 font-bold hover:bg-soft">شروع دوباره</button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <p className="rounded-xl bg-soft p-3 text-center">بازه‌ی جستجو: <strong>{fa(round.low)} تا {fa(round.high)}</strong></p>
          <p className="rounded-xl bg-soft p-3 text-center">تعداد حدس: <strong>{fa(round.guesses)} از {fa(maxGuesses)}</strong></p>
          <p className="rounded-xl bg-soft p-3 text-center">میانه‌ی پیشنهادی: <strong>{round.low <= round.high ? fa(middle) : '—'}</strong></p>
        </div>

        <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-15" aria-label="عددهای قابل انتخاب">
          {values.map((value) => {
            const available = !round.finished && value >= round.low && value <= round.high;
            const picked = round.history.includes(value);
            return (
              <button
                key={value}
                type="button"
                aria-label={`حدس ${value}`}
                aria-pressed={picked}
                disabled={!available}
                onClick={() => guess(value)}
                className={`rounded-xl border px-2 py-2 font-bold transition-colors ${available ? value === middle ? 'border-brand bg-brand text-bg' : 'border-line bg-panel hover:bg-soft' : 'border-line bg-soft text-muted opacity-50'}`}
              >
                {fa(value)}
              </button>
            );
          })}
        </div>

        <p aria-live="polite" className="mt-4 min-h-14 rounded-2xl bg-soft px-4 py-3 text-center font-medium">{round.status}</p>
        <p className="mt-3 text-sm text-muted">
          چرا میانه؟ هر مقایسه نیمی از گزینه‌ها را حذف می‌کند؛ برای ۱۵ عدد، جستجوی دودویی در بدترین حالت فقط ۴ مقایسه لازم دارد.
        </p>
      </section>
    </div>
  );
}
