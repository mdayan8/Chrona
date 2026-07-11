# Chrona OS: "Git for Reality" 🌐🛠️

> **The world's first Git-style Version Control Dashboard for AI-Generated Worlds and Physical Spaces.**

Chrona OS represents a massive paradigm shift in how we interact with generative AI. Instead of treating AI outputs as flat, linear, disposable images, **Chrona treats realities as software.** 

Every room snapshot, architectural drawing, layout, or fashion concept is decompiled into a semantic **Scene Graph (World Graph)**, and every subsequent edit becomes a **cryptographic Git Commit**. You are not just editing pixels—**you are editing history.**

---

## 🚀 The Product Vision: Images as Software 🖼️ ➔ 💻

Current AI editors operate in a flat, linear trap:
$$\text{Prompt} \rightarrow \text{Image} \rightarrow \text{New Prompt} \rightarrow \text{Different Image}$$

Chrona changes this forever by decoupling the **Source of Truth (Semantic World Graph)** from the **Rendered Output (Disposable Images)**:

```
                  ┌──────────────────────────────┐
                  │      User Prompt / Input     │
                  └──────────────┬───────────────┘
                                 │
                                 ▼
                  ┌──────────────────────────────┐
                  │    Reality Decompiler (AI)   │
                  └──────────────┬───────────────┘
                                 │
                                 ▼
                  ┌──────────────────────────────┐
                  │     Semantic World Graph     │ <─── [THE SOURCE OF TRUTH]
                  └──────┬───────────────┬───────┘
                         │               │
                         ▼               ▼
                  ┌────────────┐   ┌────────────┐
                  │ 2D Preview │   │ 3D Coordinates
                  │ (Renderer) │   │ (Inspector)│
                  └────────────┘   └────────────┘
```

Future edits operate **only** on the underlying semantic world parameters. Images are just disposable render frames.

---

## 📐 Unified System Architecture Flow

Chrona's "Reality Diff Engine" compiles semantic changes through multi-turn conversational pipelines:

$$\text{User Upload / Prompt} \rightarrow \text{Gemini 3.5 Flash Planner} \rightarrow \text{Structured Scene Graph Diff} \rightarrow \text{Zustand Git Engine} \rightarrow \text{Pollinations.ai Renderer} \rightarrow \text{React Flow DAG Tree}$$

1. **Multimodal Reality Decompiler:** Gemini 3.5 Flash ingests any physical photograph, decompiles its boundaries into a 3D coordinate space, and auto-initializes the base commit.
2. **AI Planner Compiler:** Translates natural language prompts into structural JSON diff actions (adds, updates, removes), keeping ID schemas persistent.
3. **Zustand Version Engine:** Executes local branching lineages, checks out historical commits (by traversing HEAD pointers along parent hashes), and handles 3-way topological merge conflicts.
4. **Interactive Spatial Viewport:** Projects interactive 2D bounding boxes and translation badges onto the canvas, enabling dragging physical variables in 60 FPS and committing changes on drop.

---

## ⚡ The "WOW" 3-Minute Hackathon Demo Script ⏱️🏆

Rehearse this exact sequence to blow judges away:

1. **Initialize Ingestion:** Open the Workspace Hub landing page. Name your repository `"Living Room Remodel"`. Select and upload an image of a real living room.
2. **Decompiler Forking:** Click **"Decompile & Fork Deck"** ➔ Watch the terminal overlay. Gemini 3.5 Flash analyzes your photograph, creates the base graph, and **instantly forks off 3 divergent sandbox design branches** (`luxury-penthouse`, `cyberpunk-neon`, `minimal-scandinavian`) with real visual renders on the DAG in real-time!
3. **Lineage Tree Travel:** Switch between branches in the Left panel. See the visual commits timeline and the vertical Git connect tree update. Click around to travel in time.
4. **Draggable Reality Edit:** Go to the `minimal` branch. Click on the Contemporary Sofa bounding box. **Drag the center coordinate badge smoothly across your screen** ➔ Let go, and see Chrona instantly create a new Git commit of your manual physical translation!
5. **Combined Reality Merge:** Click **Merge Branches** on the left. Pull `cyberpunk-neon` (neon lighting) into your `minimal` branch ➔ A merge conflict card appears! Click to keep Cyberpunk's lighting but Minimal's sofa finishes ➔ Click **Commit Merge** ➔ The branch lines reconnect on the React Flow DAG, and the final fused room renders smoothly.
6. **PR-Style Diff Slide:** Toggle **Side-by-Side Diff** ➔ Drag the sliding handle left and right to reveal the visual differences between before/after commits. Explore the red/green code-block showing the properties changed.

