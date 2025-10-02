/**
 * Core AVL Tree Types and Interfaces
 */

// Basic AVL Node structure
export interface AvlNode {
  key: number;
  left?: AvlNode | null;
  right?: AvlNode | null;
  height: number;
  // Layout properties for visualization
  x?: number;
  y?: number;
  // Animation properties
  targetX?: number;
  targetY?: number;
  id?: string; // Unique identifier for animations
}

// Rotation types
export type RotationType = 'LL' | 'LR' | 'RL' | 'RR';

// Operation types
export type OperationType = 'insert' | 'delete' | 'search';

// Highlight information for visualization
export interface HighlightInfo {
  pathKeys: number[];           // Keys in the current traversal path
  pivotKeys: number[];          // Keys of nodes involved in rotation
  rotation?: RotationType;      // Current rotation type
  imbalanceKey?: number;        // Key of the imbalanced node
  newNodeKey?: number;          // Key of newly inserted node
  deletedNodeKey?: number;      // Key of deleted node
  searchKey?: number;           // Key being searched
}

// Animation frame for step-by-step visualization
export interface Frame {
  tree: AvlNode | null;         // Deep-cloned snapshot with layout positions
  highlight?: HighlightInfo;    // Nodes/edges to highlight
  caption?: string;             // Description of current step
  stepType: 'traversal' | 'insertion' | 'deletion' | 'rotation' | 'rebalance' | 'complete';
  variables?: Record<string, any>; // Current algorithm variables
}

// Operation log entry
export interface LogEntry {
  id: string;
  action: OperationType;
  key?: number;
  step: number;
  timestamp: number;
  result?: 'success' | 'failure' | 'duplicate';
  message?: string;
}

// Main AVL visualizer state
export interface AvlState {
  // Tree state
  root: AvlNode | null;
  
  // History management
  history: AvlNode[];           // Immutable snapshots for undo/redo
  cursor: number;               // Current position in history
  
  // Animation state
  frames: Frame[];              // Animation frames for current operation
  currentFrame: number;         // Current frame index
  playing: boolean;             // Animation playback state
  speed: number;                // Playback speed (0.25 - 2.0)
  
  // Operation log
  log: LogEntry[];
  
  // UI state
  highlight: HighlightInfo;
  selectedNode?: number;
  
  // Settings
  autoPlay: boolean;
  showBalanceFactors: boolean;
  showHeights: boolean;
  darkMode: boolean;
}

// Scenario for testing and demos
export interface Scenario {
  id: string;
  name: string;
  description: string;
  insertions: number[];
  deletions: number[];
  notes?: string;
  expectedRotations?: RotationType[];
}

// Layout configuration
export interface LayoutConfig {
  nodeRadius: number;
  horizontalSpacing: number;
  verticalSpacing: number;
  minNodeDistance: number;
  canvasWidth: number;
  canvasHeight: number;
  padding: number;
}

// Animation configuration
export interface AnimationConfig {
  duration: number;             // Base animation duration in ms
  easing: string;               // CSS easing function
  staggerDelay: number;         // Delay between node animations
  highlightDuration: number;    // How long to highlight nodes
}

// Tree metrics for display
export interface TreeMetrics {
  nodeCount: number;
  height: number;
  isBalanced: boolean;
  rotationCount: number;
  lastOperationTime: number;
}

// Export/Import format
export interface TreeSnapshot {
  version: string;
  timestamp: number;
  tree: AvlNode | null;
  metadata: {
    nodeCount: number;
    height: number;
    operations: LogEntry[];
  };
}

// Algorithm step information for code tracing
export interface AlgorithmStep {
  line: number;
  description: string;
  variables: Record<string, any>;
  highlight: string[];          // Variable names to highlight
}

// Code trace state
export interface CodeTraceState {
  currentLine: number;
  algorithm: 'insert' | 'delete' | 'search' | 'rotate';
  steps: AlgorithmStep[];
  variables: Record<string, any>;
}

// Performance metrics
export interface PerformanceMetrics {
  frameRate: number;
  renderTime: number;
  operationsPerSecond: number;
  memoryUsage?: number;
}

// Theme configuration
export interface ThemeConfig {
  colors: {
    node: string;
    nodeText: string;
    edge: string;
    highlight: string;
    pivot: string;
    traversal: string;
    imbalance: string;
    success: string;
    error: string;
    background: string;
    panel: string;
    text: string;
  };
  fonts: {
    primary: string;
    monospace: string;
  };
  sizes: {
    nodeRadius: number;
    fontSize: number;
    strokeWidth: number;
  };
}

// Utility types
export type DeepReadonly<T> = {
  readonly [P in keyof T]: T[P] extends object ? DeepReadonly<T[P]> : T[P];
};

export type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

// Event types for the visualizer
export type VisualizerEvent = 
  | { type: 'INSERT'; key: number }
  | { type: 'DELETE'; key: number }
  | { type: 'SEARCH'; key: number }
  | { type: 'PLAY' }
  | { type: 'PAUSE' }
  | { type: 'STEP_FORWARD' }
  | { type: 'STEP_BACKWARD' }
  | { type: 'RESET' }
  | { type: 'SPEED_CHANGE'; speed: number }
  | { type: 'LOAD_SCENARIO'; scenario: Scenario }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'TOGGLE_THEME' };
