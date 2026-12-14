import type { Mode } from '../algorithms/search';
import type { Pos } from '../visualizers/Network';

const code = (m: Mode) => {
  const [box, put, take] = m === 'bfs' ? ['queue', 'Enqueue', 'Dequeue'] : ['stack', 'Push', 'Pop'];
  return `found = false
${box}.${put}(startVertex)
DO
  ${box}.${take}(vertex)
  IF vertex == endVertex
    found = true
  ELSE
    “mark” vertex
    ${put} adjacent, not “marked”, vertices onto ${box}
WHILE !${box}.IsEmpty() AND !found
IF(!found)
  Write "Path does not exist"`;
};
type Lesson = { title: string; text: string[]; edges: string; start: string; pos: Pos; code?: (m: Mode) => string; quiz?: [string, string] };

// درخت مثال دارای دو گره با برچسب Z است؛ Z' شناسه‌ی دومی است.
const treeEdges = "C-A C-G C-X C-Z A-W A-Q W-L X-P X-O P-K P-B P-Z' K-M K-R Z-U";

export const lessons: Record<'tree' | 'graph', Lesson> = {
  tree: {
    title: 'درخت (Tree)',
    text: [
      'درخت آزاد (Free Tree) گرافی همبند و بدون دور است. بین هر دو رأس آن دقیقاً یک مسیر وجود دارد و درختی با n رأس، n−1 یال دارد.',
      'در درخت ریشه‌دار (Rooted Tree) یک رأس ریشه است و بقیه‌ی گره‌ها به زیردرخت‌هایی مجزا تقسیم می‌شوند.',
      'درجه‌ی گره (Degree) تعداد زیردرخت‌های آن است. برگ (Leaf) گرهی با درجه‌ی صفر و هم‌زادها (Siblings) فرزندان یک گره‌اند.',
      'عمق (Depth) فاصله‌ی گره تا ریشه و ارتفاع (Height) فاصله‌ی آن تا دورترین برگ است. جنگل (Forest) مجموعه‌ای از درخت‌های مجزاست.',
      'در پیمایش هر گره یک بار ملاقات می‌شود: سطحی (BFS) به کمک صف (Queue) و عمقی (DFS) به کمک پشته (Stack).',
    ],
    edges: treeEdges, start: 'C',
    pos: { C: [315, 35], A: [165, 105], G: [265, 105], X: [390, 105], Z: [500, 105], W: [80, 180], Q: [180, 180], P: [340, 180], O: [440, 180], U: [545, 180], L: [55, 260], K: [260, 260], B: [345, 260], "Z'": [430, 260], M: [225, 345], R: [305, 345] },
  },
  graph: {
    title: 'گراف (Graph)',
    text: [
      'گراف G=(V,E) شامل مجموعه‌ی متناهی و ناتهی رأس‌ها (Vertices) و مجموعه‌ی یال‌ها (Edges) است. یال در گراف بدون جهت (Undirected) ترتیب ندارد و در گراف جهت‌دار (Directed) دارد.',
      'مسیر (Path) دنباله‌ای از رأس‌هاست و طول آن تعداد یال‌هاست. در گراف کامل (Complete) هر رأس به همه وصل است: V(V−1)/2 یال بدون جهت و V(V−1) یال جهت‌دار.',
      'ماتریس مجاورت (Adjacency Matrix) حافظه‌ی O(V²) می‌خواهد و برای گراف متراکم مناسب است؛ لیست مجاورت (Adjacency List) حافظه‌ی O(V+E) دارد و برای گراف خلوت مناسب است.',
      'جستجوی عمقی (DFS) تا حد ممکن در یک مسیر پیش می‌رود؛ جستجوی سطحی (BFS) پیش از رفتن به عمق بیشتر، همه‌ی مسیرهای هم‌عمق را بررسی می‌کند.',
    ],
    edges: 'a-b a-c b-d c-d b-e d-e e-f e-g e-h g-h', start: 'a',
    pos: { a: [80, 100], b: [220, 100], c: [80, 300], d: [220, 300], e: [380, 200], f: [380, 80], g: [520, 100], h: [520, 300] },
    code,
    quiz: ['تمرین: ترتیب DFS و BFS این مثال را از رأس a حدس بزنید (نمایش جواب)', 'DFS: a b d c e f g h | BFS: a b c d e f g h'],
  },
};
