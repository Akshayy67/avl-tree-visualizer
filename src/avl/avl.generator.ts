/**
 * Animation Frame Generation System
 * Generates step-by-step animation frames for AVL tree operations
 */

import {
  AvlNode,
  Frame,
  HighlightInfo,
  RotationType,
  OperationType,
} from './avl.types';
import {
  cloneNode,
  getHeight,
  updateHeight,
  getBalanceFactor,
  rotateRight,
  rotateLeft,
  findMin,
  getPathToKey,
  getRotationType,
} from './avl.core';

// Frame generator for insert operation
export function* generateInsertFrames(
  root: AvlNode | null,
  key: number
): Generator<Frame, AvlNode | null> {
  const frames: Frame[] = [];
  
  // Initial frame showing the tree
  yield {
    tree: cloneNode(root),
    caption: `Starting insertion of ${key}`,
    stepType: 'traversal',
    highlight: { pathKeys: [], pivotKeys: [] },
  };

  // If tree is empty, create root
  if (!root) {
    const newRoot: AvlNode = {
      key,
      height: 1,
      left: null,
      right: null,
      id: `node-${key}-${Date.now()}`,
    };
    
    yield {
      tree: cloneNode(newRoot),
      caption: `Created root node with key ${key}`,
      stepType: 'insertion',
      highlight: { pathKeys: [key], pivotKeys: [], newNodeKey: key },
    };
    
    return newRoot;
  }

  // Perform insertion with frame generation
  const result = yield* insertWithFrames(root, key, []);
  return result;
}

function* insertWithFrames(
  node: AvlNode,
  key: number,
  path: number[]
): Generator<Frame, AvlNode> {
  const currentPath = [...path, node.key];
  
  // Show traversal step
  yield {
    tree: cloneNode(node),
    caption: `Comparing ${key} with ${node.key}`,
    stepType: 'traversal',
    highlight: { pathKeys: currentPath, pivotKeys: [] },
    variables: { currentNode: node.key, searchKey: key },
  };

  // Duplicate key check
  if (key === node.key) {
    yield {
      tree: cloneNode(node),
      caption: `Key ${key} already exists - no insertion needed`,
      stepType: 'complete',
      highlight: { pathKeys: currentPath, pivotKeys: [] },
    };
    return node;
  }

  // Recursive insertion
  if (key < node.key) {
    if (!node.left) {
      // Insert as left child
      node.left = {
        key,
        height: 1,
        left: null,
        right: null,
        id: `node-${key}-${Date.now()}`,
      };
      
      yield {
        tree: cloneNode(node),
        caption: `Inserted ${key} as left child of ${node.key}`,
        stepType: 'insertion',
        highlight: { pathKeys: [...currentPath, key], pivotKeys: [], newNodeKey: key },
      };
    } else {
      node.left = yield* insertWithFrames(node.left, key, currentPath);
    }
  } else {
    if (!node.right) {
      // Insert as right child
      node.right = {
        key,
        height: 1,
        left: null,
        right: null,
        id: `node-${key}-${Date.now()}`,
      };
      
      yield {
        tree: cloneNode(node),
        caption: `Inserted ${key} as right child of ${node.key}`,
        stepType: 'insertion',
        highlight: { pathKeys: [...currentPath, key], pivotKeys: [], newNodeKey: key },
      };
    } else {
      node.right = yield* insertWithFrames(node.right, key, currentPath);
    }
  }

  // Update height
  const oldHeight = node.height;
  updateHeight(node);
  
  if (oldHeight !== node.height) {
    yield {
      tree: cloneNode(node),
      caption: `Updated height of node ${node.key} from ${oldHeight} to ${node.height}`,
      stepType: 'rebalance',
      highlight: { pathKeys: currentPath, pivotKeys: [node.key] },
      variables: { node: node.key, oldHeight, newHeight: node.height },
    };
  }

  // Check balance and perform rotations if needed
  const balance = getBalanceFactor(node);
  
  if (Math.abs(balance) > 1) {
    yield {
      tree: cloneNode(node),
      caption: `Imbalance detected at node ${node.key} (balance factor: ${balance})`,
      stepType: 'rebalance',
      highlight: { pathKeys: currentPath, pivotKeys: [node.key], imbalanceKey: node.key },
      variables: { node: node.key, balanceFactor: balance },
    };

    const rotationType = getRotationType(node, key);
    
    yield {
      tree: cloneNode(node),
      caption: `Performing ${rotationType} rotation at node ${node.key}`,
      stepType: 'rotation',
      highlight: { pathKeys: currentPath, pivotKeys: [node.key], rotation: rotationType },
    };

    // Perform rotation with intermediate steps
    node = yield* performRotationWithFrames(node, rotationType, currentPath);
  }

  return node;
}

