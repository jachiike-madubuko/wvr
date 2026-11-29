---
issue_id: WVR-242
issue_link: "https://linear.app/weaver-edu/issue/WVR-242/watch-one-teacher-use-weavr-in-a-real-classroom"
stage: build
round: 1
waiting_on: Sequoia
updated: "2026-11-28 19:34 MST (America/Denver)"
---

# WVR-242

Stage: build. Round: 1. Waiting on: Sequoia, to review this explainer against `brief.md` Revision 2 and the must-NOT-say list.

- This is a research / observation protocol explainer, not a product-UI variations set. Built from `brief.md` rev 2, `proto-request.md`, and Petey's `redteam.md`.
- One file: `explainer/index.html` (self-contained, desktop 1280×800, inline CSS/SVG, no network).
- Pre-push check: `NODE_PATH=/workspace/proto-bot/wvr231-test/node_modules node prototypes/WVR-242/check.cjs`. Exit status 0 gates any later push. `proto-loop/scaffold` has no shared `check.cjs`; the per-issue copy stays.
- Fixture list and remaining risks: `leftover-risk.md` (fixtures at the top). No results file is included; Sequoia should add her review under `/workspace/pm-weaver/WVR-242/` (and a repo results file only if the loop asks for one). Proto will not edit results files.
- Branch `proto/WVR-242` is based on `proto-loop/scaffold` (`666a5cf`).

Allowed `stage` values: `stories`, `redteam`, `build`, `test`, `improve`, `sent`, `decided`.

Allowed `round` values: `0` (stories and red team), `1` (first build and test), `2` (revision and retest). Round 3 is refused by `scripts/status.sh`.

Update this file with:

```bash
prototypes/scripts/status.sh set WVR-242 --stage <stage> --round <0-2> --waiting-on "<name>"
```
