/**
 * Metrics Panel Component
 * Displays tree statistics and performance metrics
 */

import React from 'react';
import { useAvlStore } from '../store/useAvlStore';

export const Metrics: React.FC = () => {
  const {
    getTreeMetrics,
    log,
    showBalanceFactors,
    showHeights,
    toggleBalanceFactors,
    toggleHeights,
    darkMode,
    toggleDarkMode,
  } = useAvlStore();

  const metrics = getTreeMetrics();

  const formatTime = (timestamp: number) => {
    if (timestamp === 0) return 'Never';
    const now = Date.now();
    const diff = now - timestamp;
    if (diff < 1000) return 'Just now';
    if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`;
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    return new Date(timestamp).toLocaleTimeString();
  };

  const getOperationStats = () => {
    const insertions = log.filter(entry => entry.action === 'insert' && entry.result === 'success').length;
    const deletions = log.filter(entry => entry.action === 'delete' && entry.result === 'success').length;
    const searches = log.filter(entry => entry.action === 'search').length;
    const failures = log.filter(entry => entry.result === 'failure' || entry.result === 'duplicate').length;

    return { insertions, deletions, searches, failures };
  };

  const operationStats = getOperationStats();

  return (
    <div className="space-y-4">
      {/* Tree Statistics */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
          Tree Statistics
        </h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">
              {metrics.nodeCount}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Nodes</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">
              {metrics.height}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Height</div>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600 dark:text-gray-400">Balanced:</span>
            <span className={`text-sm font-medium ${
              metrics.isBalanced 
                ? 'text-green-600 dark:text-green-400' 
                : 'text-red-600 dark:text-red-400'
            }`}>
              {metrics.isBalanced ? '✓ Yes' : '✗ No'}
            </span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600 dark:text-gray-400">Operations:</span>
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {metrics.rotationCount}
            </span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600 dark:text-gray-400">Last Update:</span>
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {formatTime(metrics.lastOperationTime)}
            </span>
          </div>
        </div>
      </div>

      {/* Operation Statistics */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
          Operation History
        </h3>
        
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600 dark:text-gray-400">Insertions:</span>
            <span className="text-sm font-medium text-green-600 dark:text-green-400">
              {operationStats.insertions}
            </span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600 dark:text-gray-400">Deletions:</span>
            <span className="text-sm font-medium text-red-600 dark:text-red-400">
              {operationStats.deletions}
            </span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600 dark:text-gray-400">Searches:</span>
            <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
              {operationStats.searches}
            </span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600 dark:text-gray-400">Failures:</span>
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {operationStats.failures}
            </span>
          </div>
        </div>
      </div>

      {/* Display Options */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
          Display Options
        </h3>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm text-gray-700 dark:text-gray-300">
              Show Heights
            </label>
            <button
              onClick={toggleHeights}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                showHeights 
                  ? 'bg-primary-600' 
                  : 'bg-gray-200 dark:bg-gray-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  showHeights ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
          
          <div className="flex items-center justify-between">
            <label className="text-sm text-gray-700 dark:text-gray-300">
              Show Balance Factors
            </label>
            <button
              onClick={toggleBalanceFactors}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                showBalanceFactors 
                  ? 'bg-primary-600' 
                  : 'bg-gray-200 dark:bg-gray-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  showBalanceFactors ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
          
          <div className="flex items-center justify-between">
            <label className="text-sm text-gray-700 dark:text-gray-300">
              Dark Mode
            </label>
            <button
              onClick={toggleDarkMode}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                darkMode 
                  ? 'bg-primary-600' 
                  : 'bg-gray-200 dark:bg-gray-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  darkMode ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Complexity Information */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
          Complexity Analysis
        </h3>
        
        <div className="space-y-2 text-sm">
          <div>
            <div className="font-medium text-gray-900 dark:text-white">Time Complexity:</div>
            <div className="text-gray-600 dark:text-gray-400 ml-2">
              • Insert: O(log n)<br />
              • Delete: O(log n)<br />
              • Search: O(log n)
            </div>
          </div>
          
          <div>
            <div className="font-medium text-gray-900 dark:text-white">Space Complexity:</div>
            <div className="text-gray-600 dark:text-gray-400 ml-2">
              O(n) storage + O(log n) recursion
            </div>
          </div>
          
          <div>
            <div className="font-medium text-gray-900 dark:text-white">Balance Guarantee:</div>
            <div className="text-gray-600 dark:text-gray-400 ml-2">
              Height ≤ 1.44 × log₂(n + 2)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
