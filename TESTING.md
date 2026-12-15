# VisLc Testing & Verification Standard

## 1. Automated Unit & Trace Tests (Vitest)
Every `VizEngine` trace generator in `src/lib/algorithms/` MUST be verified with Vitest (`npm test`):
- **Trace Integrity**:
  - `stepIndex` is strictly sequential (`0 .. steps.length - 1`).
  - Final step state matches the mathematically verified expected output.
  - All `highlights` reference valid element/node/cell IDs in that step's state.
  - Snapshots are independent (stepping backward to step `i` restores exact state of step `i` without mutation bleed).
- **Edge Cases**:
  - Empty / minimum-size inputs
  - Negative numbers & duplicate values
  - Target not found / disconnected graphs / zero-capacity knapsack
  - Invalid custom input sanitization
- **Playback Store (`src/store/vizStore.ts`)**:
  - Play, pause, step forward, step backward, jump/scrub, reset, and speed clamp (`0.25x`–`4x`).

## 2. Static Checks
- `npm run typecheck` (`tsc --noEmit`) must pass with 0 errors.
- `npm run lint` must pass cleanly.
- `npm run build` (`next build`) must succeed cleanly.

## 3. Live Browser Verification
Every implemented route (`/`, `/labs/[slug]`, `/roadmap`) must be inspected in a real headless browser:
- Zero uncaught runtime errors or hydration mismatches.
- Zero horizontal overflow (`scrollWidth <= innerWidth`) across desktop (`1440x900`) and mobile (`390x844`).
- Interactive controls verified: theme switching, command palette (`Cmd/Ctrl+K`), custom input submission, step forward/backward, playback, approach comparison toggle, and fullscreen canvas mode.
