/**
 * Test Visualization Component
 * Simple SVG-based tree renderer to test basic visualization
 */

import React, { useEffect, useRef } from "react";
import * as d3 from "d3";
import { useAvlStore } from "../store/useAvlStore";

interface TestNode {
  key: number;
  x: number;
  y: number;
  left?: TestNode;
  right?: TestNode;
}

export const TestVisualization: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const { insert, root, frames, currentFrame } = useAvlStore();

  // Create a simple test tree
  const testTree: TestNode = {
    key: 10,
    x: 300,
    y: 50,
    left: {
      key: 5,
      x: 200,
      y: 150,
    },
    right: {
      key: 15,
      x: 400,
      y: 150,
      left: {
        key: 12,
        x: 350,
        y: 250,
      },
      right: {
        key: 18,
        x: 450,
        y: 250,
      },
    },
  };

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    // Set SVG dimensions
    svg.attr("width", 600).attr("height", 400);

    console.log("TestVisualization: Rendering test tree");

    // Collect all nodes and edges
    const nodes: TestNode[] = [];
    const edges: { source: TestNode; target: TestNode }[] = [];

    function traverse(node: TestNode) {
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

    traverse(testTree);

    console.log(
      "TestVisualization: nodes:",
      nodes.length,
      "edges:",
      edges.length
    );

    // Create groups
    const edgeGroup = svg.append("g").attr("class", "edges");
    const nodeGroup = svg.append("g").attr("class", "nodes");

    // Render edges
    edgeGroup
      .selectAll("line")
      .data(edges)
      .enter()
      .append("line")
      .attr("x1", (d) => d.source.x)
      .attr("y1", (d) => d.source.y)
      .attr("x2", (d) => d.target.x)
      .attr("y2", (d) => d.target.y)
      .attr("stroke", "#6b7280")
      .attr("stroke-width", 2);

    // Render nodes
    const nodeSelection = nodeGroup
      .selectAll("g")
      .data(nodes)
      .enter()
      .append("g")
      .attr("transform", (d) => `translate(${d.x}, ${d.y})`);

    // Node circles
    nodeSelection
      .append("circle")
      .attr("r", 25)
      .attr("fill", "#f3f4f6")
      .attr("stroke", "#d1d5db")
      .attr("stroke-width", 2);

    // Node text
    nodeSelection
      .append("text")
      .attr("text-anchor", "middle")
      .attr("dy", "0.35em")
      .attr("font-family", "Arial, sans-serif")
      .attr("font-size", "14px")
      .attr("font-weight", "bold")
      .attr("fill", "#111827")
      .text((d) => d.key);

    console.log("TestVisualization: Rendering complete");
  }, []);

  return (
    <div className="w-full h-96 bg-white border border-gray-300 rounded-lg p-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800">
          Test Visualization
        </h3>
        <div className="space-x-2">
          <button
            onClick={() => insert(10)}
            className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Insert 10
          </button>
          <button
            onClick={() => insert(20)}
            className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600"
          >
            Insert 20
          </button>
          <span className="text-sm text-gray-600">
            Root: {root?.key || "null"} | Frames: {frames.length} | Frame:{" "}
            {currentFrame}
          </span>
        </div>
      </div>
      <svg
        ref={svgRef}
        className="w-full h-full"
        style={{ backgroundColor: "#ffffff" }}
      />
    </div>
  );
};
