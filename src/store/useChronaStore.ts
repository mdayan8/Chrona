import { create } from "zustand";
import { persist } from "zustand/middleware";
import { WorldGraph, SceneObject } from "@/types/world";
import { Commit, SceneChange } from "@/types/commit";
import { Branch } from "@/types/branch";

// Helper to create the initial world graph
export const createInitialWorldGraph = (id: string, title: string): WorldGraph => ({
  id,
  title,
  camera: {
    position: [0, 1.8, -3.5],
    rotation: [12, 0, 0],
    fov: 60,
  },
  environment: {
    weather: "sunny",
    timeOfDay: "afternoon",
    background: "luxury-apartment",
  },
  lighting: {
    intensity: 0.8,
    color: "#FFFDF6",
    shadows: true,
    time: "day"
  },
  objects: [
    {
      id: "sofa-1",
      type: "sofa",
      name: "Contemporary Sofa",
      position: [0, 0, 0.5],
      rotation: [0, 0, 0],
      scale: [1.2, 0.8, 0.9],
      material: "fabric",
      color: "#D1C7BD",
      visibility: true,
    },
    {
      id: "table-1",
      type: "table",
      name: "Minimal Coffee Table",
      position: [0, 0, 1.8],
      rotation: [0, 0, 0],
      scale: [0.8, 0.4, 0.8],
      material: "oak",
      color: "#C2A683",
      visibility: true,
    },
    {
      id: "plant-1",
      type: "plant",
      name: "Fiddle Leaf Fig",
      position: [-1.4, 0, 1.0],
      rotation: [0, 15, 0],
      scale: [0.5, 1.4, 0.5],
      material: "ceramic",
      color: "#2C5E3B",
      visibility: true,
    },
    {
      id: "window-1",
      type: "window",
      name: "Floor-to-ceiling Window",
      position: [0, 1.25, 4.0],
      rotation: [0, 180, 0],
      scale: [3.0, 2.5, 0.1],
      material: "glass",
      color: "#E2E8F0",
      visibility: true,
    },
    {
      id: "chair-1",
      type: "chair",
      name: "Accent Lounge Chair",
      position: [1.3, 0, 1.0],
      rotation: [0, -45, 0],
      scale: [0.7, 0.8, 0.7],
      material: "fabric",
      color: "#E2725B",
      visibility: true,
    }
  ],
});

export interface Project {
  id: string;
  name: string;
  createdAt: number;
}

interface MergeConflict {
  object: string;
  property: string;
  oldVal: any;
  sourceVal: any; // val from branch to be merged
  targetVal: any; // val from current branch
}

interface ChronaState {
  projects: Project[];
  activeProjectId: string;
  branches: Record<string, Branch>; // Key: branch name
  activeBranchName: string;
  commits: Record<string, Commit>; // Key: commit ID
  activeCommitId: string;
  selectedObjectId: string | null;
  sidebarTab: "branches" | "history" | "compare" | "settings";
  canvasMode: "canvas" | "diff" | "animation";
  compareCommitId: string | null;
  isAILoading: boolean;
  recentPrompts: string[];
  viewMode: "hub" | "editor";
  
  // Merge status
  mergingBranchName: string | null;
  mergeConflicts: MergeConflict[];
  resolvedDiffs: Record<string, Record<string, any>>; // object -> prop -> value
}

