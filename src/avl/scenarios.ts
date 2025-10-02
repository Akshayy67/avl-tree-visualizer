/**
 * Predefined Scenarios for AVL Tree Visualization
 * Test sequences for demonstrating different rotation types and operations
 */

import { Scenario } from './avl.types';

export const PREDEFINED_SCENARIOS: Scenario[] = [
  {
    id: 'll-rotation',
    name: 'LL Rotation Demo',
    description: 'Demonstrates Left-Left case requiring right rotation',
    insertions: [50, 40, 30],
    deletions: [],
    notes: 'Insert 50, then 40, then 30. The insertion of 30 will trigger an LL rotation at node 50.',
    expectedRotations: ['LL'],
  },
  {
    id: 'rr-rotation',
    name: 'RR Rotation Demo',
    description: 'Demonstrates Right-Right case requiring left rotation',
    insertions: [10, 20, 30],
    deletions: [],
    notes: 'Insert 10, then 20, then 30. The insertion of 30 will trigger an RR rotation at node 10.',
    expectedRotations: ['RR'],
  },
  {
    id: 'lr-rotation',
    name: 'LR Rotation Demo',
    description: 'Demonstrates Left-Right case requiring left then right rotation',
    insertions: [30, 10, 20],
    deletions: [],
    notes: 'Insert 30, then 10, then 20. The insertion of 20 will trigger an LR rotation at node 30.',
    expectedRotations: ['LR'],
  },
  {
    id: 'rl-rotation',
    name: 'RL Rotation Demo',
    description: 'Demonstrates Right-Left case requiring right then left rotation',
    insertions: [30, 50, 40],
    deletions: [],
    notes: 'Insert 30, then 50, then 40. The insertion of 40 will trigger an RL rotation at node 30.',
    expectedRotations: ['RL'],
  },
  {
    id: 'complex-insertions',
    name: 'Complex Insertion Sequence',
    description: 'Multiple rotations during a series of insertions',
    insertions: [50, 30, 70, 20, 40, 60, 80, 10, 25, 35, 45],
    deletions: [],
    notes: 'A complex sequence that triggers multiple rotations as the tree grows.',
    expectedRotations: ['LL', 'RR', 'LR', 'RL'],
  },
  {
    id: 'deletion-rebalancing',
    name: 'Deletion with Rebalancing',
    description: 'Shows how deletions can trigger rotations',
    insertions: [50, 30, 70, 20, 40, 60, 80],
    deletions: [20, 30],
    notes: 'Build a tree, then delete nodes to trigger rebalancing rotations.',
    expectedRotations: ['RR'],
  },
  {
    id: 'sorted-ascending',
    name: 'Sorted Ascending Input',
    description: 'Worst case for BST, but AVL handles it well',
    insertions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    deletions: [],
    notes: 'Inserting sorted data would create a degenerate BST, but AVL rotations keep it balanced.',
    expectedRotations: ['RR', 'RR', 'RL', 'RR'],
  },
  {
    id: 'sorted-descending',
    name: 'Sorted Descending Input',
    description: 'Another worst case for BST',
    insertions: [10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
    deletions: [],
    notes: 'Reverse sorted data, handled gracefully by AVL rotations.',
    expectedRotations: ['LL', 'LL', 'LR', 'LL'],
  },
  {
    id: 'zigzag-pattern',
    name: 'Zigzag Insertion Pattern',
    description: 'Alternating high-low insertions',
    insertions: [50, 25, 75, 12, 37, 62, 87, 6, 18, 31, 43],
    deletions: [],
    notes: 'A pattern that creates various imbalance scenarios.',
    expectedRotations: ['LR', 'RL'],
  },
  {
    id: 'fibonacci-sequence',
    name: 'Fibonacci Numbers',
    description: 'Inserting Fibonacci sequence',
    insertions: [1, 1, 2, 3, 5, 8, 13, 21, 34, 55],
    deletions: [],
    notes: 'Mathematical sequence that creates interesting tree structures.',
    expectedRotations: ['RR', 'RL'],
  },
  {
    id: 'powers-of-two',
    name: 'Powers of Two',
    description: 'Binary progression',
    insertions: [16, 8, 32, 4, 12, 24, 48, 2, 6, 10, 14],
    deletions: [],
    notes: 'Powers of 2 and their midpoints create a naturally balanced structure.',
    expectedRotations: [],
  },
  {
    id: 'random-small',
    name: 'Small Random Set',
    description: 'Random numbers for general testing',
    insertions: [42, 17, 89, 3, 25, 67, 91, 12, 33, 78],
    deletions: [],
    notes: 'A small set of random numbers to test general functionality.',
    expectedRotations: ['LL', 'RR'],
  },
  {
    id: 'stress-test',
    name: 'Stress Test',
    description: 'Large number of operations',
    insertions: [
      50, 25, 75, 12, 37, 62, 87, 6, 18, 31, 43, 56, 68, 81, 93,
      3, 9, 15, 21, 28, 34, 40, 46, 53, 59, 65, 71, 78, 84, 90, 96
    ],
    deletions: [3, 6, 9, 12, 15, 18],
    notes: 'Comprehensive test with many insertions and deletions.',
    expectedRotations: ['LL', 'RR', 'LR', 'RL'],
  },
  {
    id: 'duplicate-handling',
    name: 'Duplicate Key Handling',
    description: 'Tests duplicate key insertion behavior',
    insertions: [50, 30, 70, 30, 50, 70, 20, 40, 60, 80],
    deletions: [],
    notes: 'Attempts to insert duplicate keys to test error handling.',
    expectedRotations: [],
  },
  {
    id: 'single-node-operations',
    name: 'Single Node Operations',
    description: 'Operations on single node tree',
    insertions: [42],
    deletions: [42],
    notes: 'Tests edge cases with single node operations.',
    expectedRotations: [],
  },
  {
    id: 'empty-tree-operations',
    name: 'Empty Tree Operations',
    description: 'Operations on empty tree',
    insertions: [],
    deletions: [42],
    notes: 'Tests operations on empty tree for error handling.',
    expectedRotations: [],
  },
  {
    id: 'perfect-binary-tree',
    name: 'Perfect Binary Tree',
    description: 'Creates a perfect binary tree structure',
    insertions: [50, 25, 75, 12, 37, 62, 87],
    deletions: [],
    notes: 'Insertions that naturally create a perfect binary tree.',
    expectedRotations: [],
  },
  {
    id: 'left-spine',
    name: 'Left Spine Tree',
    description: 'Creates a left-heavy tree requiring multiple rotations',
    insertions: [100, 90, 80, 70, 60, 50, 40],
    deletions: [],
    notes: 'Sequential decreasing insertions create multiple LL rotations.',
    expectedRotations: ['LL', 'LL', 'LL'],
  },
  {
    id: 'right-spine',
    name: 'Right Spine Tree',
    description: 'Creates a right-heavy tree requiring multiple rotations',
    insertions: [10, 20, 30, 40, 50, 60, 70],
    deletions: [],
    notes: 'Sequential increasing insertions create multiple RR rotations.',
    expectedRotations: ['RR', 'RR', 'RR'],
  },
  {
    id: 'alternating-extremes',
    name: 'Alternating Extremes',
    description: 'Alternates between very small and very large values',
    insertions: [50, 1, 99, 2, 98, 3, 97, 4, 96],
    deletions: [],
    notes: 'Pattern that creates complex rebalancing scenarios.',
    expectedRotations: ['LR', 'RL', 'LR', 'RL'],
  },
];

// Helper function to get scenario by ID
export function getScenarioById(id: string): Scenario | undefined {
  return PREDEFINED_SCENARIOS.find(scenario => scenario.id === id);
}

// Helper function to get scenarios by category
export function getScenariosByCategory(category: 'rotation' | 'stress' | 'edge-case' | 'pattern'): Scenario[] {
  switch (category) {
    case 'rotation':
      return PREDEFINED_SCENARIOS.filter(s => 
        s.id.includes('rotation') || s.expectedRotations.length > 0
      );
    case 'stress':
      return PREDEFINED_SCENARIOS.filter(s => 
        s.insertions.length > 15 || s.deletions.length > 5
      );
    case 'edge-case':
      return PREDEFINED_SCENARIOS.filter(s => 
        s.id.includes('empty') || s.id.includes('single') || s.id.includes('duplicate')
      );
    case 'pattern':
      return PREDEFINED_SCENARIOS.filter(s => 
        s.id.includes('sorted') || s.id.includes('fibonacci') || s.id.includes('zigzag')
      );
    default:
      return PREDEFINED_SCENARIOS;
  }
}

// Helper function to validate a scenario
export function validateScenario(scenario: Scenario): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!scenario.id || scenario.id.trim() === '') {
    errors.push('Scenario must have a valid ID');
  }

  if (!scenario.name || scenario.name.trim() === '') {
    errors.push('Scenario must have a name');
  }

  if (!Array.isArray(scenario.insertions)) {
    errors.push('Insertions must be an array');
  }

  if (!Array.isArray(scenario.deletions)) {
    errors.push('Deletions must be an array');
  }

  // Check for invalid numbers
  const allNumbers = [...scenario.insertions, ...scenario.deletions];
  const invalidNumbers = allNumbers.filter(n => typeof n !== 'number' || isNaN(n));
  if (invalidNumbers.length > 0) {
    errors.push('All insertion and deletion values must be valid numbers');
  }

  // Check for deletions of non-existent keys
  const insertedKeys = new Set(scenario.insertions);
  const invalidDeletions = scenario.deletions.filter(key => !insertedKeys.has(key));
  if (invalidDeletions.length > 0) {
    errors.push(`Cannot delete keys that were not inserted: ${invalidDeletions.join(', ')}`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