function* performRotationWithFrames(
  node: AvlNode,
  rotationType: RotationType,
  path: number[]
): Generator<Frame, AvlNode> {
  switch (rotationType) {
    case 'LL':
      return yield* rotateRightWithFrames(node, path);
    case 'RR':
      return yield* rotateLeftWithFrames(node, path);
    case 'LR':
      // First rotate left child left
      yield {
        tree: cloneNode(node),
        caption: `LR rotation: First rotating left child ${node.left!.key} left`,
        stepType: 'rotation',
        highlight: { pathKeys: path, pivotKeys: [node.left!.key], rotation: 'RR' },
      };
      node.left = rotateLeft(node.left!);
      
      yield {
        tree: cloneNode(node),
        caption: `LR rotation: Now rotating node ${node.key} right`,
        stepType: 'rotation',
        highlight: { pathKeys: path, pivotKeys: [node.key], rotation: 'LL' },
      };
      return yield* rotateRightWithFrames(node, path);
      
    case 'RL':
      // First rotate right child right
      yield {
        tree: cloneNode(node),
        caption: `RL rotation: First rotating right child ${node.right!.key} right`,
        stepType: 'rotation',
        highlight: { pathKeys: path, pivotKeys: [node.right!.key], rotation: 'LL' },
      };
      node.right = rotateRight(node.right!);
      
      yield {
        tree: cloneNode(node),
        caption: `RL rotation: Now rotating node ${node.key} left`,
        stepType: 'rotation',
        highlight: { pathKeys: path, pivotKeys: [node.key], rotation: 'RR' },
      };
      return yield* rotateLeftWithFrames(node, path);
      
    default:
      return node;
  }
}

function* rotateRightWithFrames(node: AvlNode, path: number[]): Generator<Frame, AvlNode> {
  const newRoot = rotateRight(node);
  
  yield {
    tree: cloneNode(newRoot),
    caption: `Right rotation complete - new root: ${newRoot.key}`,
    stepType: 'rotation',
    highlight: { pathKeys: path, pivotKeys: [newRoot.key, node.key] },
  };
  
  return newRoot;
}

function* rotateLeftWithFrames(node: AvlNode, path: number[]): Generator<Frame, AvlNode> {
  const newRoot = rotateLeft(node);
  
  yield {
    tree: cloneNode(newRoot),
    caption: `Left rotation complete - new root: ${newRoot.key}`,
    stepType: 'rotation',
    highlight: { pathKeys: path, pivotKeys: [newRoot.key, node.key] },
  };
  
  return newRoot;
}

// Frame generator for delete operation
export function* generateDeleteFrames(
  root: AvlNode | null,
  key: number
): Generator<Frame, AvlNode | null> {
  if (!root) {
    yield {
      tree: null,
      caption: `Cannot delete ${key} - tree is empty`,
      stepType: 'complete',
      highlight: { pathKeys: [], pivotKeys: [] },
    };
    return null;
  }

  yield {
    tree: cloneNode(root),
    caption: `Starting deletion of ${key}`,
    stepType: 'traversal',
    highlight: { pathKeys: [], pivotKeys: [] },
  };

  const result = yield* deleteWithFrames(root, key, []);
  return result;
}

