import { describe, expect, it } from 'vitest';
import { bracketSteps, parseExpression } from '../src/algorithms/brackets';
import { listSteps, listSpec, validateListOps } from '../src/algorithms/linkedList';
import { parseOps, type Op } from '../src/algorithms/parseOps';
import { queueSpec, queueSteps } from '../src/algorithms/queue';
import { stackSpec, stackSteps } from '../src/algorithms/stack';
import { listCode, queueCode, stackCode } from '../src/content/structureCode';

const ops = (text: string, spec: Record<string, number>): Op[] => {
  const r = parseOps(text, spec);
  if (!r.ok) throw new Error(r.error);
  return r.ops;
};
const line = (code: string, n: number) => code.split('\n')[n - 1]!.trim();

describe('parseOps', () => {
  it('ورودی خالی، نامعتبر و بیش از حد', () => {
    expect(parseOps('  ', stackSpec).ok).toBe(false);
    expect(parseOps('jump 3', stackSpec).ok).toBe(false);
    expect(parseOps('push', stackSpec).ok).toBe(false);
    expect(parseOps('pop 3', stackSpec).ok).toBe(false);
    expect(parseOps(Array(41).fill('pop').join(','), stackSpec).ok).toBe(false);
    expect(parseOps('push 1234567890123456789012345', stackSpec).ok).toBe(false);
  });
  it('جداکننده‌ها و پرانتز خالی', () => {
    expect(ops('push 1، pop();size\nis_empty', stackSpec).map((o) => o.name)).toEqual(['push', 'pop', 'size', 'is_empty']);
    expect(ops('push "salam"', stackSpec)[0]!.args).toEqual(['salam']);
  });
});

describe('پشته', () => {
  const example = 'push 10, push 30, push 1.5, pop, push salam, pop, top, pop, pop, is_empty';
  it('مثال درس', () => {
    const last = stackSteps(10, ops(example, stackSpec)).at(-1)!.state;
    expect(last.output).toEqual(['pop() → 1.5', 'pop() → salam', 'top() → 30', 'pop() → 30', 'pop() → 10', 'is_empty() → True']);
    expect(last.num).toBe(0);
    expect(last.failed).toBe(false);
  });
  it('پشته‌ی خالی و پر', () => {
    const empty = stackSteps(3, ops('pop, push 1', stackSpec)).at(-1)!;
    expect(empty.state.failed).toBe(true);
    expect(empty.message).toContain('Stack empty');
    const full = stackSteps(1, ops('push 1, push 2', stackSpec)).at(-1)!;
    expect(full.message).toContain('Stack overflow');
    expect(stackSteps(2, ops('is_full, is_empty, size', stackSpec)).at(-1)!.state.output).toEqual(['is_full() → False', 'is_empty() → True', 'size() → 0']);
  });
  it('هر مرحله کپی مستقل است و خط کد درست است', () => {
    const steps = stackSteps(3, ops('push 5, pop, push 6, top', stackSpec));
    expect(steps[1]!.state).not.toBe(steps[2]!.state);
    const text = (l: number) => line(stackCode, l);
    for (const st of steps.filter((x) => x.codeLine > 0)) expect(text(st.codeLine).length).toBeGreaterThan(0);
    expect(text(steps.find((x) => x.message.includes('num یکی زیاد'))!.codeLine)).toBe('self.num += 1');
    expect(text(steps.find((x) => x.message.includes('بدون حذف'))!.codeLine)).toBe('return self.S[self.num-1]');
  });
});

describe('صف', () => {
  it('ترتیب FIFO و حلقوی بودن', () => {
    const last = queueSteps(3, ops('enqueue a, enqueue b, enqueue c, dequeue, enqueue d, front, size, is_full', queueSpec)).at(-1)!.state;
    expect(last.cells).toEqual(['d', 'b', 'c']);
    expect(last.first).toBe(1);
    expect(last.output).toEqual(['dequeue() → a', 'front() → b', 'size() → 3', 'is_full() → True']);
  });
  it('خطاها', () => {
    expect(queueSteps(2, ops('dequeue', queueSpec)).at(-1)!.message).toContain('Queue empty');
    expect(queueSteps(1, ops('enqueue 1, enqueue 2', queueSpec)).at(-1)!.message).toContain('Queue overflow');
    expect(queueSteps(2, ops('front', queueSpec)).at(-1)!.state.failed).toBe(true);
  });
  it('خط کد درست است', () => {
    const steps = queueSteps(3, ops('enqueue 1, enqueue 2, dequeue, front, is_empty, size, is_full', queueSpec));
    const hits = new Set(steps.map((x) => line(queueCode, x.codeLine || 1)));
    for (const expected of ['self.Q[(self.num + self.first) % self.max_size] = item', 'self.first = (self.first + 1) % self.max_size', 'return self.num == 0', 'return self.num', 'return self.num >= self.max_size'])
      expect(hits.has(expected)).toBe(true);
  });
});

