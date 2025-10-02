/**
 * Tree Layout and Positioning Algorithm
 * Implements tidy tree layout with anti-overlap logic and smooth transitions
 */

import { AvlNode, LayoutConfig } from "./avl.types";

// Default layout configuration
export const DEFAULT_LAYOUT_CONFIG: LayoutConfig = {
  nodeRadius: 25,
  horizontalSpacing: 60,
  verticalSpacing: 80,
  minNodeDistance: 50,
  canvasWidth: 1200,
  canvasHeight: 800,
  padding: 50,
};

// Node with layout information
interface LayoutNode extends AvlNode {
  x: number;
  y: number;
  mod: number; // Modifier for positioning
  thread?: LayoutNode; // Thread for tree traversal
  ancestor: LayoutNode; // Ancestor for conflict resolution
  change: number; // Change value for spacing
  shift: number; // Shift value for positioning
  number: number; // Child number
}

// Convert AVL node to layout node
function toLayoutNode(
  node: AvlNode | null,
  parent?: LayoutNode
): LayoutNode | null {
  if (!node) return null;

  const layoutNode: LayoutNode = {
    ...node,
    x: 0,
    y: 0,
    mod: 0,
    ancestor: null as any, // Will be set later
    change: 0,
    shift: 0,
    number: 0,
  };

  layoutNode.ancestor = layoutNode;

  if (node.left) {
    layoutNode.left = toLayoutNode(node.left, layoutNode);
    if (layoutNode.left) {
      layoutNode.left.number = 0;
    }
  }

  if (node.right) {
    layoutNode.right = toLayoutNode(node.right, layoutNode);
    if (layoutNode.right) {
      layoutNode.right.number = 1;
    }
  }

  return layoutNode;
}

// Get the leftmost node at a given level
function getLeftmost(
  node: LayoutNode,
  level: number,
  depth: number
): LayoutNode | null {
  if (level >= depth) return node;
  if (!node.left && !node.right) return null;

  const leftResult = node.left
    ? getLeftmost(node.left, level + 1, depth)
    : null;
  if (leftResult) return leftResult;

  return node.right ? getLeftmost(node.right, level + 1, depth) : null;
}

// Get the rightmost node at a given level
function getRightmost(
  node: LayoutNode,
  level: number,
  depth: number
): LayoutNode | null {
  if (level >= depth) return node;
  if (!node.left && !node.right) return null;

  const rightResult = node.right
    ? getRightmost(node.right, level + 1, depth)
    : null;
  if (rightResult) return rightResult;

  return node.left ? getRightmost(node.left, level + 1, depth) : null;
}

// Get the next left node in the contour
function nextLeft(node: LayoutNode): LayoutNode | null {
  return node.left || node.thread || null;
}

// Get the next right node in the contour
function nextRight(node: LayoutNode): LayoutNode | null {
  return node.right || node.thread || null;
}

// Move a subtree
function moveSubtree(wl: LayoutNode, wr: LayoutNode, shift: number): void {
  const subtrees = wr.number - wl.number;
  wr.change -= shift / subtrees;
  wr.shift += shift;
  wl.change += shift / subtrees;
}

// Execute shifts
function executeShifts(node: LayoutNode): void {
  let shift = 0;
  let change = 0;

  const children = [node.left, node.right].filter(Boolean) as LayoutNode[];
  for (let i = children.length - 1; i >= 0; i--) {
    const child = children[i];
    child.x += shift;
    child.mod += shift;
    change += child.change;
    shift += child.shift + change;
  }
}

// Get the ancestor
function ancestor(
  vil: LayoutNode,
  node: LayoutNode,
  defaultAncestor: LayoutNode
): LayoutNode {
  const children = [node.left, node.right].filter(Boolean) as LayoutNode[];
  if (children.includes(vil.ancestor)) {
    return vil.ancestor;
  }
  return defaultAncestor;
}

// Apportion the tree
function apportion(
  node: LayoutNode,
  defaultAncestor: LayoutNode,
  distance: number
): LayoutNode {
  const leftChild = node.left;
  if (!leftChild) return defaultAncestor;

  let vir = node;
  let vor = node;
  let vil = leftChild;
  let vol = (node.left || node.right) as LayoutNode;

  let sir = node.mod;
  let sor = node.mod;
  let sil = vil.mod;
  let sol = vol.mod;

  while (nextRight(vil) && nextLeft(vir)) {
    vil = nextRight(vil)!;
    vir = nextLeft(vir)!;
    vol = nextLeft(vol)!;
    vor = nextRight(vor)!;

    vor.ancestor = node;
    const shift = vil.x + sil - (vir.x + sir) + distance;

    if (shift > 0) {
      moveSubtree(ancestor(vil, node, defaultAncestor), node, shift);
      sir += shift;
      sor += shift;
    }

    sil += vil.mod;
    sir += vir.mod;
    sol += vol.mod;
    sor += vor.mod;
  }

  if (nextRight(vil) && !nextRight(vor)) {
    vor.thread = nextRight(vil);
    vor.mod += sil - sor;
  }

  if (nextLeft(vir) && !nextLeft(vol)) {
    vol.thread = nextLeft(vir);
    vol.mod += sir - sol;
    defaultAncestor = node;
  }

  return defaultAncestor;
}

