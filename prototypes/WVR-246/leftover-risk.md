# Leftover risk: WVR-246 Blank 2 threshold explainer

Written by Proto Bot, 2026-12-08 (America/Denver), at the explainer build. Source: `proto-request.md` (authoritative), `brief.md` rev 2 (includes Petey's items), and Petey's `redteam.md`. One explainer of the threshold question and this child's "Done when", not product UI, not a chart of gaps, not a variations set.

Browser-tab `<title>`: "WVR-246 · Blank 2 threshold explainer". The check asserts it starts with "WVR-246" (C-title).

## Fixture list (each stand-in and the open question it covers)

Every item is a stand-in, a quoted issue statement, or a labeled default. None is something Jah has decided. No threshold, meaning of "gap"/"silent days"/"cohort"/"provisional"/"justified", cohort existence, judge, or owner is invented.

| Stand-in on screen | Covers | Notes |
|---|---|---|
| Header framing label: "Brief framing (PM framing, not Jah’s, not a Decision): WVR-246 is a threshold issue: pick a provisional churn threshold in days, check it against the first cohort’s real gap distribution, and write it down justified (the issue’s job; this pass does not pick or write a threshold). The output is a written, justified number, not an app feature." Repeated in the labels table ("Framing label" row). | Framing, nit 4 | Exact wording from brief rev 2 / proto-request. |
| Badge under the h1: "Issue title (issue text)" | Issue title | |
| Banner: "Issue quotes here are issue text, not Jah verbatim. No threshold is picked or written, no owner is assigned, and “gap”, “silent days”, “cohort”, “provisional”, and “justified” are not given meanings. … Defaults: none proposed; any default would be labeled default, pending Jah." | M-1, M-7, M-11 | Collapsible. No defaults are proposed. |
| "The issue, in full" table, labeled "Issue text": Blocks, How to learn it (with the straw-man "21 silent days"), Depends on, Done when. | Issue text, OQ-1, OQ-4 | Quoted in full. |
| Goal line (brief rev 2), plus: the desk-number warning "appears here only as quoted issue text, labeled a warning, not a goal." | Goal | |
| Threshold-question table, labeled "Proposed layout, not issue text": Provisional threshold (Not picked, OQ-1); Straw-man (straw-man issue text, not a decided threshold); Check against data (OQ-2); Cohort (whether a cohort exists: not stated, OQ-4); Desk number (issue text; a warning); "Written and justified (question)" (threshold written down: not recorded; what counts as justified: not stated, OQ-3). | OQ-1..OQ-4, nit 5 | Brief rows exactly. |
| Caveat under that table: "“not recorded”: this brief has not found a written threshold; not a statement that none exists. No alternative threshold is proposed in rev 2; any alternative threshold would be labeled “proposed, not a decided threshold”." | M-3 | |
| Two boxes side by side: this child's own "Done when" (child's issue text) and the parent WVR-244 close rule (parent issue text). Chip "Which governs: open (parent WVR-244 OQ-9)". Brief note, not a ruling (rev 2 wording: "depends on a cohort existing; whether that bears on the justification is not stated (OQ-4)"). | OQ-7, nit 2 | Left open. |
| "Two kinds of done — kept separate": spec-done box and issue-done box. | OQ-7 | |
| Labels table, 15 rows from brief rev 2. Undefined issue terms get only "Issue text. … not stated (OQ-n)." | B1 | |
| Open questions OQ-1 to OQ-8 in brief rev 2 wording, chip "Waiting on Jah", and "No defaults are proposed in this brief." | OQ-1..OQ-8 | All open. |

## Open questions (all waiting on Jah; none answered here)

- OQ-1 What is the churn threshold in days, and how is the provisional one picked?
- OQ-2 What is a "gap", and what counts as a "silent day"? Includes weekends, holidays, school breaks (WVR-247), and WVR-245's "active teacher".
- OQ-3 What counts as "justified against observed gaps"? Includes who judges.
- OQ-4 Does a cohort exist, and which teachers form it?
- OQ-5 Who owns this blank?
- OQ-6 Where is the threshold written down?
- OQ-7 Which governs, the parent close rule or this child's "Done when"? (Parent WVR-244 OQ-9.)
- OQ-8 How does this threshold relate to blank 3 and blank 1? Out of scope for this pass.

## Wording added beyond the brief

- Badge under the h1: "Issue title (issue text)".
- Banner text: "Issue quotes here are issue text, not Jah verbatim. No threshold is picked or written, no owner is assigned, and “gap”, “silent days”, “cohort”, “provisional”, and “justified” are not given meanings. This file is an explainer of the threshold question, not the app and not a chart of gaps. Defaults: none proposed; any default would be labeled default, pending Jah."
- Goal line prefix "Goal (brief rev 2):" and the sentence "The desk-number warning (“Do not close this with a number invented at a desk.”) appears here only as quoted issue text, labeled a warning, not a goal." (The warning quote itself is issue text.)
- Caveat addition: "No alternative threshold is proposed in rev 2; any alternative threshold would be labeled “proposed, not a decided threshold”."
- Chip "Which governs: open (parent WVR-244 OQ-9)" and the section headings.
- Footer: "Explainer only. No threshold picked or written, no owner assigned, no child closed, no Linear status changed."

## Remaining risks

1. **Fold at 1280×800.** Above the fold: framing, banner, issue in full with goal, threshold-question table with caveat, child/parent Done-when pair with OQ-9, two kinds of done. The labels table and OQ list start at y≈630, so their tops show; the rest is below the fold. Full page ≈1178px. Sequoia should scroll and screenshot them.

2. **M-2 issue-panel label.** In "The issue, in full", the "How to learn it" row holds the allowlisted quote "pick a provisional threshold — straw man 21 silent days — …". The row itself does not say "issue text"; the panel kicker does, and the panel is marked as quoted issue text. The check accepts this (allowlisted quoted straw-man text, or panel labeled issue text).

3. **M-11 quote-tolerant variant.** The exact definition-form list finds 0 hits. A quote-tolerant variant (allowing “ ” around the term) finds 1: "what “gap” means" in the threshold-question "Check against data" status cell, in the same row as "not stated (OQ-2)". It is a question, not a definition. Listed for eye check.

4. **M-3 "done".** "done" near "written down"/"justified" appears only in the "Done when" label or in denials ("never means the threshold is written or justified"). The check notes these.

5. **M-5 "cohort existing".** The issue's "Depends on: a cohort existing." uses "existing". The check treats it as the quoted "Depends on" and treats "whether a cohort exists: not stated" and OQ-4's question "Does a cohort exist…" as not statements of fact.

6. **Shared check.cjs.** `proto-loop/scaffold` has no shared check script. This per-issue copy reuses `[LIB]` from the WVR-245 check and adds `[WVR-246]` coverage, a title check, and M-1 to M-13, whole-word, scanning the page only, with in-memory self-tests for M-2, M-3, M-5, M-11, M-12, M-13. Nothing was pushed to scaffold.

7. **Playwright.** Run with `NODE_PATH=/home/box/.npm/_npx/9833c18b2d85bc59/node_modules`, falling back to `/usr/bin/google-chrome`.
