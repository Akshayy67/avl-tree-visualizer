/**
 * Canvas Component for AVL Tree Visualization
 * SVG-based tree renderer with D3.js integration and animations
 */

import React, { useEffect, useRef, useMemo } from "react";
import * as d3 from "d3";
import { useAvlStore } from "../store/useAvlStore";
import { AvlNode, HighlightInfo } from "../avl/avl.types";
import { getBalanceFactor } from "../avl/avl.core";

interface CanvasProps {
  className?: string;
}

export const Canvas: React.FC<CanvasProps> = ({ className = "" }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const {
    root,
    frames,
    currentFrame,
    highlight,
    selectedNode,
    showBalanceFactors,
    showHeights,
    darkMode,
    layoutConfig,
    setSelectedNode,
  } = useAvlStore();

  // Get current tree state from frames or root
  const currentTree = useMemo(() => {
    console.log("Canvas - computing currentTree:", {
      framesLength: frames.length,
      currentFrame,
      hasRoot: !!root,
      rootKey: root?.key,
    });

    // Debug: Log all frames
    if (frames.length > 0) {
      console.log(
        "Canvas - all frames:",
        frames.map((f, i) => ({
          index: i,
          hasTree: !!f.tree,
          treeKey: f.tree?.key,
          caption: f.caption,
          stepType: f.stepType,
        }))
      );
    }

    // If we have frames and a valid current frame, use the frame tree
    if (
      frames.length > 0 &&
      currentFrame >= 0 &&
      currentFrame < frames.length
    ) {
      const frame = frames[currentFrame];
      const frameTree = frame.tree;
      console.log("Canvas - using frame tree:", {
        frameIndex: currentFrame,
        hasTree: !!frameTree,
        treeKey: frameTree?.key,
        caption: frame.caption,
      });

      // If frame tree exists, use it; otherwise fall back to root
      if (frameTree) {
        return frameTree;
      }
    }

    // Otherwise use the root
    console.log("Canvas - using root:", root?.key || "null");
    return root;
  }, [frames, currentFrame, root]);

  // Get current highlight info
  const currentHighlight = useMemo(() => {
    if (frames.length > 0 && currentFrame < frames.length) {
      return frames[currentFrame].highlight || { pathKeys: [], pivotKeys: [] };
    }
    return highlight;
  }, [frames, currentFrame, highlight]);

  // Color scheme based on theme
  const colors = useMemo(
    () => ({
      node: darkMode ? "#374151" : "#f3f4f6",
      nodeText: darkMode ? "#f9fafb" : "#111827",
      nodeBorder: darkMode ? "#6b7280" : "#d1d5db",
      edge: darkMode ? "#6b7280" : "#9ca3af",
      highlight: "#fbbf24",
      pivot: "#f97316",
      traversal: "#8b5cf6",
      imbalance: "#ef4444",
      success: "#10b981",
      selected: "#3b82f6",
      background: darkMode ? "#111827" : "#ffffff",
    }),
    [darkMode]
  );

  // Render the tree
  useEffect(() => {
    console.log(
      "Canvas render effect - currentTree:",
      currentTree?.key || "null"
    );
    console.log("Canvas render effect - root:", root?.key || "null");
    console.log(
      "Canvas render effect - frames:",
      frames.length,
      "currentFrame:",
      currentFrame
    );

    if (!svgRef.current) {
      console.log("Canvas render effect - no SVG ref");
      return;
    }

    if (!currentTree) {
      console.log(
        "Canvas render effect - no currentTree, checking root fallback"
      );

      // Try to render root directly as fallback
      if (root) {
        console.log("Canvas render effect - using root as fallback:", root.key);
        const svg = d3.select(svgRef.current);
        svg.selectAll("*").remove();

        // Simple fallback rendering
        const nodeGroup = svg.append("g").attr("class", "nodes");
        nodeGroup
          .append("circle")
          .attr("cx", 300)
          .attr("cy", 200)
          .attr("r", 25)
          .attr("fill", "#f3f4f6")
          .attr("stroke", "#d1d5db")
          .attr("stroke-width", 2);

        nodeGroup
          .append("text")
          .attr("x", 300)
          .attr("y", 200)
          .attr("text-anchor", "middle")
          .attr("dy", "0.35em")
          .attr("font-family", "Arial, sans-serif")
          .attr("font-size", "14px")
          .attr("font-weight", "bold")
          .attr("fill", "#111827")
          .text(root.key);

        console.log("Canvas render effect - fallback rendering complete");
        return;
      }

      console.log("Canvas render effect - no tree data, clearing SVG");
      const svg = d3.select(svgRef.current);
      svg.selectAll("*").remove();
      return;
    }

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    // Ensure SVG has dimensions on initial render
    if (svgRef.current) {
      const container = svgRef.current.parentElement;
      if (container) {
        const { width, height } = container.getBoundingClientRect();
        const finalHeight = Math.max(height, 400);
        d3.select(svgRef.current).attr("width", width || 800).attr("height", finalHeight || 600);
      }
    }

    // Create groups for edges and nodes
    const edgeGroup = svg.append("g").attr("class", "edges");
    const nodeGroup = svg.append("g").attr("class", "nodes");

    // Collect all nodes and edges
    const nodes: AvlNode[] = [];
    const edges: { source: AvlNode; target: AvlNode }[] = [];

    function traverse(node: AvlNode) {
      nodes.push(node);
      if (node.left) {
        edges.push({ source: node, target: node.left });
        traverse(node.left);
      }
      if (node.right) {
        edges.push({ source: node, target: node.right });
        traverse(node.right);
      }
    }

    traverse(currentTree);
    console.log(
      "Canvas - nodes:",
      nodes.length,
      "edges:",
      edges.length,
      "first node:",
      nodes[0]
    );

    // Get actual SVG dimensions for scaling
    const svgElement = svgRef.current;
    const actualWidth = svgElement
      ? parseFloat(svgElement.getAttribute("width") || "800")
      : 800;
    const actualHeight = svgElement
      ? parseFloat(svgElement.getAttribute("height") || "600")
      : 600;

    // Scale positions to fit actual canvas
    const scaleX = actualWidth / layoutConfig.canvasWidth;
    const scaleY = actualHeight / layoutConfig.canvasHeight;

    console.log("Canvas - scaling:", {
      actualWidth,
      actualHeight,
      scaleX,
      scaleY,
    });

    // Apply scaling to node positions
    nodes.forEach((node) => {
      if (node.x !== undefined) node.x *= scaleX;
      if (node.y !== undefined) node.y *= scaleY;
    });

    // Render edges
    const edgeSelection = edgeGroup
      .selectAll("line")
      .data(edges)
      .enter()
      .append("line")
      .attr("x1", (d) => d.source.x || 0)
      .attr("y1", (d) => d.source.y || 0)
      .attr("x2", (d) => d.target.x || 0)
      .attr("y2", (d) => d.target.y || 0)
      .attr("stroke", colors.edge)
      .attr("stroke-width", 2)
      .attr("class", "tree-edge");

    // Render nodes
    const nodeSelection = nodeGroup
      .selectAll("g")
      .data(nodes)
      .enter()
      .append("g")
      .attr("class", "tree-node")
      .attr("transform", (d) => `translate(${d.x || 0}, ${d.y || 0})`)
      .style("cursor", "pointer")
      .on("click", (event, d) => {
        setSelectedNode(selectedNode === d.key ? undefined : d.key);
      });

    // Node circles
    nodeSelection
      .append("circle")
      .attr("r", layoutConfig.nodeRadius)
      .attr("fill", (d) => {
        console.log("Rendering node:", d.key, "at position:", d.x, d.y);
        if (selectedNode === d.key) return colors.selected;
        if (currentHighlight.pivotKeys.includes(d.key)) return colors.pivot;
        if (currentHighlight.pathKeys.includes(d.key)) return colors.traversal;
        if (currentHighlight.imbalanceKey === d.key) return colors.imbalance;
        if (currentHighlight.newNodeKey === d.key) return colors.success;
        return colors.node;
      })
      .attr("stroke", (d) => {
        if (selectedNode === d.key) return colors.selected;
        if (currentHighlight.pivotKeys.includes(d.key)) return colors.pivot;
        if (currentHighlight.pathKeys.includes(d.key)) return colors.traversal;
        return colors.nodeBorder;
      })
      .attr("stroke-width", (d) => {
        if (
          selectedNode === d.key ||
          currentHighlight.pivotKeys.includes(d.key) ||
          currentHighlight.pathKeys.includes(d.key)
        )
          return 3;
        return 2;
      })
      .style("filter", (d) => {
        if (
          currentHighlight.pivotKeys.includes(d.key) ||
          currentHighlight.pathKeys.includes(d.key)
        ) {
          return "drop-shadow(0 0 8px rgba(251, 191, 36, 0.6))";
        }
        return "none";
      });

    // Node key text
    nodeSelection
      .append("text")
      .attr("text-anchor", "middle")
      .attr("dy", "0.35em")
      .attr("fill", colors.nodeText)
      .attr("font-size", "14px")
      .attr("font-weight", "bold")
      .text((d) => d.key);

    // Height display
    if (showHeights) {
      nodeSelection
        .append("text")
        .attr("text-anchor", "middle")
        .attr("dy", "-2em")
        .attr("fill", colors.nodeText)
        .attr("font-size", "10px")
        .text((d) => `h:${d.height}`);
    }

    // Balance factor display
    if (showBalanceFactors) {
      nodeSelection
        .append("text")
        .attr("text-anchor", "middle")
        .attr("dy", showHeights ? "-3.2em" : "-2em")
        .attr("fill", (d) => {
          const bf = getBalanceFactor(d);
          if (Math.abs(bf) > 1) return colors.imbalance;
          return colors.nodeText;
        })
        .attr("font-size", "10px")
        .text((d) => {
          const bf = getBalanceFactor(d);
          return `bf:${bf > 0 ? "+" : ""}${bf}`;
        });
    }

    // Add animations for new nodes
    nodeSelection
      .style("opacity", 0)
      .transition()
      .duration(300)
      .style("opacity", 1);

    edgeSelection
      .style("opacity", 0)
      .transition()
      .duration(300)
      .style("opacity", 1);
  }, [
    currentTree,
    currentHighlight,
    selectedNode,
    showBalanceFactors,
    showHeights,
    colors,
    layoutConfig,
    setSelectedNode,
  ]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (!svgRef.current) return;
      const container = svgRef.current.parentElement;
      if (!container) return;
      const { width, height } = container.getBoundingClientRect();
      const finalHeight = Math.max(height, 400);
      d3.select(svgRef.current).attr("width", width).attr("height", finalHeight);
    };

    // Resize on window resize
    window.addEventListener("resize", handleResize);

    // Observe container size changes (more reliable initial sizing)
    let observer: ResizeObserver | undefined;
    if (svgRef.current && svgRef.current.parentElement) {
      observer = new ResizeObserver(() => handleResize());
      observer.observe(svgRef.current.parentElement);
    }

    // Trigger immediately for initial mount
    handleResize();

    // Also after a short delay in case layout settles later
    const t = setTimeout(handleResize, 100);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (observer && svgRef.current && svgRef.current.parentElement) {
        observer.unobserve(svgRef.current.parentElement);
        observer.disconnect();
      }
      clearTimeout(t);
    };
  }, []);

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      <svg
        ref={svgRef}
        className="w-full h-full"
        style={{ backgroundColor: colors.background }}
      >
        {/* Defs for patterns and gradients */}
        <defs>
          <pattern
            id="grid"
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 20 0 L 0 0 0 20"
              fill="none"
              stroke={darkMode ? "#374151" : "#f3f4f6"}
              strokeWidth="1"
              opacity="0.3"
            />
          </pattern>

          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Grid background */}
        <rect width="100%" height="100%" fill="url(#grid)" opacity="0.1" />
      </svg>

      {/* Current frame caption */}
      {frames.length > 0 &&
        currentFrame < frames.length &&
        frames[currentFrame].caption && (
          <div className="absolute top-4 left-4 bg-black bg-opacity-75 text-white px-3 py-2 rounded-lg text-sm max-w-md">
            {frames[currentFrame].caption}
          </div>
        )}

      {/* Tree empty state */}
      {!currentTree && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-gray-500 dark:text-gray-400">
            <div className="text-6xl mb-4">🌳</div>
            <h3 className="text-xl font-semibold mb-2">Empty Tree</h3>
            <p className="text-sm">
              Insert a number to start building your AVL tree
            </p>
          </div>
        </div>
      )}

      {/* Rotation indicator */}
      {currentHighlight.rotation && (
        <div className="absolute top-4 right-4 bg-orange-500 text-white px-3 py-2 rounded-lg text-sm font-bold">
          {currentHighlight.rotation} Rotation
        </div>
      )}
    </div>
  );
};
