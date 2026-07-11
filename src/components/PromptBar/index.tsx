"use client";

import React, { useState } from "react";
import { useChronaStore } from "@/store/useChronaStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sparkles, Terminal, ArrowUp, CornerDownLeft, Mic } from "lucide-react";
import { toast } from "sonner";

export default function PromptBar() {
  const [prompt, setPrompt] = useState("");
  const activeCommitId = useChronaStore((s) => s.activeCommitId);
  const commits = useChronaStore((s) => s.commits);
  const isAILoading = useChronaStore((s) => s.isAILoading);
  const setAILoading = useChronaStore((s) => s.setAILoading);
  const addCommit = useChronaStore((s) => s.addCommit);
  const recentPrompts = useChronaStore((s) => s.recentPrompts);
  const addRecentPrompt = useChronaStore((s) => s.addRecentPrompt);

  const activeCommit = commits[activeCommitId];

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!prompt.trim() || isAILoading || !activeCommit) return;

    setAILoading(true);
    addRecentPrompt(prompt);
    
    const userPrompt = prompt;
    setPrompt(""); // Clear input

    try {
      const response = await fetch("/api/planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          worldGraph: activeCommit.worldGraph,
          prompt: userPrompt,
        }),
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const data = await response.json();
      
      const { reason, changes, updatedWorldGraph, visualPrompt, motionPrompt } = data;

      // Construct Pollinations.ai URL for real-time generative image matching the new state
      const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(visualPrompt)}?width=1200&height=800&nologo=true&seed=${Math.floor(Math.random() * 1000000)}`;

      // Create video transition mockup. We can transition smoothly or use a loading effect.
      // For Omni Flash, we'll store the video URL as Pollinations or can leave it to be compiled
      // inside our Framer Motion timeline transition!
      const transitionVideoUrl = undefined;

      // Commit changes to local Git store
      const newCommitId = addCommit(
        userPrompt,
        reason,
        changes,
        updatedWorldGraph,
        imageUrl,
        transitionVideoUrl,
        "AI",
        motionPrompt
      );

      toast.success(`Commit ${newCommitId} generated: ${reason}`, {
        icon: <Sparkles className="w-4 h-4 text-amber-400" />,
      });
    } catch (err: any) {
      console.error(err);
      toast.error(`Diff compiler failed: ${err.message || "Unknown error"}`);
    } finally {
      setAILoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col gap-2 bg-zinc-950/80 border border-zinc-800 p-4 rounded-xl backdrop-blur shadow-2xl relative">
      {/* Auto-suggest quick pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none select-none">
        <span className="text-[10px] text-zinc-500 font-bold font-mono tracking-wider flex items-center gap-1 shrink-0 uppercase">
          <Terminal className="w-3 h-3" /> SUGGESTED EDITS:
        </span>
        {recentPrompts.slice(0, 4).map((p, i) => (
          <button
            key={i}
            disabled={isAILoading}
            onClick={() => {
              setPrompt(p);
            }}
            className="text-xs text-zinc-400 hover:text-zinc-200 bg-zinc-900 border border-zinc-800 px-3 py-1 rounded-full hover:border-zinc-700 hover:bg-zinc-800/50 transition whitespace-nowrap"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Input box */}
      <form onSubmit={handleSubmit} className="flex items-center gap-3 relative mt-1">
        <div className="relative flex-1">
          <Input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isAILoading}
            placeholder={
              isAILoading 
                ? "Reality Diff Engine compiling semantic graph..." 
                : "Enter prompt (e.g., 'Make lighting sunset, paint the table white, add a plant')..."
            }
            className="w-full h-12 bg-zinc-900 border-zinc-800 text-zinc-200 placeholder-zinc-500 rounded-lg pl-4 pr-16 focus-visible:ring-primary focus-visible:ring-1 focus-visible:border-primary focus-visible:ring-offset-0 focus:outline-none"
          />

          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-zinc-500">
            <button
              type="button"
              onClick={() => toast.info("Voice input placeholder - connected in production")}
              className="p-1 hover:text-zinc-300 transition"
              title="Voice Input"
            >
              <Mic className="w-4 h-4" />
            </button>
            <span className="hidden md:flex items-center gap-0.5 text-[9px] font-mono border border-zinc-800 bg-zinc-950 px-1 py-0.5 rounded text-zinc-600">
              <CornerDownLeft className="w-2 h-2" />
              Enter
            </span>
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={!prompt.trim() || isAILoading}
          className="h-12 px-5 bg-primary text-primary-foreground font-semibold rounded-lg flex items-center gap-2 shadow-lg transition-all hover:opacity-90 disabled:opacity-50"
        >
          {isAILoading ? (
            <>
              <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin"></div>
              <span>COMPILING...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>COMPILE COMMIT</span>
              <ArrowUp className="w-4 h-4" />
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
