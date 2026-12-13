# Implementation Plan: 3D Interactive Student Blocks World

**Spec:** `docs/student-blocks-3d-world-spec.md`  
**Google AI Studio Prompt:** `docs/student-blocks-3d-ai-studio-prompt.md`  
**Task List Target:** `tasks/student-blocks-3d-todo.md` *(local checklist; existing `tasks/plan.md` and `tasks/todo.md` untouched)*

---

## Overview

Wrap Weavr's Student Blocks deck (`/s/[token]`) in an embeddable, procedural 3D navigational world (`Space`, `Bugs / Micro-Grass`, `Sports`) that moves K–6 students progressively from lesson to lesson along a bounded spline rail while popping out crisp 2D DOM lesson cards. Prototype first in Google AI Studio Build using plain `three`, validate feel and embed readiness, then mount inside `BlockFlip.tsx` behind a non-breaking `Blocks | World` toggle.

## Architecture Decisions (`/ponytail`)
- **Plain `three` over `@react-three/fiber`:** Zero React 19 reconciler breakage in both Google AI Studio and Weavr (`next@16.4.6` / `react@19.3.1`).
- **Procedural geometry + `THREE.InstancedMesh` + `CanvasTexture`:** Zero external `.glb`/CDN assets or physics engines; `< 40k` tris, `< 40` draw calls, DPR capped at `1.5`.
- **Strict 2-Layer Split:** 3D canvas handles biome, spline locomotion, padlock gating, and ambient curiosity props; 2D DOM dialog handles lesson activities and telemetry.
- **One Engine, Declarative `BiomeConfig`:** Space, Bugs, and Sports share one renderer and one locked Grade 2 academic core.
- **Embed-First Contract:** `StudentWorldProps` mirrors `FlipBlock`, `FACE`, `isBlockUnlocked`, `StudentRosterItem`, and `BlockEventInput` directly.

## Dependency Graph

```text
Phase 1: Spec & Prompt (this session)
  ├── Task 1: docs/student-blocks-3d-world-spec.md
  ├── Task 2: docs/student-blocks-3d-ai-studio-prompt.md (depends on Task 1)
  └── Task 3: tasks/student-blocks-3d-plan.md + todo.md (depends on Tasks 1–2)
        │
        ▼ [Checkpoint 1: Contract Audit + npm run verify]
Phase 2: Google AI Studio Prototype & Validation
  ├── Task 4: Generate & playtest 3-biome prototype in AI Studio (depends on Task 2)
  └── Task 5: Audit exported src/world/ bundle against spec (depends on Task 4)
        │
        ▼ [Checkpoint 2: Human Sign-Off on Focus/Exploration Feel]
Phase 3: Embed Into Weavr /s/[token] (future PR)
  ├── Task 6: Install three + create next/dynamic world shell & WebGL fallback (depends on Task 5)
  ├── Task 7: Wire Blocks | World toggle & session POST in BlockFlip.tsx (depends on Task 6)
  └── Task 8: Add unit + Playwright E2E coverage & run verify:all (depends on Task 7)
        │
        ▼ [Checkpoint 3: Ready for Review & Commit]
```

---

## Task List

### Phase 1: Spec & Google AI Studio Prompt
- [x] **Task 1 (S):** Author `docs/student-blocks-3d-world-spec.md`
- [x] **Task 2 (S):** Author `docs/student-blocks-3d-ai-studio-prompt.md`
- [x] **Task 3 (XS):** Author `tasks/student-blocks-3d-plan.md` and `tasks/student-blocks-3d-todo.md`

### Checkpoint 1: Spec & Contract Verification
- [x] Contract symbols/colors match `BlockFlip.tsx`, `deck.ts`, `library.ts`, `globals.css`
- [x] Zero forbidden copy (`FORBIDDEN_STUDENT_COPY_RE`) or emoji in student-facing fixtures/UI
- [x] `npm run verify` exits 0

### Phase 2: Google AI Studio Build & Playtest
- [x] **Task 4 (M):** Run Master Prompt in Google AI Studio Build and verify all 3 biomes + 2D fallback
- [x] **Task 5 (S):** Run Embed-Readiness Audit (Follow-Up B) and export `src/world/` bundle

### Checkpoint 2: Prototype Sign-Off
- [x] Human confirms focus vs. exploration balance feels right for Grade 2–4 students
- [x] Zero console errors, smooth framerate on laptop/Chromebook viewport, clean `WorldBlockCompletion` payload

### Phase 3: Weavr `/s/[token]` Integration
- [x] **Task 6 (S):** Add `three` + `@types/three` and port `src/components/student-path/world/` with `next/dynamic({ ssr: false })` + WebGL ErrorBoundary
- [x] **Task 7 (M):** Add `Blocks | World` view switch in `src/components/student-path/BlockFlip.tsx` sharing `deck`, `completedIds`, `student`, and `POST /api/student-path/[token]/session`
- [x] **Task 8 (S):** Add unit tests (biome resolver, sequential lock parity, copy invariant) and Playwright E2E verifying 2D default untouched and 3D toggle/fallback works

### Checkpoint 3: Production Ready
- [x] `npm run verify` + `npm run build` + `student-blocks.spec.ts` & `trophy-bag-switch.spec.ts` E2E exit 0
- [x] Zero regressions in existing `e2e/student-blocks.spec.ts` and `e2e/trophy-bag-switch.spec.ts`

---

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| AI Studio adds `@react-three/fiber` or broken CDN `.glb` assets | High | Hard ban in Master Prompt; explicit procedural `three` requirement and Follow-Up B audit |
| 3D navigation distracts students from finishing lessons | High | Spline rail, `±25°` look clamp, max 3 passive ambient props/segment, canvas pauses/dims on lesson open |
| Low-end Chromebooks or headless browsers lack WebGL | High | `< 40k` tris, instanced foliage/stars, DPR `<= 1.5`, automatic 2D Blocks fallback + manual toggle |
| Embedding breaks existing `/s/[token]` E2E tests | Med | Keep 2D mosaic as default face; lazy-load 3D module only when toggled (`next/dynamic`, `ssr: false`) |
| Student-facing copy drifts into forbidden terms or emoji | Med | Explicit `FORBIDDEN_STUDENT_COPY_RE` and zero-emoji rules baked into spec, prompt, and Task 8 unit tests |

---

## Open Questions (Deferred to Checkpoint 2)
- Should `pack_bugs` and `pack_sports` be promoted to canonical DB packs in a future migration, or remain mapped through `pack_animals` / theme variants during pilot?
- Should students default to `2D Blocks` with an opt-in `3D World` toggle, or remember their last selected mode in `localStorage`?
