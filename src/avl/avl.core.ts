/**
 * Core AVL Tree Algorithm Implementation
 * Pure functions for AVL tree operations with frame generation for visualization
 */

import { AvlNode, RotationType, Frame, HighlightInfo } from './avl.types';

// Utility function to create a deep clone of a node
export function cloneNode(node: AvlNode | null): AvlNode | null {
  if (!node) return null;
  return {
    ...node,
    left: cloneNode(node.left || null),
    right: cloneNode(node.right || null),
    id: node.id || `node-${node.key}-${Date.now()}-${Math.random()}`,
  };
}

// Calculate height of a node (null nodes have height 0)
export function getHeight(node: AvlNode | null): number {
  return node ? node.height : 0;
}

// Update height of a node based on its children
export function updateHeight(node: AvlNode): void {
  node.height = 1 + Math.max(getHeight(node.left), getHeight(node.right));
}

// Calculate balance factor (height of left subtree - height of right subtree)
export function getBalanceFactor(node: AvlNode | null): number {
  if (!node) return 0;
  return getHeight(node.left) - getHeight(node.right);
}

// Right rotation (LL case)
export function rotateRight(y: AvlNode): AvlNode {
  const x = y.left!;
  const T2 = x.right;

  // Perform rotation
  x.right = y;
  y.left = T2;

  // Update heights
  updateHeight(y);
  updateHeight(x);

  return x; // New root
}

// Left rotation (RR case)
export function rotateLeft(x: AvlNode): AvlNode {
  const y = x.right!;
  const T2 = y.left;

  // Perform rotation
  y.left = x;
  x.right = T2;

  // Update heights
  updateHeight(x);
  updateHeight(y);

  return y; // New root
}

// Get rotation type needed for rebalancing
export function getRotationType(node: AvlNode, insertedKey: number): RotationType {
  const balance = getBalanceFactor(node);
  
  if (balance > 1) {
    // Left heavy
    if (insertedKey < node.left!.key) {
      return 'LL';
    } else {
      return 'LR';
    }
  } else {
    // Right heavy (balance < -1)
    if (insertedKey > node.right!.key) {
      return 'RR';
    } else {
      return 'RL';
    }
  }
}

// Perform the appropriate rotation based on type
export function performRotation(node: AvlNode, rotationType: RotationType): AvlNode {
  switch (rotationType) {
    case 'LL':
      return rotateRight(node);
    case 'RR':
      return rotateLeft(node);
    case 'LR':
      node.left = rotateLeft(node.left!);
      return rotateRight(node);
    case 'RL':
      node.right = rotateRight(node.right!);
      return rotateLeft(node);
    default:
      return node;
  }
}

// Insert a key into the AVL tree
export function insertNode(root: AvlNode | null, key: number): AvlNode {
  // Step 1: Perform normal BST insertion
  if (!root) {
    return {
      key,
      height: 1,
      left: null,
      right: null,
      id: `node-${key}-${Date.now()}-${Math.random()}`,
    };
  }

  if (key < root.key) {
    root.left = insertNode(root.left, key);
  } else if (key > root.key) {
    root.right = insertNode(root.right, key);
  } else {
    // Duplicate keys not allowed
    return root;
  }

  // Step 2: Update height of current node
  updateHeight(root);

  // Step 3: Get balance factor
  const balance = getBalanceFactor(root);

  // Step 4: If unbalanced, perform rotations
  if (balance > 1) {
    // Left heavy
    if (key < root.left!.key) {
      // LL case
      return rotateRight(root);
    } else {
      // LR case
      root.left = rotateLeft(root.left!);
      return rotateRight(root);
    }
  }

  if (balance < -1) {
    // Right heavy
    if (key > root.right!.key) {
      // RR case
      return rotateLeft(root);
    } else {
      // RL case
      root.right = rotateRight(root.right!);
      return rotateLeft(root);
    }
  }

  return root;
}

// Find the node with minimum key (leftmost node)
export function findMin(node: AvlNode): AvlNode {
  while (node.left) {
    node = node.left;
  }
  return node;
}

// Delete a key from the AVL tree
export function deleteNode(root: AvlNode | null, key: number): AvlNode | null {
  // Step 1: Perform normal BST deletion
  if (!root) {
    return null;
  }

  if (key < root.key) {
    root.left = deleteNode(root.left, key);
  } else if (key > root.key) {
    root.right = deleteNode(root.right, key);
  } else {
    // Node to be deleted found
    if (!root.left || !root.right) {
      // Node with only one child or no child
      const temp = root.left || root.right;
      if (!temp) {
        // No child case
        return null;
      } else {
        // One child case
        return temp;
      }
    } else {
      // Node with two children
      const temp = findMin(root.right);
      root.key = temp.key;
      root.right = deleteNode(root.right, temp.key);
    }
  }

  // Step 2: Update height
  updateHeight(root);

  // Step 3: Get balance factor
  const balance = getBalanceFactor(root);

  // Step 4: If unbalanced, perform rotations
  if (balance > 1) {
    // Left heavy
    if (getBalanceFactor(root.left!) >= 0) {
      // LL case
      return rotateRight(root);
    } else {
      // LR case
      root.left = rotateLeft(root.left!);
      return rotateRight(root);
    }
  }

  if (balance < -1) {
    // Right heavy
    if (getBalanceFactor(root.right!) <= 0) {
      // RR case
      return rotateLeft(root);
    } else {
      // RL case
      root.right = rotateRight(root.right!);
      return rotateLeft(root);
    }
  }

  return root;
}

// Search for a key in the AVL tree
export function searchNode(root: AvlNode | null, key: number): AvlNode | null {
  if (!root || root.key === key) {
    return root;
  }

  if (key < root.key) {
    return searchNode(root.left, key);
  } else {
    return searchNode(root.right, key);
  }
}

// Get all nodes in the path from root to a given key
export function getPathToKey(root: AvlNode | null, key: number): number[] {
  const path: number[] = [];
  let current = root;

  while (current) {
    path.push(current.key);
    if (key === current.key) {
      break;
    } else if (key < current.key) {
      current = current.left || null;
    } else {
      current = current.right || null;
    }
  }

  return path;
}

// Check if the tree is balanced
export function isBalanced(root: AvlNode | null): boolean {
  if (!root) return true;

  const balance = getBalanceFactor(root);
  if (Math.abs(balance) > 1) return false;

  return isBalanced(root.left) && isBalanced(root.right);
}

// Get tree statistics
export function getTreeStats(root: AvlNode | null): {
  nodeCount: number;
  height: number;
  isBalanced: boolean;
} {
  if (!root) {
    return { nodeCount: 0, height: 0, isBalanced: true };
  }

  function countNodes(node: AvlNode | null): number {
    if (!node) return 0;
    return 1 + countNodes(node.left) + countNodes(node.right);
  }

  return {
    nodeCount: countNodes(root),
    height: root.height,
    isBalanced: isBalanced(root),
  };
}

// Convert tree to array (in-order traversal)
export function treeToArray(root: AvlNode | null): number[] {
  if (!root) return [];
  return [
    ...treeToArray(root.left),
    root.key,
    ...treeToArray(root.right),
  ];
}