function* deleteWithFrames(
  node: AvlNode | null,
  key: number,
  path: number[]
): Generator<Frame, AvlNode | null> {
  if (!node) {
    yield {
      tree: cloneNode(node),
      caption: `Key ${key} not found`,
      stepType: 'complete',
      highlight: { pathKeys: path, pivotKeys: [] },
    };
    return null;
  }

  const currentPath = [...path, node.key];
  
  yield {
    tree: cloneNode(node),
    caption: `Comparing ${key} with ${node.key}`,
    stepType: 'traversal',
    highlight: { pathKeys: currentPath, pivotKeys: [] },
  };

  if (key < node.key) {
    node.left = yield* deleteWithFrames(node.left, key, currentPath);
  } else if (key > node.key) {
    node.right = yield* deleteWithFrames(node.right, key, currentPath);
  } else {
    // Node to be deleted found
    yield {
      tree: cloneNode(node),
      caption: `Found node ${key} to delete`,
      stepType: 'deletion',
      highlight: { pathKeys: currentPath, pivotKeys: [key], deletedNodeKey: key },
    };

    if (!node.left || !node.right) {
      // Node with only one child or no child
      const temp = node.left || node.right;
      
      yield {
        tree: cloneNode(temp),
        caption: temp ? `Replacing ${key} with its child` : `Removing leaf node ${key}`,
        stepType: 'deletion',
        highlight: { pathKeys: path, pivotKeys: temp ? [temp.key] : [] },
      };
      
      return temp;
    } else {
      // Node with two children - find inorder successor
      const successor = findMin(node.right);
      
      yield {
        tree: cloneNode(node),
        caption: `Node ${key} has two children - finding inorder successor`,
        stepType: 'traversal',
        highlight: { pathKeys: currentPath, pivotKeys: [successor.key] },
      };

      node.key = successor.key;
      
      yield {
        tree: cloneNode(node),
        caption: `Replaced ${key} with successor ${successor.key}`,
        stepType: 'deletion',
        highlight: { pathKeys: currentPath, pivotKeys: [successor.key] },
      };

      node.right = yield* deleteWithFrames(node.right, successor.key, currentPath);
    }
  }

  if (!node) return null;

  // Update height and rebalance (similar to insert)
  updateHeight(node);
  const balance = getBalanceFactor(node);

  if (Math.abs(balance) > 1) {
    yield {
      tree: cloneNode(node),
      caption: `Imbalance detected at node ${node.key} after deletion`,
      stepType: 'rebalance',
      highlight: { pathKeys: currentPath, pivotKeys: [node.key], imbalanceKey: node.key },
    };

    // Determine rotation type for deletion rebalancing
    let rotationType: RotationType;
    if (balance > 1) {
      rotationType = getBalanceFactor(node.left!) >= 0 ? 'LL' : 'LR';
    } else {
      rotationType = getBalanceFactor(node.right!) <= 0 ? 'RR' : 'RL';
    }

    node = yield* performRotationWithFrames(node, rotationType, currentPath);
  }

  return node;
}

// Frame generator for search operation
export function* generateSearchFrames(
  root: AvlNode | null,
  key: number
): Generator<Frame, AvlNode | null> {
  yield {
    tree: cloneNode(root),
    caption: `Starting search for ${key}`,
    stepType: 'traversal',
    highlight: { pathKeys: [], pivotKeys: [], searchKey: key },
  };

  if (!root) {
    yield {
      tree: null,
      caption: `Key ${key} not found - tree is empty`,
      stepType: 'complete',
      highlight: { pathKeys: [], pivotKeys: [] },
    };
    return null;
  }

  const path = getPathToKey(root, key);
  let current = root;

  for (let i = 0; i < path.length; i++) {
    const currentPath = path.slice(0, i + 1);
    
    yield {
      tree: cloneNode(root),
      caption: `Comparing ${key} with ${current.key}`,
      stepType: 'traversal',
      highlight: { pathKeys: currentPath, pivotKeys: [current.key], searchKey: key },
      variables: { currentNode: current.key, searchKey: key },
    };

    if (key === current.key) {
      yield {
        tree: cloneNode(root),
        caption: `Found ${key}!`,
        stepType: 'complete',
        highlight: { pathKeys: currentPath, pivotKeys: [key], searchKey: key },
      };
      return current;
    }

    if (key < current.key) {
      current = current.left!;
    } else {
      current = current.right!;
    }
  }

  yield {
    tree: cloneNode(root),
    caption: `Key ${key} not found`,
    stepType: 'complete',
    highlight: { pathKeys: path, pivotKeys: [] },
  };
  
  return null;
}
