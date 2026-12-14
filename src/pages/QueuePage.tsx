import Lesson from '../components/Lesson';
import OpsLab from '../components/OpsLab';
import { queueCode, queueLesson, dequeOperations } from '../content/structures';
import { queueSpec, queueSteps, type QueueState } from '../algorithms/queue';
import { MAX_CAPACITY } from '../algorithms/stack';
import QueueView from '../visualizers/QueueView';

export default function QueuePage() {
  return (
    <OpsLab<QueueState>
      title="صف" en="Queue" lesson={<Lesson lesson={queueLesson} extra={dequeOperations} />} code={queueCode}
      spec={queueSpec} capacity={{ min: 1, max: MAX_CAPACITY, initial: 5 }}
      help="دستورها را با ویرگول جدا کنید. دستورها: enqueue x ، dequeue ، front ، is_empty ، size ، is_full"
      presets={[
        { label: 'صف نوبت', ops: 'enqueue S, enqueue A, enqueue M, front, dequeue, dequeue, dequeue, is_empty', size: 5 },
        { label: 'نگاه حلقوی (ظرفیت ۳)', ops: 'enqueue 1, enqueue 2, enqueue 3, dequeue, enqueue 4, is_full', size: 3 },
        { label: 'dequeue از صف خالی', ops: 'dequeue' },
      ]}
      run={(ops, size) => queueSteps(size, ops)} View={QueueView}
    />
  );
}