interface ChronaActions {
  addProject: (name: string) => void;
  deleteProject: (id: string) => void;
  setActiveProject: (id: string) => void;
  setViewMode: (mode: "hub" | "editor") => void;
  checkoutCommit: (commitId: string) => void;
  createBranch: (name: string, fromCommitId: string) => void;
  switchBranch: (name: string) => void;
  addCommit: (
    prompt: string,
    reason: string,
    changes: SceneChange[],
    worldGraph: WorldGraph,
    previewImage: string,
    previewVideo?: string,
    author?: "AI" | "User",
    motionPrompt?: string
  ) => string; // Returns the new commit ID
  selectObject: (id: string | null) => void;
  updateObjectProperty: (objectId: string, propertyName: string, value: any) => void;
  updateEnvironmentProperty: (propertyName: string, value: any) => void;
  updateLightingProperty: (propertyName: string, value: any) => void;
  rollbackToCommit: (commitId: string) => void;
  undo: () => void;
  redo: () => void;
  setSidebarTab: (tab: "branches" | "history" | "compare" | "settings") => void;
  setCanvasMode: (mode: "canvas" | "diff" | "animation") => void;
  setCompareCommitId: (id: string | null) => void;
  setAILoading: (loading: boolean) => void;
  addRecentPrompt: (prompt: string) => void;
  
  // Merge actions
  startMerge: (sourceBranch: string) => void;
  resolveConflict: (object: string, property: string, selectedValue: any) => void;
  completeMerge: () => void;
  cancelMerge: () => void;
  resetAll: () => void;
  importMultimodalAnalysis: (
    initialWorldGraph: WorldGraph,
    roomSummary: string,
    uploadedImageBase64: string,
    versions: any
  ) => void;
}

const INITIAL_PROJECT_ID = "luxury-living-room";
const INITIAL_WORLD_ID = "wg_init";
const INITIAL_COMMIT_ID = "c1_init";

const getInitialState = (): ChronaState => {
  const c1Graph = createInitialWorldGraph(INITIAL_WORLD_ID, "Luxury Living Room");
  const c1Commit: Commit = {
    id: INITIAL_COMMIT_ID,
    parent: null,
    branch: "main",
    timestamp: Date.now() - 5000,
    prompt: "Initial Room Ingestion",
    reason: "Workspace initialized with a modern contemporary living room",
    worldGraph: c1Graph,
    changes: [],
    previewImage: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80",
    author: "User",
  };

  // Commit 2: Luxury Penthouse remodel
  const c2Graph = JSON.parse(JSON.stringify(c1Graph)) as WorldGraph;
  c2Graph.lighting.color = "#FFF0E0";
  c2Graph.lighting.intensity = 0.9;
  c2Graph.lighting.time = "sunset";
  c2Graph.environment.timeOfDay = "sunset";
  const sofa = c2Graph.objects.find(o => o.id === "sofa-1");
  if (sofa) sofa.material = "premium leather";

  const c2CommitId = "c2_lux";
  const c2Commit: Commit = {
    id: c2CommitId,
    parent: INITIAL_COMMIT_ID,
    branch: "main",
    timestamp: Date.now() - 3000,
    prompt: "Turn this room into a luxury penthouse",
    reason: "Re-designed layout with premium leather finishes and warm sunset lighting",
    worldGraph: c2Graph,
    changes: [
      { action: "UPDATE", object: "Contemporary Sofa", property: "material", old: "fabric", new: "premium leather" },
      { action: "UPDATE", object: "Lighting", property: "time", old: "day", new: "sunset" }
    ],
    previewImage: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
    author: "AI",
  };

  // Commit 3: Cyberpunk Neon remake
  const c3Graph = JSON.parse(JSON.stringify(c2Graph)) as WorldGraph;
  c3Graph.lighting.color = "#A855F7";
  c3Graph.lighting.time = "neon";
  c3Graph.environment.timeOfDay = "night";
  c3Graph.environment.weather = "neon";
  const plant = c3Graph.objects.find(o => o.id === "plant-1");
  if (plant) plant.material = "holographic neon glass";

  const c3CommitId = "c3_cyber";
  const c3Commit: Commit = {
    id: c3CommitId,
    parent: c2CommitId,
    branch: "main",
    timestamp: Date.now() - 1000,
    prompt: "Make it nighttime with neon lighting",
    reason: "Infused cyber-neon lighting, converted fig plant into holographic neon glass",
    worldGraph: c3Graph,
    changes: [
      { action: "UPDATE", object: "Lighting", property: "color", old: "#FFF0E0", new: "#A855F7" },
      { action: "UPDATE", object: "Fiddle Leaf Fig", property: "material", old: "ceramic", new: "holographic neon glass" }
    ],
    previewImage: "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=1200&q=80",
    author: "AI",
  };

  const initialBranch: Branch = {
    name: "main",
    headCommitId: c3CommitId,
    commits: [INITIAL_COMMIT_ID, c2CommitId, c3CommitId],
    preview: c3Commit.previewImage,
    parentBranch: null,
    createdAt: Date.now(),
  };

  return {
    projects: [
      {
        id: INITIAL_PROJECT_ID,
        name: "Luxury Living Room",
        createdAt: Date.now(),
      }
    ],
    activeProjectId: INITIAL_PROJECT_ID,
    branches: {
      main: initialBranch,
    },
    activeBranchName: "main",
    commits: {
      [INITIAL_COMMIT_ID]: c1Commit,
      [c2CommitId]: c2Commit,
      [c3CommitId]: c3Commit,
    },
    activeCommitId: c3CommitId,
    selectedObjectId: null,
    sidebarTab: "branches",
    canvasMode: "canvas",
    compareCommitId: null,
    isAILoading: false,
    recentPrompts: [
      "Turn this room into a luxury penthouse",
      "Make it nighttime with neon lighting",
      "Replace furniture with futuristic cyberpunk designs",
      "Remove clutter and simplify the design"
    ],
    mergingBranchName: null,
    mergeConflicts: [],
    resolvedDiffs: {},
    viewMode: "hub",
  };
};

