# ArtworkSchema & K–6 Touch-Target Contract

Every traced JSON emitted by Stage 02 and published by Stage 03 must satisfy:

- **Format:** `ArtworkSchema` (`src/lib/art/ArtCanvasEngine.ts`):
  - `id`: snake_case identifier (`^[a-z0-9_]+$`)
  - `title`: short student-facing label (zero emojis, zero standard codes, zero forbidden copy)
  - `viewBox`: `"0 0 480 300"` (or explicit `"0 0 W H"`)
  - `validationMode`: `"free-expression"` | `"guided-match"`
  - `regions`: array of `{ id, label, tag: "path", attrs: { d, fillRule? } }` sorted back-to-front by bounding-box area descending
  - `inkPaths?`: optional `string[]` of non-interactive `#000000` ink overlay paths (`fillRule="evenodd"`)
- **Bounds (fail-closed in `check.md`):**
  - `4 <= regions.length <= 28`
  - Every region area `>= 0.25%` of canvas area
  - Total JSON payload `<= 60 KB`
  - Zero `<script>`, `<text>`, `javascript:`, `data:text/html`, or PII
