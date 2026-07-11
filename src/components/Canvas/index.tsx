"use client";

import React, { useRef, useState } from "react";
import { useChronaStore } from "@/store/useChronaStore";
import { SceneObject } from "@/types/world";
import { CanvasControls } from "./CanvasControls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Layers, Maximize2, Move, RotateCw, Eye, Play } from "lucide-react";
import { toast } from "sonner";

// Maps 3D coordinates [x, y, z] to interactive 2D canvas percentages
const map3DTo2D = (obj: SceneObject) => {
  const [x, y, z] = obj.position;
  const [sx, sy, sz] = obj.scale;

  // Simple pseudo-3D perspective projection
  // z represents distance from camera (camera is at z=-3.5)
  // Standard z range in our scene is 0.5 to 4.0
  const depthScale = 1 / (1 + (z + 3.5) * 0.15); 
  
  const left = 50 + (x * 24) * depthScale;
  const top = 65 - (y * 20 + (z * 3.5)) * depthScale;
  
  // Scale based on both object physical scale and camera depth perspective
  const width = (sx * 22) * depthScale;
  const height = (sy * 25) * depthScale;

  return {
    left: `${left - width / 2}%`,
    top: `${top - height / 2}%`,
    width: `${width}%`,
    height: `${height}%`,
    zIndex: Math.floor(100 - z * 10), // closer objects on top
  };
};