// First walk of the layout algorithm
function firstWalk(node: LayoutNode, distance: number): void {
  const children = [node.left, node.right].filter(Boolean) as LayoutNode[];

  if (children.length === 0) {
    // Leaf node
    const leftSibling = node.number > 0 ? node.left : null;
    if (leftSibling) {
      node.x = leftSibling.x + distance;
    } else {
      node.x = 0;
    }
  } else {
    // Internal node
    let defaultAncestor = children[0];

    for (const child of children) {
      firstWalk(child, distance);
      defaultAncestor = apportion(child, defaultAncestor, distance);
    }

    executeShifts(node);

    const midpoint = (children[0].x + children[children.length - 1].x) / 2;
    const leftSibling = node.number > 0 ? node.left : null;

    if (leftSibling) {
      node.x = leftSibling.x + distance;
      node.mod = node.x - midpoint;
    } else {
      node.x = midpoint;
    }
  }
}

// Second walk of the layout algorithm
function secondWalk(
  node: LayoutNode,
  m: number,
  depth: number,
  config: LayoutConfig
): void {
  node.x += m;
  node.y = depth * config.verticalSpacing + config.padding;

  if (node.left) {
    secondWalk(node.left, m + node.mod, depth + 1, config);
  }
  if (node.right) {
    secondWalk(node.right, m + node.mod, depth + 1, config);
  }
}

// Main layout function
export function calculateLayout(
  root: AvlNode | null,
  config: LayoutConfig = DEFAULT_LAYOUT_CONFIG
): AvlNode | null {
  if (!root) return null;

  // Convert to layout nodes
  const layoutRoot = toLayoutNode(root);
  if (!layoutRoot) return null;

  // Calculate minimum distance between nodes
  const distance = config.minNodeDistance;

  // Perform the two-walk algorithm
  firstWalk(layoutRoot, distance);
  secondWalk(layoutRoot, 0, 0, config);

  // Center the tree horizontally
  const bounds = getTreeBounds(layoutRoot);
  const centerOffset =
    (config.canvasWidth - (bounds.maxX - bounds.minX)) / 2 - bounds.minX;

  adjustPositions(layoutRoot, centerOffset, 0);

  // Convert back to regular AVL node
  const result = fromLayoutNode(layoutRoot);
  console.log("Layout calculation result:", result);
  return result;
}

// Get tree bounds
function getTreeBounds(node: LayoutNode): {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
} {
  let minX = node.x;
  let maxX = node.x;
  let minY = node.y;
  let maxY = node.y;

  function traverse(n: LayoutNode) {
    minX = Math.min(minX, n.x);
    maxX = Math.max(maxX, n.x);
    minY = Math.min(minY, n.y);
    maxY = Math.max(maxY, n.y);

    if (n.left) traverse(n.left);
    if (n.right) traverse(n.right);
  }

  traverse(node);
  return { minX, maxX, minY, maxY };
}

// Adjust positions by offset
function adjustPositions(
  node: LayoutNode,
  xOffset: number,
  yOffset: number
): void {
  node.x += xOffset;
  node.y += yOffset;

  if (node.left) adjustPositions(node.left, xOffset, yOffset);
  if (node.right) adjustPositions(node.right, xOffset, yOffset);
}

// Convert layout node back to AVL node
function fromLayoutNode(node: LayoutNode): AvlNode {
  return {
    key: node.key,
    height: node.height,
    left: node.left ? fromLayoutNode(node.left) : null,
    right: node.right ? fromLayoutNode(node.right) : null,
    x: node.x,
    y: node.y,
    id: node.id,
  };
}

// Calculate smooth transitions between two tree states
export function calculateTransitions(
  fromTree: AvlNode | null,
  toTree: AvlNode | null,
  duration: number = 500
): Map<
  string,
  { from: { x: number; y: number }; to: { x: number; y: number } }
> {
  const transitions = new Map();

  // Create maps of nodes by key for both trees
  const fromNodes = new Map<number, AvlNode>();
  const toNodes = new Map<number, AvlNode>();

  function collectNodes(node: AvlNode | null, map: Map<number, AvlNode>) {
    if (!node) return;
    map.set(node.key, node);
    collectNodes(node.left, map);
    collectNodes(node.right, map);
  }

  if (fromTree) collectNodes(fromTree, fromNodes);
  if (toTree) collectNodes(toTree, toNodes);

  // Calculate transitions for existing nodes
  for (const [key, fromNode] of fromNodes) {
    const toNode = toNodes.get(key);
    if (
      toNode &&
      fromNode.x !== undefined &&
      fromNode.y !== undefined &&
      toNode.x !== undefined &&
      toNode.y !== undefined
    ) {
      transitions.set(fromNode.id || `node-${key}`, {
        from: { x: fromNode.x, y: fromNode.y },
        to: { x: toNode.x, y: toNode.y },
      });
    }
  }

  return transitions;
}

// Get optimal canvas size for a tree
export function getOptimalCanvasSize(
  root: AvlNode | null,
  config: LayoutConfig
): { width: number; height: number } {
  if (!root) return { width: config.canvasWidth, height: config.canvasHeight };

  const layoutRoot = toLayoutNode(root);
  if (!layoutRoot)
    return { width: config.canvasWidth, height: config.canvasHeight };

  // Calculate layout to get bounds
  firstWalk(layoutRoot, config.minNodeDistance);
  secondWalk(layoutRoot, 0, 0, config);

  const bounds = getTreeBounds(layoutRoot);

  return {
    width: Math.max(
      bounds.maxX - bounds.minX + config.padding * 2,
      config.canvasWidth
    ),
    height: Math.max(
      bounds.maxY - bounds.minY + config.padding * 2,
      config.canvasHeight
    ),
  };
}
