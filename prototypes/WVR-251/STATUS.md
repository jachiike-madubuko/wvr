---
issue_id: WVR-251
issue_link: "https://linear.app/weaver-edu/issue/WVR-251/blank-7-can-a-stuck-teacher-reach-anyone-at-9pm-sunday"
stage: build
round: 1
waiting_on: Sequoia
updated: "2026-12-08 07:12 MST (America/Denver)"
---

# WVR-251

Stage: build. Round: 1. Waiting on: Sequoia, to review this explainer against `brief.md` Revision 2 and the final M-1 to M-11 list.

- Research / metrics explainer of the support-channel decision and measurement protocol (Blank 7), not a product UI. Built from `proto-request.md`, `brief.md` rev 2, and `redteam.md` (copied into this folder, with `petey-request.md`).
- One file: `explainer/index.html` (self-contained, desktop 1280×800, inline CSS/SVG, no network).
- Pre-push check: `NODE_PATH=/home/box/.npm/_npx/9833c18b2d85bc59/node_modules node prototypes/WVR-251/check.cjs`. Exit status 0 gates the push. Includes M-1 to M-11 with whole-word matching, and lists other uses of "decision" for Sequoia's eye check.
- Fixture list and remaining risks: `leftover-risk.md` (fixtures at the top). No results file is included; Proto will not edit results files.
- Branch `proto/WVR-251` is based on `proto-loop/scaffold` (`666a5cf`).

Allowed `stage` values: `stories`, `redteam`, `build`, `test`, `improve`, `sent`, `decided`.

Allowed `round` values: `0` (stories and red team), `1` (first build and test), `2` (revision and retest). Round 3 is refused by `scripts/status.sh`.

Update this file with:

```bash
prototypes/scripts/status.sh set WVR-251 --stage <stage> --round <0-2> --waiting-on "<name>"
```
