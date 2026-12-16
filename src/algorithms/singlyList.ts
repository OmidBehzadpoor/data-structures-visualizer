import type { Op } from './parseOps';
import { recorder } from './recorder';

export type SNode = { id: string; data: string; next: string | null };
export type SListState = {
  nodes: Record<string, SNode>;
  head: string | null; // اشاره‌گر Head به اولین گره؛ null یعنی NULL
  n: number;
  marks: [string, string][];
  output: string[];
  failed: boolean;
  op: string;
};

export const singlyCode = `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

class List:
    def __init__(self):
        self.head = None
        self.n = 0

    # x = None یعنی اول لیست (بعد از head)
    def insert_after(self, x, data):
        y = Node(data)
        self.n += 1
        if x is None:
            y.next = self.head
            self.head = y
        else:
            y.next = x.next
            x.next = y
        return y

    def delete(self, x):
        self.n -= 1
        if self.head is x:
            self.head = x.next
        else:
            p = self.head
            while p.next is not x:
                p = p.next
            p.next = x.next
        return x

    def get(self, ind):
        if ind >= self.size():
            raise Exception("Out of list")
        x = self.head
        for i in range(ind):
            x = x.next
        return x

    def find(self, val):
        x = self.head
        while x is not None:
            if x.data == val:
                return x
            x = x.next
        return None

    def size(self):
        return self.n

    def is_empty(self):
        return self.n == 0`;

const lines = singlyCode.split('\n');
const L = (text: string, from = 0) => lines.findIndex((l, i) => i >= from && l.includes(text)) + 1;
const REF = /^(head|get\((\d+)\)|find\(([^()\s]+)\))(?:\.next)?$/;
export const MAX_SINGLY_INSERTS = 12;

export function validateSinglyOps(ops: Op[]): string | null {
  if (ops.filter((o) => o.name === 'insert_after').length > MAX_SINGLY_INSERTS)
    return `حداکثر ${MAX_SINGLY_INSERTS.toLocaleString('fa-IR')} بار insert_after مجاز است.`;
  for (const o of ops) {
    if ((o.name === 'insert_after' || o.name === 'delete') && !REF.test(o.args[0]!))
      return `گره‌ی «${o.args[0]}» نامعتبر است. مثل: head ، get(0) ، find(Arya) ، find(Arya).next (لیست ساده prev ندارد)`;
    if (o.name === 'get' && !/^\d+$/.test(o.args[0]!)) return 'برای get یک شماره‌ی صحیح نامنفی بنویسید، مثل: get 0';
  }
  return null;
}

