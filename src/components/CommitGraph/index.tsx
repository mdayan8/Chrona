"use client";

import React, { useEffect, useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  MarkerType,
  Handle,
  Position,
  NodeProps,
  Node,
  Edge
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useChronaStore } from "@/store/useChronaStore";
import { Commit } from "@/types/commit";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { GitCommit, Sparkles, User, RefreshCw } from "lucide-react";

// Standard distance formatter fallback
const formatTime = (ts: number) => {
  try {
    const diff = Date.now() - ts;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return new Date(ts).toLocaleDateString();
  } catch {
    return "recently";
  }
};

// Custom Node for Commit Graph
const CommitNodeComponent = ({ data }: { data: any }) => {
  const { commit, isActive, branchColor, onCheckout } = data;
  const isAI = commit.author === "AI";

  return (
    <div className="relative group">
      <Handle type="target" position={Position.Left} className="opacity-0" />
      
      <Tooltip>
        <TooltipTrigger>
          <div
            onClick={() => onCheckout(commit.id)}
            className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 cursor-pointer ${
              isActive
                ? "border-primary bg-primary shadow-[0_0_15px_rgba(var(--primary-rgb),0.6)] scale-110 z-20"
                : "border-muted-foreground bg-background hover:border-primary/80 hover:scale-105"
            }`}
            style={{
              borderColor: isActive ? undefined : branchColor,
              boxShadow: isActive ? `0 0 16px ${branchColor}aa` : "none"
            }}
          >
            {isAI ? (
              <Sparkles className={`w-4 h-4 ${isActive ? "text-primary-foreground" : "text-amber-400 animate-pulse"}`} />
            ) : commit.prompt.includes("Rollback") ? (
              <RefreshCw className={`w-4 h-4 ${isActive ? "text-primary-foreground" : "text-blue-400"}`} />
            ) : (
              <GitCommit className={`w-4 h-4 ${isActive ? "text-primary-foreground" : "text-muted-foreground"}`} />
            )}
          </div>
        </TooltipTrigger>
          <TooltipContent 
            side="top" 
            className="w-72 p-3 bg-zinc-950/95 border border-zinc-800 text-zinc-100 rounded-lg shadow-xl backdrop-blur-md"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-1.5">
                <span className="text-xs font-mono text-zinc-500 font-bold bg-zinc-900 px-1.5 py-0.5 rounded uppercase">
                  commit {commit.id}
                </span>
                <span className="text-[10px] text-zinc-500 font-medium">
                  {formatTime(commit.timestamp)}
                </span>
              </div>
              
              <div className="space-y-1">
                <p className="text-xs font-semibold text-zinc-200 line-clamp-2">
                  "{commit.prompt}"
                </p>
                <p className="text-[10px] text-zinc-400 leading-snug">
                  {commit.reason}
                </p>
              </div>

              {commit.previewImage && (
                <div className="relative aspect-video w-full rounded border border-zinc-800 overflow-hidden bg-zinc-900 mt-1.5">
                  <img
                    src={commit.previewImage}
                    alt={commit.prompt}
                    className="object-cover w-full h-full"
                  />
                </div>
              )}

              <div className="flex items-center justify-between text-[10px] pt-1 text-zinc-500 border-t border-zinc-800/50">
                <span className="flex items-center gap-1">
                  {isAI ? <Sparkles className="w-3 h-3 text-amber-400" /> : <User className="w-3 h-3 text-blue-400" />}
                  Author: {commit.author}
                </span>
                <span className="font-semibold" style={{ color: branchColor }}>
                  {commit.branch}
                </span>
              </div>
            </div>
          </TooltipContent>
        </Tooltip>

      <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-medium text-zinc-500 group-hover:text-zinc-300 transition-colors pointer-events-none">
        {commit.id}
      </div>

      <Handle type="source" position={Position.Right} className="opacity-0" />
    </div>
  );
};

// Node types record
const nodeTypes = {
  commitNode: CommitNodeComponent,
} as any;

// Color palettes for branches
const BRANCH_COLORS: Record<string, string> = {
  main: "#3b82f6", // Blue
  cyberpunk: "#f43f5e", // Rose/Pink
  minimal: "#10b981", // Emerald Green
  luxury: "#eab308", // Yellow
  scandinavian: "#8b5cf6", // Purple
};

const getRandomColor = (branchName: string) => {
  let hash = 0;
  for (let i = 0; i < branchName.length; i++) {
    hash = branchName.charCodeAt(i) + ((hash << 5) - hash);
  }
  const colors = ["#ec4899", "#f97316", "#06b6d4", "#a855f7", "#14b8a6"];
  return colors[Math.abs(hash) % colors.length];
};

export default function CommitGraph() {
  const commits = useChronaStore((s) => s.commits);
  const branches = useChronaStore((s) => s.branches);
  const activeCommitId = useChronaStore((s) => s.activeCommitId);
  const checkoutCommit = useChronaStore((s) => s.checkoutCommit);

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  // Generate branches layout colors
  const branchColors = useMemo(() => {
    const colors: Record<string, string> = {};
    Object.keys(branches).forEach((name) => {
      colors[name] = BRANCH_COLORS[name] || getRandomColor(name);
    });
    return colors;
  }, [branches]);

  // Layout algorithm for Git DAG
  useEffect(() => {
    if (Object.keys(commits).length === 0) return;

    // 1. Group commits by branch and sequence them based on parentage
    const commitList = Object.values(commits).sort((a, b) => a.timestamp - b.timestamp);
    
    // We want to calculate depth (X coordinate)
    // and lane (Y coordinate) for each commit
    const commitDepths: Record<string, number> = {};
    const branchLanes: Record<string, number> = {};
    
    // Allocate Y coordinate (lane) offsets for branches
    let laneCount = 0;
    // Ensure "main" is lane 0
    branchLanes["main"] = 0;

    Object.keys(branches).forEach((branchName) => {
      if (branchName !== "main") {
        laneCount++;
        // Alternating lanes: 120, -120, 240, -240...
        const sign = laneCount % 2 === 0 ? 1 : -1;
        const multiplier = Math.ceil(laneCount / 2);
        branchLanes[branchName] = sign * multiplier * 120;
      }
    });

    // Compute topological depth (X-axis)
    commitList.forEach((commit) => {
      if (!commit.parent) {
        commitDepths[commit.id] = 0;
      } else {
        const parentDepth = commitDepths[commit.parent] ?? 0;
        commitDepths[commit.id] = parentDepth + 1;
      }
    });

    // Create React Flow Nodes
    const flowNodes: Node[] = commitList.map((commit) => {
      const depth = commitDepths[commit.id];
      const laneY = branchLanes[commit.branch] ?? 0;

      return {
        id: commit.id,
        type: "commitNode",
        position: { x: depth * 120, y: laneY },
        data: {
          commit,
          isActive: commit.id === activeCommitId,
          branchColor: branchColors[commit.branch] || "#64748b",
          onCheckout: checkoutCommit,
        },
      };
    });

    // Create React Flow Edges
    const flowEdges: Edge[] = [];
    commitList.forEach((commit) => {
      if (commit.parent) {
        const parentCommit = commits[commit.parent];
        const isBranchSplit = parentCommit && parentCommit.branch !== commit.branch;
        const edgeColor = branchColors[commit.branch] || "#64748b";

        flowEdges.push({
          id: `e-${commit.parent}-${commit.id}`,
          source: commit.parent,
          target: commit.id,
          animated: true,
          style: {
            stroke: edgeColor,
            strokeWidth: isBranchSplit ? 2.5 : 2,
            strokeDasharray: isBranchSplit ? "5,5" : undefined,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 12,
            height: 12,
            color: edgeColor,
          },
        });
      }
    });

    setNodes(flowNodes);
    setEdges(flowEdges);
  }, [commits, branches, activeCommitId, branchColors, checkoutCommit, setNodes, setEdges]);

  return (
    <div className="w-full h-full bg-zinc-950 rounded-xl border border-zinc-800/80 overflow-hidden relative">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        className="text-zinc-200"
        minZoom={0.5}
        maxZoom={2}
      >
        <Background color="#27272a" gap={20} size={1} />
        <Controls className="!bg-zinc-900 !border-zinc-800 !text-zinc-200 fill-zinc-200 [&>button]:!border-zinc-800 [&>button]:!bg-zinc-900 hover:[&>button]:!bg-zinc-800" />
        <MiniMap 
          className="!bg-zinc-900/80 !border-zinc-800" 
          nodeColor={(n) => {
            return (n.data as any)?.branchColor || "#64748b";
          }}
          maskColor="rgba(0, 0, 0, 0.4)"
        />
      </ReactFlow>
    </div>
  );
}
