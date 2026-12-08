# Leftover risk: WVR-248 Blank 4 generate latency p50/p95, with a budget (explainer)

Written by Proto Bot, 2026-12-08 (America/Denver), at the explainer build. Source: `proto-request.md` (authoritative), `brief.md` rev 2 (after Petey's red team), and Petey's `redteam.md`. One explainer of the latency-budget question and this child's "Done when", not product UI, not an `/admin/usage` mock, not a latency chart, not a variations set.

Browser-tab `<title>`: "WVR-248 · Blank 4 generate latency explainer". The check asserts it starts with "WVR-248" and names latency (C-title).

## Fixture list (each stand-in and the open question it covers)

Every item is a stand-in, quoted issue text, or a labeled default. None is something Jah has decided. No meaning of "generate span" / "end to end" / "p50" / "p95" / "budget" / "visible" / "alert above it" / "Sunday-night wait", no budget value, no alert rule, no owner and no judge is invented. No defaults are proposed in rev 2. The straw-man "p95 under 12s" appears only as quoted issue text.

| Stand-in on screen | Covers | Notes |
|---|---|---|
| Header framing: "**Brief framing (PM framing, not Jah's, not a Decision):** WVR-248 is a latency-budget issue (generate latency p50/p95): "instrument the generate span end to end, report p50 and p95 in `/admin/usage`, set a budget and alert above it." (issue text; the issue's job; this pass does not instrument the generate span, report p50 and p95, or write a budget). The intended output is p50 and p95 visible and a budget written down, not an app feature." Repeated in the labels table ("Framing label" row, with "Never labeled "Decision"."). | Framing | Exact brief rev 2 / proto-request wording; the issue sentence is in quote marks, word for word. |
| Naming note under the framing: "**Naming note (brief note, not a ruling):** …" | OQ-7 | Exact brief rev 2 wording. |
| Badge under the h1: "Issue title (issue text)"; h1 is the Linear title "Blank 4: generate latency p50/p95, with a budget" | Issue title | |
| Banner: "Issue quotes here are issue text, not Jah verbatim. This file writes no budget, instruments no generate span, shows no p50 or p95, and assigns no owner. … Defaults: none proposed; any default would be labeled default, pending Jah." | M-1, M-3, M-7 | Collapsible. Claims are scoped to this file. |
| "The issue, in full" table, labeled "Issue text": Blocks, How to learn it (with "Straw-man budget: p95 under 12s." as written), Done when, and a row "Closing line (issue text; the issue's estimate, not a commitment)". | Issue text, OQ-6 | Quoted in full; checked against Linear WVR-248. |
| Goal line: "Goal (brief rev 2): Get p50 and p95 visible and a budget written down." Plus: the issue's warning "appears here only as quoted issue text, labeled a warning, not a goal"; the closing line "… labeled a closing line, not a goal." | Goal | The goal sentence is the one M-3 eye-check item (see below). |
| Latency-question table, labeled "Proposed layout, not issue text": 6 rows, all row labels "(question)"; generate-span status cell ends "Quoted issue text, not a status."; straw-man row reads "Straw-man issue text, not a decided budget." | OQ-1, OQ-2, OQ-3, OQ-4, OQ-8 | Exact brief rev 2 rows (checked against brief.md). |
| Caveat under that table: ""not recorded": this brief has not found p50 and p95 shown, or a budget written down; it is not a statement that none exists anywhere. This brief proposes no budget in rev 2; any candidate budget would be labeled "proposed, not a decided budget"." | M-3 | |
| Two boxes side by side: this child's own "Done when" (child's issue text) and the parent WVR-244 close rule (parent issue text). Chip "Which governs: open (parent WVR-244 OQ-9)". Below, the brief's "How they relate (brief note, not a ruling)" paragraph, ending "The parent rule is not weakened by this child's wording until Jah says so." | OQ-7 | Left open. Paragraph is word for word the brief's, with the label prefix. |
| "Two kinds of done — kept separate": spec-done box and issue-done box. | OQ-7 | |
| Labels table, 19 rows from brief rev 2, in full. | Labels | Checked: page 19 rows, brief rev 2 19 rows, 0 rows differ. |
| Open questions OQ-1 to OQ-8, word for word brief rev 2 (OQ-2 keeps the per-sentence repo-note qualifiers; OQ-6 keeps the labeled closing line), chip "Waiting on Jah", and "No defaults are proposed in this brief." | OQ-1..OQ-8 | All open. |

## Open questions (all waiting on Jah; none answered here)

