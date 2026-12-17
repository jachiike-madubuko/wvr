# Stage 03 — Publish Schema to App

- **Inputs:** `art-pipeline/stages/02_trace/output/<slug_id>.json`, `art-pipeline/stages/02_trace/output/check.md`
- **Process:** Run from repo root:
  ```bash
  node art-pipeline/_tools/publish_schema.mjs \
    --in art-pipeline/stages/02_trace/output/<slug_id>.json \
    --export <EXPORT_NAME> \
    --out src/lib/art/schemas/<slug>.ts
  ```
- **Outputs:**
  - `src/lib/art/schemas/<slug>.ts`
  - `art-pipeline/stages/03_publish/output/check.md`
- **Check:** `art-pipeline/stages/03_publish/output/check.md` starts with `pass` and `npm run verify` exits `0`.
