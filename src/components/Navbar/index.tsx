"use client";

import React, { useRef } from "react";
import { useChronaStore } from "@/store/useChronaStore";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
  Undo2,
  Redo2,
  GitBranch,
  FolderKanban,
  Layers,
  History,
  RotateCcw,
  Sparkles,
  GitMerge,
  SplitSquareVertical,
  Upload
} from "lucide-react";
import { toast } from "sonner";

export default function Navbar() {
  const projects = useChronaStore((s) => s.projects);
  const activeProjectId = useChronaStore((s) => s.activeProjectId);
  const addProject = useChronaStore((s) => s.addProject);
  const setActiveProject = useChronaStore((s) => s.setActiveProject);
  
  const branches = useChronaStore((s) => s.branches);
  const activeBranchName = useChronaStore((s) => s.activeBranchName);
  const switchBranch = useChronaStore((s) => s.switchBranch);

  const activeCommitId = useChronaStore((s) => s.activeCommitId);
  const commits = useChronaStore((s) => s.commits);
  
  const undo = useChronaStore((s) => s.undo);
  const redo = useChronaStore((s) => s.redo);
  const resetAll = useChronaStore((s) => s.resetAll);

  const canvasMode = useChronaStore((s) => s.canvasMode);
  const setCanvasMode = useChronaStore((s) => s.setCanvasMode);

  const isAILoading = useChronaStore((s) => s.isAILoading);
  const setAILoading = useChronaStore((s) => s.setAILoading);
  const importMultimodalAnalysis = useChronaStore((s) => s.importMultimodalAnalysis);
  const setViewMode = useChronaStore((s) => s.setViewMode);

  const activeProject = projects.find((p) => p.id === activeProjectId);
  const activeCommit = commits[activeCommitId];

  // Hidden File Input Ref & Multi-Turn Multimodal Ingestion Handler
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAILoading(true);
    const toastId = toast.loading("Ingesting photograph into Multimodal Reality Decompiler...");

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        try {
          const base64 = reader.result as string;
          
          const response = await fetch("/api/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              imageBase64: base64,
              mimeType: file.type,
            }),
          });

          if (!response.ok) {
            throw new Error(await response.text());
          }

          const data = await response.json();
          const { roomSummary, initialWorldGraph, versions } = data;

          // Hydrate the store with the source commit and create 3 divergent sandboxes!
          importMultimodalAnalysis(initialWorldGraph, roomSummary, base64, versions);
          setViewMode("editor"); // Redirect to editor immediately on upload success!
          toast.dismiss(toastId);
          toast.success("Reality deconstructed successfully! Auto-compiled 3 sandboxes: luxury, cyberpunk, and minimal.", { duration: 5000 });
        } catch (innerErr: any) {
          console.error(innerErr);
          toast.dismiss(toastId);
          toast.error(`Decompiler failed: ${innerErr.message || "Parse error"}`);
        } finally {
          setAILoading(false);
        }
      };
    } catch (err: any) {
      console.error(err);
      toast.dismiss(toastId);
      toast.error(`Ingest failed: ${err.message || "Upload error"}`);
      setAILoading(false);
    }
  };

  // Check parent and child for enabling undo/redo
  const hasParent = activeCommit && !!activeCommit.parent;
  const hasChild = activeCommit && Object.values(commits).some(
    (c) => c.parent === activeCommit.id && c.branch === activeBranchName
  );

  return (
    <header className="h-14 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur px-4 flex items-center justify-between select-none z-30 relative">
      {/* Left: Project & Branch selection */}
      <div className="flex items-center gap-2.5">
        <button
          onClick={() => setViewMode("hub")}
          className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 px-2 py-1 rounded-md text-xs font-mono font-bold text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/80 cursor-pointer transition shadow select-none outline-none"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
          CHRONA <span className="text-primary font-black text-[10px] ml-0.5 animate-pulse">OS</span>
        </button>

        <div className="h-4 w-px bg-zinc-800" />

        {/* Project Picker Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex items-center h-8 px-2.5 rounded-md text-xs font-semibold text-zinc-300 gap-1.5 hover:bg-zinc-900 cursor-pointer transition select-none outline-none">
            <FolderKanban className="w-3.5 h-3.5 text-zinc-500" />
            <span>{activeProject?.name}</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="bg-zinc-950 border border-zinc-800 text-zinc-300">
            {projects.map((proj) => (
              <DropdownMenuItem
                key={proj.id}
                onClick={() => setActiveProject(proj.id)}
                className="hover:bg-zinc-900 focus:bg-zinc-900 text-xs font-semibold"
              >
                {proj.name}
              </DropdownMenuItem>
            ))}
            <div className="h-px bg-zinc-800 my-1" />
            <DropdownMenuItem
              onClick={() => {
                const name = prompt("Enter project name:");
                if (name) addProject(name);
              }}
              className="hover:bg-zinc-900 focus:bg-zinc-900 text-xs text-primary font-bold font-mono"
            >
              + Create Project
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="h-4 w-px bg-zinc-800" />

        {/* Branch Selector Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex items-center h-8 px-2.5 rounded-md text-xs font-semibold text-zinc-300 gap-1.5 hover:bg-zinc-900 font-mono cursor-pointer transition select-none outline-none">
            <GitBranch className="w-3.5 h-3.5 text-zinc-500" />
            <span>{activeBranchName}</span>
            <Badge variant="outline" className="h-4 text-[9px] border-zinc-800 text-zinc-500 font-mono px-1">
              HEAD
            </Badge>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="bg-zinc-950 border border-zinc-800 text-zinc-300">
            {Object.keys(branches).map((name) => (
              <DropdownMenuItem
                key={name}
                onClick={() => {
                  switchBranch(name);
                  toast.success(`Switched branch to: ${name}`);
                }}
                className="hover:bg-zinc-900 focus:bg-zinc-900 text-xs font-semibold font-mono"
              >
                {name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="h-4 w-px bg-zinc-800" />

        {/* Hidden File Input & Upload button */}
        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          onChange={handleFileUpload}
          className="hidden"
          disabled={isAILoading}
        />
        <Button
          variant="ghost"
          size="sm"
          disabled={isAILoading}
          onClick={() => fileInputRef.current?.click()}
          className="h-8 text-xs font-semibold text-zinc-300 gap-1.5 hover:bg-zinc-900"
        >
          <Upload className="w-3.5 h-3.5 text-zinc-500" />
          <span>Decompile Photo</span>
        </Button>
      </div>

      {/* Center: View mode toggler */}
      <div className="flex bg-zinc-900/60 p-0.5 rounded-lg border border-zinc-800/80">
        <button
          onClick={() => setCanvasMode("canvas")}
          className={`px-3 py-1 text-xs font-semibold font-mono rounded-md transition-all flex items-center gap-1.5 ${
            canvasMode === "canvas"
              ? "bg-zinc-800 text-zinc-100 shadow"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Canvas
        </button>
        <button
          onClick={() => setCanvasMode("diff")}
          className={`px-3 py-1 text-xs font-semibold font-mono rounded-md transition-all flex items-center gap-1.5 ${
            canvasMode === "diff"
              ? "bg-zinc-800 text-zinc-100 shadow"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          <SplitSquareVertical className="w-3.5 h-3.5" />
          Side-by-side Diff
        </button>
        <button
          onClick={() => setCanvasMode("animation")}
          className={`px-3 py-1 text-xs font-semibold font-mono rounded-md transition-all flex items-center gap-1.5 ${
            canvasMode === "animation"
              ? "bg-zinc-800 text-zinc-100 shadow"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          <History className="w-3.5 h-3.5" />
          Evolution Timeline
        </button>
      </div>

      {/* Right: Undo/Redo & State Resets */}
      <div className="flex items-center gap-1.5">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            undo();
            toast.info("Checked out parent commit (Undo)");
          }}
          disabled={!hasParent}
          className="w-8 h-8 rounded-md text-zinc-400 hover:text-zinc-100 disabled:opacity-30"
          title="Git Checkout Parent (Undo)"
        >
          <Undo2 className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            redo();
            toast.info("Checked out child commit (Redo)");
          }}
          disabled={!hasChild}
          className="w-8 h-8 rounded-md text-zinc-400 hover:text-zinc-100 disabled:opacity-30"
          title="Git Checkout Child (Redo)"
        >
          <Redo2 className="w-4 h-4" />
        </Button>

        <div className="h-4 w-px bg-zinc-800 mx-1" />

        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            if (confirm("Reset local database to base hackathon setup?")) {
              resetAll();
              toast.success("Local Workspace DB cleared successfully");
            }
          }}
          className="h-8 text-xs font-semibold font-mono border border-dashed border-zinc-800 text-zinc-500 hover:text-red-400 hover:bg-red-950/15 hover:border-red-900/50"
        >
          <RotateCcw className="w-3 h-3 mr-1" /> Reset Workspace
        </Button>
      </div>
    </header>
  );
}
