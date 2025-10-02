/**
 * Main App Component
 * AVL Tree Visualizer with interactive controls and animations
 */

import React, { useEffect } from "react";
import { useAvlStore } from "./store/useAvlStore";
import { Canvas } from "./components/Canvas";
import { Controls } from "./components/Controls";
import { CodeTrace } from "./components/CodeTrace";
import { Metrics } from "./components/Metrics";
import { Legend } from "./components/Legend";
import { TestVisualization } from "./components/TestVisualization";

function App() {
  const {
    darkMode,
    play,
    pause,
    stepForward,
    stepBackward,
    playing,
    insert,
    delete: deleteNode,
    search,
  } = useAvlStore();

  // Apply dark mode class to document
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      switch (e.key.toLowerCase()) {
        case " ":
          e.preventDefault();
          if (playing) {
            pause();
          } else {
            play();
          }
          break;
        case "arrowright":
          e.preventDefault();
          stepForward();
          break;
        case "arrowleft":
          e.preventDefault();
          stepBackward();
          break;
        case "i":
          e.preventDefault();
          const insertValue = prompt("Enter a number to insert:");
          if (insertValue && !isNaN(parseInt(insertValue))) {
            insert(parseInt(insertValue));
          }
          break;
        case "d":
          e.preventDefault();
          const deleteValue = prompt("Enter a number to delete:");
          if (deleteValue && !isNaN(parseInt(deleteValue))) {
            deleteNode(parseInt(deleteValue));
          }
          break;
        case "s":
          e.preventDefault();
          const searchValue = prompt("Enter a number to search:");
          if (searchValue && !isNaN(parseInt(searchValue))) {
            search(parseInt(searchValue));
          }
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    playing,
    play,
    pause,
    stepForward,
    stepBackward,
    insert,
    deleteNode,
    search,
  ]);

  return (
    <div
      className={`min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200`}
    >
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              AVL Tree Visualizer
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Interactive visualization of AVL tree operations with step-by-step
              animations
            </p>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Press{" "}
              <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">
                Space
              </kbd>{" "}
              to play/pause
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex flex-col h-[calc(100vh-80px)]">
        {/* Top Section - Main Content */}
        <div className="flex flex-1 min-h-0">
          {/* Left Panel - Controls */}
          <div className="w-80 flex-shrink-0 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 overflow-y-auto">
            <Controls />
          </div>

          {/* Center Panel - Canvas */}
          <div className="flex-1 bg-gray-50 dark:bg-gray-900 min-h-0 p-4 flex flex-col">
            <div className="flex-none" style={{ height: "44%" }}>
              <TestVisualization />
            </div>
            <div className="flex-1 min-h-[240px]">
              <Canvas />
            </div>
          </div>

          {/* Right Panel - Code Trace */}
          <div className="w-80 flex-shrink-0 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 overflow-y-auto">
            <CodeTrace />
          </div>
        </div>

        {/* Bottom Section - Metrics and Legend */}
        <div className="flex-shrink-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4">
          <div className="flex space-x-4 max-w-7xl mx-auto">
            {/* Metrics */}
            <div className="flex-1">
              <Metrics />
            </div>

            {/* Legend */}
            <div className="flex-1">
              <Legend />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
