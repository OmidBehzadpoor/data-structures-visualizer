/** تنظیم مشترک حرکت روانِ درخت‌ها: جابه‌جایی گره‌ها و یال‌ها بین دو مرحله */
export const glide = { duration: 0.5, ease: 'easeInOut' as const };

/**
 * هرم آرایه است و عضوها فقط جای‌شان عوض می‌شود؛ برای این‌که جابه‌جایی «دیده شود»
 * به هر عدد یک شناسه می‌دهیم و آن را از مرحله‌ای به مرحله‌ی بعد دنبال می‌کنیم.
 */
export function trackIds(arrays: number[][]): number[][] {
  let next = 0;
  let prev: { v: number; id: number }[] = [];
  return arrays.map((a) => {
    const ids: (number | undefined)[] = a.map((v, i) => (prev[i]?.v === v ? prev[i]!.id : undefined));
    const used = new Set(ids);
    const free = prev.filter((p) => !used.has(p.id));
    const out = a.map((v, i) => {
      if (ids[i] !== undefined) return ids[i]!;
      const j = free.findIndex((p) => p.v === v);
      return j >= 0 ? free.splice(j, 1)[0]!.id : next++;
    });
    prev = a.map((v, i) => ({ v, id: out[i]! }));
    return out;
  });
}
