# art-pipeline — Raster-to-Fillable-SVG Pipeline

Where am I: 3-stage ICM Pipeline converting generated coloring-book PNGs into fillable `ArtworkSchema` TypeScript modules for `wvr`.

## Routing

| Go here for | Path |
|---|---|
| Pipeline overview & rules | [CONTEXT.md](./CONTEXT.md) |
| Coloring-book prompt rules | [_shared/line-art-prompt.md](./_shared/line-art-prompt.md) |
| `ArtworkSchema` & touch-target contract | [_shared/schema-contract.md](./_shared/schema-contract.md) |
| Stage 01: Generate line-art PNG | [stages/01_generate/CONTEXT.md](./stages/01_generate/CONTEXT.md) |
| Stage 02: Trace connected SVG regions | [stages/02_trace/CONTEXT.md](./stages/02_trace/CONTEXT.md) |
| Stage 03: Publish to `src/lib/art/schemas/` | [stages/03_publish/CONTEXT.md](./stages/03_publish/CONTEXT.md) |
| Region tracer script | [_tools/trace_regions.py](./_tools/trace_regions.py) |
| Schema publisher script | [_tools/publish_schema.mjs](./_tools/publish_schema.mjs) |