describe('لیست پیوندی', () => {
  const example = 'insert_after head milad, insert_after get(0) Arya, insert_after find(Arya).prev jabbar, delete find(jabbar), size';
  const order = (state: ReturnType<typeof listSteps>[number]['state']) => {
    const out: string[] = [];
    for (let id = state.nodes.head!.next!; id !== 'head'; id = state.nodes[id]!.next!) out.push(state.nodes[id]!.data!);
    return out;
  };
  it('مثال درس', () => {
    const steps = listSteps(ops(example, listSpec));
    const mid = steps.find((s) => s.message.includes('جدید') === false && s.state.n === 3 && s.codeLine === 29 && s.message.includes('jabbar'))!;
    expect(order(mid.state)).toEqual(['milad', 'jabbar', 'Arya']);
    const last = steps.at(-1)!.state;
    expect(order(last)).toEqual(['milad', 'Arya']);
    expect(last.output).toEqual(['size() → 2']);
    expect(Object.keys(last.nodes)).toHaveLength(3);
  });
  it('لیست خالی و find ناموفق', () => {
    const empty = listSteps(ops('size, is_empty, find x', listSpec)).at(-1)!.state;
    expect(empty.output).toEqual(['size() → 0', 'is_empty() → True', 'find(x) → None']);
    expect(listSteps(ops('get 0', listSpec)).at(-1)!.message).toContain('Out of list');
    expect(listSteps(ops('delete find(x)', listSpec)).at(-1)!.state.failed).toBe(true);
  });
  it('گره‌ی جدید قبل از وصل‌شدن آزاد است', () => {
    const steps = listSteps(ops('insert_after head a', listSpec));
    const created = steps.find((s) => s.codeLine === 23)!;
    expect(created.state.nodes['node-1']!.next).toBeNull();
    expect(line(listCode, 23)).toBe('y = Node(data)');
  });
  it('اعتبارسنجی', () => {
    expect(validateListOps(ops('insert_after foo a', listSpec))).not.toBeNull();
    expect(validateListOps(ops('get x', listSpec))).not.toBeNull();
    expect(validateListOps(ops(Array(13).fill('insert_after head a').join(','), listSpec))).not.toBeNull();
    expect(validateListOps(ops(example, listSpec))).toBeNull();
    expect(listSteps(ops('delete head', listSpec)).at(-1)!.state.failed).toBe(true);
  });
  it('خط کد درست است', () => {
    const steps = listSteps(ops(example, listSpec));
    const expected: Record<number, string> = {
      27: 'x.next = y', 28: 'y.next.prev = y', 33: 'x.prev.next = x.next', 34: 'x.next.prev = x.prev', 40: 'if x.data == val :', 46: 'return self.n',
    };
    for (const [n, text] of Object.entries(expected)) {
      expect(steps.some((s) => s.codeLine === Number(n))).toBe(true);
      expect(line(listCode, Number(n))).toBe(text);
    }
  });
});

describe('تطبیق پرانتزها', () => {
  const verdict = (e: string) => bracketSteps(e).at(-1)!.state.status;
  it('نمونه‌های تمرین درس', () => {
    expect(verdict('( )(( )){([( )])}'.replace(/ /g, ''))).toBe('ok');
    expect(verdict(')(( )){([( )])}'.replace(/ /g, ''))).toBe('error');
    expect(verdict('({[ ])}'.replace(/ /g, ''))).toBe('error');
    expect(verdict('(')).toBe('error');
  });
  it('مثال درس و حالت‌های مرزی', () => {
    const s = bracketSteps('(((a+b)*c+d-e)/(f+g)-(h+j)*(k-l))/(m-n)').at(-1)!.state;
    expect(s.status).toBe('ok');
    expect(s.pairs).toHaveLength(7);
    expect(verdict('abc')).toBe('ok');
    expect(verdict('')).toBe('ok');
    expect(parseExpression('   ').ok).toBe(false);
    expect(parseExpression('('.repeat(81)).ok).toBe(false);
  });
});
