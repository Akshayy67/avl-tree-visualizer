/**
 * Code Trace Panel Component
 * Shows pseudocode with synchronized highlighting and variable tracking
 */

import React, { useMemo } from "react";
import { useAvlStore } from "../store/useAvlStore";

// Pseudocode for different algorithms
const ALGORITHMS = {
  insert: [
    "1. function insert(node, key):",
    "2.   if node is null:",
    "3.     return new Node(key)",
    "4.   if key < node.key:",
    "5.     node.left = insert(node.left, key)",
    "6.   else if key > node.key:",
    "7.     node.right = insert(node.right, key)",
    "8.   else:",
    "9.     return node  // duplicate key",
    "10.  node.height = 1 + max(height(node.left), height(node.right))",
    "11.  balance = getBalance(node)",
    "12.  if balance > 1 and key < node.left.key:",
    "13.    return rotateRight(node)  // LL case",
    "14.  if balance < -1 and key > node.right.key:",
    "15.    return rotateLeft(node)   // RR case",
    "16.  if balance > 1 and key > node.left.key:",
    "17.    node.left = rotateLeft(node.left)",
    "18.    return rotateRight(node)  // LR case",
    "19.  if balance < -1 and key < node.right.key:",
    "20.    node.right = rotateRight(node.right)",
    "21.    return rotateLeft(node)   // RL case",
    "22.  return node",
  ],
  delete: [
    "1. function delete(node, key):",
    "2.   if node is null:",
    "3.     return null",
    "4.   if key < node.key:",
    "5.     node.left = delete(node.left, key)",
    "6.   else if key > node.key:",
    "7.     node.right = delete(node.right, key)",
    "8.   else:",
    "9.     if node.left is null or node.right is null:",
    "10.      temp = node.left ? node.left : node.right",
    "11.      if temp is null:",
    "12.        return null",
    "13.      else:",
    "14.        return temp",
    "15.    else:",
    "16.      temp = findMin(node.right)",
    "17.      node.key = temp.key",
    "18.      node.right = delete(node.right, temp.key)",
    "19.  node.height = 1 + max(height(node.left), height(node.right))",
    "20.  balance = getBalance(node)",
    "21.  if balance > 1 and getBalance(node.left) >= 0:",
    "22.    return rotateRight(node)  // LL case",
    "23.  if balance < -1 and getBalance(node.right) <= 0:",
    "24.    return rotateLeft(node)   // RR case",
    "25.  if balance > 1 and getBalance(node.left) < 0:",
    "26.    node.left = rotateLeft(node.left)",
    "27.    return rotateRight(node)  // LR case",
    "28.  if balance < -1 and getBalance(node.right) > 0:",
    "29.    node.right = rotateRight(node.right)",
    "30.    return rotateLeft(node)   // RL case",
    "31.  return node",
  ],
  search: [
    "1. function search(node, key):",
    "2.   if node is null or node.key == key:",
    "3.     return node",
    "4.   if key < node.key:",
    "5.     return search(node.left, key)",
    "6.   else:",
    "7.     return search(node.right, key)",
  ],
  rotate: [
    "1. function rotateRight(y):",
    "2.   x = y.left",
    "3.   T2 = x.right",
    "4.   x.right = y",
    "5.   y.left = T2",
    "6.   updateHeight(y)",
    "7.   updateHeight(x)",
    "8.   return x",
    "",
    "9. function rotateLeft(x):",
    "10.  y = x.right",
    "11.  T2 = y.left",
    "12.  y.left = x",
    "13.  x.right = T2",
    "14.  updateHeight(x)",
    "15.  updateHeight(y)",
    "16.  return y",
  ],
};

