# art-pipeline — Pipeline Contract

## Sequence
1. **01_generate**: Prompt an image generator (or drop a local PNG) using `_shared/line-art-prompt.md` → `stages/01_generate/output/<slug>.png`.
2. **02_trace**: Run `_tools/trace_regions.py` to flood-fill connected interior regions and extract crisp `inkPaths` → `stages/02_trace/output/<slug>.json`, `<slug>.preview.svg`, `check.md`.
3. **03_publish**: Run `_tools/publish_schema.mjs` to validate `check.md` (`pass`) and emit `src/lib/art/schemas/<slug>.ts` → `stages/03_publish/output/check.md`.

## Status Rule
Status lives on disk: inspect `stages/*/output/` and each stage's `check.md` (`pass` or `fail: <reason>`). Never advance past a `fail:` gate.
