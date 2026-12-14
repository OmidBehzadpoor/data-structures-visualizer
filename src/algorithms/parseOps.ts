export const MAX_OPS = 40;
export const MAX_ARG = 24;

export type Op = { name: string; args: string[] };
export type OpsResult = { ok: true; ops: Op[] } | { ok: false; error: string };

// spec: نام دستور ← تعداد آرگومان
export function parseOps(input: string, spec: Record<string, number>): OpsResult {
  const parts = input.split(/[,،;\n]+/).map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) return { ok: false, error: 'حداقل یک دستور وارد کنید.' };
  if (parts.length > MAX_OPS) return { ok: false, error: `حداکثر ${MAX_OPS.toLocaleString('fa-IR')} دستور وارد کنید.` };
  const ops: Op[] = [];
  for (const part of parts) {
    const [rawName = '', ...rest] = part.split(/\s+/);
    const name = rawName.replace(/\(\)$/, '').toLowerCase();
    const allowed = Object.keys(spec).join('، ');
    if (!(name in spec)) return { ok: false, error: `دستور «${rawName}» شناخته نشد. دستورهای مجاز: ${allowed}` };
    const args = rest.map((a) => a.replace(/^["“”']+|["“”']+$/g, ''));
    if (args.length !== spec[name]) {
      const need = spec[name]!;
      return { ok: false, error: `دستور «${name}» باید ${need.toLocaleString('fa-IR')} مقدار داشته باشد، مثل: ${name}${need ? ' x' : ''}` };
    }
    if (args.some((a) => a.length === 0 || a.length > MAX_ARG))
      return { ok: false, error: `هر مقدار باید بین ۱ تا ${MAX_ARG.toLocaleString('fa-IR')} نویسه باشد.` };
    ops.push({ name, args });
  }
  return { ok: true, ops };
}
