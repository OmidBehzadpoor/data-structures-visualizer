export type Row = { j: number; shifts: number; t: number };
export type Analysis = { rows: Row[]; sumT: number; counts: [string, string, number][] };

/** t_j: تعداد دفعاتی که شرط while در دور j اجرا می‌شود (جابه‌جایی‌ها + یک بار آزمون پایانی). */
export function analyzeInsertion(values: number[]): Analysis {
  const a = [...values];
  const n = a.length;
  const rows: Row[] = [];
  for (let k = 1; k < n; k += 1) {
    const key = a[k]!;
    let i = k - 1;
    let shifts = 0;
    while (i >= 0 && a[i]! > key) {
      a[i + 1] = a[i]!;
      i -= 1;
      shifts += 1;
    }
    a[i + 1] = key;
    rows.push({ j: k + 1, shifts, t: shifts + 1 });
  }
  const sumT = rows.reduce((s, r) => s + r.t, 0);
  const m = Math.max(n - 1, 0);
  return {
    rows, sumT,
    counts: [
      ['For j=2 to n', 'c₁', n], ['key = A[j]', 'c₂', m], ['i = j-1', 'c₃', m],
      ['while (i>0 && A[i]>key)', 'c₄', sumT], ['A[i+1] = A[i]', 'c₅', sumT - m],
      ['i = i-1', 'c₆', sumT - m], ['A[i+1] = key', 'c₇', m],
    ],
  };
}
