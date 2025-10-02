/**
 * Legend Component
 * Color legend and rotation type indicators
 */

import React from 'react';
import { useAvlStore } from '../store/useAvlStore';

export const Legend: React.FC = () => {
  const { darkMode } = useAvlStore();

  // Color scheme based on theme
  const colors = {
    node: darkMode ? '#374151' : '#f3f4f6',
    highlight: '#fbbf24',
    pivot: '#f97316',
    traversal: '#8b5cf6',
    imbalance: '#ef4444',
    success: '#10b981',
    selected: '#3b82f6',
  };

  const legendItems = [
    { color: colors.node, label: 'Normal Node', description: 'Regular tree node' },
    { color: colors.traversal, label: 'Traversal Path', description: 'Nodes in current search path' },
    { color: colors.pivot, label: 'Pivot Node', description: 'Node involved in rotation' },
    { color: colors.imbalance, label: 'Imbalanced', description: 'Node with |balance factor| > 1' },
    { color: colors.success, label: 'New/Found', description: 'Recently inserted or found node' },
    { color: colors.selected, label: 'Selected', description: 'User-selected node' },
  ];

  const rotationTypes = [
    {
      type: 'LL',
      name: 'Left-Left',
      description: 'Right rotation',
      diagram: (
        <svg width="60" height="40" viewBox="0 0 60 40" className="text-gray-600 dark:text-gray-400">
          <circle cx="40" cy="10" r="6" fill="currentColor" />
          <circle cx="20" cy="25" r="6" fill="currentColor" />
          <circle cx="10" cy="35" r="4" fill="currentColor" />
          <line x1="34" y1="15" x2="26" y2="20" stroke="currentColor" strokeWidth="1" />
          <line x1="14" y1="30" x2="16" y2="28" stroke="currentColor" strokeWidth="1" />
          <text x="42" y="14" fontSize="8" fill="currentColor">y</text>
          <text x="22" y="29" fontSize="8" fill="currentColor">x</text>
        </svg>
      ),
    },
    {
      type: 'RR',
      name: 'Right-Right',
      description: 'Left rotation',
      diagram: (
        <svg width="60" height="40" viewBox="0 0 60 40" className="text-gray-600 dark:text-gray-400">
          <circle cx="20" cy="10" r="6" fill="currentColor" />
          <circle cx="40" cy="25" r="6" fill="currentColor" />
          <circle cx="50" cy="35" r="4" fill="currentColor" />
          <line x1="26" y1="15" x2="34" y2="20" stroke="currentColor" strokeWidth="1" />
          <line x1="46" y1="30" x2="44" y2="28" stroke="currentColor" strokeWidth="1" />
          <text x="18" y="14" fontSize="8" fill="currentColor">x</text>
          <text x="38" y="29" fontSize="8" fill="currentColor">y</text>
        </svg>
      ),
    },
    {
      type: 'LR',
      name: 'Left-Right',
      description: 'Left then right rotation',
      diagram: (
        <svg width="60" height="40" viewBox="0 0 60 40" className="text-gray-600 dark:text-gray-400">
          <circle cx="40" cy="10" r="6" fill="currentColor" />
          <circle cx="20" cy="25" r="6" fill="currentColor" />
          <circle cx="30" cy="35" r="4" fill="currentColor" />
          <line x1="34" y1="15" x2="26" y2="20" stroke="currentColor" strokeWidth="1" />
          <line x1="24" y1="30" x2="26" y2="32" stroke="currentColor" strokeWidth="1" />
          <text x="42" y="14" fontSize="8" fill="currentColor">z</text>
          <text x="18" y="29" fontSize="8" fill="currentColor">x</text>
          <text x="28" y="39" fontSize="8" fill="currentColor">y</text>
        </svg>
      ),
    },
    {
      type: 'RL',
      name: 'Right-Left',
      description: 'Right then left rotation',
      diagram: (
        <svg width="60" height="40" viewBox="0 0 60 40" className="text-gray-600 dark:text-gray-400">
          <circle cx="20" cy="10" r="6" fill="currentColor" />
          <circle cx="40" cy="25" r="6" fill="currentColor" />
          <circle cx="30" cy="35" r="4" fill="currentColor" />
          <line x1="26" y1="15" x2="34" y2="20" stroke="currentColor" strokeWidth="1" />
          <line x1="36" y1="30" x2="34" y2="32" stroke="currentColor" strokeWidth="1" />
          <text x="18" y="14" fontSize="8" fill="currentColor">z</text>
          <text x="38" y="29" fontSize="8" fill="currentColor">x</text>
          <text x="28" y="39" fontSize="8" fill="currentColor">y</text>
        </svg>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Color Legend */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
          Color Legend
        </h3>
        
        <div className="space-y-2">
          {legendItems.map((item, index) => (
            <div key={index} className="flex items-center space-x-3">
              <div
                className="w-4 h-4 rounded-full border-2 border-gray-300 dark:border-gray-600"
                style={{ backgroundColor: item.color }}
              />
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-900 dark:text-white">
                  {item.label}
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  {item.description}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Rotation Types */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
          Rotation Types
        </h3>
        
        <div className="space-y-3">
          {rotationTypes.map((rotation, index) => (
            <div key={index} className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                {rotation.diagram}
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-bold text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900 px-2 py-1 rounded text-xs">
                    {rotation.type}
                  </span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {rotation.name}
                  </span>
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  {rotation.description}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Balance Factor Guide */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
          Balance Factor
        </h3>
        
        <div className="space-y-2 text-sm">
          <div className="text-gray-600 dark:text-gray-400">
            <strong>Formula:</strong> height(left) - height(right)
          </div>
          
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Balanced:</span>
              <span className="font-mono text-green-600 dark:text-green-400">-1, 0, +1</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Left Heavy:</span>
              <span className="font-mono text-red-600 dark:text-red-400">&gt; +1</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Right Heavy:</span>
              <span className="font-mono text-red-600 dark:text-red-400">&lt; -1</span>
            </div>
          </div>
        </div>
      </div>

      {/* Keyboard Shortcuts */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
          Keyboard Shortcuts
        </h3>
        
        <div className="space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Play/Pause:</span>
            <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs font-mono">Space</kbd>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Step Forward:</span>
            <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs font-mono">→</kbd>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Step Backward:</span>
            <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs font-mono">←</kbd>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Insert Mode:</span>
            <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs font-mono">I</kbd>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Delete Mode:</span>
            <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs font-mono">D</kbd>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Search Mode:</span>
            <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs font-mono">S</kbd>
          </div>
        </div>
      </div>
    </div>
  );
};
