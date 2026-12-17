# Implementation Plan: Raster-to-Fillable-SVG Art Pipeline (`art-pipeline/`)

## Overview
Replace hand-coded SVG geometry with a 3-stage ICM Pipeline (`art-pipeline/`):
1. **01_generate:** Image generator (Nano Banana / local PNG) produces crisp black-and-white coloring-book line art following `_shared/line-art-prompt.md`.
2. **02_trace:** `_tools/trace_regions.py` (`PIL` + `numpy` + `scipy.ndimage`, zero new dependencies) seals hairline line gaps, flood-fills connected interior regions, traces smooth quadratic Bezier SVG `<path>` shapes (supporting `fillRule: "evenodd"` holes) + crisp `inkPaths` overlay, and gates output with `check.md`.
3. **03_publish:** `_tools/publish_schema.mjs` validates `check.md` (`pass`) and emits a typed `ArtworkSchema` module in `src/lib/art/schemas/`.

## Architecture Decisions
- **ICM Pipeline form:** `art-pipeline/{AGENTS.md, CONTEXT.md, _shared/, _tools/, stages/01_generate..03_publish/}` keeps factory references apart from run outputs and enforces a check gate at every stage boundary.
- **Ponytail minimalism:** Zero new npm or Python dependencies (`PIL`, `numpy`, `scipy` are already installed in Python 3.12). Keep `ArtCanvasEngine` unchanged except for an optional `inkPaths?: string[]` field.
- **Offline/build-time generation:** No unauthenticated runtime raster-upload endpoint; publish schemas cleanly into `src/lib/art/schemas/`.

## Task List
- [ ] Task 1: Scaffold `art-pipeline/` ICM workspace + `tasks/art-pipeline-*.md`
- [ ] Task 2: Build `_tools/trace_regions.py`
- [ ] Task 3: Add unit tests `_tools/test_trace_regions.py`
- [ ] Task 4: Add optional `inkPaths` overlay to `ArtCanvasEngine` & `PaintBucketBlock`
- [ ] Task 5: Build `_tools/publish_schema.mjs`
- [ ] Task 6: Run end-to-end proof (Nano Banana -> trace -> publish -> wire -> verify live)
