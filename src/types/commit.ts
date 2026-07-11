import { WorldGraph } from "./world";

export interface SceneChange {
  action: "ADD" | "UPDATE" | "REMOVE";
  object: string; // e.g. "Sofa", "Lighting", "Floor"
  property?: string; // e.g. "material", "time", "position"
  old?: string | number | boolean | any;
  new?: string | number | boolean | any;
}

export interface Commit {
  id: string; // commit hash, e.g., "a8d2"
  parent: string | null; // previous commit hash
  branch: string; // branch this commit belongs to
  timestamp: number;
  prompt: string;
  reason: string; // Short explanation of the change
  worldGraph: WorldGraph; // Full state of the world at this commit
  changes: SceneChange[]; // List of semantic changes from previous commit
  previewImage: string; // Image URL/base64 representation of output
  previewVideo?: string; // Video URL/base64 representation of Omni transition
  motionPrompt?: string; // Auto-adaptive motion prompt compiled for Gemini Omni Flash
  author: "AI" | "User";
}