- OQ-1 What are p50 and p95, and what is the "generate span"? (Includes where it starts and ends.)
- OQ-2 What is a "budget", and how does the straw-man relate to it? (Includes who judges, and the repo note: `alerts.latencyTargetMs: 5000` and "pace budgets" are not generate-latency budgets; whether either relates is not stated.)
- OQ-3 What does "visible" mean, and where are p50 and p95 reported and the budget written? (Overlaps parent WVR-244 OQ-4.)
- OQ-4 What does "alert above it" mean?
- OQ-5 Who owns this blank?
- OQ-6 Does the closing line change anything for this pass? (Labeled issue text; the issue's estimate, not a commitment.)
- OQ-7 Which governs, the parent close rule or this child's "Done when"? (Parent WVR-244 OQ-9.)
- OQ-8 How does this latency budget relate to the other blanks? What "a 40-second Sunday-night wait" counts is not stated. Out of scope for this pass.

## Wording added beyond the brief

- Eyebrow: "WVR-248 · Blank 4 · latency-budget-question explainer · not the app".
- Badge under the h1: "Issue title (issue text)".
- Banner: "Issue quotes here are issue text, not Jah verbatim. This file writes no budget, instruments no generate span, shows no p50 or p95, and assigns no owner. "generate span", "p50", "p95", "budget", "visible", and "alert above it" are not given meanings. This file is an explainer of the latency-budget question, not the app, not an `/admin/usage` mock, and not a latency chart. Defaults: none proposed; any default would be labeled default, pending Jah."
- Goal line prefix "Goal (brief rev 2):" and the two sentences saying the issue's warning and the closing line appear "only as quoted issue text, labeled a warning / a closing line, not a goal".
- Caveat addition (brief rev 2 has the label text only): "This brief proposes no budget in rev 2; any candidate budget would be labeled "proposed, not a decided budget"." (First drafted as "No budget is proposed…", reworded because "budget is" is an M-11 definition form.)
- "How they relate (brief note, not a ruling): " label prefix on the brief paragraph.
- Chip "Which governs: open (parent WVR-244 OQ-9)", section headings, chip "Waiting on Jah", the "Two kinds of done" panel texts and caveat (assembled from brief wording).
- Footer: "Explainer only. This file writes no budget, shows no p50 or p95, assigns no owner, closes no child, and changes no Linear status."

## Remaining risks

1. **Fold at 1280×800.** Above the fold: framing with naming note, banner, the issue in full with the goal (left, y≈163-402), the child/parent Done-when pair and "How they relate" note (left, to y≈682, so its closing sentence "…until Jah says so." is above the fold), and on the right the latency-question table with caveat (y≈163-540) and the top of "Two kinds of done" (y≈546-742). The labels table and OQ-1 to OQ-8 start at y≈748 and run to ≈1646. Full page ≈1674px. Sequoia should scroll and screenshot them. The two-column layout was needed to bring the relate note above the fold (single column put it at y≈850).

2. **M-15 non-issue quoted labels.** 110 quoted spans on the page (220 quote characters, paired in order). 93 match Linear WVR-248 or WVR-244 exactly, case included; 0 are cut quotes ending "…"; 17 are quoted labels that are not issue text: brief labels ("not recorded", "not stated", "recorded as open" / "Recorded as open", "proposed, not a decided budget", "Backlog", "handoff spec written; Linear status Backlog", "Proposed layout, not issue text", "Decision" in "Never labeled "Decision""), the framing name "latency-budget issue", repo wording in the OQ-2 repo note ("pace budgets" from `AGENTS.md`, "Visible-tab polling at alerts.latencyTargetMs (5000 ms)" from `tasks/plan.md`), and brief references ("Are p50 and p95 visible" in OQ-3, "Note:" in OQ-6). Each is listed in the check output. Case mismatches: 0. Not in Linear: 0.

3. **M-3 extra allowances in the check (beyond proto-request).** Besides quoted issue text and the listed qualifiers, the check passes: denials ("never means p50 and p95 are visible or a budget is written down", "this pass does not …", "writes no budget"), the framing sentence "The intended output is p50 and p95 visible and a budget written down, not an app feature." (the issue's job, not a fact), the goal sentence "Get p50 and p95 visible and a budget written down." (shown as an EYE item in the output), and the compound name "latency-budget spec" ("The latency-budget spec (and its explainer) is written, …" names the spec, not the budget). Each is named in the M-3 output with its reason. The "Done when" text counts only when quoted; the issue table carries `data-issue-quote` on the table only, not the goal.

4. **M-6 extra allowance.** A sentence on closing that cites parent issue text (`(parent issue text: "not when the instrumentation ships")`) counts as governed by the parent rule, alongside the parent close rule text and "parent WVR-244 OQ-9".

5. **M-1 "decision" hits.** 4 hits of "decision(s)" on the page: the framing label "not a Decision" (2, required wording), "Not a decision." in the "proposed, not a decided budget" label row, and `Never labeled "Decision".` Listed in the check output.

6. **M-2.** 4 matches of "p95 under 12s", all inside quoted issue text (issue table, latency-question straw-man row, labels row, OQ-2). Eye-check phrases ("12 seconds", "12 sec", "12 s", "p95 under 12 seconds", "12000 ms", "12,000 ms"): 0 on the page. The self-test baseline for "no bare 12 or 40-second match" compares against the page's own 4 matches, since the page itself holds them.

7. **M-12 allowances.** The allowance is applied per row/item/sentence (a table row includes all its cells), not per page; self-tests confirm a row holding the allowed copy passes even when another cell in that row has a calendar word, and that an unqualified calendar word is flagged.

8. **M-17.** Checked per sentence: 3 sentences on the page carry "latencyTargetMs", "5000" or "pace budgets"; all 3 carry a qualifier; none reads 5000 as the budget. Self-tests: "The budget is 5000, not stated (OQ-2)." is still flagged; a qualifier in the next sentence does not rescue an earlier sentence.

9. **Quote marks.** The page uses straight quotes and apostrophes, as brief rev 2 and Linear do. `/admin/usage` is in `<code>` and unquoted in the framing text (as in the brief with backticks).

10. **Shared check.cjs.** `proto-loop/scaffold` has no shared check script. This per-issue copy reuses `[LIB]` from the WVR-247 check and adds `[WVR-248]` coverage, a title check, and M-1 to M-17, whole-word, scanning the page only, with in-memory self-tests. Nothing was pushed to scaffold.

11. **Playwright.** Run with `NODE_PATH=/home/box/.npm/_npx/9833c18b2d85bc59/node_modules`, falling back to `/usr/bin/google-chrome`.