export default function Canvas() {
  const activeCommitId = useChronaStore((s) => s.activeCommitId);
  const commits = useChronaStore((s) => s.commits);
  const selectedObjectId = useChronaStore((s) => s.selectedObjectId);
  const selectObject = useChronaStore((s) => s.selectObject);
  const isAILoading = useChronaStore((s) => s.isAILoading);
  const updateObjectProperty = useChronaStore((s) => s.updateObjectProperty);
  const setAILoading = useChronaStore((s) => s.setAILoading);
  const addCommit = useChronaStore((s) => s.addCommit);
  const activeBranchName = useChronaStore((s) => s.activeBranchName);
  const branches = useChronaStore((s) => s.branches);
  const checkoutCommit = useChronaStore((s) => s.checkoutCommit);

  const containerRef = useRef<HTMLDivElement>(null);
  const currentCommit = commits[activeCommitId];

  // Local Spatial Annotation State
  const [annotationState, setAnnotationState] = useState<{
    left: string;
    top: string;
    x3D: number;
    y3D: number;
  } | null>(null);
  const [annotationPrompt, setAnnotationPrompt] = useState("");

  // Local Omni Flash Video Compiler State
  const [isPlayingEvolution, setIsPlayingEvolution] = useState(false);
  const [evolutionIndex, setEvolutionIndex] = useState(0);
  const [isCompilingFrame, setIsCompilingFrame] = useState(false);

  const activeBranch = branches[activeBranchName];
  const branchCommits = activeBranch
    ? activeBranch.commits
        .map((id) => commits[id])
        .filter(Boolean)
        .sort((a, b) => a.timestamp - b.timestamp)
    : [];

  const handlePlayEvolution = () => {
    if (branchCommits.length <= 1 || isPlayingEvolution) return;

    setIsPlayingEvolution(true);
    setEvolutionIndex(0);
    checkoutCommit(branchCommits[0].id);
    
    let currentIdx = 0;
    const runStep = () => {
      if (currentIdx >= branchCommits.length - 1) {
        setTimeout(() => {
          setIsPlayingEvolution(false);
          toast.success("Omni Flash: Finished evolution animation loop!");
        }, 1500);
        return;
      }

      setIsCompilingFrame(true);
      
      // Simulate Omni Flash motion interpolation wait (800ms)
      setTimeout(() => {
        setIsCompilingFrame(false);
        currentIdx++;
        setEvolutionIndex(currentIdx);
        checkoutCommit(branchCommits[currentIdx].id);
        
        // Schedule next transition
        setTimeout(runStep, 1500);
      }, 800);
    };

    setTimeout(runStep, 1000);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isAILoading) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Relative percentage offsets
    const pctX = (clickX / rect.width) * 100;
    const pctY = (clickY / rect.height) * 100;

    // Convert relative 2D percentages to pseudo-3D scene coordinates
    const xCoord = parseFloat(((pctX - 50) / 24).toFixed(1));
    const yCoord = parseFloat(((65 - pctY) / 20).toFixed(1));

    setAnnotationState({
      left: `${pctX}%`,
      top: `${pctY}%`,
      x3D: xCoord,
      y3D: yCoord,
    });
  };

  const handleApplyAnnotation = async () => {
    if (!annotationPrompt.trim() || !annotationState || isAILoading || !currentCommit) return;

    setAILoading(true);
    const userPrompt = annotationPrompt;
    const { x3D, y3D } = annotationState;

    // Dismiss popover immediately
    setAnnotationState(null);
    setAnnotationPrompt("");

    try {
      const response = await fetch("/api/planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          worldGraph: currentCommit.worldGraph,
          // Inject custom 3D coordinate placement directives
          prompt: `${userPrompt} (Position this precisely at coordinate [${x3D}, ${y3D}, 1.5] inside the Scene Graph)`,
        }),
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const data = await response.json();
      const { reason, changes, updatedWorldGraph, visualPrompt } = data;

      const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(visualPrompt)}?width=1200&height=800&nologo=true&seed=${Math.floor(Math.random() * 1000000)}`;

      addCommit(
        `Place entity: ${userPrompt}`,
        reason,
        changes,
        updatedWorldGraph,
        imageUrl,
        undefined,
        "AI"
      );

      toast.success(`Object placed: ${reason}`);
    } catch (err: any) {
      console.error(err);
      toast.error(`Placement compiler failed: ${err.message || "Unknown error"}`);
    } finally {
      setAILoading(false);
    }
  };

  // Click & Drag 3D-to-2D Translation Controller
  const handleDragStart = (e: React.MouseEvent, obj: SceneObject) => {
    e.stopPropagation();
    e.preventDefault();

    const startX = e.clientX;
    const startY = e.clientY;
    const [initialX, initialY, initialZ] = obj.position;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;

      // Translate element smoothly in screen space
      const el = document.getElementById(`box-${obj.id}`);
      if (el) {
        el.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
      }
    };

    const handleMouseUp = (endEvent: MouseEvent) => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);

      const deltaX = endEvent.clientX - startX;
      const deltaY = endEvent.clientY - startY;

      // Trigger update only on significant drag to avoid selection overlaps
      if (Math.abs(deltaX) > 4 || Math.abs(deltaY) > 4) {
        // 150px drag compiles to 1.0m semantic translation
        const newX = parseFloat((initialX + (deltaX / 150)).toFixed(1));
        const newY = parseFloat((initialY - (deltaY / 150)).toFixed(1));
        
        updateObjectProperty(obj.id, "position", [newX, newY, initialZ]);
        toast.success(`Relocated ${obj.name} to [${newX}m, ${newY}m, ${initialZ}m]`);
      }

      // Reset style transform properties
      const el = document.getElementById(`box-${obj.id}`);
      if (el) {
        el.style.transform = "";
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  };

  if (!currentCommit) {
    return (
      <div className="w-full h-full bg-zinc-950 flex items-center justify-center text-zinc-500 rounded-xl border border-zinc-800">
        No active commit checked out.
      </div>
    );
  }

  const { worldGraph, previewImage } = currentCommit;
  const visibleObjects = worldGraph.objects.filter((obj) => obj.visibility !== false);

  return (
    <div className="w-full h-full bg-zinc-950 rounded-xl border border-zinc-800/80 overflow-hidden relative flex flex-col group/canvas">
      {/* Top status bar */}
      <div className="absolute top-3 left-4 right-4 flex items-center justify-between z-20 pointer-events-none">
        <Badge className="bg-zinc-900/90 border-zinc-800 text-zinc-300 font-mono flex items-center gap-1.5 backdrop-blur shadow-md">
          <Eye className="w-3 h-3 text-emerald-400" />
          {currentCommit.id === "c1_init" ? "BASE PREVIEW" : `RENDER: commit-${currentCommit.id}`}
        </Badge>

        <div className="flex items-center gap-2 pointer-events-auto">
          {branchCommits.length > 1 && (
            <Button
              size="sm"
              variant="outline"
              disabled={isPlayingEvolution}
              onClick={handlePlayEvolution}
              className="h-7 px-2 bg-zinc-900/90 border-zinc-800 hover:bg-zinc-800 hover:text-zinc-100 text-amber-400 gap-1.5 text-[10px] font-bold font-mono uppercase shadow-md animate-pulse"
            >
              <Play className="w-3 h-3 fill-amber-400" />
              {isPlayingEvolution ? "Animating Omni..." : "Animate Evolution (Omni)"}
            </Button>
          )}

          <Badge className="bg-zinc-900/90 border-zinc-800 text-zinc-400 font-mono backdrop-blur shadow-md uppercase h-7">
            {worldGraph.environment.timeOfDay} / {worldGraph.environment.weather}
          </Badge>
        </div>
      </div>

      {/* Main Viewport */}
      <div 
        ref={containerRef}
        className="relative flex-1 w-full bg-zinc-950 overflow-hidden flex items-center justify-center cursor-crosshair select-none"
      >
        {/* Generative Image Layer */}
        <div 
          onClick={handleCanvasClick}
          className="relative aspect-video w-[95%] h-[95%] max-w-5xl max-h-[85vh] rounded-lg border border-zinc-800 overflow-hidden bg-zinc-900 shadow-2xl transition-all duration-300"
        >
          <img
            src={previewImage}
            alt={currentCommit.prompt}
            className={`object-cover w-full h-full transition-all duration-500 ${
              isAILoading || isCompilingFrame ? "opacity-30 blur-sm scale-98" : "opacity-100 scale-100"
            }`}
          />

          {isAILoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-zinc-950/40 backdrop-blur-[2px] z-30">
              <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              <div className="text-sm font-semibold text-zinc-100 font-mono tracking-wider animate-pulse">
                REALITY DIFF ENGINE COMPILING...
              </div>
            </div>
          )}

          {isCompilingFrame && (() => {
            const upcomingCommit = branchCommits[evolutionIndex + 1];
            const mPrompt = upcomingCommit?.motionPrompt || 
              `Smooth cinematic camera pan, morphing layout from commit-${branchCommits[evolutionIndex]?.id} to create: "${upcomingCommit?.prompt || 'new state'}"`;

            return (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-zinc-950/90 backdrop-blur-[3px] p-6 text-center z-30 select-none">
                <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                <div className="space-y-1.5 max-w-md">
                  <div className="text-[10px] font-bold text-amber-500 font-mono tracking-widest uppercase">
                    OMNI FLASH: COMPILING TRANSITION [{branchCommits[evolutionIndex]?.id} ➔ {upcomingCommit?.id}]
                  </div>
                  <p className="text-xs font-semibold text-zinc-300 font-mono italic leading-relaxed">
                    "{mPrompt}"
                  </p>
                </div>
              </div>
            );
          })()}

          {/* Interactive Bounding Boxes (Object Layer) */}
          {!isAILoading && visibleObjects.map((obj) => {
            const layout = map3DTo2D(obj);
            const isSelected = selectedObjectId === obj.id;

            return (
              <div
                id={`box-${obj.id}`}
                key={obj.id}
                style={layout}
                onClick={(e) => {
                  e.stopPropagation();
                  selectObject(isSelected ? null : obj.id);
                }}
                className={`absolute rounded group/box border transition-all cursor-pointer ${
                  isSelected
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-transparent hover:border-zinc-400/50 hover:bg-white/5"
                }`}
              >
                {/* Object name handle label */}
                <div 
                  className={`absolute -top-6 left-0 px-2 py-0.5 rounded text-[10px] font-semibold font-mono flex items-center gap-1 border shadow-md transition-all ${
                    isSelected
                      ? "bg-primary text-primary-foreground border-primary scale-100 opacity-100"
                      : "bg-zinc-900/90 text-zinc-400 border-zinc-800 scale-95 opacity-0 group-hover/box:opacity-100 group-hover/box:scale-100"
                  }`}
                >
                  <Layers className="w-2.5 h-2.5" />
                  {obj.name}
                </div>

                {/* Corner sizing handle dots (Figma style) */}
                {isSelected && (
                  <>
                    <div className="absolute -top-1 -left-1 w-2 h-2 bg-background border-2 border-primary rounded-full cursor-nwse-resize"></div>
                    <div className="absolute -top-1 -right-1 w-2 h-2 bg-background border-2 border-primary rounded-full cursor-nesw-resize"></div>
                    <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-background border-2 border-primary rounded-full cursor-nesw-resize"></div>
                    <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-background border-2 border-primary rounded-full cursor-nwse-resize"></div>
                    
                    {/* Measurement helpers / Drag handles */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div 
                        onMouseDown={(e) => handleDragStart(e, obj)}
                        className="bg-primary hover:bg-primary/90 active:bg-primary/80 pointer-events-auto cursor-grab active:cursor-grabbing text-[9px] text-primary-foreground px-2 py-0.5 rounded font-mono flex items-center gap-1 shadow-md select-none transition-colors"
                      >
                        <Move className="w-2.5 h-2.5" />
                        {obj.position.map(n => n.toFixed(1)).join(", ")}
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}

          {/* Spatial Annotation Popover Overlay */}
          {annotationState && (
            <div 
              style={{ left: annotationState.left, top: annotationState.top }}
              className="absolute z-40 bg-zinc-950/95 border border-zinc-800 p-3 rounded-xl shadow-2xl backdrop-blur flex flex-col gap-2 w-64 -translate-x-1/2 -translate-y-full mb-3"
              onClick={(e) => e.stopPropagation()} // Prevent closing on inner click
            >
              <div className="flex items-center justify-between border-b border-zinc-800/80 pb-1.5 text-[10px] font-mono text-zinc-400">
                <span className="font-bold flex items-center gap-1 uppercase">
                  <Move className="w-3 h-3 text-primary animate-pulse" /> PLACE SEMANTIC ENTITY
                </span>
                <span className="text-zinc-500">[{annotationState.x3D}m, {annotationState.y3D}m]</span>
              </div>

              <input
                type="text"
                autoFocus
                value={annotationPrompt}
                onChange={(e) => setAnnotationPrompt(e.target.value)}
                placeholder="e.g. 'Add a ceramic vase', 'marble pedestal'..."
                className="w-full h-8 bg-zinc-900 border border-zinc-800 rounded px-2 text-xs font-mono text-zinc-100 placeholder-zinc-500 outline-none focus:border-primary transition"
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleApplyAnnotation();
                  if (e.key === "Escape") setAnnotationState(null);
                }}
              />

              <div className="flex gap-1.5 justify-end">
                <button
                  onClick={() => setAnnotationState(null)}
                  className="px-2 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[10px] font-bold font-mono text-zinc-400 hover:text-zinc-200 rounded transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleApplyAnnotation}
                  disabled={!annotationPrompt.trim()}
                  className="px-2.5 py-1 bg-primary hover:opacity-90 disabled:opacity-50 text-[10px] font-bold font-mono text-primary-foreground rounded shadow transition cursor-pointer"
                >
                  Place Entity
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Floating Canvas UI controls */}
      <div className="absolute bottom-4 right-4 z-20">
        <CanvasControls />
      </div>
    </div>
  );
}