export const useChronaStore = create<ChronaState & ChronaActions>()(
  persist(
    (set, get) => ({
      ...getInitialState(),

      setViewMode: (mode: "hub" | "editor") => {
        set({ viewMode: mode });
      },

      deleteProject: (id: string) => {
        set((state) => {
          const nextProjects = state.projects.filter((p) => p.id !== id);
          const nextActiveId = state.activeProjectId === id 
            ? (nextProjects[0]?.id || INITIAL_PROJECT_ID) 
            : state.activeProjectId;
          const nextActiveCommitId = nextActiveId === INITIAL_PROJECT_ID ? INITIAL_COMMIT_ID : `c_${nextActiveId}_init`;

          return {
            projects: nextProjects,
            activeProjectId: nextActiveId,
            activeCommitId: nextActiveCommitId,
            selectedObjectId: null,
          };
        });
      },

      addProject: (name: string) => {
        const id = name.toLowerCase().replace(/\s+/g, "-");
        const newProject: Project = {
          id,
          name,
          createdAt: Date.now(),
        };

        const initialGraph = createInitialWorldGraph(`wg_${id}`, name);
        const commitId = `c_${id}_init`;
        const initialCommit: Commit = {
          id: commitId,
          parent: null,
          branch: "main",
          timestamp: Date.now(),
          prompt: "Initial Upload",
          reason: `Workspace initialized for project ${name}`,
          worldGraph: initialGraph,
          changes: [],
          previewImage: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80",
          author: "User",
        };

        const initialBranch: Branch = {
          name: "main",
          headCommitId: commitId,
          commits: [commitId],
          preview: initialCommit.previewImage,
          parentBranch: null,
          createdAt: Date.now(),
        };

        set((state) => ({
          projects: [...state.projects, newProject],
          activeProjectId: id,
          activeBranchName: "main",
          branches: {
            main: initialBranch,
          },
          commits: {
            [commitId]: initialCommit,
          },
          activeCommitId: commitId,
          selectedObjectId: null,
          canvasMode: "canvas",
        }));
      },

      setActiveProject: (id: string) => {
        // If switching projects, find the commits and branches associated with that project.
        // For a hackathon MVP, we can keep simple state, or reset the commits and branches
        // based on the selected project. For a clean implementation, let's keep all commits.
        // We find the first main commit that starts with `c_{id}_init` or use `c1_init` if switching to initial.
        const commitId = id === INITIAL_PROJECT_ID ? INITIAL_COMMIT_ID : `c_${id}_init`;
        set({
          activeProjectId: id,
          activeBranchName: "main",
          activeCommitId: commitId,
          selectedObjectId: null,
        });
      },

      checkoutCommit: (commitId: string) => {
        const commit = get().commits[commitId];
        if (commit) {
          set({
            activeCommitId: commitId,
            activeBranchName: commit.branch,
            selectedObjectId: null,
          });
        }
      },

      createBranch: (name: string, fromCommitId: string) => {
        const branchName = name.trim().toLowerCase().replace(/\s+/g, "-");
        if (get().branches[branchName]) return; // already exists

        const fromCommit = get().commits[fromCommitId];
        const commitsInBranch: string[] = [];

        // Build history from base up to the fromCommitId
        let curr: string | null = fromCommitId;
        while (curr) {
          commitsInBranch.unshift(curr);
          curr = get().commits[curr]?.parent;
        }

        const newBranch: Branch = {
          name: branchName,
          headCommitId: fromCommitId,
          commits: commitsInBranch,
          preview: fromCommit?.previewImage,
          parentBranch: fromCommit?.branch || null,
          createdAt: Date.now(),
        };

        set((state) => ({
          branches: {
            ...state.branches,
            [branchName]: newBranch,
          },
          activeBranchName: branchName,
          activeCommitId: fromCommitId,
        }));
      },

      switchBranch: (name: string) => {
        const branch = get().branches[name];
        if (branch) {
          set({
            activeBranchName: name,
            activeCommitId: branch.headCommitId,
            selectedObjectId: null,
          });
        }
      },

      addCommit: (
        prompt: string,
        reason: string,
        changes: SceneChange[],
        worldGraph: WorldGraph,
        previewImage: string,
        previewVideo?: string,
        author: "AI" | "User" = "AI",
        motionPrompt?: string
      ) => {
        const commitId = Math.random().toString(36).substring(2, 7); // generate 5-character hash e.g. "a8d2"
        const activeBranch = get().activeBranchName;
        const parentCommitId = get().activeCommitId;

        const newCommit: Commit = {
          id: commitId,
          parent: parentCommitId,
          branch: activeBranch,
          timestamp: Date.now(),
          prompt,
          reason,
          worldGraph,
          changes,
          previewImage,
          previewVideo,
          motionPrompt,
          author,
        };

        set((state) => {
          const currentBranch = state.branches[activeBranch];
          const updatedBranchCommits = [...(currentBranch?.commits || []), commitId];
          const updatedBranch: Branch = {
            ...currentBranch,
            headCommitId: commitId,
            commits: updatedBranchCommits,
            preview: previewImage,
          };

          return {
            commits: {
              ...state.commits,
              [commitId]: newCommit,
            },
            branches: {
              ...state.branches,
              [activeBranch]: updatedBranch,
            },
            activeCommitId: commitId,
          };
        });

        return commitId;
      },

      selectObject: (id: string | null) => {
        set({ selectedObjectId: id });
      },

      updateObjectProperty: (objectId: string, propertyName: string, value: any) => {
        const activeCommitId = get().activeCommitId;
        const currentCommit = get().commits[activeCommitId];
        if (!currentCommit) return;

        // Clone current world graph
        const currentGraph = JSON.parse(JSON.stringify(currentCommit.worldGraph)) as WorldGraph;
        const objIndex = currentGraph.objects.findIndex((o) => o.id === objectId);
        if (objIndex === -1) return;

        const obj = currentGraph.objects[objIndex];
        const oldValue = (obj as any)[propertyName];
        
        // Update property
        (obj as any)[propertyName] = value;

        // Generate a semantic change
        const change: SceneChange = {
          action: "UPDATE",
          object: obj.name,
          property: propertyName,
          old: oldValue,
          new: value,
        };

        // Create a new Commit for this edit!
        const newCommitId = get().addCommit(
          `Update ${obj.name}'s ${propertyName} to ${value}`,
          `Manual property tweak on ${obj.name}`,
          [change],
          currentGraph,
          currentCommit.previewImage, // Re-use preview image for manual small tweaks or create placeholder
          undefined,
          "User"
        );
      },

      updateEnvironmentProperty: (propertyName: string, value: any) => {
        const activeCommitId = get().activeCommitId;
        const currentCommit = get().commits[activeCommitId];
        if (!currentCommit) return;

        const currentGraph = JSON.parse(JSON.stringify(currentCommit.worldGraph)) as WorldGraph;
        const oldValue = (currentGraph.environment as any)[propertyName];
        (currentGraph.environment as any)[propertyName] = value;

        const change: SceneChange = {
          action: "UPDATE",
          object: "Environment",
          property: propertyName,
          old: oldValue,
          new: value,
        };

        get().addCommit(
          `Set environment ${propertyName} to ${value}`,
          `Manual environment adjustment`,
          [change],
          currentGraph,
          currentCommit.previewImage,
          undefined,
          "User"
        );
      },

      updateLightingProperty: (propertyName: string, value: any) => {
        const activeCommitId = get().activeCommitId;
        const currentCommit = get().commits[activeCommitId];
        if (!currentCommit) return;

        const currentGraph = JSON.parse(JSON.stringify(currentCommit.worldGraph)) as WorldGraph;
        const oldValue = (currentGraph.lighting as any)[propertyName];
        (currentGraph.lighting as any)[propertyName] = value;

        const change: SceneChange = {
          action: "UPDATE",
          object: "Lighting",
          property: propertyName,
          old: oldValue,
          new: value,
        };

        get().addCommit(
          `Set lighting ${propertyName} to ${value}`,
          `Manual lighting adjustment`,
          [change],
          currentGraph,
          currentCommit.previewImage,
          undefined,
          "User"
        );
      },

      rollbackToCommit: (commitId: string) => {
        const targetCommit = get().commits[commitId];
        if (!targetCommit) return;

        const activeBranch = get().activeBranchName;
        const change: SceneChange = {
          action: "UPDATE",
          object: "History",
          property: "rollback",
          old: get().activeCommitId,
          new: commitId,
        };

        // Create a rollback commit!
        get().addCommit(
          `Rollback to commit ${commitId}`,
          `Rollback to state: "${targetCommit.prompt}"`,
          [change],
          targetCommit.worldGraph,
          targetCommit.previewImage,
          targetCommit.previewVideo,
          "User"
        );
      },

      undo: () => {
        const currentCommit = get().commits[get().activeCommitId];
        if (currentCommit && currentCommit.parent) {
          set({
            activeCommitId: currentCommit.parent,
            selectedObjectId: null,
          });
        }
      },

      redo: () => {
        // Redo looks for a commit that has the current commit as its parent and belongs to the current branch.
        const currentCommitId = get().activeCommitId;
        const activeBranch = get().activeBranchName;
        const childCommit = Object.values(get().commits).find(
          (c) => c.parent === currentCommitId && c.branch === activeBranch
        );

        if (childCommit) {
          set({
            activeCommitId: childCommit.id,
            selectedObjectId: null,
          });
        }
      },

      setSidebarTab: (tab) => set({ sidebarTab: tab }),
      setCanvasMode: (mode) => set({ canvasMode: mode }),
      setCompareCommitId: (id) => set({ compareCommitId: id }),
      setAILoading: (loading) => set({ isAILoading: loading }),
      
      addRecentPrompt: (prompt) => {
        set((state) => {
          const filtered = state.recentPrompts.filter((p) => p !== prompt);
          return {
            recentPrompts: [prompt, ...filtered].slice(0, 8),
          };
        });
      },

      // Merge systems
      startMerge: (sourceBranchName: string) => {
        const targetBranchName = get().activeBranchName;
        const sourceBranch = get().branches[sourceBranchName];
        const targetBranch = get().branches[targetBranchName];

        if (!sourceBranch || !targetBranch) return;

        const sourceCommit = get().commits[sourceBranch.headCommitId];
        const targetCommit = get().commits[targetBranch.headCommitId];

        if (!sourceCommit || !targetCommit) return;

        // Perform semantic diffing and look for conflicts.
        // A conflict occurs if the same object property is modified differently in both branches
        // relative to their common ancestor.
        
        // Find common ancestor
        let commonAncestorId: string | null = null;
        const targetPath = new Set<string>();
        let curr: string | null = targetCommit.id;
        while (curr) {
          targetPath.add(curr);
          curr = get().commits[curr]?.parent;
        }

        curr = sourceCommit.id;
        while (curr) {
          if (targetPath.has(curr)) {
            commonAncestorId = curr;
            break;
          }
          curr = get().commits[curr]?.parent;
        }

        const ancestorCommit = commonAncestorId ? get().commits[commonAncestorId] : null;
        const ancestorGraph = ancestorCommit?.worldGraph || createInitialWorldGraph("wg_anc", "Ancestor");

        const sourceGraph = sourceCommit.worldGraph;
        const targetGraph = targetCommit.worldGraph;

        const conflicts: MergeConflict[] = [];
        const resolvedDiffs: Record<string, Record<string, any>> = {};

        // Compare lighting
        const lightingKeys: (keyof typeof sourceGraph.lighting)[] = ["color", "intensity", "shadows", "time"];
        lightingKeys.forEach((key) => {
          const ancVal = ancestorGraph.lighting[key];
          const srcVal = sourceGraph.lighting[key];
          const tgtVal = targetGraph.lighting[key];

          if (srcVal !== ancVal && tgtVal !== ancVal && srcVal !== tgtVal) {
            conflicts.push({
              object: "Lighting",
              property: key,
              oldVal: ancVal,
              sourceVal: srcVal,
              targetVal: tgtVal,
            });
          } else if (srcVal !== ancVal) {
            // Apply source change automatically (no conflict)
            if (!resolvedDiffs["Lighting"]) resolvedDiffs["Lighting"] = {};
            resolvedDiffs["Lighting"][key] = srcVal;
          }
        });

        // Compare environment
        const envKeys: (keyof typeof sourceGraph.environment)[] = ["weather", "timeOfDay", "background"];
        envKeys.forEach((key) => {
          const ancVal = ancestorGraph.environment[key];
          const srcVal = sourceGraph.environment[key];
          const tgtVal = targetGraph.environment[key];

          if (srcVal !== ancVal && tgtVal !== ancVal && srcVal !== tgtVal) {
            conflicts.push({
              object: "Environment",
              property: key,
              oldVal: ancVal,
              sourceVal: srcVal,
              targetVal: tgtVal,
            });
          } else if (srcVal !== ancVal) {
            if (!resolvedDiffs["Environment"]) resolvedDiffs["Environment"] = {};
            resolvedDiffs["Environment"][key] = srcVal;
          }
        });

        // Compare objects
        // Create lookup
        const ancObjMap = new Map(ancestorGraph.objects.map((o) => [o.id, o]));
        const srcObjMap = new Map(sourceGraph.objects.map((o) => [o.id, o]));
        const tgtObjMap = new Map(targetGraph.objects.map((o) => [o.id, o]));

        const allObjIds = new Set([
          ...ancestorGraph.objects.map((o) => o.id),
          ...sourceGraph.objects.map((o) => o.id),
          ...targetGraph.objects.map((o) => o.id),
        ]);

        allObjIds.forEach((id) => {
          const ancObj = ancObjMap.get(id);
          const srcObj = srcObjMap.get(id);
          const tgtObj = tgtObjMap.get(id);

          if (!ancObj && srcObj && !tgtObj) {
            // Added in source, not in target -> automatically merge
            if (!resolvedDiffs[id]) resolvedDiffs[id] = {};
            resolvedDiffs[id] = { ...srcObj };
          } else if (ancObj && !srcObj && tgtObj) {
            // Deleted in source, unmodified in target -> automatically delete
            if (!resolvedDiffs[id]) resolvedDiffs[id] = {};
            resolvedDiffs[id].visibility = false;
          } else if (ancObj && srcObj && tgtObj) {
            // Modified properties check
            const objectKeys: (keyof SceneObject)[] = ["material", "color", "visibility"];
            objectKeys.forEach((key) => {
              const ancVal = ancObj[key];
              const srcVal = srcObj[key];
              const tgtVal = tgtObj[key];

              if (srcVal !== ancVal && tgtVal !== ancVal && srcVal !== tgtVal) {
                conflicts.push({
                  object: srcObj.name,
                  property: key,
                  oldVal: ancVal,
                  sourceVal: srcVal,
                  targetVal: tgtVal,
                });
              } else if (srcVal !== ancVal) {
                if (!resolvedDiffs[id]) resolvedDiffs[id] = {};
                resolvedDiffs[id][key] = srcVal;
              }
            });
          }
        });

        set({
          mergingBranchName: sourceBranchName,
          mergeConflicts: conflicts,
          resolvedDiffs,
        });

        if (conflicts.length === 0) {
          // If no conflicts, complete the merge automatically!
          get().completeMerge();
        }
      },

      resolveConflict: (objectName: string, property: string, selectedValue: any) => {
        set((state) => {
          const nextConflicts = state.mergeConflicts.filter(
            (c) => !(c.object === objectName && c.property === property)
          );
          
          // Find the object ID for objectName
          const activeCommit = state.commits[state.activeCommitId];
          const objId = activeCommit?.worldGraph.objects.find((o) => o.name === objectName)?.id || objectName;

          const updatedResolved = { ...state.resolvedDiffs };
          if (!updatedResolved[objId]) updatedResolved[objId] = {};
          updatedResolved[objId][property] = selectedValue;

          return {
            mergeConflicts: nextConflicts,
            resolvedDiffs: updatedResolved,
          };
        });
      },

      completeMerge: () => {
        const sourceBranchName = get().mergingBranchName;
        const targetBranchName = get().activeBranchName;
        if (!sourceBranchName) return;

        const sourceBranch = get().branches[sourceBranchName];
        const targetBranch = get().branches[targetBranchName];
        const activeCommitId = get().activeCommitId;
        const sourceCommitId = sourceBranch?.headCommitId;

        const currentCommit = get().commits[activeCommitId];
        const sourceCommit = get().commits[sourceCommitId];

        if (!currentCommit || !sourceCommit) return;

        // Apply resolved diffs to target graph
        const targetGraph = JSON.parse(JSON.stringify(currentCommit.worldGraph)) as WorldGraph;
        const resolved = get().resolvedDiffs;

        // Apply lighting
        if (resolved["Lighting"]) {
          Object.assign(targetGraph.lighting, resolved["Lighting"]);
        }

        // Apply environment
        if (resolved["Environment"]) {
          Object.assign(targetGraph.environment, resolved["Environment"]);
        }

        // Apply objects
        Object.entries(resolved).forEach(([id, props]) => {
          if (id === "Lighting" || id === "Environment") return;
          
          const objIndex = targetGraph.objects.findIndex((o) => o.id === id);
          if (objIndex !== -1) {
            Object.assign(targetGraph.objects[objIndex], props);
          } else if (props.id) {
            // If it doesn't exist and it contains an ID, it was added in source
            targetGraph.objects.push(props as SceneObject);
          }
        });

        // Generate changes summary for merge commit
        const changes: SceneChange[] = [
          {
            action: "UPDATE",
            object: "Branch",
            property: "merge",
            old: targetBranchName,
            new: `${sourceBranchName} into ${targetBranchName}`,
          }
        ];

        // Add commit
        const newCommitId = get().addCommit(
          `Merge branch '${sourceBranchName}' into ${targetBranchName}`,
          `Integrated creative directions from ${sourceBranchName}`,
          changes,
          targetGraph,
          sourceCommit.previewImage, // Take the source's preview as merged visual result (or composite)
          sourceCommit.previewVideo,
          "User"
        );

        set({
          mergingBranchName: null,
          mergeConflicts: [],
          resolvedDiffs: {},
        });
      },

      cancelMerge: () => {
        set({
          mergingBranchName: null,
          mergeConflicts: [],
          resolvedDiffs: {},
        });
      },

      resetAll: () => {
        set(getInitialState());
      },

      importMultimodalAnalysis: (initialWorldGraph, roomSummary, uploadedImageBase64, versions) => {
        const baseCommitId = "c_upload_init";
        const baseCommit: Commit = {
          id: baseCommitId,
          parent: null,
          branch: "main",
          timestamp: Date.now(),
          prompt: "Source Photo Ingestion",
          reason: roomSummary || "Decompiled physical room from source photograph",
          worldGraph: initialWorldGraph,
          changes: [],
          previewImage: uploadedImageBase64,
          author: "User",
        };

        const mainBranch: Branch = {
          name: "main",
          headCommitId: baseCommitId,
          commits: [baseCommitId],
          preview: uploadedImageBase64,
          parentBranch: null,
          createdAt: Date.now(),
        };

        const updatedCommits: Record<string, Commit> = {
          [baseCommitId]: baseCommit,
        };

        const updatedBranches: Record<string, Branch> = {
          main: mainBranch,
        };

        // Create the 3 divergent branches in sequence
        Object.entries(versions).forEach(([key, v]: [string, any]) => {
          const branchName = v.branchName;
          const commitId = `c_div_${key}`;

          // Create the divergent world graph based on base graph + updates
          const divGraph = JSON.parse(JSON.stringify(initialWorldGraph)) as WorldGraph;
          
          // Apply changes semantically in the branch's graph representation
          v.changes.forEach((ch: any) => {
            if (ch.object === "Lighting") {
              (divGraph.lighting as any)[ch.property] = ch.new;
            } else if (ch.object === "Environment") {
              (divGraph.environment as any)[ch.property] = ch.new;
            } else {
              const obj = divGraph.objects.find((o) => o.name === ch.object);
              if (obj && ch.property) {
                (obj as any)[ch.property] = ch.new;
              }
            }
          });

          // Visual render URI using Pollinations
          const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(v.visualPrompt)}?width=1200&height=800&nologo=true&seed=${Math.floor(Math.random() * 1000000)}`;

          const divCommit: Commit = {
            id: commitId,
            parent: baseCommitId,
            branch: branchName,
            timestamp: Date.now() + 50, // serial order delay
            prompt: v.prompt,
            reason: v.reason,
            worldGraph: divGraph,
            changes: v.changes,
            previewImage: imageUrl,
            author: "AI",
          };

          const divBranch: Branch = {
            name: branchName,
            headCommitId: commitId,
            commits: [baseCommitId, commitId],
            preview: imageUrl,
            parentBranch: "main",
            createdAt: Date.now(),
          };

          updatedCommits[commitId] = divCommit;
          updatedBranches[branchName] = divBranch;
        });

        set({
          commits: updatedCommits,
          branches: updatedBranches,
          activeBranchName: "main",
          activeCommitId: baseCommitId,
          selectedObjectId: null,
          canvasMode: "canvas",
        });
      }
    }),
    {
      name: "chrona-workspace-storage",
      partialize: (state) => ({
        projects: state.projects,
        activeProjectId: state.activeProjectId,
        branches: state.branches,
        activeBranchName: state.activeBranchName,
        commits: state.commits,
        activeCommitId: state.activeCommitId,
        recentPrompts: state.recentPrompts,
      }),
    }
  )
);
