import Lesson from '../components/Lesson';
import OpsLab from '../components/OpsLab';
import { stackCode, stackLesson } from '../content/structures';
import { MAX_CAPACITY, stackSpec, stackSteps, type StackState } from '../algorithms/stack';
import StackView from '../visualizers/StackView';

const example = 'push 10, push 30, push 1.5, pop, push salam, pop, top, pop, pop, is_empty';

export default function StackPage() {
  return (
    <OpsLab<StackState>
      title="پشته" en="Stack" lesson={<Lesson lesson={stackLesson} />} code={stackCode}
      spec={stackSpec} capacity={{ min: 1, max: MAX_CAPACITY, initial: 10 }}
      help="دستورها را با ویرگول جدا کنید. دستورها: push x ، pop ، top ، size ، is_empty ، is_full"
      presets={[
        { label: 'مثال درس', ops: example, size: 10 },
        { label: 'pop از پشته‌ی خالی', ops: 'pop' },
        { label: 'پر شدن پشته (ظرفیت ۳)', ops: 'push 1, push 2, push 3, is_full, push 4', size: 3 },
      ]}
      run={(ops, size) => stackSteps(size, ops)} View={StackView}
    />
  );
}
