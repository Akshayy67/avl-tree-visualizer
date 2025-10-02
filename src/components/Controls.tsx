/**
 * Controls Panel Component
 * Operation controls, playback controls, and batch operations interface
 */

import React, { useState } from "react";
import { useAvlStore } from "../store/useAvlStore";
import { PREDEFINED_SCENARIOS, getScenariosByCategory } from "../avl/scenarios";

export const Controls: React.FC = () => {
  const {
    insert,
    delete: deleteNode,
    search,
    play,
    pause,
    stepForward,
    stepBackward,
    reset,
    setSpeed,
    goToFrame,
    undo,
    redo,
    clearTree,
    insertBatch,
    deleteBatch,
    loadScenario,
    exportTree,
    importTree,
    playing,
    speed,
    frames,
    currentFrame,
    history,
    cursor,
    autoPlay,
    toggleAutoPlay,
  } = useAvlStore();

  const [inputValue, setInputValue] = useState("");
  const [batchInput, setBatchInput] = useState("");
  const [activeTab, setActiveTab] = useState<"single" | "batch" | "scenarios">(
    "single"
  );

  const handleSingleOperation = (operation: "insert" | "delete" | "search") => {
    const value = parseInt(inputValue.trim());
    if (isNaN(value)) {
      alert("Please enter a valid number");
      return;
    }

    switch (operation) {
      case "insert":
        insert(value);
        break;
      case "delete":
        deleteNode(value);
        break;
      case "search":
        search(value);
        break;
    }

    setInputValue("");
  };

  const handleBatchOperation = (operation: "insert" | "delete") => {
    const values = batchInput
      .split(",")
      .map((v) => parseInt(v.trim()))
      .filter((v) => !isNaN(v));

    if (values.length === 0) {
      alert("Please enter valid numbers separated by commas");
      return;
    }

    switch (operation) {
      case "insert":
        insertBatch(values);
        break;
      case "delete":
        deleteBatch(values);
        break;
    }

    setBatchInput("");
  };

  const handleKeyPress = (
    e: React.KeyboardEvent,
    operation: "insert" | "delete" | "search"
  ) => {
    if (e.key === "Enter") {
      handleSingleOperation(operation);
    }
  };

  const formatTime = (ms: number) => {
    return `${(ms / 1000).toFixed(1)}s`;
  };

  return (
    <div className="p-4 h-full flex flex-col space-y-6 overflow-y-auto">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
          AVL Tree Controls
        </h2>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          Interactive visualization of AVL tree operations
        </div>
      </div>

      {/* Operation Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab("single")}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === "single"
                ? "border-blue-500 text-blue-600 dark:text-blue-400"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
            }`}
          >
            Single Operations
          </button>
          <button
            onClick={() => setActiveTab("batch")}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === "batch"
                ? "border-blue-500 text-blue-600 dark:text-blue-400"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
            }`}
          >
            Batch Operations
          </button>
          <button
            onClick={() => setActiveTab("scenarios")}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === "scenarios"
                ? "border-blue-500 text-blue-600 dark:text-blue-400"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
            }`}
          >
            Scenarios
          </button>
        </nav>
      </div>

      {/* Single Operations */}
      {activeTab === "single" && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Enter a number:
            </label>
            <input
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => handleKeyPress(e, "insert")}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="e.g., 42"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleSingleOperation("insert")}
              className="px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm font-medium"
            >
              Insert
            </button>
            <button
              onClick={() => handleSingleOperation("delete")}
              className="px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 text-sm font-medium"
            >
              Delete
            </button>
            <button
              onClick={() => handleSingleOperation("search")}
              className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium"
            >
              Search
            </button>
          </div>
        </div>
      )}

      {/* Batch Operations */}
      {activeTab === "batch" && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Enter numbers (comma-separated):
            </label>
            <input
              type="text"
              value={batchInput}
              onChange={(e) => setBatchInput(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="e.g., 10, 20, 30, 40"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleBatchOperation("insert")}
              className="px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm font-medium"
            >
              Batch Insert
            </button>
            <button
              onClick={() => handleBatchOperation("delete")}
              className="px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 text-sm font-medium"
            >
              Batch Delete
            </button>
          </div>
        </div>
      )}

      {/* Scenarios */}
      {activeTab === "scenarios" && (
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Predefined Scenarios
            </h4>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {getScenariosByCategory("rotation")
                .slice(0, 4)
                .map((scenario) => (
                  <button
                    key={scenario.id}
                    onClick={() => loadScenario(scenario)}
                    className="w-full text-left px-3 py-2 bg-purple-50 dark:bg-purple-900 text-purple-700 dark:text-purple-300 rounded-md hover:bg-purple-100 dark:hover:bg-purple-800 text-sm"
                  >
                    <div className="font-medium">{scenario.name}</div>
                    <div className="text-xs opacity-75">
                      {scenario.description}
                    </div>
                  </button>
                ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Pattern Tests
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {getScenariosByCategory("pattern")
                .slice(0, 4)
                .map((scenario) => (
                  <button
                    key={scenario.id}
                    onClick={() => loadScenario(scenario)}
                    className="px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    {scenario.name
                      .replace(" Input", "")
                      .replace(" Sequence", "")}
                  </button>
                ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Import/Export
            </h4>
            <div className="space-y-2">
              <button
                onClick={() => {
                  const data = exportTree();
                  navigator.clipboard.writeText(data);
                  alert("Tree data copied to clipboard!");
                }}
                className="w-full px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 text-sm"
              >
                Export Tree
              </button>
              <button
                onClick={() => {
                  const data = prompt("Paste tree data:");
                  if (data) {
                    try {
                      importTree(data);
                      alert("Tree imported successfully!");
                    } catch (error) {
                      alert("Invalid tree data format");
                    }
                  }
                }}
                className="w-full px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 text-sm"
              >
                Import Tree
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Animation Controls */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Animation Controls
        </h3>

        {/* Playback Controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={stepBackward}
            disabled={currentFrame === 0}
            className="p-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Step Backward"
          >
            ⏮
          </button>

          <button
            onClick={playing ? pause : play}
            disabled={frames.length === 0}
            className="p-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            title={playing ? "Pause" : "Play"}
          >
            {playing ? "⏸" : "▶"}
          </button>

          <button
            onClick={stepForward}
            disabled={currentFrame >= frames.length - 1}
            className="p-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Step Forward"
          >
            ⏭
          </button>

          <button
            onClick={reset}
            className="p-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500"
            title="Reset Animation"
          >
            ⏹
          </button>
        </div>

        {/* Speed Control */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Speed: {speed}x
          </label>
          <input
            type="range"
            min="0.25"
            max="2"
            step="0.25"
            value={speed}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
            className="w-full"
          />
        </div>

        {/* Frame Progress */}
        {frames.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Frame: {currentFrame + 1} / {frames.length}
            </label>
            <input
              type="range"
              min="0"
              max={frames.length - 1}
              value={currentFrame}
              onChange={(e) => goToFrame(parseInt(e.target.value))}
              className="w-full"
            />
          </div>
        )}

        {/* Auto-play Toggle */}
        <div className="flex items-center">
          <input
            type="checkbox"
            id="autoplay"
            checked={autoPlay}
            onChange={toggleAutoPlay}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label
            htmlFor="autoplay"
            className="ml-2 block text-sm text-gray-700 dark:text-gray-300"
          >
            Auto-play animations
          </label>
        </div>
      </div>

      {/* History Controls */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          History
        </h3>

        <div className="flex space-x-2">
          <button
            onClick={undo}
            disabled={cursor <= 0}
            className="flex-1 px-3 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            Undo
          </button>
          <button
            onClick={redo}
            disabled={cursor >= history.length - 1}
            className="flex-1 px-3 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            Redo
          </button>
        </div>

        <button
          onClick={clearTree}
          className="w-full px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 text-sm font-medium"
        >
          Clear Tree
        </button>
      </div>

      {/* Quick Scenarios */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Quick Scenarios
        </h3>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <button
            onClick={() => {
              clearTree();
              insertBatch([50, 40, 30]);
            }}
            className="px-2 py-1 bg-purple-600 text-white rounded hover:bg-purple-700"
          >
            LL Rotation
          </button>
          <button
            onClick={() => {
              clearTree();
              insertBatch([10, 20, 30]);
            }}
            className="px-2 py-1 bg-purple-600 text-white rounded hover:bg-purple-700"
          >
            RR Rotation
          </button>
          <button
            onClick={() => {
              clearTree();
              insertBatch([30, 10, 20]);
            }}
            className="px-2 py-1 bg-purple-600 text-white rounded hover:bg-purple-700"
          >
            LR Rotation
          </button>
          <button
            onClick={() => {
              clearTree();
              insertBatch([30, 50, 40]);
            }}
            className="px-2 py-1 bg-purple-600 text-white rounded hover:bg-purple-700"
          >
            RL Rotation
          </button>
        </div>
      </div>
    </div>
  );
};
