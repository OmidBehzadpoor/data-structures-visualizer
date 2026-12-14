export const MAX_ITEMS = 30;
export const MAX_ABS = 999;

export type ParseResult = { ok: true; values: number[] } | { ok: false; error: string };

const toLatin = (s: string) =>
  s.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/−/g, '-');

export function parseInput(input: string): ParseResult {
  const tokens = toLatin(input).split(/[\s,،]+/).filter(Boolean);
  if (tokens.length === 0) return { ok: false, error: 'حداقل یک عدد وارد کنید.' };
  if (tokens.length > MAX_ITEMS) return { ok: false, error: 'حداکثر ۳۰ عدد وارد کنید.' };
  if (!tokens.every((t) => /^-?\d+$/.test(t)))
    return { ok: false, error: 'فقط عدد صحیح وارد کنید و با فاصله یا ویرگول جدا کنید.' };
  const values = tokens.map(Number);
  if (values.some((v) => Math.abs(v) > MAX_ABS))
    return { ok: false, error: 'هر عدد باید بین −۹۹۹ و ۹۹۹ باشد.' };
  return { ok: true, values };
}
