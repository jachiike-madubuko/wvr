# Task Checklist — 3D Interactive Student Blocks World

Plan: `tasks/student-blocks-3d-plan.md`  
Spec: `docs/student-blocks-3d-world-spec.md`  
Prompt: `docs/student-blocks-3d-ai-studio-prompt.md`

---

## Task 1: Author 3D Student Blocks Technical & UX Spec

**Description:** Write `docs/student-blocks-3d-world-spec.md` capturing the 2-layer architecture (3D navigation shell + 2D lesson pop-out), focus/exploration guardrails, exact TypeScript embed contract (`StudentWorldProps`), 3 data-driven biome blueprints (`space`, `bugs`, `sports`), Chromebook budget, and Weavr fail-closed invariants.

**Acceptance criteria:**
- [x] `StudentWorldProps` and `WorldBlockCompletion` map 1:1 to `FlipBlock`, `isBlockUnlocked`, and `POST /api/student-path/[token]/session`
- [x] All 4 `FACE` hex colors (`#ffe566`, `#6ec8ff`, `#7dffb3`, `#e4a7ff`) and `FORBIDDEN_STUDENT_COPY_RE` match live source
- [x] All 3 biomes (`space`, `bugs`, `sports`) specify scale, locomotion, gates, and bounded ambient props

**Verification:**
- [x] Static cross-check against `src/lib/student-path/deck.ts`, `src/lib/blocks/library.ts`, `src/app/globals.css`, and `src/lib/switch-requests/model.ts`

**Dependencies:** None  
**Files likely touched:** `docs/student-blocks-3d-world-spec.md`  
**Estimated scope:** Small (1 file)

---

## Task 2: Author Self-Contained Google AI Studio Build Prompt

**Description:** Write `docs/student-blocks-3d-ai-studio-prompt.md` with a copy-paste-ready Master Prompt for Google AI Studio Build (plain `three`, 6-file modular `src/world/` structure, 3 biome fixtures sharing a locked Grade 2 academic core) plus 2 targeted follow-up polish prompts.

**Acceptance criteria:**
- [x] Prompt enforces plain `three` only (bans R3F, drei, physics engines, external `.glb`/CDN textures, emoji, AI chat, logins)
- [x] Prompt includes complete 5-block locked-core fixtures for `space`, `bugs`, and `sports` (including Soccer/Basketball toggle on `sports`)
- [x] Prompt enforces `2D Blocks` fallback toggle and `WorldBlockCompletion` embed telemetry log

**Verification:**
- [x] Regex check confirms zero emojis and zero `FORBIDDEN_STUDENT_COPY_RE` hits in student-facing fixtures/labels

**Dependencies:** Task 1  
**Files likely touched:** `docs/student-blocks-3d-ai-studio-prompt.md`  
**Estimated scope:** Small (1 file)

---

## Task 3: Record Phased Plan & Task Breakdown

**Description:** Create `tasks/student-blocks-3d-plan.md` and `tasks/student-blocks-3d-todo.md` with vertical slices, explicit checkpoints, and risks without touching existing `tasks/plan.md` or `tasks/todo.md`.

**Acceptance criteria:**
- [x] Every task across Phases 1–3 has acceptance criteria, verification steps, dependencies, and scope (`<= 5` files)
- [x] Checkpoints separate Phase 1 (docs), Phase 2 (AI Studio prototype), and Phase 3 (Weavr embed)

**Verification:**
- [x] Confirm `tasks/plan.md` and `tasks/todo.md` remain unmodified

**Dependencies:** Tasks 1, 2  
**Files likely touched:** `tasks/student-blocks-3d-plan.md`, `tasks/student-blocks-3d-todo.md`  
**Estimated scope:** XS (2 files)

---

## Checkpoint 1: After Tasks 1–3
- [x] Static contract & invariant audit passes
- [x] `npm run verify` passes with zero regressions
- [ ] Human reviews spec + pastes Master Prompt into Google AI Studio

---

## Task 4: Generate & Playtest 3-Biome Prototype in Google AI Studio
- [x] Prototype built and pushed to `jachiike-madubuko/wvr-4d` (`0701e7c`, `4125f93`)

## Task 5: Audit Exported AI Studio Bundle Against Embed Contract
- [x] `WEAVR_INTEGRATION_SPEC.md` verified against `wvr` (`hideTopBar`, `renderBlockOverlay`, `demo: true` 11-stop gating, `"use client"`, `world.css`)

## Checkpoint 2: After Tasks 4–5
- [x] Human approves 3D focus/exploration feel and triggers integration
- [x] Embed contract verified ready to drop into Weavr

## Task 6: Port `src/world/` Into Weavr With Lazy Dynamic Wrapper & WebGL Fallback
- [x] Installed `three` + `@types/three`, copied `src/world/` to `src/components/student-path/world/`, imported `world.css` in `src/app/globals.css`, created `src/lib/student-path/world-adapter.ts`

## Task 7: Wire `Blocks | World` Toggle & Session Save in `BlockFlip.tsx`
- [x] Extracted shared `BlockActivityCard.tsx` and wired `3D World` tab (`next/dynamic` `ssr: false`), `renderBlockOverlay`, `/session` POST, and controlled `inventory` sync

## Task 8: Add Unit & Playwright E2E Coverage for 3D World Integration
- [x] Added `tests/unit/student-world.test.ts` and 3D World E2E coverage in `e2e/student-blocks.spec.ts`

---

## Checkpoint 3: Complete
- [x] `npm run verify` + `npm run build` + `e2e/student-blocks.spec.ts` & `e2e/trophy-bag-switch.spec.ts` exit 0
- [x] All acceptance criteria met and ready for commit & Linear update
