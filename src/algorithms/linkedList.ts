import type { Op } from './parseOps';
import { recorder } from './recorder';

export type LNode = { id: string; data: string | null; next: string | null; prev: string | null };
export type ListState = {
  nodes: Record<string, LNode>;
  n: number;
  marks: [string, string][]; // [نام متغیر، شناسه‌ی گره]
  output: string[];
  failed: boolean;
  op: string;
};

export const listSpec = { insert_after: 2, delete: 1, get: 1, find: 1, size: 0, is_empty: 0 };
export const MAX_INSERTS = 12;
const REF = /^(head|get\((\d+)\)|find\(([^()\s]+)\))(?:\.(prev|next))?$/;

export function validateListOps(ops: Op[]): string | null {
  if (ops.filter((o) => o.name === 'insert_after').length > MAX_INSERTS)
    return `حداکثر ${MAX_INSERTS.toLocaleString('fa-IR')} بار insert_after مجاز است.`;
  for (const o of ops) {
    if (o.name === 'insert_after' || o.name === 'delete') {
      if (!REF.test(o.args[0]!)) return `گره‌ی «${o.args[0]}» نامعتبر است. مثل: head ، get(0) ، find(Arya) ، find(Arya).prev`;
    }
    if (o.name === 'get' && !/^\d+$/.test(o.args[0]!)) return 'برای get یک شماره‌ی صحیح نامنفی بنویسید، مثل: get 0';
  }
  return null;
}

