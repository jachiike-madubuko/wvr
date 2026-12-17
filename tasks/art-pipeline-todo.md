# Task Checklist — Raster-to-Fillable-SVG Art Pipeline

Plan: `tasks/art-pipeline-plan.md`

## Phase 1: ICM Workspace & Core Region Tracer
- [x] Task 1: Scaffold `art-pipeline/` ICM workspace (`AGENTS.md`, `CONTEXT.md`, `_shared/*`, `stages/*/CONTEXT.md`) and `tasks/art-pipeline-*.md`
- [x] Task 2: Build `art-pipeline/_tools/trace_regions.py` (PNG -> `ArtworkSchema` JSON + `.preview.svg` + `check.md`)
- [x] Task 3: Add unit tests `art-pipeline/_tools/test_trace_regions.py` and pass `python3 -m unittest`
- [x] Checkpoint 1: `trace_regions.py` unit tests & ICM walk test pass

## Phase 2: App Integration (`inkPaths` Overlay + Publisher)
- [x] Task 4: Add optional `inkPaths` overlay to `ArtCanvasEngine.ts`, `PaintBucketBlock.tsx`, and `tests/unit/art-canvas-engine.test.ts`
- [x] Task 5: Build `art-pipeline/_tools/publish_schema.mjs`
- [x] Checkpoint 2: `npm run verify` and `npm run build` pass

## Phase 3: End-to-End Real Artwork Proof Run
- [x] Task 6: Generate real Station Luna coloring-book PNG -> trace -> publish `src/lib/art/schemas/station-luna-art.ts` -> wire into `BlockActivityCard.tsx` -> verify Playwright E2E + live `http://localhost:3105/s/demo-space-lesson`
