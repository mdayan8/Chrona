"use client";

import React, { useState, useRef } from "react";
import Navbar from "@/components/Navbar";
import BranchPanel from "@/components/BranchPanel";
import Inspector from "@/components/Inspector";
import Canvas from "@/components/Canvas";
import Compare from "@/components/Compare";
import CommitGraph from "@/components/CommitGraph";
import PromptBar from "@/components/PromptBar";
import Timeline from "@/components/Timeline";
import { useChronaStore } from "@/store/useChronaStore";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import {
  Sparkles,
  Plus,
  Trash2,
  FolderKanban,
  GitBranch,
  Play,
  UploadCloud,
  ImageIcon,
  ChevronRight,
  MonitorPlay,
  ArrowRightLeft
} from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

export default function Page() {
  const canvasMode = useChronaStore((s) => s.canvasMode);
  const viewMode = useChronaStore((s) => s.viewMode);
  const setViewMode = useChronaStore((s) => s.setViewMode);
  
  const projects = useChronaStore((s) => s.projects);
  const activeProjectId = useChronaStore((s) => s.activeProjectId);
  const addProject = useChronaStore((s) => s.addProject);
  const deleteProject = useChronaStore((s) => s.deleteProject);
  const setActiveProject = useChronaStore((s) => s.setActiveProject);

  const isAILoading = useChronaStore((s) => s.isAILoading);
  const setAILoading = useChronaStore((s) => s.setAILoading);
  const importMultimodalAnalysis = useChronaStore((s) => s.importMultimodalAnalysis);

  // Local Creator States
  const [newRepoName, setNewRepoName] = useState("");
  const [uploadedBase64, setUploadedBase64] = useState<string | null>(null);
  const [uploadedFileType, setUploadedFileType] = useState("");
  const creatorFileInputRef = useRef<HTMLInputElement>(null);

  const handleCreatorFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      setUploadedBase64(reader.result as string);
      setUploadedFileType(file.type);
      toast.success(`Loaded physical image: ${file.name}`);
    };
  };

  const handleInitializeRepo = async () => {
    if (!newRepoName.trim()) {
      toast.error("Please enter a Repository name!");
      return;
    }

    const projId = newRepoName.trim().toLowerCase().replace(/\s+/g, "-");
    
    // Check duplication
    if (projects.some((p) => p.id === projId)) {
      toast.error("Repository name already exists!");
      return;
    }

    // Backup mode: If no file uploaded, bootstrap with default workspacecontemporary setup
    if (!uploadedBase64) {
      toast.loading("Bootstrapping repository using preset Contemporary Sofa room...");
      setTimeout(() => {
        addProject(newRepoName.trim());
        setViewMode("editor");
        toast.dismiss();
        toast.success(`Repository '${newRepoName}' initialized! Added master base commit.`);
        setNewRepoName("");
      }, 1000);
      return;
    }

    // Multimodal Decompiler Mode
    setAILoading(true);
    const toastId = toast.loading("Ingesting source image into Multimodal Reality Decompiler...");

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: uploadedBase64,
          mimeType: uploadedFileType,
        }),
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const data = await response.json();
      const { roomSummary, initialWorldGraph, versions } = data;

      // Add project to projects list, then import the deconstructed state with sandboxes!
      addProject(newRepoName.trim());
      // Override the project initialization with our custom base64-compiled state
      importMultimodalAnalysis(initialWorldGraph, roomSummary, uploadedBase64, versions);
      
      toast.dismiss(toastId);
      toast.success("Reality Decompiled successfully! Switched automatically to Luxury Penthouse fork.");
      
      // Clean up states
      setNewRepoName("");
      setUploadedBase64(null);
      setViewMode("editor");
    } catch (err: any) {
      console.error(err);
      toast.dismiss(toastId);
      toast.error(`Decompiler failed: ${err.message || "Parse error"}`);
    } finally {
      setAILoading(false);
    }
  };

  return (
    <TooltipProvider>
      <div className="h-screen w-screen bg-zinc-950 text-zinc-100 flex flex-col overflow-hidden font-sans antialiased selection:bg-primary selection:text-primary-foreground">
        
        <AnimatePresence mode="wait">
          {viewMode === "hub" ? (
            /* =================================*********
               WORKSPACE HUB / LANDING REPOSITORIES VIEW
               ================================********** */
            <motion.div
              key="hub"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: "easeInOut" }}
              className="flex-1 flex flex-col justify-center items-center p-8 bg-[radial-gradient(circle_at_top,rgba(39,39,42,0.15),transparent)] overflow-y-auto"
            >
              {/* Header Title branding */}
              <div className="text-center space-y-2 mb-10 select-none">
                <div className="inline-flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 px-3 py-1 rounded-full text-xs font-mono font-bold text-zinc-400 shadow-md">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                  WORLD'S FIRST GIT FOR REALITY
                </div>
                <h1 className="text-5xl font-black tracking-tighter bg-gradient-to-b from-zinc-100 via-zinc-300 to-zinc-600 bg-clip-text text-transparent">
                  CHRONA <span className="text-primary font-black">OS</span>
                </h1>
                <p className="text-sm font-mono text-zinc-500 max-w-lg mx-auto leading-relaxed">
                  Version control entire AI-generated worlds instead of images. Ingest photo, decompile variables, split branch sandboxes, and resolve reality merges.
                </p>
              </div>

              {/* Two Column Ingestion Layout */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl items-start">
                
                {/* Left Column: Repository/Project Explorer */}
                <div className="space-y-4">
                  <h2 className="text-xs font-bold font-mono tracking-wider text-zinc-400 uppercase flex items-center gap-1.5">
                    <FolderKanban className="w-4 h-4 text-zinc-500" /> Active Repositories
                  </h2>

                  <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-zinc-800">
                    {projects.map((proj) => {
                      const isActive = proj.id === activeProjectId;
                      return (
                        <Card 
                          key={proj.id}
                          className={`border transition hover:border-zinc-700/80 bg-zinc-900/10 backdrop-blur-sm ${
                            isActive ? "border-primary/50" : "border-zinc-900"
                          }`}
                        >
                          <CardHeader className="p-4 pb-2">
                            <CardTitle className="text-sm font-bold font-mono flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
                              {proj.name}
                            </CardTitle>
                            <CardDescription className="text-[10px] text-zinc-500">
                              REPOS_ID: {proj.id}
                            </CardDescription>
                          </CardHeader>
                          <CardContent className="p-4 pt-0 text-xs text-zinc-400 leading-normal font-mono">
                            Workspace initialized with fully version-controlled scene graphs, environments, and material variables.
                          </CardContent>
                          <CardFooter className="px-4 py-2 flex gap-2 border-t border-zinc-800/40 bg-zinc-900/30">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => deleteProject(proj.id)}
                              disabled={projects.length <= 1}
                              className="h-8 px-2 border-zinc-800 text-zinc-500 hover:text-red-400 hover:bg-red-950/15"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => {
                                setActiveProject(proj.id);
                                setViewMode("editor");
                                toast.success(`Opened repository: ${proj.name}`);
                              }}
                              className="flex-1 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-200 h-8 gap-1 font-mono font-bold text-xs"
                            >
                              <Play className="w-3.5 h-3.5 text-emerald-400" />
                              Open Repository
                            </Button>
                          </CardFooter>
                        </Card>
                      );
                    })}
                  </div>
                </div>

                {/* Right Column: Initialize New Ingestion */}
                <Card className="border-zinc-800 bg-zinc-950 shadow-2xl backdrop-blur-sm">
                  <CardHeader className="p-5">
                    <CardTitle className="text-sm font-bold font-mono uppercase tracking-wider text-zinc-300">
                      Decompile & Initialize Repository
                    </CardTitle>
                    <CardDescription className="text-xs text-zinc-500 leading-relaxed font-mono">
                      Ingest a room snapshot using O-Mini Multimodal & Nano Banana to automatically generate the initial World Graph and fork 3 distinct sandbox branches.
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="p-5 pt-0 space-y-4">
                    {/* Repository Name Input */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold font-mono text-zinc-500 uppercase">Repository Name</label>
                      <Input
                        value={newRepoName}
                        onChange={(e) => setNewRepoName(e.target.value)}
                        placeholder="e.g. contemporary-living-room, design-remodel"
                        className="bg-zinc-900 border-zinc-800 text-zinc-200 focus-visible:ring-primary focus-visible:ring-1 focus-visible:border-primary font-mono text-xs"
                      />
                    </div>

                    {/* Image Drag and Drop Zone */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold font-mono text-zinc-500 uppercase">Seed Reality Photograph</label>
                      <input
                        type="file"
                        accept="image/*"
                        ref={creatorFileInputRef}
                        onChange={handleCreatorFileChange}
                        className="hidden"
                      />

                      <div
                        onClick={() => creatorFileInputRef.current?.click()}
                        className={`h-40 rounded-xl border border-dashed border-zinc-800 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all ${
                          uploadedBase64
                            ? "border-emerald-500/50 bg-emerald-950/5"
                            : "bg-zinc-900/20 hover:bg-zinc-900/40 hover:border-zinc-700"
                        }`}
                      >
                        {uploadedBase64 ? (
                          <div className="relative aspect-video h-[90%] rounded-lg overflow-hidden border border-zinc-800 shadow bg-zinc-950">
                            <img
                              src={uploadedBase64}
                              alt="Loaded Seed Photograph"
                              className="object-cover w-full h-full"
                            />
                            <div className="absolute top-1 right-1 bg-emerald-500 text-white rounded-full p-0.5 shadow animate-pulse">
                              <ImageIcon className="w-3.5 h-3.5" />
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500">
                              <UploadCloud className="w-5 h-5" />
                            </div>
                            <div className="text-center space-y-0.5">
                              <p className="text-xs font-semibold text-zinc-300">Select physical photo to deconstruct</p>
                              <p className="text-[10px] font-mono text-zinc-500">jpeg, png supported • optional preset backup</p>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>

                  <CardFooter className="px-5 py-3.5 border-t border-zinc-900/80 flex gap-2 justify-end">
                    <Button
                      disabled={isAILoading || !newRepoName.trim()}
                      onClick={handleInitializeRepo}
                      className="bg-primary hover:opacity-90 disabled:opacity-50 text-primary-foreground font-mono text-xs font-bold gap-1.5 shadow-lg h-9"
                    >
                      <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                      {isAILoading 
                        ? "COMPILING REALITY..." 
                        : uploadedBase64 
                        ? "DECOMPILE & FORK DECK" 
                        : "INITIALIZE FROM PRESET"}
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </CardFooter>
                </Card>

              </div>
            </motion.div>
          ) : (
            /* =================================*********
               WORKSPACE EDITOR PORTAL VIEW (Main app)
               ========================================== */
            <motion.div
              key="editor"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="flex-1 flex flex-col overflow-hidden"
            >
              {/* Top Navbar */}
              <Navbar />

              {/* Main Workspace Frame */}
              <div className="flex-1 flex overflow-hidden">
                
                {/* Left Panel: Git Branching & Merges */}
                <aside className="w-80 shrink-0 border-r border-zinc-800">
                  <BranchPanel />
                </aside>

                {/* Center Workplane */}
                <main className="flex-1 flex flex-col overflow-hidden bg-zinc-900/15">
                  {/* Viewport Frame */}
                  <div className="flex-1 p-4 overflow-hidden relative">
                    {canvasMode === "canvas" && <Canvas />}
                    {canvasMode === "diff" && <Compare />}
                    {canvasMode === "animation" && <CommitGraph />}
                  </div>

                  {/* Bottom Interaction Panels */}
                  <div className="px-4 pb-4 space-y-4 shrink-0">
                    {canvasMode !== "animation" && <Timeline />}
                    <PromptBar />
                  </div>
                </main>

                {/* Right Panel: Property Inspector */}
                <aside className="w-80 shrink-0">
                  <Inspector />
                </aside>

              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating notification deck */}
        <Toaster theme="dark" position="bottom-center" toastOptions={{ className: "bg-zinc-950 border-zinc-800 text-zinc-200 shadow-xl" }} />
      </div>
    </TooltipProvider>
  );
}
