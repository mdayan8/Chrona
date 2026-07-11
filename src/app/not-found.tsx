import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="h-screen w-screen bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center gap-4 font-sans select-none">
      <div className="text-center space-y-1.5">
        <h1 className="text-4xl font-extrabold font-mono tracking-tighter text-zinc-300">404 / PATH DISRUPTED</h1>
        <p className="text-sm font-mono text-zinc-500">The requested version of reality does not exist in this lineage.</p>
      </div>
      <Link 
        href="/"
        className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-xs font-semibold font-mono text-primary-foreground shadow-lg transition-all hover:opacity-90 cursor-pointer"
      >
        REVERT TO MAIN HEAD
      </Link>
    </div>
  );
}
