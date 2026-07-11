"use client";

import React, { useState, useRef, useEffect } from "react";
import { useChronaStore } from "@/store/useChronaStore";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { GitCommit, Sparkles, AlertCircle, RefreshCcw } from "lucide-react";

export default function Compare() {
  const activeCommitId = useChronaStore((s) => s.activeCommitId);
  const commits = useChronaStore((s) => s.commits);

  const activeCommit = commits[activeCommitId];
  const parentCommit = activeCommit?.parent ? commits[activeCommit.parent] : null;

  // Before / After Slider State
  const [sliderPosition, setSliderPosition] = useState(50); // 0 to 100
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(percentage);
  };

  const onTouchMove = (e: TouchEvent) => {
    if (!isDragging.current) return;
    handleMove(e.touches[0].clientX);
  };

  const onMouseMove = (e: MouseEvent) => {
    if (!isDragging.current) return;
    handleMove(e.clientX);
  };

  const onMouseUp = () => {
    isDragging.current = false;
    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("mouseup", onMouseUp);
    window.removeEventListener("touchmove", onTouchMove);
    window.removeEventListener("touchend", onMouseUp);
  };

  const onMouseDown = () => {
    isDragging.current = true;
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onMouseUp);
  };

  if (!activeCommit) return null;

  const currentImg = activeCommit.previewImage;
  const oldImg = parentCommit?.previewImage || currentImg; // fallback if no parent

  return (
    <div className="w-full h-full bg-zinc-950 rounded-xl border border-zinc-800/80 overflow-hidden flex flex-col md:flex-row select-none">
      {/* Left Column: Visual Diff Slider */}
      <div className="flex-1 border-b md:border-b-0 md:border-r border-zinc-800 p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold font-mono text-zinc-400 uppercase tracking-wider">
            Visual Before / After Diff
          </span>
          <Badge variant="outline" className="text-[10px] border-zinc-800 text-zinc-500 font-mono">
            {parentCommit ? `commit-${parentCommit.id} ➔ commit-${activeCommit.id}` : "Base State"}
          </Badge>
        </div>

        {/* Visual Split Image Container */}
        <div 
          ref={containerRef}
          className="relative flex-1 rounded-lg border border-zinc-800 overflow-hidden bg-zinc-900 shadow-xl cursor-ew-resize"
          onMouseDown={onMouseDown}
        >
          {/* New Image (Background) */}
          <img
            src={currentImg}
            alt="New World Version"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />

          {/* Old Image (Clipped Layer) */}
          <div 
            className="absolute inset-y-0 left-0 overflow-hidden pointer-events-none"
            style={{ width: `${sliderPosition}%` }}
          >
            <img
              src={oldImg}
              alt="Old World Version"
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              style={{ width: containerRef.current?.getBoundingClientRect().width }}
            />
          </div>

          {/* Before / After labels */}
          <div className="absolute left-4 top-4 bg-zinc-950/80 border border-zinc-800 px-2 py-0.5 rounded text-[10px] font-mono text-zinc-400 z-10 font-bold uppercase pointer-events-none shadow">
            BEFORE
          </div>
          <div className="absolute right-4 top-4 bg-zinc-950/80 border border-zinc-800 px-2 py-0.5 rounded text-[10px] font-mono text-zinc-400 z-10 font-bold uppercase pointer-events-none shadow">
            AFTER
          </div>

          {/* Slider Drag Bar */}
          <div 
            className="absolute inset-y-0 w-1 bg-primary/80 cursor-ew-resize z-20 shadow-[0_0_10px_rgba(var(--primary-rgb),0.5)]"
            style={{ left: `${sliderPosition}%` }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-primary border-2 border-primary-foreground flex items-center justify-center shadow-lg text-primary-foreground">
              <RefreshCcw className="w-3.5 h-3.5 animate-spin-slow" />
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Semantic Diff (GitHub style lines) */}
      <div className="w-full md:w-96 p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold font-mono text-zinc-400 uppercase tracking-wider">
            Semantic Graph Diff
          </span>
          <Badge className="bg-emerald-950/20 border-emerald-900/30 text-emerald-400 text-[10px] font-mono">
            {activeCommit.changes.length} lines changed
          </Badge>
        </div>

        {/* List of changes */}
        <ScrollArea className="flex-1 bg-zinc-900/40 border border-zinc-800/80 rounded-lg p-3">
          {activeCommit.changes.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2">
              <AlertCircle className="w-8 h-8 text-zinc-600" />
              <p className="text-xs font-mono text-zinc-500">No semantic differences recorded in this commit setup.</p>
            </div>
          ) : (
            <div className="space-y-2.5 font-mono">
              {activeCommit.changes.map((change, idx) => {
                const isAdd = change.action === "ADD";
                const isRemove = change.action === "REMOVE";
                const isUpdate = change.action === "UPDATE";

                return (
                  <div 
                    key={idx} 
                    className={`text-[11px] leading-relaxed p-2.5 rounded-lg border leading-relaxed ${
                      isAdd 
                        ? "bg-emerald-950/20 border-emerald-900/40 text-emerald-300" 
                        : isRemove 
                        ? "bg-rose-950/15 border-rose-900/30 text-rose-300"
                        : "bg-amber-950/15 border-amber-900/30 text-amber-300"
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold border-b border-white/5 pb-1 mb-1.5">
                      <span>{isAdd ? "++ ADDED" : isRemove ? "-- REMOVED" : "~~ MODIFIED"}</span>
                      <span className="opacity-60">{change.object}</span>
                    </div>

                    <div className="space-y-0.5">
                      {isUpdate ? (
                        <>
                          <div className="flex justify-between">
                            <span className="opacity-50">property:</span>
                            <span className="font-semibold text-zinc-200">{change.property}</span>
                          </div>
                          <div className="flex justify-between text-[10px] text-rose-400/90 line-through">
                            <span className="opacity-50">old:</span>
                            <span>{String(change.old)}</span>
                          </div>
                          <div className="flex justify-between text-[10px] text-emerald-400/90 font-bold">
                            <span className="opacity-50">new:</span>
                            <span>{String(change.new)}</span>
                          </div>
                        </>
                      ) : (
                        <div className="text-[10px] text-zinc-300 leading-normal">
                          Configured object node <span className="font-bold underline">{change.object}</span> with spatial dimensions and textures.
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  );
}
