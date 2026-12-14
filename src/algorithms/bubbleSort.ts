import type { Item, Step } from './types';

const snapshot = (items: Item[]): Item[] => items.map((item) => ({ ...item }));
const makeItems = (values: number[]): Item[] => values.map((value, index) => ({ id: `item-${index}`, value }));

export function bubbleSortSteps(values: number[], improved: boolean): Step<Item[]>[] {
  const items = makeItems(values);
  const steps: Step<Item[]>[] = [{ state: snapshot(items), highlight: [], codeLine: 1, message: 'آرایه برای مرتب‌سازی آماده است.' }];
  const n = items.length;
  for (let i = 0; i < n - 1; i += 1) {
    let bubbleFound = false;
    for (let j = n - 1; j > i; j -= 1) {
      const left = items[j - 1];
      const right = items[j];
      steps.push({ state: snapshot(items), highlight: [left.id, right.id], codeLine: improved ? 5 : 4, message: `دو عنصر ${left.value} و ${right.value} مقایسه می‌شوند.` });
      if (right.value < left.value) {
        items[j] = left;
        items[j - 1] = right;
        bubbleFound = true;
        steps.push({ state: snapshot(items), highlight: [right.id, left.id], codeLine: improved ? 7 : 5, message: `${right.value} از ${left.value} کوچک‌تر است؛ جای آن‌ها عوض شد.` });
      }
    }
    if (improved && !bubbleFound) {
      steps.push({ state: snapshot(items), highlight: [], codeLine: 9, message: 'در این دور جابه‌جایی‌ای انجام نشد؛ آرایه مرتب است و الگوریتم متوقف می‌شود.' });
      break;
    }
  }
  steps.push({ state: snapshot(items), highlight: [], codeLine: improved ? 11 : 7, message: 'مرتب‌سازی به پایان رسید.' });
  return steps;
}

export function parseInput(input: string): number[] | null {
  const tokens = input.trim().split(/[\s,،]+/).filter(Boolean);
  if (!tokens.length || tokens.length > 30) return null;
  const numbers = tokens.map(Number);
  return numbers.every(Number.isInteger) ? numbers : null;
}
