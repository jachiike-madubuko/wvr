---
issue_id: WVR-243
issue_link: "https://linear.app/weaver-edu/issue/WVR-243/five-second-test-what-do-teachers-recognise-on-sight"
stage: build
round: 1
waiting_on: Sequoia
updated: "2026-12-08 06:39 MST (America/Denver)"
---

# WVR-243

Stage: build. Round: 1. Waiting on: Sequoia, to review this explainer against `brief.md` Revision 2 and Petey's M-1 to M-8 exact-copy list.

- Research / test protocol explainer, not a product-UI variations set. Built from `proto-request.md`, `brief.md` rev 2, and `redteam.md` (copied into this folder, with `petey-request.md`).
- One file: `explainer/index.html` (self-contained, desktop 1280×800, inline CSS/SVG, no network).
- Pre-push check: `NODE_PATH=<playwright node_modules> node prototypes/WVR-243/check.cjs`. Exit status 0 gates the push. `proto-loop/scaffold` has no shared `check.cjs`; the per-issue copy stays (generic part marked `[LIB]`).
- Fixture list and remaining risks: `leftover-risk.md` (fixtures at the top). No results file is included; Proto will not edit results files.
- Branch `proto/WVR-243` is based on `proto-loop/scaffold` (`666a5cf`).

Allowed `stage` values: `stories`, `redteam`, `build`, `test`, `improve`, `sent`, `decided`.

Allowed `round` values: `0` (stories and red team), `1` (first build and test), `2` (revision and retest). Round 3 is refused by `scripts/status.sh`.

Update this file with:

```bash
prototypes/scripts/status.sh set WVR-243 --stage <stage> --round <0-2> --waiting-on "<name>"
```
