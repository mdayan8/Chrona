"use client";

import React from "react";
import { useChronaStore } from "@/store/useChronaStore";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, User, RefreshCw, ChevronRight } from "lucide-react";

const formatTime = (ts: number) => {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(ts).toLocaleDateString();
};

export default function Timeline() {
  const activeBranchName = useChronaStore((s) => s.activeBranchName);
  const branches = useChronaStore((s) => s.branches);
  const commits = useChronaStore((s) => s.commits);
  const activeCommitId = useChronaStore((s) => s.activeCommitId);
  const checkoutCommit = useChronaStore((s) => s.checkoutCommit);

  const activeBranch = branches[activeBranchName];
  if (!activeBranch) return null;

  // Retrieve commits in the current active branch, in chronological order
  const branchCommits = activeBranch.commits
    .map((id) => commits[id])
    .filter(Boolean)
    .sort((a, b) => a.timestamp - b.timestamp);

  return (
    <div className="w-full flex flex-col gap-2.5 bg-zinc-950/80 border border-zinc-800 p-4 rounded-xl backdrop-blur shadow-xl select-none">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold font-mono text-zinc-400 tracking-wider flex items-center gap-1.5 uppercase">
          <ChevronRight className="w-4 h-4 text-primary" /> EVOLUTION FILMSTRIP
        </span>
        <Badge variant="outline" className="text-[10px] border-zinc-800 text-zinc-500 font-mono">
          {activeBranchName.toUpperCase()} / {branchCommits.length} VERSION ENTRIES
        </Badge>
      </div>

      <div className="flex items-center gap-3 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent">
        <AnimatePresence initial={false}>
          {branchCommits.map((commit, idx) => {
            const isActive = commit.id === activeCommitId;
            const isAI = commit.author === "AI";

            return (
              <motion.div
                key={commit.id}
                initial={{ opacity: 0, x: 20, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                onClick={() => {
                  checkoutCommit(commit.id);
                }}
                className={`w-44 shrink-0 rounded-xl border p-2 cursor-pointer relative bg-zinc-900/40 group hover:bg-zinc-900/95 transition-all duration-300 ${
                  isActive
                    ? "border-primary shadow-[0_4px_16px_rgba(var(--primary-rgb),0.25)] ring-1 ring-primary/45"
                    : "border-zinc-800 hover:border-zinc-700"
                }`}
              >
                {/* Visual Thumbnail */}
                <div className="relative aspect-video w-full rounded-lg overflow-hidden border border-zinc-800 bg-zinc-950 shadow-inner group-hover:scale-98 transition-transform duration-300">
                  <img
                    src={commit.previewImage}
                    alt={commit.prompt}
                    className="object-cover w-full h-full"
                  />
                  
                  {/* Badge showing commit hash */}
                  <div className="absolute bottom-1 right-1 bg-zinc-950/90 border border-zinc-800/80 rounded px-1.5 py-0.5 text-[9px] font-mono font-bold text-zinc-400 shadow uppercase">
                    {commit.id}
                  </div>
                </div>

                {/* Commit info text */}
                <div className="mt-2 space-y-1">
                  <p className="text-[10px] font-bold text-zinc-300 group-hover:text-zinc-100 transition-colors line-clamp-2 leading-relaxed">
                    "{commit.prompt}"
                  </p>
                  
                  <div className="flex items-center justify-between text-[8px] font-mono text-zinc-500 pt-1 border-t border-zinc-800/50">
                    <span className="flex items-center gap-0.5">
                      {isAI ? (
                        <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                      ) : commit.prompt.includes("Rollback") ? (
                        <RefreshCw className="w-2.5 h-2.5 text-blue-400" />
                      ) : (
                        <User className="w-2.5 h-2.5 text-zinc-500" />
                      )}
                      {commit.author}
                    </span>
                    <span>{formatTime(commit.timestamp)}</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
