# VisLc (AlgoVerse) — Architecture Blueprint

## 1. Core Philosophy
**Visualize -> Interact -> Understand -> Implement -> Practice -> Master**

The interactive visualization is the primary pedagogical engine. Rather than building isolated animations per topic, every algorithm, data structure, database operator, and distributed-system simulator emits an immutable, deterministic array of `VisualStep<TState>` frames into the **Universal Visualization Engine (`VizEngine`)**.

---

## 2. Design System: "Frosted Glass Studio"
- **Canvas**: Deep midnight/charcoal (`#070B14` / `#0B1120`) with subtle radial ambient gradients, plus Twilight Glass and High-Contrast Light Glass themes and `prefers-reduced-motion` support.
- **Glass Surfaces**: `backdrop-blur-xl`, subtle translucent fills (`rgba(255,255,255,0.04)`), crisp `1px` borders (`rgba(255,255,255,0.10)`), and top-edge specular highlights.
- **Semantic Role Palette** (never relying on color alone — paired with badges, pointer tags, and labels):
  - `active` — Cyan (`#22D3EE`): active pointer, read focus, current node
  - `compare` — Violet (`#A78BFA`): secondary pointer, comparison, recursion frame
  - `success` — Emerald (`#34D399`): matched, sorted, committed, optimal result
  - `mutate` — Amber (`#FBBF24`): swap, write, window update, cache hit
  - `error` — Rose (`#FB7185`): mismatch, bottleneck, crash, deadlock
  - `dim` — Muted Slate: discarded search space / processed inactive nodes
- **Workspace Layout**:
  - Collapsible left navigation rail + top Command Bar (`Cmd/Ctrl+K`)
  - Interactive Visualization Canvas occupying **55%–65% of the viewport**
  - Resizable split panels for Plain-English Intuition, Synchronized Code, and Live Variable/Metrics Inspector
  - 1-click Fullscreen Canvas mode

---

## 3. Universal Visualization Engine (`src/lib/viz/`)
Every simulator is a pure deterministic generator function `(input) => VisualTrace<TState>`:
- `VisualStep<TState>` contains:
  - `stepIndex`, `title`, `explanation`, optional `intuitionNote`
  - `activeCodeLines: number[]`
  - `state: TState` (full snapshot for exact backward & forward scrubbing)
  - `highlights: VisualHighlight[]`
  - `variables: Record<string, string | number | boolean | null>`
  - `metrics: { comparisons?, writes?, operations?, memoryUnits? }`
  - optional `predictionPrompt` for interactive "Predict Next Step" mode
- **Zustand Playback Store (`src/store/vizStore.ts`)**:
  - Manages play/pause, timer loop (`0.25x` to `4x`), step forward/backward, timeline scrubbing, approach comparison synchronization, learning mode (`beginner` | `intermediate` | `advanced` | `prediction`), zoom/pan, and fullscreen state.

---

## 4. Reusable Glass Renderers (`src/components/renderers/`)
1. `ArrayPointerRenderer`: 1D arrays, indices, animated pointers (`L`, `R`, `mid`, `i`, `j`), sliding-window brackets, comparison arcs, and bar-chart mode.
2. `MatrixGridRenderer`: 2D grids and DP tables with cell dependency arrows showing predecessor transitions.
3. `LinkedStructureRenderer`: Singly/doubly linked lists, stacks, queues, deques, and hash buckets with directional arrows.
4. `TreeGraphRenderer`: Binary trees, BSTs, heaps, tries, directed/weighted graphs, and live recursion call-trees + call stack.
5. `SystemFlowRenderer`: `@xyflow/react` glass nodes, animated packet/message edges, status badges, and throughput/lag meters for Kafka, Kubernetes, Cloud, REST APIs, and OS flows.

---

## 5. Directory Structure
```text
src/
  app/
    page.tsx                  # Glassmorphic Command Center & Curriculum Overview
    labs/[slug]/page.tsx      # Interactive Flagship Visualizer Workspace
    roadmap/page.tsx          # Transparent Phase 1–7 Curriculum Tracker
  components/
    layout/                   # AppShell, Sidebar, CommandPalette, ThemeProvider
    viz/                      # VizWorkspace, PlaybackBar, VariableInspector, CodeSyncPanel, ApproachCompare
    renderers/                # 5 reusable Glass Renderers
  lib/
    viz/                      # Core VisualStep types, trace utilities, engine helpers
    algorithms/               # Deterministic trace generators (Sliding Window, Binary Search, BFS/DFS, 2D DP)
    curriculum.ts             # Single source of truth synced with CURRICULUM_MANIFEST.json
  store/
    vizStore.ts               # Playback & UI workspace state
```
