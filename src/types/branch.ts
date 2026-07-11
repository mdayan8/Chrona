export interface Branch {
  name: string; // e.g. "main", "cyberpunk", "minimal"
  headCommitId: string; // HEAD commit hash of this branch
  commits: string[]; // List of all commit hashes in this branch (ordered)
  preview?: string; // Preview image of the head commit
  parentBranch?: string | null; // Name of the branch this diverged from
  createdAt: number;
}
