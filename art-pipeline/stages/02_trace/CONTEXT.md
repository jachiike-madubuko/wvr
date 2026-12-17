# Stage 02 — Trace Connected SVG Regions

- **Inputs:** `art-pipeline/stages/01_generate/output/<slug>.png`, `art-pipeline/_shared/schema-contract.md`
- **Process:** Run from repo root:
  ```bash
  python3 art-pipeline/_tools/trace_regions.py \
    --in art-pipeline/stages/01_generate/output/<slug>.png \
    --id <slug_id> \
    --title "<Title>" \
    --out-dir art-pipeline/stages/02_trace/output
  ```
- **Outputs:**
  - `art-pipeline/stages/02_trace/output/<slug_id>.json`
  - `art-pipeline/stages/02_trace/output/<slug_id>.preview.svg`
  - `art-pipeline/stages/02_trace/output/check.md`
- **Check:** `check.md` first line is `pass` and `.preview.svg` shows distinct, leak-free fillable regions.
