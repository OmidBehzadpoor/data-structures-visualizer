import { useState } from 'react';
import Lesson from '../components/Lesson';
import OpsLab from '../components/OpsLab';
import { listApi, listCode, listLesson } from '../content/structures';
import { listSpec, listSteps, validateListOps, type ListState } from '../algorithms/linkedList';
import { singlyCode, singlyListSteps, validateSinglyOps, type SListState } from '../algorithms/singlyList';
import LinkedListView from '../visualizers/LinkedListView';
import SinglyListView from '../visualizers/SinglyListView';

const example = 'insert_after head milad, insert_after get(0) Arya, insert_after find(Arya).prev jabbar, delete find(jabbar), size';
const singlyExample = 'insert_after head c, insert_after head b, insert_after head a, insert_after get(0) x, get 1, find c, delete find(x)';

const kinds = [
  ['circular', 'حلقوی دوطرفه (Circular Doubly)', 'هر گره هم next و هم prev دارد و آخرین گره دوباره به head برمی‌گردد؛ پیاده‌سازی درس.'],
  ['singly', 'ساده (Singly Linked List)', 'هر گره فقط next دارد؛ Head به اولین گره اشاره می‌کند و آخرین گره به NULL.'],
] as const;

export default function LinkedListPage() {
  const [kind, setKind] = useState<(typeof kinds)[number][0]>('circular');
  const picker = (
    <section className="space-y-2 rounded-3xl border border-line bg-panel p-4">
      <div role="group" aria-label="نوع لیست پیوندی" className="flex flex-wrap gap-2">
        {kinds.map(([k, label]) => (
          <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)}
            className={`rounded-full border border-line px-4 py-1.5 ${kind === k ? 'bg-brand font-bold text-bg' : 'hover:bg-soft'}`}>{label}</button>
        ))}
      </div>
      <p className="text-sm text-muted">{kinds.find(([k]) => k === kind)![2]}</p>
    </section>
  );
  return (
    <div className="space-y-5">
      {kind === 'circular' ? (
        <OpsLab<ListState>
          key="circular"
          title="آرایه و لیست پیوندی" en="Array and Linked List" lesson={<Lesson lesson={listLesson} extra={listApi} />} code={listCode} above={picker}
          spec={listSpec} validate={validateListOps}
          help="دستورها: insert_after گره مقدار ، delete گره ، get شماره ، find مقدار ، size ، is_empty — «گره» می‌تواند head ، get(0) ، find(Arya) یا با پسوند .prev و .next باشد، مثل find(Arya).prev"
          presets={[
            { label: 'مثال درس', ops: example },
            { label: 'درج پشت‌سرهم', ops: 'insert_after head c, insert_after head b, insert_after head a, get 1, find c' },
            { label: 'find ناموفق', ops: 'insert_after head a, find b' },
          ]}
          nodeLabels={(s) => {
            const out: string[] = [];
            for (let id = s.nodes.head!.next; id && id !== 'head' && out.length <= s.n; id = s.nodes[id]!.next) out.push(s.nodes[id]!.data ?? '');
            return out;
          }}
          run={(ops) => listSteps(ops)} View={LinkedListView}
        />
      ) : (
        <OpsLab<SListState>
          key="singly"
          title="آرایه و لیست پیوندی" en="Array and Linked List" lesson={<Lesson lesson={listLesson} extra={listApi} />} code={singlyCode} above={picker}
          spec={listSpec} validate={validateSinglyOps}
          help="دستورها مثل لیست حلقوی‌اند، فقط «گره» می‌تواند head (اول لیست) ، get(0) ، find(Arya) یا با پسوند .next باشد؛ .prev ندارد"
          presets={[
            { label: 'درج پشت‌سرهم', ops: singlyExample },
            { label: 'حذف از اول', ops: 'insert_after head b, insert_after head a, delete get(0), size' },
            { label: 'find ناموفق', ops: 'insert_after head a, find b' },
          ]}
          nodeLabels={(s) => {
            const out: string[] = [];
            for (let id = s.head; id && out.length <= s.n; id = s.nodes[id]!.next) out.push(s.nodes[id]!.data);
            return out;
          }}
          run={(ops) => singlyListSteps(ops)} View={SinglyListView}
        />
      )}
    </div>
  );
}
