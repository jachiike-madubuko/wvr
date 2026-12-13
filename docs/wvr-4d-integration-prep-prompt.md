# Google AI Studio Prompt — `wvr-4d` Integration-Readiness Pass for Weavr (`wvr`)

> **Target Repo:** `https://github.com/jachiike-madubuko/wvr-4d` (from commit `0701e7c`)  
> **Host App:** Weavr Next.js 16 + React 19 (`src/components/student-path/BlockFlip.tsx`)  
> **How to use:** Paste the fenced prompt below directly into the agent building `wvr-4d`. Once it applies these 7 surgical updates, passes `npm run lint` and `node --test src/world/logic.test.ts`, and pushes to GitHub, we can pull `src/world/` straight into `wvr`.

---

````markdown
Prepare `src/world/` in this repo (`wvr-4d`) for clean drop-in embedding inside Weavr's Next.js 16 + React 19 `/s/[token]` student deck (`BlockFlip.tsx`), without breaking the standalone Vite preview or existing tests.

Keep changes strictly surgical inside `src/world/` and `src/App.tsx`. Do NOT add new npm packages (keep `src/world/` importing ONLY `react` and `three`).

### 1. Add `"use client";` for Next.js 16 App Router
Add `"use client";` as line 1 of every React client component file under `src/world/`:
- `src/world/StudentWorldView.tsx`
- `src/world/WorldCanvas.tsx`
- `src/world/LessonOverlay.tsx`
- `src/world/InventoryDrawer.tsx`
- `src/world/Blocks2DFallback.tsx`
- `src/world/blocks/VideoHookActivity.tsx`
- `src/world/blocks/ProblemAnswerActivity.tsx`
- `src/world/components/CollectibleSvg.tsx`
- `src/world/components/PadlockIcon.tsx`

### 2. Scope Layout to Parent Container (`fixed` -> `absolute`) & Gate `document.body` Mutation
Weavr mounts `StudentWorldView` inside a sized container under its own navbar (`relative h-[calc(100dvh-64px)] w-full overflow-hidden`), not full-viewport `fixed`:
- In `src/world/WorldCanvas.tsx` (line 852), `src/world/StudentWorldView.tsx` (lines 531, 612, 1155), `src/world/Blocks2DFallback.tsx` (line 48), and `src/world/InventoryDrawer.tsx`: replace `fixed` positioning with `absolute` so everything stays cleanly scoped inside `StudentWorldView`'s `relative h-full w-full overflow-hidden` root wrapper.
- Ensure `src/App.tsx` wraps `<StudentWorldView />` in `<div className="h-screen w-screen overflow-hidden">` so the standalone Vite app looks 100% identical.
- In `src/world/StudentWorldView.tsx` (lines 217–228): only set `document.body.dataset.state` when `standalone === true`, and delete `document.body.dataset.state` in the effect cleanup so embedding never mutates the host document.

### 3. Add Two Clean Host-Embed Props to `StudentWorldProps` (`src/world/types.ts` & `StudentWorldView.tsx`)
Weavr's `BlockFlip.tsx` already has its own top student header (`Blocks | World | Trophy Bag | Switch`) and already implements all Weavr activity types (`video.story`, `text.question`, `image.draw`, `image.art`, `pbl.manipulative`, `text.read`, `text.write`, `game.brain`, `riddle`, `placeholder`). Add these two optional props to `StudentWorldProps`:

1. **`hideTopBar?: boolean`** (default `false`):
   - When `true`, hide the `<header>` bar inside `StudentWorldView` and render only two compact floating top-right pills (`Trophy Bag` button with owned count + `Mute` button) so Weavr does not show duplicate headers.
   - When `standalone === false` and `onRequest2DFallback` is provided, clicking `2D Blocks` (or triggering WebGL fallback) calls `onRequest2DFallback()` so the host can switch cleanly back to its real 2D mosaic instead of trapping the user inside a duplicate internal 2D view.