// شماره‌ی خط‌ها مطابق کد کلاس Node و List در درس (نمایش‌داده‌شده در صفحه)
export function listSteps(ops: Op[]) {
  const s: ListState = { nodes: { head: { id: 'head', data: null, next: 'head', prev: 'head' } }, n: 0, marks: [], output: [], failed: false, op: '' };
  const { steps, push } = recorder<ListState>();
  let counter = 0;
  const label = (id: string) => (s.nodes[id]?.data ?? 'head');
  const fail = (line: number, error: string) => {
    s.failed = true;
    push(s, line, `خطا: ${error} — اجرا متوقف شد.`);
  };

  // get(ind): خط‌های ۱۴ تا ۲۰؛ اگر خطا بدهد null برمی‌گرداند
  const get = (ind: number): string | null => {
    push(s, 15, `get(${ind}): آیا ind (${ind}) ≥ size() (${s.n}) است؟`);
    if (ind >= s.n) return fail(16, 'Out of list'), null;
    let x = s.nodes.head!.next!;
    s.marks = [['x', x]];
    push(s, 17, `x = head.next؛ یعنی اولین گره (${label(x)}).`, [x]);
    for (let i = 0; i < ind; i += 1) {
      x = s.nodes[x]!.next!;
      s.marks = [['x', x]];
      push(s, 19, `x = x.next؛ حالا x برابر ${label(x)} است.`, [x]);
    }
    push(s, 20, `گره‌ی ${label(x)} برگردانده شد.`, [x]);
    return x;
  };

  // find(val): خط‌های ۳۷ تا ۴۳؛ None یعنی null
  const find = (val: string): string | null => {
    let x = s.nodes.head!.next!;
    s.marks = [['x', x]];
    push(s, 38, `x = head.next؛ جست‌وجو از اولین گره شروع شد.`, [x]);
    for (let i = 0; i < s.n; i += 1) {
      const hit = s.nodes[x]!.data === val;
      push(s, 40, `آیا x.data (${label(x)}) برابر ${val} است؟ ${hit ? 'بله' : 'خیر'}`, [x]);
      if (hit) return push(s, 41, `گره‌ی ${val} پیدا و برگردانده شد.`, [x]), x;
      x = s.nodes[x]!.next!;
      s.marks = [['x', x]];
      push(s, 42, `x = x.next؛ حالا x برابر ${label(x)} است.`, [x]);
    }
    s.marks = [];
    push(s, 43, `گرهی با مقدار ${val} نبود؛ None برگردانده شد.`);
    return null;
  };

  // تبدیل «head» ، «get(i)» و «find(v)» با پسوند اختیاری .prev یا .next به شناسه‌ی گره
  const resolve = (text: string): string | null => {
    const m = REF.exec(text)!;
    let node: string | null;
    if (m[1] === 'head') node = 'head';
    else if (m[2] !== undefined) node = get(Number(m[2]));
    else node = find(m[3]!);
    if (s.failed) return null;
    if (node === null) return fail(0, `${m[1]} مقدار None داد و None گره نیست (در پایتون AttributeError می‌دهد)`), null;
    if (m[4]) {
      node = s.nodes[node]![m[4] as 'prev' | 'next']!;
      s.marks = [['x', node]];
      push(s, 0, `.${m[4]} گرفته شد: ${label(node)}`, [node]);
    }
    return node;
  };

  push(s, 9, 'list = List(): گره‌ی head با داده‌ی None ساخته شد و next و prev آن به خودش اشاره می‌کنند.', ['head']);
  for (const { name, args } of ops) {
    s.op = args.length ? `${name}(${args.join(', ')})` : `${name}()`;
    s.marks = [];
    if (name === 'insert_after') {
      const x = resolve(args[0]!);
      if (x === null) return steps;
      const data = args[1]!;
      const y = `node-${(counter += 1)}`;
      s.nodes[y] = { id: y, data, next: null, prev: null };
      s.marks = [['x', x], ['y', y]];
      push(s, 23, `y = Node(${data}): گره‌ی جدید ساخته شد، هنوز به هیچ گرهی وصل نیست.`, [y]);
      s.n += 1;
      push(s, 24, `n یکی زیاد شد و برابر ${s.n} است.`, [y]);
      s.nodes[y]!.prev = x;
      push(s, 25, `y.prev = x؛ قبل از ${data} همان ${label(x)} است.`, [y, x]);
      s.nodes[y]!.next = s.nodes[x]!.next;
      push(s, 26, `y.next = x.next؛ بعد از ${data} همان گره‌ی بعد از ${label(x)} است.`, [y]);
      s.nodes[x]!.next = y;
      push(s, 27, `x.next = y؛ بعد از ${label(x)} حالا ${data} است.`, [x, y]);
      s.nodes[s.nodes[y]!.next!]!.prev = y;
      push(s, 28, `y.next.prev = y؛ قبل از گره‌ی بعدی حالا ${data} است.`, [y, s.nodes[y]!.next!]);
      push(s, 29, `y یعنی گره‌ی ${data} برگردانده شد.`, [y]);
    } else if (name === 'delete') {
      const x = resolve(args[0]!);
      if (x === null) return steps;
      if (x === 'head') return fail(0, 'گره‌ی head حذف‌کردنی نیست'), steps;
      const node = s.nodes[x]!;
      s.marks = [['x', x]];
      s.n -= 1;
      push(s, 32, `n یکی کم شد و برابر ${s.n} است.`, [x]);
      s.nodes[node.prev!]!.next = node.next;
      push(s, 33, `x.prev.next = x.next؛ گره‌ی قبلی مستقیم به گره‌ی بعدی وصل شد.`, [node.prev!, x]);
      s.nodes[node.next!]!.prev = node.prev;
      push(s, 34, `x.next.prev = x.prev؛ گره‌ی بعدی مستقیم به گره‌ی قبلی وصل شد.`, [node.next!, x]);
      push(s, 35, `x یعنی گره‌ی ${node.data} برگردانده شد؛ دیگر هیچ گره‌ای به آن اشاره نمی‌کند.`, [x]);
      delete s.nodes[x];
      s.marks = [];
    } else if (name === 'get') {
      const x = get(Number(args[0]));
      if (x === null) return steps;
      s.output.push(`get(${args[0]}) → ${label(x)}`);
    } else if (name === 'find') {
      const x = find(args[0]!);
      s.output.push(`find(${args[0]}) → ${x === null ? 'None' : label(x)}`);
    } else if (name === 'size') {
      s.output.push(`size() → ${s.n}`);
      push(s, 46, `تعداد عناصر لیست: ${s.n}`);
    } else {
      s.output.push(`is_empty() → ${s.n === 0 ? 'True' : 'False'}`);
      push(s, 49, `n == 0 ⇒ ${s.n === 0 ? 'True' : 'False'}`);
    }
  }
  s.op = '';
  s.marks = [];
  push(s, 0, 'همه‌ی دستورها اجرا شدند.');
  return steps;
}
