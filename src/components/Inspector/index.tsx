"use client";

import React from "react";
import { useChronaStore } from "@/store/useChronaStore";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Layers,
  Compass,
  Sun,
  CloudSun,
  EyeOff,
  Move,
  Maximize2,
  Box,
  Palette,
  Info
} from "lucide-react";

export default function Inspector() {
  const activeCommitId = useChronaStore((s) => s.activeCommitId);
  const commits = useChronaStore((s) => s.commits);
  const selectedObjectId = useChronaStore((s) => s.selectedObjectId);
  const updateObjectProperty = useChronaStore((s) => s.updateObjectProperty);
  const updateEnvironmentProperty = useChronaStore((s) => s.updateEnvironmentProperty);
  const updateLightingProperty = useChronaStore((s) => s.updateLightingProperty);

  const activeCommit = commits[activeCommitId];

  if (!activeCommit) {
    return (
      <div className="w-full h-full bg-zinc-950 border-l border-zinc-800 p-4 text-center text-zinc-500 font-mono text-xs">
        NO SCHEMA LOADED
      </div>
    );
  }

  const { worldGraph } = activeCommit;
  const selectedObj = worldGraph.objects.find((o) => o.id === selectedObjectId);

  return (
    <div className="w-full h-full bg-zinc-950 border-l border-zinc-800 flex flex-col select-none">
      {/* Panel Header */}
      <div className="px-4 py-3.5 border-b border-zinc-800 flex items-center justify-between">
        <span className="text-xs font-bold font-mono tracking-wider text-zinc-400 uppercase">
          {selectedObj ? "Entity Inspector" : "Global Inspector"}
        </span>
        <Badge variant="outline" className="text-[10px] font-mono border-zinc-800 text-zinc-500">
          {selectedObj ? "Object Node" : "World Root"}
        </Badge>
      </div>

      <ScrollArea className="flex-1 p-4">
        {selectedObj ? (
          /* Figma-style Object Inspector */
          <div className="space-y-6">
            {/* Entity metadata */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold font-mono text-zinc-500 uppercase tracking-wide">Entity Name</label>
              <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 px-3 py-2 rounded-lg text-sm text-zinc-200">
                <Box className="w-4 h-4 text-primary" />
                <span className="font-medium">{selectedObj.name}</span>
                <span className="text-[10px] text-zinc-600 font-mono ml-auto uppercase">{selectedObj.type}</span>
              </div>
            </div>

            {/* Position sliders (X, Y, Z) */}
            <div className="space-y-4 border-t border-zinc-800/65 pt-4">
              <label className="text-[10px] font-bold font-mono text-zinc-500 uppercase tracking-wide flex items-center gap-1">
                <Move className="w-3 h-3" /> Transform Coordinates
              </label>

              {/* X position */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-zinc-400 font-mono">
                  <span>Translate X</span>
                  <span>{selectedObj.position[0].toFixed(1)}m</span>
                </div>
                <Slider
                  value={[selectedObj.position[0]]}
                  min={-3}
                  max={3}
                  step={0.1}
                  onValueChange={(val: any) => {
                    const newPos = [val[0], selectedObj.position[1], selectedObj.position[2]];
                    updateObjectProperty(selectedObj.id, "position", newPos);
                  }}
                  className="[&>span:first-child]:bg-zinc-800 [&_span:last-child]:bg-primary"
                />
              </div>

              {/* Y position */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-zinc-400 font-mono">
                  <span>Translate Y</span>
                  <span>{selectedObj.position[1].toFixed(1)}m</span>
                </div>
                <Slider
                  value={[selectedObj.position[1]]}
                  min={-1}
                  max={3}
                  step={0.1}
                  onValueChange={(val: any) => {
                    const newPos = [selectedObj.position[0], val[0], selectedObj.position[2]];
                    updateObjectProperty(selectedObj.id, "position", newPos);
                  }}
                  className="[&>span:first-child]:bg-zinc-800 [&_span:last-child]:bg-primary"
                />
              </div>

              {/* Z position */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-zinc-400 font-mono">
                  <span>Depth Z</span>
                  <span>{selectedObj.position[2].toFixed(1)}m</span>
                </div>
                <Slider
                  value={[selectedObj.position[2]]}
                  min={0.1}
                  max={5}
                  step={0.1}
                  onValueChange={(val: any) => {
                    const newPos = [selectedObj.position[0], selectedObj.position[1], val[0]];
                    updateObjectProperty(selectedObj.id, "position", newPos);
                  }}
                  className="[&>span:first-child]:bg-zinc-800 [&_span:last-child]:bg-primary"
                />
              </div>
            </div>

            {/* Properties (Material, color) */}
            <div className="space-y-4 border-t border-zinc-800/65 pt-4">
              <label className="text-[10px] font-bold font-mono text-zinc-500 uppercase tracking-wide flex items-center gap-1">
                <Palette className="w-3 h-3" /> Materials & Finishes
              </label>

              {/* Material Dropdown/Input */}
              <div className="space-y-1.5">
                <span className="text-[11px] text-zinc-400 font-mono">Subsurface Material</span>
                <Input
                  value={selectedObj.material}
                  onChange={(e) => updateObjectProperty(selectedObj.id, "material", e.target.value)}
                  className="bg-zinc-900 border-zinc-800 text-zinc-200 focus-visible:ring-primary font-mono text-xs"
                />
              </div>

              {/* Color Selection */}
              <div className="space-y-1.5">
                <span className="text-[11px] text-zinc-400 font-mono">Color Palette</span>
                <div className="flex items-center gap-2">
                  <Input
                    type="color"
                    value={selectedObj.color || "#ffffff"}
                    onChange={(e) => updateObjectProperty(selectedObj.id, "color", e.target.value)}
                    className="w-10 h-8 p-0 border border-zinc-800 bg-transparent rounded cursor-pointer"
                  />
                  <Input
                    value={selectedObj.color || "#ffffff"}
                    onChange={(e) => updateObjectProperty(selectedObj.id, "color", e.target.value)}
                    className="bg-zinc-900 border-zinc-800 text-zinc-200 font-mono text-xs uppercase flex-1 h-8"
                  />
                </div>
              </div>
            </div>

            {/* Visibility Toggle */}
            <div className="flex items-center justify-between border-t border-zinc-800/65 pt-4">
              <span className="text-[11px] font-bold font-mono text-zinc-500 uppercase">Visible in Scene</span>
              <Switch
                checked={selectedObj.visibility}
                onCheckedChange={(checked: boolean) => updateObjectProperty(selectedObj.id, "visibility", checked)}
              />
            </div>
          </div>
        ) : (
          /* Unreal-style Environmental/Lighting Inspector */
          <div className="space-y-6">
            {/* Environment controls */}
            <div className="space-y-4">
              <label className="text-[10px] font-bold font-mono text-zinc-500 uppercase tracking-wide flex items-center gap-1">
                <CloudSun className="w-3 h-3" /> Climate & Environment
              </label>

              {/* Weather filter selection */}
              <div className="space-y-1.5">
                <span className="text-[11px] text-zinc-400 font-mono font-medium">Weather Condition</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {["sunny", "rainy", "sunset", "night", "neon"].map((w) => (
                    <button
                      key={w}
                      onClick={() => updateEnvironmentProperty("weather", w)}
                      className={`px-2.5 py-1.5 text-[11px] font-mono border rounded-md capitalize transition ${
                        worldGraph.environment.weather === w
                          ? "bg-primary/10 border-primary text-primary"
                          : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              {/* Time of Day */}
              <div className="space-y-1.5">
                <span className="text-[11px] text-zinc-400 font-mono font-medium">Time of Day (Sun angle)</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {["morning", "noon", "sunset", "night"].map((t) => (
                    <button
                      key={t}
                      onClick={() => updateEnvironmentProperty("timeOfDay", t)}
                      className={`px-2.5 py-1.5 text-[11px] font-mono border rounded-md capitalize transition ${
                        worldGraph.environment.timeOfDay === t
                          ? "bg-primary/10 border-primary text-primary"
                          : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Lighting Controls */}
            <div className="space-y-4 border-t border-zinc-800/65 pt-4">
              <label className="text-[10px] font-bold font-mono text-zinc-500 uppercase tracking-wide flex items-center gap-1">
                <Sun className="w-3 h-3" /> Light Source & Rays
              </label>

              {/* Intensity Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-zinc-400 font-mono">
                  <span>Intensity</span>
                  <span>{(worldGraph.lighting.intensity * 100).toFixed(0)}%</span>
                </div>
                <Slider
                  value={[worldGraph.lighting.intensity]}
                  min={0.0}
                  max={1.0}
                  step={0.05}
                  onValueChange={(val: any) => updateLightingProperty("intensity", val[0])}
                  className="[&>span:first-child]:bg-zinc-800 [&_span:last-child]:bg-primary"
                />
              </div>

              {/* Light Color */}
              <div className="space-y-1.5">
                <span className="text-[11px] text-zinc-400 font-mono font-medium">Light Temperature Color</span>
                <div className="flex items-center gap-2">
                  <Input
                    type="color"
                    value={worldGraph.lighting.color}
                    onChange={(e) => updateLightingProperty("color", e.target.value)}
                    className="w-10 h-8 p-0 border border-zinc-800 bg-transparent rounded cursor-pointer"
                  />
                  <Input
                    value={worldGraph.lighting.color}
                    onChange={(e) => updateLightingProperty("color", e.target.value)}
                    className="bg-zinc-900 border-zinc-800 text-zinc-200 font-mono text-xs uppercase flex-1 h-8"
                  />
                </div>
              </div>

              {/* Shadow rendering toggle */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-zinc-400 font-mono font-medium">Raytraced Shadows</span>
                <Switch
                  checked={worldGraph.lighting.shadows}
                  onCheckedChange={(checked: boolean) => updateLightingProperty("shadows", checked)}
                />
              </div>
            </div>

            <div className="bg-zinc-900/50 border border-zinc-800/80 p-3 rounded-lg text-[10px] text-zinc-500 font-mono leading-relaxed flex gap-2">
              <Info className="w-4 h-4 text-zinc-400 shrink-0" />
              <span>Select any bounding box on the canvas to inspect its 3D coordinates, custom scale, and surface materials.</span>
            </div>
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