export const CodeTrace: React.FC = () => {
  const { frames, currentFrame, log } = useAvlStore();

  // Determine current algorithm and step
  const { algorithm, currentLine, variables } = useMemo(() => {
    if (frames.length === 0 || currentFrame >= frames.length) {
      return { algorithm: "insert", currentLine: -1, variables: {} };
    }

    const frame = frames[currentFrame];
    const stepType = frame.stepType;
    const variables = frame.variables || {};

    // Determine algorithm based on step type and recent log entries
    let algorithm: keyof typeof ALGORITHMS = "insert";
    if (log.length > 0) {
      const lastLog = log[log.length - 1];
      algorithm = lastLog.action as keyof typeof ALGORITHMS;
    }

    // Map step types to approximate line numbers
    let currentLine = -1;
    switch (stepType) {
      case "traversal":
        if (algorithm === "insert") {
          currentLine = variables.currentNode ? 4 : 2;
        } else if (algorithm === "delete") {
          currentLine = variables.currentNode ? 4 : 2;
        } else if (algorithm === "search") {
          currentLine = variables.currentNode ? 2 : 1;
        }
        break;
      case "insertion":
        currentLine = algorithm === "insert" ? 3 : -1;
        break;
      case "deletion":
        if (algorithm === "delete") {
          currentLine = variables.hasChildren ? 16 : 10;
        }
        break;
      case "rebalance":
        currentLine = algorithm === "insert" ? 10 : 19;
        break;
      case "rotation":
        if (frame.highlight?.rotation) {
          algorithm = "rotate";
          const rotationType = frame.highlight.rotation;
          if (rotationType === "LL" || rotationType === "LR") {
            currentLine = 1; // rotateRight
          } else {
            currentLine = 9; // rotateLeft
          }
        }
        break;
      case "complete":
        currentLine =
          algorithm === "insert" ? 22 : algorithm === "delete" ? 31 : 7;
        break;
    }

    return { algorithm, currentLine, variables };
  }, [frames, currentFrame, log]);

  const currentAlgorithm = ALGORITHMS[algorithm] || ALGORITHMS.insert;

  return (
    <div className="p-4 h-full flex flex-col space-y-4 overflow-y-auto">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
          Algorithm Trace
        </h2>
        <div className="text-sm text-gray-600 dark:text-gray-400 capitalize">
          {algorithm} Operation
        </div>
      </div>

      {/* Algorithm Selection */}
      <div className="flex space-x-2">
        {Object.keys(ALGORITHMS).map((alg) => (
          <button
            key={alg}
            className={`px-3 py-1 text-xs rounded-md capitalize ${
              algorithm === alg
                ? "bg-primary-600 text-white"
                : "bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-500"
            }`}
          >
            {alg}
          </button>
        ))}
      </div>

      {/* Pseudocode */}
      <div className="flex-1 overflow-auto">
        <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 font-mono text-sm">
          {currentAlgorithm.map((line, index) => {
            const lineNumber = index + 1;
            const isActive = lineNumber === currentLine;
            const isEmpty = line.trim() === "";

            return (
              <div
                key={index}
                className={`py-1 px-2 rounded transition-colors ${
                  isActive
                    ? "bg-yellow-200 dark:bg-yellow-800 border-l-4 border-yellow-500"
                    : isEmpty
                    ? ""
                    : "hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <span
                  className={`${
                    isActive
                      ? "text-yellow-900 dark:text-yellow-100 font-bold"
                      : "text-gray-700 dark:text-gray-300"
                  }`}
                >
                  {line}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Current Variables */}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Variables
        </h3>
        <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3 space-y-2">
          {Object.keys(variables).length === 0 ? (
            <div className="text-sm text-gray-500 dark:text-gray-400 italic">
              No variables to display
            </div>
          ) : (
            Object.entries(variables).map(([key, value]) => (
              <div key={key} className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {key}:
                </span>
                <span className="text-sm text-gray-900 dark:text-white font-mono">
                  {typeof value === "object"
                    ? JSON.stringify(value)
                    : String(value)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Step Information */}
      {frames.length > 0 && currentFrame < frames.length && (
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Current Step
          </h3>
          <div className="bg-blue-50 dark:bg-blue-900 rounded-lg p-3">
            <div className="text-sm text-blue-900 dark:text-blue-100">
              <div className="font-medium mb-1">
                Step {currentFrame + 1} of {frames.length}
              </div>
              <div className="text-xs opacity-75 capitalize">
                Type: {frames[currentFrame].stepType}
              </div>
              {frames[currentFrame].caption && (
                <div className="mt-2 text-sm">
                  {frames[currentFrame].caption}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Complexity Information */}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Complexity
        </h3>
        <div className="bg-green-50 dark:bg-green-900 rounded-lg p-3 text-sm">
          <div className="text-green-900 dark:text-green-100">
            <div className="font-medium">Time Complexity:</div>
            <div className="text-xs mt-1">
              • Insert: O(log n)
              <br />
              • Delete: O(log n)
              <br />
              • Search: O(log n)
              <br />• Rotation: O(1)
            </div>
            <div className="font-medium mt-2">Space Complexity:</div>
            <div className="text-xs mt-1">O(log n) - recursive call stack</div>
          </div>
        </div>
      </div>

      {/* Rotation Guide */}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Rotation Guide
        </h3>
        <div className="bg-purple-50 dark:bg-purple-900 rounded-lg p-3 text-xs">
          <div className="text-purple-900 dark:text-purple-100 space-y-1">
            <div>
              <strong>LL:</strong> Left-Left case → Right rotation
            </div>
            <div>
              <strong>RR:</strong> Right-Right case → Left rotation
            </div>
            <div>
              <strong>LR:</strong> Left-Right case → Left then Right
            </div>
            <div>
              <strong>RL:</strong> Right-Left case → Right then Left
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
