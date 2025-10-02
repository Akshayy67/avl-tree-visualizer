/**
 * Zustand Store for AVL Tree Visualizer
 * Centralized state management for tree state, animations, and UI
 */

import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import {
  AvlNode,
  AvlState,
  Frame,
  LogEntry,
  HighlightInfo,
  Scenario,
  TreeMetrics,
  VisualizerEvent,
  LayoutConfig,
} from "../avl/avl.types";
import {
  insertNode,
  deleteNode,
  searchNode,
  cloneNode,
  getTreeStats,
} from "../avl/avl.core";
import {
  generateInsertFrames,
  generateDeleteFrames,
  generateSearchFrames,
} from "../avl/avl.generator";
import { calculateLayout, DEFAULT_LAYOUT_CONFIG } from "../avl/avl.layout";

// Initial state
const initialState: AvlState = {
  root: null,
  history: [],
  cursor: -1,
  frames: [],
  currentFrame: 0,
  playing: false,
  speed: 1.0,
  log: [],
  highlight: { pathKeys: [], pivotKeys: [] },
  selectedNode: undefined,
  autoPlay: false,
  showBalanceFactors: true,
  showHeights: true,
  darkMode: false,
};

// Store interface
interface AvlStore extends AvlState {
  // Tree operations
  insert: (key: number) => void;
  delete: (key: number) => void;
  search: (key: number) => void;

  // Animation controls
  play: () => void;
  pause: () => void;
  stepForward: () => void;
  stepBackward: () => void;
  reset: () => void;
  setSpeed: (speed: number) => void;
  goToFrame: (frameIndex: number) => void;

  // History management
  undo: () => void;
  redo: () => void;
  saveSnapshot: () => void;

  // Batch operations
  insertBatch: (keys: number[]) => void;
  deleteBatch: (keys: number[]) => void;

  // Scenario management
  loadScenario: (scenario: Scenario) => void;
  clearTree: () => void;

  // UI state
  setSelectedNode: (key?: number) => void;
  toggleAutoPlay: () => void;
  toggleBalanceFactors: () => void;
  toggleHeights: () => void;
  toggleDarkMode: () => void;

  // Utility functions
  getTreeMetrics: () => TreeMetrics;
  exportTree: () => string;
  importTree: (data: string) => void;

  // Layout
  layoutConfig: LayoutConfig;
  setLayoutConfig: (config: Partial<LayoutConfig>) => void;
}

