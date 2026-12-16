import Lesson from '../components/Lesson';
import OpsLab from '../components/OpsLab';
import { listApi, listCode, listLesson } from '../content/structures';
import { listSpec, listSteps, validateListOps, type ListState } from '../algorithms/linkedList';
import LinkedListView from '../visualizers/LinkedListView';

const example = 'insert_after head milad, insert_after get(0) Arya, insert_after find(Arya).prev jabbar, delete find(jabbar), size';

export default function LinkedListPage() {
  return (
    <OpsLab<ListState>
      title="آرایه و لیست پیوندی" en="Array and Linked List" lesson={<Lesson lesson={listLesson} extra={listApi} />} code={listCode}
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
  );
}
