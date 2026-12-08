---
issue_id: WVR-245
issue_link: "https://linear.app/weaver-edu/issue/WVR-245/blank-1-define-active-teacher-in-writing-frozen"
stage: build
round: 1
waiting_on: Sequoia
updated: "2026-12-08 08:11 MST (America/Denver)"
---

# WVR-245

Copy this folder with `prototypes/scripts/status.sh init <issue-id>`. Do not edit `_template/` in place.

Allowed `stage` values: `stories`, `redteam`, `build`, `test`, `improve`, `sent`, `decided`.

Allowed `round` values: `0` (stories and red team), `1` (first build and test), `2` (revision and retest). Round 3 is refused by `scripts/status.sh`.

Update this file with:

```bash
prototypes/scripts/status.sh set WVR-245 --stage <stage> --round <0-2> --waiting-on "<name>"
```