export function singlyListSteps(ops: Op[]) {
  const s: SListState = { nodes: {}, head: null, n: 0, marks: [], output: [], failed: false, op: '' };
  const { steps, push } = recorder<SListState>();
  let counter = 0;
  const label = (id: string | null) => (id === null ? 'NULL' : s.nodes[id]!.data);
  const fail = (line: number, error: string) => { s.failed = true; push(s, line, `خطا: ${error} — اجرا متوقف شد.`); };

  const get = (ind: number): string | null => {
    push(s, L('if ind >= self.size()'), `get(${ind}): آیا ind (${ind}) ≥ size() (${s.n}) است؟`);
    if (ind >= s.n) return fail(L('raise Exception'), 'Out of list'), null;
    let x = s.head!;
    s.marks = [['x', x]];
    push(s, L('x = self.head', L('def get')), `x = head؛ یعنی اولین گره (${label(x)}).`, [x]);
    for (let i = 0; i < ind; i += 1) {
      x = s.nodes[x]!.next!;
      s.marks = [['x', x]];
      push(s, L('x = x.next', L('def get')), `x = x.next؛ حالا x برابر ${label(x)} است.`, [x]);
    }
    push(s, L('return x', L('def get')), `گره‌ی ${label(x)} برگردانده شد.`, [x]);
    return x;
  };

  const find = (val: string): string | null => {
    let x = s.head;
    s.marks = x ? [['x', x]] : [];
    push(s, L('x = self.head', L('def find')), x ? `x = head؛ جست‌وجو از اولین گره شروع شد.` : 'x = head؛ لیست خالی است و x برابر NULL است.', x ? [x] : []);
    while (x !== null) {
      const hit = s.nodes[x]!.data === val;
      push(s, L('if x.data == val'), `آیا x.data (${label(x)}) برابر ${val} است؟ ${hit ? 'بله' : 'خیر'}`, [x]);
      if (hit) return push(s, L('return x', L('def find')), `گره‌ی ${val} پیدا و برگردانده شد.`, [x]), x;
      x = s.nodes[x]!.next;
      s.marks = x ? [['x', x]] : [];
      push(s, L('x = x.next', L('def find')), x ? `x = x.next؛ حالا x برابر ${label(x)} است.` : 'x = x.next؛ به انتهای لیست (NULL) رسیدیم.', x ? [x] : []);
    }
    push(s, L('return None'), `گرهی با مقدار ${val} نبود؛ None برگردانده شد.`);
    return null;
  };

  // head → null (اول لیست)؛ get(i) و find(v) با پسوند اختیاری .next
  const resolve = (text: string): string | null | 'front' => {
    const m = REF.exec(text)!;
    let node: string | null | 'front';
    if (m[1] === 'head') node = 'front';
    else if (m[2] !== undefined) node = get(Number(m[2]));
    else node = find(m[3]!);
    if (s.failed) return null;
    if (node === null) return fail(0, `${m[1]} مقدار None داد و None گره نیست (در پایتون AttributeError می‌دهد)`), null;
    if (text.endsWith('.next')) {
      if (node === 'front') return fail(0, 'head گره نیست و next ندارد'), null;
      const nx = s.nodes[node]!.next;
      if (nx === null) return fail(0, 'next این گره NULL است و None گره نیست'), null;
      node = nx;
      s.marks = [['x', node]];
      push(s, 0, `.next گرفته شد: ${label(node)}`, [node]);
    }
    return node;
  };

  push(s, L('self.head = None'), 'list = List(): لیست خالی است؛ Head برابر NULL و n برابر ۰ است.');
  for (const { name, args } of ops) {
    s.op = args.length ? `${name}(${args.join(', ')})` : `${name}()`;
    s.marks = [];
    if (name === 'insert_after') {
      const x = resolve(args[0]!);
      if (x === null) return steps;
      const data = args[1]!;
      const y = `node-${(counter += 1)}`;
      s.nodes[y] = { id: y, data, next: null };
      s.marks = [['y', y], ...(x === 'front' ? [] : [['x', x] as [string, string]])];
      push(s, L('y = Node(data)'), `y = Node(${data}): گره‌ی جدید ساخته شد، هنوز به لیست وصل نیست.`, [y]);
      s.n += 1;
      push(s, L('self.n += 1', L('def insert_after')), `n یکی زیاد شد و برابر ${s.n} است.`, [y]);
      if (x === 'front') {
        push(s, L('if x is None'), 'x برابر None است: گره‌ی جدید باید اول لیست قرار بگیرد.', [y]);
        s.nodes[y]!.next = s.head;
        push(s, L('y.next = self.head'), `y.next = head؛ بعد از ${data} همان گره‌ی اول قبلی (${label(s.head)}) است.`, [y]);
        s.head = y;
        push(s, L('self.head = y'), `head = y؛ حالا Head به ${data} اشاره می‌کند.`, [y]);
      } else {
        push(s, L('if x is None'), `x برابر None نیست؛ گره‌ی جدید بعد از ${label(x)} درج می‌شود.`, [y, x]);
        s.nodes[y]!.next = s.nodes[x]!.next;
        push(s, L('y.next = x.next'), `y.next = x.next؛ بعد از ${data} همان گره‌ی بعد از ${label(x)} (${label(s.nodes[y]!.next)}) است.`, [y]);
        s.nodes[x]!.next = y;
        push(s, L('x.next = y'), `x.next = y؛ بعد از ${label(x)} حالا ${data} است.`, [x, y]);
      }
      push(s, L('return y', L('def insert_after')), `y یعنی گره‌ی ${data} برگردانده شد.`, [y]);
    } else if (name === 'delete') {
      const x = resolve(args[0]!);
      if (x === null) return steps;
      if (x === 'front') return fail(0, 'head گره نیست و حذف‌کردنی نیست'), steps;
      s.marks = [['x', x]];
      s.n -= 1;
      push(s, L('self.n -= 1'), `n یکی کم شد و برابر ${s.n} است.`, [x]);
      if (s.head === x) {
        push(s, L('if self.head is x'), `x همان گره‌ی اول است.`, [x]);
        s.head = s.nodes[x]!.next;
        push(s, L('self.head = x.next'), `head = x.next؛ Head حالا به ${label(s.head)} اشاره می‌کند.`, [x]);
      } else {
        push(s, L('if self.head is x'), 'x گره‌ی اول نیست؛ باید گره‌ی قبل از آن را پیدا کنیم (لیست ساده prev ندارد).', [x]);
        let p = s.head!;
        s.marks = [['x', x], ['p', p]];
        push(s, L('p = self.head'), `p = head؛ جست‌وجوی گره‌ی قبل از ${label(x)} شروع شد.`, [p, x]);
        while (s.nodes[p]!.next !== x) {
          push(s, L('while p.next is not x'), `p.next (${label(s.nodes[p]!.next)}) همان x نیست.`, [p]);
          p = s.nodes[p]!.next!;
          s.marks = [['x', x], ['p', p]];
          push(s, L('p = p.next'), `p = p.next؛ حالا p برابر ${label(p)} است.`, [p, x]);
        }
        push(s, L('while p.next is not x'), `p.next همان x است؛ حلقه تمام شد.`, [p, x]);
        s.nodes[p]!.next = s.nodes[x]!.next;
        push(s, L('p.next = x.next'), `p.next = x.next؛ ${label(p)} مستقیم به ${label(s.nodes[x]!.next)} وصل شد.`, [p, x]);
      }
      push(s, L('return x', L('def delete')), `x یعنی گره‌ی ${label(x)} برگردانده شد؛ دیگر هیچ گره‌ای به آن اشاره نمی‌کند.`, [x]);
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
      push(s, L('return self.n'), `تعداد عناصر لیست: ${s.n}`);
    } else {
      s.output.push(`is_empty() → ${s.n === 0 ? 'True' : 'False'}`);
      push(s, L('return self.n == 0'), `n == 0 ⇒ ${s.n === 0 ? 'True' : 'False'}`);
    }
  }
  s.op = '';
  s.marks = [];
  push(s, 0, 'همه‌ی دستورها اجرا شدند.');
  return steps;
}
