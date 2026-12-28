import { describe, expect, it } from 'vitest';
import { trackIds } from '../src/visualizers/smooth';

describe('دنبال کردن عضوهای هرم', () => {
  it('در جابه‌جایی شناسه همراه عدد می‌رود و عددهای تکراری دو شناسه‌ی جدا دارند', () => {
    const [a, b, c] = trackIds([[5, 3, 3], [3, 5, 3], [3, 5]]);
    expect(b![1]).toBe(a![0]);
    expect(new Set(b).size).toBe(3);
    expect(c).toEqual(b!.slice(0, 2));
  });
});
