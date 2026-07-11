"use client";

import React, { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCcw, Home } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Graceful Error Boundary caught:", error);
  }, [error]);

  return (
    <div className="h-screen w-screen bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center p-6 font-sans select-none">
      <div className="max-w-md w-full border border-red-900/50 bg-red-950/10 p-6 rounded-2xl shadow-2xl space-y-5 text-center backdrop-blur-md">
        <div className="flex justify-center">
          <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400">
            <AlertCircle className="w-6 h-6 animate-pulse" />
          </div>
        </div>

        <div className="space-y-1.5">
          <h2 className="text-lg font-bold font-mono tracking-wider text-red-400 uppercase">
            Reality Compilation Interrupted
          </h2>
          <p className="text-xs text-zinc-400 font-mono leading-relaxed">
            Next.js encountered a client-side rendering discrepancy. Your local workspace state has been safely preserved.
          </p>
        </div>

        {error.message && (
          <ScrollArea className="max-h-24 bg-zinc-950 border border-zinc-800 p-2.5 rounded-lg text-left text-[10px] font-mono text-zinc-500 overflow-y-auto leading-normal">
            <code>{error.message}</code>
          </ScrollArea>
        )}

        <div className="flex gap-2 pt-2">
          <Button
            variant="outline"
            onClick={() => window.location.href = "/"}
            className="flex-1 border-zinc-800 hover:bg-zinc-900 text-zinc-400 hover:text-zinc-200 font-mono text-xs gap-1.5"
          >
            <Home className="w-3.5 h-3.5" />
            Workspace Hub
          </Button>
          <Button
            onClick={() => reset()}
            className="flex-1 bg-red-600 hover:bg-red-500 text-white font-mono text-xs gap-1.5 font-bold shadow-lg"
          >
            <RefreshCcw className="w-3.5 h-3.5" />
            Recompile View
          </Button>
        </div>
      </div>
    </div>
  );
}

// Simple fallback helper component since scrollarea might have imports issues
function ScrollArea({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}