2. **`renderBlockOverlay?: (ctx: { block: WorldBlock; stopIndex: number; onComplete: (event: WorldBlockCompletion) => void; onClose: () => void }) => ReactNode`**:
   - When `openBlock` is active and `renderBlockOverlay` is provided, render `renderBlockOverlay({ block: openBlock, stopIndex: openStopIndex, onComplete: handleBlockComplete, onClose: () => setOpenStopIndex(null) })` instead of the built-in `<LessonOverlay />`.
   - Keep `<LessonOverlay />` as the default when `renderBlockOverlay` is omitted so standalone mode works identically.

### 4. Match Weavr's `isBlockUnlocked` Demo-Deck Rule & Dynamic N-Stop Spline Spacing
Weavr's live Space deck has **11 blocks** (5 demo blocks + 6 continuation blocks) where `blocks[0]?.demo === true` starts stops `0..5` unlocked and locks `6..10` sequentially:
- In `src/world/logic.ts` (`isBlockUnlocked`), add Weavr's exact demo-deck branch right after `if (index === 0) return true;`:
  ```ts
  if (blocks[0]?.demo === true) {
    if (blocks[index].demo || index === 5) return true;
    const prev = blocks[index - 1];
    return prev ? completedIds.includes(prev.id) : true;
  }
  ```
  (Standalone fixtures leave `demo` unset, so strict sequential gating and all existing tests remain unchanged.)
- In `src/world/WorldCanvas.tsx` (where `THREE.CatmullRomCurve3` is built from `biomeConfig.pathControlPoints`): scale the `z` coordinate of control points by `Math.max(1, (blocks.length - 1) / 4)` so 11-stop decks keep the same comfortable ~11-unit waypoint spacing as 5-stop decks instead of crowding stops together.
- In `src/world/StudentWorldView.tsx` (line 562): replace hardcoded `"Complete 5 sequential lesson stops"` with `` `Complete ${blocks.length} sequential lesson stops` ``.

### 5. Remove Standard Codes From Kid-Facing UI (Weavr Product Rule)
Weavr's design system forbids showing raw standard codes (e.g. `2.G.A.3`, `RF.2.3`) to students:
- Remove the `{block.standardCode && ...}` display from `src/world/LessonOverlay.tsx` (lines 170–175) and `src/world/Blocks2DFallback.tsx` (lines 90–95). Keep `standardCode?: string` on the `WorldBlock` type as internal metadata only.

### 6. Keep Student Switch & Controlled Inventory Sync Safe
Weavr's host passes `inventory` from the student's DB collectibles and allows switching students on a shared tablet:
- Verify that when `inventory` or `avatar` props change, `WorldCanvas` immediately calls `syncAvatarGear` / updates avatar colors for the new student with zero leftover gear from the prior student.
- In `src/world/StudentWorldView.tsx`, reset `parkedStopIndex` and `targetStopIndex` to `getActiveStopIndex(completedIds, blocks)` whenever `student.id` changes.

### 7. Export World CSS Keyframes in `src/world/world.css`
Move the 4 world-specific styles (`.font-display`, `.animate-weavr-burst`, `.animate-weavr-shake`, `.animate-weavr-card`, their `@keyframes`, and their `prefers-reduced-motion` block) into a self-contained `src/world/world.css` and import `./world/world.css` from `src/index.css` so Weavr can import one file cleanly.

### Verification Before Pushing to GitHub
1. Run `npm run lint` (`tsc --noEmit`) — must pass with 0 errors.
2. Run `npm run build` — must succeed cleanly.
3. Add a test in `src/world/logic.test.ts` verifying `isBlockUnlocked` when `demo: true` on an 11-block deck, then run `node --test src/world/logic.test.ts` — all tests must pass.
4. Smoke-check standalone preview: 3 biomes (`Space`, `Bugs`, `Sports`), Stop 1 Video Hook (lazy iframe), Trophy Bag 3D gear swaps, and `2D Blocks` toggle all still work with zero console errors.
5. Commit and push to `main` on `jachiike-madubuko/wvr-4d`.
````
