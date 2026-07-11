"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Grid3X3, Video, Maximize, ZoomIn, ZoomOut, Compass } from "lucide-react";
import { toast } from "sonner";

export function CanvasControls() {
  const [wireframe, setWireframe] = useState(false);
  const [cameraLock, setCameraLock] = useState(true);

  return (
    <div className="flex items-center gap-1 bg-zinc-900/90 border border-zinc-800 p-1.5 rounded-lg backdrop-blur shadow-xl">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => {
          setWireframe(!wireframe);
          toast.success(wireframe ? "Wireframe overlays disabled" : "Figma bounding wireframes enabled");
        }}
        className={`w-8 h-8 rounded-md text-zinc-400 hover:text-zinc-100 ${
          wireframe ? "bg-primary/10 text-primary hover:text-primary" : ""
        }`}
      >
        <Grid3X3 className="w-4 h-4" />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => {
          setCameraLock(!cameraLock);
          toast.info(cameraLock ? "Camera perspective unlocked" : "Camera locked to scene anchor");
        }}
        className={`w-8 h-8 rounded-md text-zinc-400 hover:text-zinc-100 ${
          !cameraLock ? "bg-primary/10 text-primary hover:text-primary" : ""
        }`}
      >
        <Compass className="w-4 h-4" />
      </Button>

      <div className="h-4 w-px bg-zinc-800 mx-1" />

      <Button
        variant="ghost"
        size="icon"
        onClick={() => toast.info("Zoom In: Focus 100%")}
        className="w-8 h-8 rounded-md text-zinc-400 hover:text-zinc-100"
      >
        <ZoomIn className="w-4 h-4" />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => toast.info("Zoom Out: Fit Canvas")}
        className="w-8 h-8 rounded-md text-zinc-400 hover:text-zinc-100"
      >
        <ZoomOut className="w-4 h-4" />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => toast.info("Fullscreen Viewport")}
        className="w-8 h-8 rounded-md text-zinc-400 hover:text-zinc-100"
      >
        <Maximize className="w-4 h-4" />
      </Button>
    </div>
  );
}