// Create the store
export const useAvlStore = create<AvlStore>()(
  subscribeWithSelector((set, get) => ({
    ...initialState,
    layoutConfig: DEFAULT_LAYOUT_CONFIG,

    // Tree operations
    insert: (key: number) => {
      const state = get();
      console.log("Insert called with key:", key, "current root:", state.root);

      // Check for duplicates
      if (searchNode(state.root, key)) {
        const logEntry: LogEntry = {
          id: `log-${Date.now()}`,
          action: "insert",
          key,
          step: state.log.length,
          timestamp: Date.now(),
          result: "duplicate",
          message: `Key ${key} already exists`,
        };

        set({
          log: [...state.log, logEntry],
        });
        return;
      }

      // Generate animation frames
      const generator = generateInsertFrames(state.root, key);
      const frames: Frame[] = [];
      let result = state.root;

      try {
        let next = generator.next();
        while (!next.done) {
          frames.push(next.value);
          next = generator.next();
        }
        result = next.value;
      } catch (error) {
        console.error("Error generating insert frames:", error);
        result = insertNode(state.root, key);
      }

      // Apply layout to the final result
      const layoutResult = calculateLayout(result, state.layoutConfig);

      // Update frames with layout information
      const layoutFrames = frames.map((frame) => ({
        ...frame,
        tree: frame.tree
          ? calculateLayout(frame.tree, state.layoutConfig)
          : null,
      }));

      // Add final frame
      layoutFrames.push({
        tree: layoutResult,
        caption: `Insertion of ${key} complete`,
        stepType: "complete" as const,
        highlight: { pathKeys: [], pivotKeys: [] },
      });

      const logEntry: LogEntry = {
        id: `log-${Date.now()}`,
        action: "insert",
        key,
        step: state.log.length,
        timestamp: Date.now(),
        result: "success",
      };

      console.log(
        "Setting new root:",
        layoutResult,
        "frames:",
        layoutFrames.length
      );
      set({
        root: layoutResult,
        frames: layoutFrames,
        currentFrame: 0,
        log: [...state.log, logEntry],
        playing: state.autoPlay,
      });

      // Save snapshot for undo/redo
      get().saveSnapshot();
    },

    delete: (key: number) => {
      const state = get();

      if (!searchNode(state.root, key)) {
        const logEntry: LogEntry = {
          id: `log-${Date.now()}`,
          action: "delete",
          key,
          step: state.log.length,
          timestamp: Date.now(),
          result: "failure",
          message: `Key ${key} not found`,
        };

        set({
          log: [...state.log, logEntry],
        });
        return;
      }

      // Generate animation frames
      const generator = generateDeleteFrames(state.root, key);
      const frames: Frame[] = [];
      let result = state.root;

      try {
        let next = generator.next();
        while (!next.done) {
          frames.push(next.value);
          next = generator.next();
        }
        result = next.value;
      } catch (error) {
        console.error("Error generating delete frames:", error);
        result = deleteNode(state.root, key);
      }

      // Apply layout
      const layoutResult = calculateLayout(result, state.layoutConfig);

      // Update frames with layout
      const layoutFrames = frames.map((frame) => ({
        ...frame,
        tree: frame.tree
          ? calculateLayout(frame.tree, state.layoutConfig)
          : null,
      }));

      layoutFrames.push({
        tree: layoutResult,
        caption: `Deletion of ${key} complete`,
        stepType: "complete" as const,
        highlight: { pathKeys: [], pivotKeys: [] },
      });

      const logEntry: LogEntry = {
        id: `log-${Date.now()}`,
        action: "delete",
        key,
        step: state.log.length,
        timestamp: Date.now(),
        result: "success",
      };

      set({
        root: layoutResult,
        frames: layoutFrames,
        currentFrame: 0,
        log: [...state.log, logEntry],
        playing: state.autoPlay,
      });

      get().saveSnapshot();
    },

    search: (key: number) => {
      const state = get();

      // Generate animation frames
      const generator = generateSearchFrames(state.root, key);
      const frames: Frame[] = [];
      let result = null;

      try {
        let next = generator.next();
        while (!next.done) {
          frames.push(next.value);
          next = generator.next();
        }
        result = next.value;
      } catch (error) {
        console.error("Error generating search frames:", error);
        result = searchNode(state.root, key);
      }

      // Apply layout to frames
      const layoutFrames = frames.map((frame) => ({
        ...frame,
        tree: frame.tree
          ? calculateLayout(frame.tree, state.layoutConfig)
          : null,
      }));

      const logEntry: LogEntry = {
        id: `log-${Date.now()}`,
        action: "search",
        key,
        step: state.log.length,
        timestamp: Date.now(),
        result: result ? "success" : "failure",
        message: result ? `Found ${key}` : `${key} not found`,
      };

      set({
        frames: layoutFrames,
        currentFrame: 0,
        log: [...state.log, logEntry],
        playing: state.autoPlay,
        selectedNode: result ? key : undefined,
      });
    },

    // Animation controls
    play: () => set({ playing: true }),
    pause: () => set({ playing: false }),

    stepForward: () => {
      const state = get();
      if (state.currentFrame < state.frames.length - 1) {
        set({ currentFrame: state.currentFrame + 1 });
      }
    },

    stepBackward: () => {
      const state = get();
      if (state.currentFrame > 0) {
        set({ currentFrame: state.currentFrame - 1 });
      }
    },

    reset: () => {
      set({
        frames: [],
        currentFrame: 0,
        playing: false,
        highlight: { pathKeys: [], pivotKeys: [] },
        selectedNode: undefined,
      });
    },

    setSpeed: (speed: number) =>
      set({ speed: Math.max(0.25, Math.min(2, speed)) }),

    goToFrame: (frameIndex: number) => {
      const state = get();
      const clampedIndex = Math.max(
        0,
        Math.min(frameIndex, state.frames.length - 1)
      );
      set({ currentFrame: clampedIndex });
    },

    // History management
    undo: () => {
      const state = get();
      if (state.cursor > 0) {
        const newCursor = state.cursor - 1;
        const previousTree = state.history[newCursor];
        const layoutTree = calculateLayout(previousTree, state.layoutConfig);

        set({
          root: layoutTree,
          cursor: newCursor,
          frames: [],
          currentFrame: 0,
          playing: false,
        });
      }
    },

    redo: () => {
      const state = get();
      if (state.cursor < state.history.length - 1) {
        const newCursor = state.cursor + 1;
        const nextTree = state.history[newCursor];
        const layoutTree = calculateLayout(nextTree, state.layoutConfig);

        set({
          root: layoutTree,
          cursor: newCursor,
          frames: [],
          currentFrame: 0,
          playing: false,
        });
      }
    },

    saveSnapshot: () => {
      const state = get();
      const snapshot = cloneNode(state.root);
      const newHistory = state.history.slice(0, state.cursor + 1);
      newHistory.push(snapshot);

      // Limit history size
      const maxHistory = 50;
      if (newHistory.length > maxHistory) {
        newHistory.shift();
      }

      set({
        history: newHistory,
        cursor: newHistory.length - 1,
      });
    },

    // Batch operations
    insertBatch: (keys: number[]) => {
      keys.forEach((key) => get().insert(key));
    },

    deleteBatch: (keys: number[]) => {
      keys.forEach((key) => get().delete(key));
    },

    // Scenario management
    loadScenario: (scenario: Scenario) => {
      get().clearTree();

      // Insert keys one by one
      scenario.insertions.forEach((key) => {
        get().insert(key);
      });

      // Delete keys if specified
      scenario.deletions.forEach((key) => {
        get().delete(key);
      });
    },

    clearTree: () => {
      set({
        root: null,
        frames: [],
        currentFrame: 0,
        playing: false,
        log: [],
        highlight: { pathKeys: [], pivotKeys: [] },
        selectedNode: undefined,
        history: [],
        cursor: -1,
      });
    },

    // UI state
    setSelectedNode: (key?: number) => set({ selectedNode: key }),
    toggleAutoPlay: () => set((state) => ({ autoPlay: !state.autoPlay })),
    toggleBalanceFactors: () =>
      set((state) => ({ showBalanceFactors: !state.showBalanceFactors })),
    toggleHeights: () => set((state) => ({ showHeights: !state.showHeights })),
    toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),

    // Utility functions
    getTreeMetrics: (): TreeMetrics => {
      const state = get();
      const stats = getTreeStats(state.root);

      return {
        nodeCount: stats.nodeCount,
        height: stats.height,
        isBalanced: stats.isBalanced,
        rotationCount: state.log.filter(
          (entry) => entry.action === "insert" || entry.action === "delete"
        ).length,
        lastOperationTime:
          state.log.length > 0 ? state.log[state.log.length - 1].timestamp : 0,
      };
    },

    exportTree: (): string => {
      const state = get();
      return JSON.stringify(
        {
          version: "1.0",
          timestamp: Date.now(),
          tree: state.root,
          metadata: {
            nodeCount: getTreeStats(state.root).nodeCount,
            height: getTreeStats(state.root).height,
            operations: state.log,
          },
        },
        null,
        2
      );
    },

    importTree: (data: string) => {
      try {
        const parsed = JSON.parse(data);
        const layoutTree = calculateLayout(parsed.tree, get().layoutConfig);

        set({
          root: layoutTree,
          log: parsed.metadata?.operations || [],
          frames: [],
          currentFrame: 0,
          playing: false,
        });

        get().saveSnapshot();
      } catch (error) {
        console.error("Error importing tree:", error);
      }
    },

    // Layout
    setLayoutConfig: (config: Partial<LayoutConfig>) => {
      const state = get();
      const newConfig = { ...state.layoutConfig, ...config };
      const layoutTree = calculateLayout(state.root, newConfig);

      set({
        layoutConfig: newConfig,
        root: layoutTree,
      });
    },
  }))
);

// Auto-play animation effect
let animationInterval: NodeJS.Timeout | null = null;

useAvlStore.subscribe(
  (state) => ({
    playing: state.playing,
    speed: state.speed,
    currentFrame: state.currentFrame,
    frames: state.frames,
  }),
  ({ playing, speed, currentFrame, frames }) => {
    if (animationInterval) {
      clearInterval(animationInterval);
      animationInterval = null;
    }

    if (playing && frames.length > 0) {
      const interval = 1000 / speed; // Base interval of 1 second, adjusted by speed

      animationInterval = setInterval(() => {
        const state = useAvlStore.getState();
        if (state.currentFrame < state.frames.length - 1) {
          state.stepForward();
        } else {
          state.pause();
        }
      }, interval);
    }
  }
);