---

## 🛠️ The Tech Stack

Chrona OS is built with elite software engineering standards, utilizing a modular, type-safe, and high-performance local-first architecture:

* **Framework:** Next.js 15 (App Router) with React 19 and TypeScript.
* **UI Design Language:** Figma / Linear inspired modern glassmorphism. Deep space backgrounds, subpixel borders, floating panels, and custom scrollbars.
* **Interactive Lineage DAG:** React Flow v12 (`@xyflow/react`) mapping branch lines horizontal grids with animated connector edges.
* **Physics & Micro-interactions:** Framer Motion for smooth file-uploads, branch splits, and sliding tab transitions.
* **State & DB Persistence:** Zustand with `persist` middleware, storing entire Git repos, branches, and commit blobs inside local client storage.
* **Component Library:** Radix UI primitives with shadcn/ui.
* **Icons:** Lucide Icons.

---

## 🤖 Model Integrations: Multi-Modality

Chrona coordinates multiple advanced models sequentially to realize the complete "Git for Reality" vision:

### 1. Gemini 3.5 Flash (Multimodal Decompiler)
* **API Endpoint:** `/api/analyze` (`generativelanguage/v1beta`)
* **Role:** Receives raw base64 image uploads. Automatically analyzes the geometry, lighting mood, and furniture structures, compiling them into a clean initial JSON World Graph.
* **Branch Planner:** Formulates 3 divergent branch sandboxes simultaneously, generating semantic changesets and descriptive visual prompts for each.

### 2. Gemini 3.5 Flash (AI Edit Planner)
* **API Endpoint:** `/api/planner`
* **Role:** Analyzes multi-turn human conversational prompts against the current active `WorldGraph`. Returns structured changesets (adds, updates, removes) and visual prompts, enforcing **strict layout and window perspective consistency** to prevent random image drift.

### 3. Nano Banana / Omni Flash (Pollinations Renderers)
* **Endpoint:** `https://image.pollinations.ai`
* **Role:** Receives Gemini's highly descriptive visual prompt (which preserves structural walls and window alignment) and renders cohesive, photorealistic redesigns on-the-fly with zero auth and zero API delay.

---

## 📦 Local Installation & Setup

Get Chrona OS up and running on your machine in under 2 minutes:

### 1. Clone the repository
```bash
git clone https://github.com/your-username/chrona.git
cd chrona
```

### 2. Configure Environment Keys
Create a `.env.local` file in the root directory:
```bash
GEMINI_API_KEY=your_gemini_api_key_here
```
*(Your API key is automatically ignored by `.gitignore` and is 100% secure.)*

### 3. Install Dependencies
```bash
npm install
```

### 4. Boot Development Server
Run the standard, highly stable development compiler:
```bash
PORT=3100 npm run dev
```

Open **[http://localhost:3100](http://localhost:3100)** in your browser and experience the future of reality version control! 🌐🛠️🏆

---

## 🔒 Security & Contribution Mandate
* **Secret Protection:** Under no circumstances should `.env` or `.env.local` files be committed. They are globally ignored under `.gitignore`.
* **Clean Code:** Standard linting and strict typescript validations must pass successfully before tagging and releasing production commits (`npm run build`).

*Developed with ❤️ for the 2026 Hackathon Prototype Showcase.*
