/**
 * Unit Tests for AVL Tree Core Operations
 */

import { describe, it, expect } from 'vitest';
import {
  insertNode,
  deleteNode,
  searchNode,
  getHeight,
  getBalanceFactor,
  isBalanced,
  getTreeStats,
  treeToArray,
} from '../avl.core';
import { AvlNode } from '../avl.types';

describe('AVL Tree Core Operations', () => {
  describe('insertNode', () => {
    it('should insert into empty tree', () => {
      const result = insertNode(null, 10);
      expect(result).toBeDefined();
      expect(result!.key).toBe(10);
      expect(result!.height).toBe(1);
      expect(result!.left).toBeNull();
      expect(result!.right).toBeNull();
    });

    it('should insert multiple nodes and maintain balance', () => {
      let root = insertNode(null, 10);
      root = insertNode(root, 5);
      root = insertNode(root, 15);
      
      expect(root.key).toBe(10);
      expect(root.left!.key).toBe(5);
      expect(root.right!.key).toBe(15);
      expect(isBalanced(root)).toBe(true);
    });

    it('should perform LL rotation', () => {
      let root = insertNode(null, 30);
      root = insertNode(root, 20);
      root = insertNode(root, 10);
      
      // After LL rotation, 20 should be root
      expect(root.key).toBe(20);
      expect(root.left!.key).toBe(10);
      expect(root.right!.key).toBe(30);
      expect(isBalanced(root)).toBe(true);
    });

    it('should perform RR rotation', () => {
      let root = insertNode(null, 10);
      root = insertNode(root, 20);
      root = insertNode(root, 30);
      
      // After RR rotation, 20 should be root
      expect(root.key).toBe(20);
      expect(root.left!.key).toBe(10);
      expect(root.right!.key).toBe(30);
      expect(isBalanced(root)).toBe(true);
    });

    it('should perform LR rotation', () => {
      let root = insertNode(null, 30);
      root = insertNode(root, 10);
      root = insertNode(root, 20);
      
      // After LR rotation, 20 should be root
      expect(root.key).toBe(20);
      expect(root.left!.key).toBe(10);
      expect(root.right!.key).toBe(30);
      expect(isBalanced(root)).toBe(true);
    });

    it('should perform RL rotation', () => {
      let root = insertNode(null, 10);
      root = insertNode(root, 30);
      root = insertNode(root, 20);
      
      // After RL rotation, 20 should be root
      expect(root.key).toBe(20);
      expect(root.left!.key).toBe(10);
      expect(root.right!.key).toBe(30);
      expect(isBalanced(root)).toBe(true);
    });

    it('should not insert duplicate keys', () => {
      let root = insertNode(null, 10);
      const originalRoot = root;
      root = insertNode(root, 10);
      
      expect(root).toBe(originalRoot);
      expect(getTreeStats(root).nodeCount).toBe(1);
    });
  });

  describe('deleteNode', () => {
    it('should delete from empty tree', () => {
      const result = deleteNode(null, 10);
      expect(result).toBeNull();
    });

    it('should delete leaf node', () => {
      let root = insertNode(null, 10);
      root = insertNode(root, 5);
      root = insertNode(root, 15);
      
      root = deleteNode(root, 5);
      expect(root.key).toBe(10);
      expect(root.left).toBeNull();
      expect(root.right!.key).toBe(15);
    });

    it('should delete node with one child', () => {
      let root = insertNode(null, 10);
      root = insertNode(root, 5);
      root = insertNode(root, 3);
      
      root = deleteNode(root, 5);
      expect(root.key).toBe(10);
      expect(root.left!.key).toBe(3);
    });

    it('should delete node with two children', () => {
      let root = insertNode(null, 10);
      root = insertNode(root, 5);
      root = insertNode(root, 15);
      root = insertNode(root, 12);
      root = insertNode(root, 18);
      
      root = deleteNode(root, 15);
      expect(root.key).toBe(10);
      expect(root.right!.key).toBe(18); // Successor should replace deleted node
      expect(root.right!.left!.key).toBe(12);
    });

    it('should maintain balance after deletion', () => {
      let root = insertNode(null, 50);
      root = insertNode(root, 30);
      root = insertNode(root, 70);
      root = insertNode(root, 20);
      root = insertNode(root, 40);
      root = insertNode(root, 60);
      root = insertNode(root, 80);
      
      root = deleteNode(root, 20);
      expect(isBalanced(root)).toBe(true);
    });

    it('should delete non-existent key', () => {
      let root = insertNode(null, 10);
      root = insertNode(root, 5);
      
      const originalStats = getTreeStats(root);
      root = deleteNode(root, 15);
      const newStats = getTreeStats(root);
      
      expect(newStats.nodeCount).toBe(originalStats.nodeCount);
    });
  });

  describe('searchNode', () => {
    let root: AvlNode;

    beforeEach(() => {
      root = insertNode(null, 10)!;
      root = insertNode(root, 5);
      root = insertNode(root, 15);
      root = insertNode(root, 3);
      root = insertNode(root, 7);
    });

    it('should find existing key', () => {
      const result = searchNode(root, 7);
      expect(result).toBeDefined();
      expect(result!.key).toBe(7);
    });

    it('should return null for non-existent key', () => {
      const result = searchNode(root, 20);
      expect(result).toBeNull();
    });

    it('should find root key', () => {
      const result = searchNode(root, 10);
      expect(result).toBeDefined();
      expect(result!.key).toBe(10);
    });

    it('should search in empty tree', () => {
      const result = searchNode(null, 10);
      expect(result).toBeNull();
    });
  });

  describe('utility functions', () => {
    let root: AvlNode;

    beforeEach(() => {
      root = insertNode(null, 10)!;
      root = insertNode(root, 5);
      root = insertNode(root, 15);
      root = insertNode(root, 3);
      root = insertNode(root, 7);
    });

    it('should calculate height correctly', () => {
      expect(getHeight(null)).toBe(0);
      expect(getHeight(root)).toBe(3);
    });

    it('should calculate balance factor correctly', () => {
      expect(getBalanceFactor(root)).toBe(1); // Left subtree height - right subtree height
    });

    it('should check if tree is balanced', () => {
      expect(isBalanced(root)).toBe(true);
    });

    it('should get tree statistics', () => {
      const stats = getTreeStats(root);
      expect(stats.nodeCount).toBe(5);
      expect(stats.height).toBe(3);
      expect(stats.isBalanced).toBe(true);
    });

    it('should convert tree to sorted array', () => {
      const array = treeToArray(root);
      expect(array).toEqual([3, 5, 7, 10, 15]);
    });

    it('should handle empty tree in utility functions', () => {
      expect(getTreeStats(null)).toEqual({
        nodeCount: 0,
        height: 0,
        isBalanced: true,
      });
      expect(treeToArray(null)).toEqual([]);
    });
  });

  describe('complex scenarios', () => {
    it('should handle sorted ascending input', () => {
      let root: AvlNode | null = null;
      const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      
      for (const value of values) {
        root = insertNode(root, value);
      }
      
      expect(isBalanced(root)).toBe(true);
      expect(getTreeStats(root!).nodeCount).toBe(10);
      expect(treeToArray(root)).toEqual(values);
    });

    it('should handle sorted descending input', () => {
      let root: AvlNode | null = null;
      const values = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
      
      for (const value of values) {
        root = insertNode(root, value);
      }
      
      expect(isBalanced(root)).toBe(true);
      expect(getTreeStats(root!).nodeCount).toBe(10);
      expect(treeToArray(root)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    });

    it('should handle random insertions and deletions', () => {
      let root: AvlNode | null = null;
      const insertValues = [50, 30, 70, 20, 40, 60, 80, 10, 25, 35, 45];
      const deleteValues = [20, 30, 50];
      
      // Insert values
      for (const value of insertValues) {
        root = insertNode(root, value);
        expect(isBalanced(root)).toBe(true);
      }
      
      // Delete values
      for (const value of deleteValues) {
        root = deleteNode(root, value);
        if (root) {
          expect(isBalanced(root)).toBe(true);
        }
      }
      
      const finalArray = treeToArray(root);
      const expectedArray = insertValues.filter(v => !deleteValues.includes(v)).sort((a, b) => a - b);
      expect(finalArray).toEqual(expectedArray);
    });
  });
});
