export interface Camera {
  position: [number, number, number];
  rotation: [number, number, number];
  fov: number;
}

export interface Environment {
  weather: "sunny" | "rainy" | "cloudy" | "sunset" | "night" | "neon" | string;
  timeOfDay: "morning" | "noon" | "sunset" | "night" | string;
  background: string;
}

export interface Lighting {
  intensity: number; // 0 to 1
  color: string; // HEX or color name
  shadows: boolean;
  time: "day" | "sunset" | "night" | "neon" | string;
}

export interface SceneObject {
  id: string;
  type: string; // "sofa" | "chair" | "table" | "plant" | "window" | "wall" | "floor" | etc.
  name: string;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  material: string; // "leather" | "marble" | "oak" | "fabric" | "chrome" | "futuristic" | string;
  color?: string;
  visibility: boolean;
}

export interface WorldGraph {
  id: string;
  title: string;
  camera: Camera;
  environment: Environment;
  lighting: Lighting;
  objects: SceneObject[];
}
