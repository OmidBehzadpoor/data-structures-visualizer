import { avlKeys, bTreeKeys, type AvlTree, type BTree, type TreeKind } from '../algorithms/balancedTrees';

type ViewNode = { id: string; keys: number[]; height?: number; children: ViewNode[] };
type PlacedNode = ViewNode & { x: number; y: number; width: number };
const NODE_GAP = 28;
const LEVEL_GAP = 88;
const SIDE_PAD = 32;

function normalizeAvl(node: AvlTree): ViewNode | null {
  return node ? {
    id: String(node.id), keys: [node.key], height: node.height,
    children: [node.left, node.right].filter(Boolean).map((child) => normalizeAvl(child)!) as ViewNode[],
  } : null;
}

function normalizeBTree(node: BTree, path = 'root'): ViewNode | null {
  return node ? {
    id: path, keys: node.keys,
    children: node.children.map((child, index) => normalizeBTree(child, `${path}-${index}`)!),
  } : null;
}

function nodeWidth(node: ViewNode): number {
  const own = Math.max(54, node.keys.length * 38 + 16);
  return node.children.length ? Math.max(own, node.children.reduce((sum, child) => sum + nodeWidth(child), 0) + NODE_GAP * (node.children.length - 1)) : own;
}

function place(node: ViewNode, left: number, depth: number, out: PlacedNode[]): number {
  const width = nodeWidth(node);
  const own = Math.max(54, node.keys.length * 38 + 16);
  const x = left + width / 2;
  const y = 40 + depth * LEVEL_GAP;
  out.push({ ...node, x, y, width: own });
  if (node.children.length) {
    const childrenWidth = node.children.reduce((sum, child) => sum + nodeWidth(child), 0) + NODE_GAP * (node.children.length - 1);
    let childLeft = left + (width - childrenWidth) / 2;
    for (const child of node.children) {
      childLeft += place(child, childLeft, depth + 1, out);
      childLeft += NODE_GAP;
    }
  }
  return width;
}

export default function BalancedTreeView({ kind, tree, highlight }: { kind: TreeKind; tree: AvlTree | BTree; highlight?: number }) {
  const root = kind === 'avl' ? normalizeAvl(tree as AvlTree) : normalizeBTree(tree as BTree);
  const nodes: PlacedNode[] = [];
  const width = root ? nodeWidth(root) + SIDE_PAD * 2 : 320;
  if (root) place(root, SIDE_PAD, 0, nodes);
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const edges = nodes.flatMap((parent) => parent.children.map((child) => [parent, byId.get(child.id)!] as const));
  const height = Math.max(144, (root ? Math.max(...nodes.map((node) => node.y)) + 70 : 0));
  const keys = kind === 'avl' ? avlKeys(tree as AvlTree) : bTreeKeys(tree as BTree);
  return (
    <div className="space-y-2">
      <svg style={{ direction: 'ltr' }} viewBox={`0 0 ${width} ${height}`} className="stage mx-auto max-h-[70vh] w-full rounded-2xl"
        role="img" aria-label={`${kind === 'avl' ? 'درخت AVL' : 'درخت B'} با کلیدهای ${keys.join('، ') || 'خالی'}`}>
        {edges.map(([parent, child]) => <line key={`${parent.id}-${child.id}`} x1={parent.x} y1={parent.y + 22} x2={child.x} y2={child.y - 22} className="stroke-st-edge" strokeWidth="2" />)}
        {nodes.map((node) => {
          const x = node.x - node.width / 2;
          const y = node.y - 21;
          return (
            <g key={node.id}>
              <rect x={x} y={y} width={node.width} height="42" rx="12" fill={highlight !== undefined && node.keys.includes(highlight) ? '#ffc247' : '#6f86ff'} stroke="#fff" strokeWidth="1.5" />
              {node.keys.map((key, index) => (
                <g key={key}>
                  {index > 0 && <line x1={x + 8 + index * 38} y1={y + 5} x2={x + 8 + index * 38} y2={y + 37} stroke="#ffffff99" />}
                  <text x={x + 8 + index * 38 + 19} y={node.y + 5} textAnchor="middle" fill="#0d1436" fontWeight="bold" fontSize={String(key).length > 3 ? 12 : 14}>{key}</text>
                </g>
              ))}
              {kind === 'avl' && node.height !== undefined && <text x={x + node.width - 3} y={y - 5} textAnchor="end" className="fill-st1" fontSize="11">h={node.height}</text>}
            </g>
          );
        })}
        {!root && <text x={width / 2} y={height / 2} textAnchor="middle" className="fill-st3" fontSize="16">درخت خالی است</text>}
      </svg>
      <p className="text-center text-xs text-muted">
        {kind === 'avl' ? 'h ارتفاع گره است؛ فاصله‌ی ارتفاع دو زیر‌درخت هر گره حداکثر ۱ است.' : 'هر گره حداکثر ۳ کلید دارد و کلیدها در هر گره مرتب‌اند.'}
      </p>
      <p className="text-center text-sm" aria-label="کلیدهای مرتب‌شده">{keys.join(' ، ') || '—'}</p>
    </div>
  );
}
