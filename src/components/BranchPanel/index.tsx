"use client";

import React, { useState } from "react";
import { useChronaStore } from "@/store/useChronaStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import {
  GitBranch,
  GitMerge,
  Plus,
  ArrowRight,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  Clock,
  Sparkles
} from "lucide-react";
import { toast } from "sonner";

export default function BranchPanel() {
  const branches = useChronaStore((s) => s.branches);
  const activeBranchName = useChronaStore((s) => s.activeBranchName);
  const activeCommitId = useChronaStore((s) => s.activeCommitId);
  const switchBranch = useChronaStore((s) => s.switchBranch);
  const createBranch = useChronaStore((s) => s.createBranch);
  const startMerge = useChronaStore((s) => s.startMerge);
  const commits = useChronaStore((s) => s.commits);
  const checkoutCommit = useChronaStore((s) => s.checkoutCommit);
  
  // Merge status
  const mergingBranchName = useChronaStore((s) => s.mergingBranchName);
  const mergeConflicts = useChronaStore((s) => s.mergeConflicts);
  const resolveConflict = useChronaStore((s) => s.resolveConflict);
  const completeMerge = useChronaStore((s) => s.completeMerge);
  const cancelMerge = useChronaStore((s) => s.cancelMerge);

  const [newBranchName, setNewBranchName] = useState("");
  const [isNewBranchOpen, setIsNewBranchOpen] = useState(false);
  const [isMergeOpen, setIsMergeOpen] = useState(false);
  const [selectedMergeSource, setSelectedMergeSource] = useState("");

  const activeBranch = branches[activeBranchName];
  const branchCommits = activeBranch
    ? activeBranch.commits
        .map((id) => commits[id])
        .filter(Boolean)
        .sort((a, b) => a.timestamp - b.timestamp)
    : [];

  const handleCreateBranch = () => {
    if (!newBranchName.trim()) return;
    const bName = newBranchName.trim().toLowerCase().replace(/\s+/g, "-");
    
    if (branches[bName]) {
      toast.error("Branch already exists!");
      return;
    }

    createBranch(bName, activeCommitId);
    toast.success(`Branch '${bName}' successfully created from commit ${activeCommitId}`);
    setNewBranchName("");
    setIsNewBranchOpen(false);
  };

  const handleStartMerge = () => {
    if (!selectedMergeSource || selectedMergeSource === activeBranchName) return;
    startMerge(selectedMergeSource);
    setIsMergeOpen(false);
  };

  return (
    <div className="w-full h-full flex flex-col bg-zinc-950 select-none">
      {/* List of active branches */}
      <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
        <span className="text-xs font-bold font-mono text-zinc-400 tracking-wider uppercase">
          Version Control / Branches
        </span>
        
        {/* Create Branch Dialog */}
        <Dialog open={isNewBranchOpen} onOpenChange={setIsNewBranchOpen}>
          <DialogTrigger className="inline-flex items-center h-7 px-2 border border-zinc-800 bg-zinc-950 rounded-md hover:bg-zinc-900 text-zinc-400 hover:text-zinc-200 gap-1 text-[11px] font-mono cursor-pointer transition select-none outline-none">
            <Plus className="w-3 h-3" /> Branch
          </DialogTrigger>
          <DialogContent className="bg-zinc-950 border border-zinc-800 text-zinc-200">
            <DialogHeader>
              <DialogTitle className="text-sm font-bold font-mono uppercase tracking-wider text-zinc-300">
                Create New Reality Branch
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold font-mono text-zinc-500 uppercase">Branch Name</label>
                <Input
                  value={newBranchName}
                  onChange={(e) => setNewBranchName(e.target.value)}
                  placeholder="e.g. cyberpunk-lighting, luxury-remodel"
                  className="bg-zinc-900 border-zinc-800 text-zinc-200"
                />
              </div>
              <div className="text-[11px] text-zinc-500 font-mono bg-zinc-900/50 border border-zinc-800/60 p-3 rounded-lg leading-relaxed">
                Branching copies the exact state of your world at commit <span className="text-primary font-bold font-mono">{activeCommitId}</span> into a sandbox where you can prompt divergent design paths.
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsNewBranchOpen(false)} className="border-zinc-800 hover:bg-zinc-900 text-zinc-400 hover:text-zinc-200">
                Cancel
              </Button>
              <Button onClick={handleCreateBranch} className="bg-primary text-primary-foreground font-semibold">
                Split Branch
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Main Panel Content */}
      <ScrollArea className="flex-1 p-4">
        {mergingBranchName ? (
          /* Active Merge Conflict UI (Figma / Git-merge visualizer) */
          <div className="space-y-5">
            <div className="bg-amber-950/25 border border-amber-800/40 p-4 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-amber-500 text-xs font-bold font-mono uppercase">
                <AlertTriangle className="w-4 h-4" /> Merge Conflicts Detected
              </div>
              <p className="text-[11px] text-zinc-400 font-mono leading-relaxed">
                Both <span className="font-bold text-zinc-300">{activeBranchName}</span> and <span className="font-bold text-zinc-300">{mergingBranchName}</span> have edited the same reality properties. Resolve below to compile.
              </p>
              <div className="text-[10px] bg-zinc-900 px-2 py-1 rounded font-mono text-zinc-500 inline-block">
                Conflicts Remaining: {mergeConflicts.length}
              </div>
            </div>

            <div className="space-y-4">
              {mergeConflicts.map((conflict, idx) => (
                <div key={idx} className="border border-zinc-800 rounded-xl overflow-hidden bg-zinc-900/30">
                  {/* Property Header */}
                  <div className="px-3 py-2 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between text-[11px] font-mono">
                    <span className="text-zinc-300 font-bold">{conflict.object}</span>
                    <span className="text-zinc-500 font-semibold lowercase">.{conflict.property}</span>
                  </div>

                  {/* Conflict choice cards */}
                  <div className="p-3 grid grid-cols-2 gap-2">
                    {/* Source branch choice */}
                    <button
                      onClick={() => resolveConflict(conflict.object, conflict.property, conflict.sourceVal)}
                      className="p-3 rounded-lg border border-zinc-800 hover:border-primary hover:bg-primary/5 transition text-left space-y-1.5 flex flex-col group"
                    >
                      <span className="text-[10px] font-bold font-mono text-zinc-500 uppercase group-hover:text-primary transition">
                        USE {mergingBranchName.toUpperCase()}
                      </span>
                      <span className="text-xs text-zinc-200 font-semibold capitalize font-mono">
                        {String(conflict.sourceVal)}
                      </span>
                    </button>

                    {/* Target branch choice */}
                    <button
                      onClick={() => resolveConflict(conflict.object, conflict.property, conflict.targetVal)}
                      className="p-3 rounded-lg border border-zinc-800 hover:border-primary hover:bg-primary/5 transition text-left space-y-1.5 flex flex-col group"
                    >
                      <span className="text-[10px] font-bold font-mono text-zinc-500 uppercase group-hover:text-primary transition">
                        KEEP {activeBranchName.toUpperCase()}
                      </span>
                      <span className="text-xs text-zinc-200 font-semibold capitalize font-mono">
                        {String(conflict.targetVal)}
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2 pt-2 border-t border-zinc-800/50">
              <Button
                variant="outline"
                onClick={cancelMerge}
                className="flex-1 border-zinc-800 hover:bg-zinc-900 text-zinc-400 hover:text-zinc-200 font-mono text-xs"
              >
                Abort Merge
              </Button>
              <Button
                disabled={mergeConflicts.length > 0}
                onClick={completeMerge}
                className="flex-1 bg-primary text-primary-foreground font-mono text-xs gap-1.5 font-bold shadow-lg"
              >
                <CheckCircle className="w-4 h-4" /> Commit Merge
              </Button>
            </div>
          </div>
        ) : (
          /* Normal Branches Selector & Merge Trigger */
          <div className="space-y-6">
            <div className="space-y-2">
              {Object.values(branches).map((branch) => (
                <div
                  key={branch.name}
                  onClick={() => switchBranch(branch.name)}
                  className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all duration-300 ${
                    branch.name === activeBranchName
                      ? "border-primary bg-primary/5 shadow-md"
                      : "border-zinc-800 bg-zinc-900/40 hover:border-zinc-700 hover:bg-zinc-900/80"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`w-2.5 h-2.5 rounded-full`} 
                      style={{
                        backgroundColor: branch.name === "main" ? "#3b82f6" : branch.name === "cyberpunk" ? "#f43f5e" : branch.name === "minimal" ? "#10b981" : "#ec4899"
                      }}
                    />
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-zinc-200 font-mono">
                        {branch.name}
                      </span>
                      <span className="text-[10px] text-zinc-500 font-mono mt-0.5">
                        HEAD: commit {branch.headCommitId}
                      </span>
                    </div>
                  </div>

                  <Badge variant="outline" className="text-[10px] border-zinc-800 text-zinc-400 bg-zinc-950 font-mono">
                    {branch.commits.length} commits
                  </Badge>
                </div>
              ))}
            </div>

            {/* Merge Branch Trigger Dialog */}
            <Dialog open={isMergeOpen} onOpenChange={setIsMergeOpen}>
              <DialogTrigger className="w-full flex items-center justify-center bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 gap-2 font-mono text-xs font-semibold shadow-md py-3.5 rounded-xl cursor-pointer transition select-none outline-none">
                <GitMerge className="w-4 h-4 text-zinc-400" /> Merge Branches
              </DialogTrigger>
              <DialogContent className="bg-zinc-950 border border-zinc-800 text-zinc-200">
                <DialogHeader>
                  <DialogTitle className="text-sm font-bold font-mono uppercase tracking-wider text-zinc-300">
                    Merge Creative Direction
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold font-mono text-zinc-500 uppercase">Merge Source Branch</label>
                    <select
                      value={selectedMergeSource}
                      onChange={(e) => setSelectedMergeSource(e.target.value)}
                      className="w-full h-10 bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-zinc-200 font-mono px-3 focus:outline-none focus:border-primary"
                    >
                      <option value="">Select branch to pull from...</option>
                      {Object.keys(branches)
                        .filter((name) => name !== activeBranchName)
                        .map((name) => (
                          <option key={name} value={name}>
                            {name}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div className="flex items-center justify-center gap-3 py-2 text-zinc-400 font-mono text-xs">
                    <span className="font-bold text-primary">{selectedMergeSource || "Select Source"}</span>
                    <ArrowRight className="w-4 h-4 text-zinc-600" />
                    <span className="font-bold text-zinc-300">{activeBranchName}</span>
                  </div>

                  <div className="text-[11px] text-zinc-500 font-mono bg-zinc-900/50 border border-zinc-800/60 p-3 rounded-lg leading-relaxed">
                    Merging analyzes the semantic differences of both lines of history. If they modified the same object properties, Chrona will prompt the conflict resolver to select which reality coordinates or finishes to preserve.
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsMergeOpen(false)} className="border-zinc-800 hover:bg-zinc-900 text-zinc-400 hover:text-zinc-200">
                    Cancel
                  </Button>
                  <Button
                    disabled={!selectedMergeSource}
                    onClick={handleStartMerge}
                    className="bg-primary text-primary-foreground font-semibold"
                  >
                    Start Merge Analyzation
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* Section-wise Link Tree Commit Lineage */}
            <div className="mt-8 border-t border-zinc-800 pt-6 space-y-4">
              <h3 className="text-[10px] font-bold font-mono tracking-wider text-zinc-500 uppercase flex items-center gap-1.5">
                <GitBranch className="w-3.5 h-3.5 text-zinc-450" /> Lineage Commit Tree
              </h3>

              <div className="relative pl-4 space-y-3 border-l border-zinc-800 ml-1.5">
                {branchCommits.map((commit, idx) => {
                  const isActive = commit.id === activeCommitId;

                  return (
                    <div key={commit.id} className="relative group/lineage">
                      {/* Node circle on the vertical left line */}
                      <div 
                        className={`absolute -left-[21px] top-2.5 w-2.5 h-2.5 rounded-full border transition-all ${
                          isActive
                            ? "bg-primary border-primary scale-125 shadow-[0_0_8px_rgba(var(--primary-rgb),0.5)]"
                            : "bg-zinc-950 border-zinc-700 group-hover/lineage:border-zinc-500"
                        }`}
                      />

                      {/* Lineage Commit Card */}
                      <div
                        onClick={() => checkoutCommit(commit.id)}
                        className={`p-2.5 rounded-lg border transition-all cursor-pointer text-left ${
                          isActive
                            ? "bg-zinc-900/60 border-zinc-800 shadow-md ring-1 ring-primary/20"
                            : "bg-zinc-900/10 border-transparent hover:border-zinc-800/80 hover:bg-zinc-900/40"
                        }`}
                      >
                        <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500 mb-1">
                          <span className="font-bold bg-zinc-950 px-1 py-0.5 rounded text-zinc-400 uppercase">
                            commit {commit.id}
                          </span>
                          <span className="text-[8px] opacity-80 uppercase">{commit.author}</span>
                        </div>
                        <p className="text-[11px] font-semibold text-zinc-300 leading-tight">
                          "{commit.prompt}"
                        </p>
                        {commit.changes && commit.changes.length > 0 && (
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {commit.changes.map((ch, cIdx) => (
                              <Badge key={cIdx} variant="outline" className="text-[8px] font-mono border-zinc-800/60 text-zinc-500 px-1 py-0 h-4 uppercase">
                                {ch.object}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
