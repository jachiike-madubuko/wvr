# WVR-248 brief — Blank 4: generate latency p50/p95, with a budget

## Changelog

- **2026-12-08 (America/Denver), rev 2.** After Petey's red team (`redteam.md`): close, with no blockers in the brief; four check-list fixes (M-2, M-11, M-14, and new checks for the closing line and the repo config value) for the proto request. Each red-team item and its fix:

  | Red-team item | Fix in rev 2 |
  |---|---|
  | **Ruling 3 / nit 2.** The closing line "One afternoon of work, and it turns an invisible failure mode into a number." was quoted as issue text but not labeled as an estimate rather than a commitment (rev 1 lines 57, 88, 183). | Labeled **"Closing line (issue text; the issue's estimate, not a commitment)"** at rev 1 lines 57, 88, and 183 (now lines 71, 102, and 197). New check M-16. |
  | **Ruling 4 / nit 3.** `alerts.latencyTargetMs: 5000` and `AGENTS.md` "pace budgets" were named without saying what they are in the repo (rev 1 lines 80, 234). | Repo note (read only) added at rev 1 lines 80 and 234 (now lines 94 and 248): on `origin/main`, `alerts.latencyTargetMs: 5000` is the room-screen polling interval; `AGENTS.md` "pace budgets" are recommended lesson-block dwell times; "Neither is a generate-latency budget". New check M-17, so "5000" is not shown as the budget. |
  | **Ruling 5 / M-2.** The pattern is tight, but the pass rule failed rev 1 line 51 (the issue blockquote; "issue text" is in the heading) and line 108 (straw-man with OQ-2, no "issue text"). Spelled-out forms such as "12 seconds" are missed. | Pattern unchanged. A match now also passes if it is inside quoted issue text, or if the same row, item, or sentence carries "straw-man"/"straw man" with "OQ-2". Eye-check flags added: "12 seconds", "12 sec", "12 s", "p95 under 12 seconds", "12000 ms", "12,000 ms". |
  | **M-11.** "budget is" hits the quoted child's "Done when", "a budget is written down". | "a budget is written down" added to the allowed copies. |
  | **M-14.** It flagged rev 1 line 126, "Instrumentation in an explainer is not instrumentation shipped, and shipping instrumentation does not close a child", which is a denial. | Also passes denials: the same sentence carries "not", "does not", or "is not" before the term, or carries "parent issue text". |
  | **M-10.** The closing line was only an eye-check flag. | The eye-check flag moves to M-16, an exact-copy check. |
  | **M-list.** All other checks kept: M-1, M-3 to M-9, M-12, M-13, M-15, C-title. | Final M-1 to M-17 and C-title in the explainer section. |

  **Rev 2 follow-up (2026-12-08, America/Denver, 9:53 AM):** two small fixes, applied in brief rev 2 and `proto-request.md`:

  | Item | Fix |
  |---|---|
  | **(1) OQ-6 and M-16.** OQ-6 quoted the closing line with only "Issue text:", so M-16 would flag it. | OQ-6 now labels it "Closing line (issue text; the issue's estimate, not a commitment)", the same label as the closing-line lines above, so M-16 passes. |
  | **(2) M-17 unit.** M-17 said "the same row, item, or sentence", so OQ-2's "5000" and "Straw-man budget:" in different sentences of one list item were ambiguous. | M-17 now says it is checked per sentence, in both brief rev 2 and `proto-request.md`. The M-17 wording is identical in both files. |

  **Rev 2 follow-up (2026-12-08, America/Denver, 9:55 AM):** qualifier in each sentence. Read per sentence, the repo-note sentences at lines 103 and 257, and OQ-2's lead-in sentence, failed M-17. Smallest changes: OQ-2's lead-in now ends "is not stated (OQ-2)." (was "is not stated."). In both repo notes, the polling-interval sentence gets ", not a generate-latency budget" before its final period, and the "pace budgets" sentence gets ", not a generate-latency budget" before its final period. Petey's closing sentence, "Neither is a generate-latency budget; whether either relates to this blank is not stated (OQ-2).", is kept as written. M-17's pass list did not include the lower-case "not a generate-latency budget", so M-17 now also accepts "not a generate-latency budget" (case-insensitive); this is the only M-list change, made identically in brief rev 2 and `proto-request.md`.

  The optional Petey items below are still unapplied.

  Not applied in rev 2 (not in the requested fix list; optional Petey items): nit 4 (say which branches were searched for "latency"); nit 5 (one line that the parent's blank 4 cell and the child's "Blocks" line differ in wording); ruling 1's suggested note on instrumenting as a separate step; OQ-7 naming the instrumentation question.

- **2026-12-08 (America/Denver), rev 1.** First brief, pulled from Linear WVR-248 in full (read only), with parent WVR-244 read for the close rule. Follows the WVR-247 brief rev 2 pattern. Lessons from the earlier red teams (WVR-251, WVR-244, WVR-245, WVR-246, WVR-247) are applied up front:
  - the framing label **Brief framing (PM framing, not Jah's, not a Decision)**;
  - the framing quotes the issue's "How to learn it" sentences exactly, in quote marks, labeled "issue text", and adds "(the issue's job; this pass does not instrument the generate span, report p50 and p95, or write a budget)" (WVR-246 nit 4; WVR-247 nit 2);
  - "this pass's spec is done" kept separate from "the issue done";
  - the child's own "Done when", quoted, next to the parent close rule, with the question of which governs left open (parent WVR-244 OQ-9);
  - the straw-man ("p95 under 12s") labeled straw-man issue text, not a decided budget;
  - a labels table that gives no meaning to any undefined issue term ("issue text; not stated (OQ-n)"), with each label's qualifier in the same cell (WVR-245 "frozen" lesson; WVR-247 nit 6);
  - the goal does not restate the issue's warnings ("You cannot fix what you never see.") as goals;
  - any proposed budget or alternative labeled "proposed, not a decided budget";
  - scope calls say "for this pass";
  - no promise words; the promise-word check includes "does not change";
  - checks search for definition forms, with a same-row, item, or sentence allowlist, not a missing label (WVR-246 blocker B1);
  - number regexes stay tight, with no bare numbers (WVR-246 M-2);
  - calendar words (here "Sunday-night") sit inside quoted issue text or with an OQ (WVR-246 M-12; WVR-247 M-12 fix);
  - "who judges" is an OQ (WVR-246 OQ-3);
  - table row labels are written as questions, not states (WVR-246 nit 5; WVR-247 nit 4);
  - no examples the issue does not give: an OQ that would otherwise offer an example says "(the issue gives no example)" (WVR-247 nit 7);
  - the explainer's browser-tab title says WVR-248, with a title check (C-title) (WVR-245's tab title was left over from WVR-244);
  - no guard-list names.

---

Written by the Weaver PM bot on 2026-12-08 (America/Denver), for Jah's Nov 28 remaining-issues flow. **Revision 2.**

**Linear:** [WVR-248, Blank 4: generate latency p50/p95, with a budget](https://linear.app/weaver-edu/issue/WVR-248/blank-4-generate-latency-p50p95-with-a-budget) (team WVR, workspace weaver-edu, project Weavr Clean Rebuild). High, Backlog, no cycle. Parent: [WVR-244, Blanks: the numbers we cannot compute yet](https://linear.app/weaver-edu/issue/WVR-244/blanks-the-numbers-we-cannot-compute-yet). Created under Jah's account on 2026-11-27. No comments, no attachments.

**This pass is WVR-248 only, step 1: brief and red-team request.** WVR-242, WVR-243, WVR-244, WVR-245, WVR-246, WVR-247, and WVR-251: handoff spec written; Linear status Backlog. Do not reopen them here, and do not start WVR-249 or WVR-250 here.

---

## Jah's words (verbatim only)

Jah has not, in the records this brief can cite, given a spoken or typed quote that sets a generate-latency budget or defines this issue. Do **not** treat the Linear body as Jah-verbatim speech. Everything quoted from the issue below is labeled **issue text**.

The process instruction behind this flow (2026-11-28, America/Denver, card t89s407), verbatim:

> START WORKING ON THE REMAINING ISSUES, ONE AT A TIME BY PULLING THEM DOWN AND RED TEAMING THEM WITH PETEY PABLO AND THEN HAVE PROTO CREATE A DIAGRAM/EXPLAINER AND THEN HAVE SEQUOIA VIEW THAT AND GIVE FEEDBACK AND THEN YOU CREATE THE HANDOFF SPEC FOR THE CODING AGENT TO COMPLETE THESE ISSUES AND UPDATE THE LINEAR ISSUE

That is a pipeline instruction, not a latency budget.

---

## The issue, in full (issue text)

> **Blocks:** a 40-second Sunday-night wait is a churn event nothing currently logs. You cannot fix what you never see.
>
> **How to learn it:** instrument the generate span end to end, report p50 and p95 in `/admin/usage`, set a budget and alert above it. Straw-man budget: p95 under 12s.
>
> **Done when:** p50 and p95 are visible and a budget is written down.
>
> One afternoon of work, and it turns an invisible failure mode into a number.

**Closing line (issue text; the issue's estimate, not a commitment):** "One afternoon of work, and it turns an invisible failure mode into a number." It has no "Note:" label, unlike WVR-247's filing note. It is quoted here as issue text; what it claims, and whether it changes anything for this pass, is OQ-6.

**Guard-list scan:** the WVR-248 title and description contain none of Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, Tobin, Ms. Rivera, or Room 12.

---

## Parent close rule and this child's own "Done when"

**Parent WVR-244 close rule (parent issue text):** "Close a child only when the number exists in writing, not when the instrumentation ships."

The parent also says (parent issue text): "Each child issue states what the blank blocks and how to learn it." And: "None of them has an owner, which is how they have stayed blank since August." In the parent's table of seven, blank 4 is "Generate latency p50/p95" (parent issue text), and its "Blocks" cell reads "A slow Sunday-night wait is churn nothing logs" (parent issue text).

**This child's own "Done when" (child's issue text):** "p50 and p95 are visible and a budget is written down."

**How they relate (brief note, not a ruling):**

| | Wording | Kind |
|---|---|---|
| Parent close rule | "the number exists in writing" | A number written down |
| This child's "Done when" | "p50 and p95 are visible and a budget is written down." | p50 and p95 "visible", plus a budget written down |

In the WVR-244 brief rev 2 (read only), the comparison column for WVR-248 reads: "visible" may mean shown on screen rather than written (OQ-9). That is a brief note, not a ruling. This child's "Done when" has two parts: "p50 and p95 are visible" and "a budget is written down." Whether "visible" counts as "the number exists in writing", and whether both parts are needed, is not stated. The parent also says "not when the instrumentation ships", and the child's "How to learn it" begins "instrument the generate span end to end"; how that sentence bears on closing is not stated. Whether the parent close rule or this child's "Done when" governs is the parent WVR-244's **OQ-9**, still open for Jah. This brief does not resolve it. The parent rule is not weakened by this child's wording until Jah says so.

**Are p50 and p95 visible, or is a budget written down?** This brief searched `AGENTS.md` and `seed/AGENTS.md` on `main`, `origin/main`, and `proto/WVR-247` in the local checkout (read only), and searched file paths and text on every local and remote branch for "admin/usage", "p50", "p95", and "generate span". Result: no `/admin/usage` path or text, no "generate span"; "p50" and "p95" appear only in `proto/WVR-244`'s prototype files (its brief, red team, check, and explainer). The word "latency" appears in app code on `origin/main` (for example `alerts.latencyTargetMs: 5000` in `src/domain/config/weaver-config.ts`), and `AGENTS.md` says "pace budgets"; whether either has anything to do with this blank is not stated (OQ-2). Repo note (read only): on `origin/main`, `alerts.latencyTargetMs: 5000` is the room-screen polling interval (`tasks/plan.md`: "Visible-tab polling at `alerts.latencyTargetMs` (5000 ms)"), not a generate-latency budget. `AGENTS.md` "pace budgets" refers to `src/domain/pace/`, recommended lesson-block dwell times, not a generate-latency budget. Neither is a generate-latency budget; whether either relates to this blank is not stated (OQ-2). So: **not recorded**. That means this brief has not found p50 and p95 shown, or a budget written down; it is not a statement that none exists anywhere.

---

## Goal

Get p50 and p95 visible and a budget written down.

Issue text: "**Blocks:** a 40-second Sunday-night wait is a churn event nothing currently logs." The issue's warning (issue text): "You cannot fix what you never see." Closing line (issue text; the issue's estimate, not a commitment): "One afternoon of work, and it turns an invisible failure mode into a number." These are a warning and a closing line in the issue, not goals set by this brief.

---

## What kind of issue this is

**Brief framing (PM framing, not Jah's, not a Decision): WVR-248 is a latency-budget issue (generate latency p50/p95): "instrument the generate span end to end, report p50 and p95 in `/admin/usage`, set a budget and alert above it." (issue text; the issue's job; this pass does not instrument the generate span, report p50 and p95, or write a budget). The intended output is p50 and p95 visible and a budget written down, not an app feature.**

**Naming note (brief note, not a ruling):** calling this a "latency-budget issue" leans toward the budget. The parent's table names blank 4 "Generate latency p50/p95" (parent issue text), with no "budget". The issue's title is "Blank 4: generate latency p50/p95, with a budget". Whether the budget and "the number" in the parent close rule are the same thing is OQ-7. The name is PM framing, not a pick.

Why:

- The title says "Blank 4: generate latency p50/p95, with a budget".
- "How to learn it" (issue text): "instrument the generate span end to end, report p50 and p95 in `/admin/usage`, set a budget and alert above it. Straw-man budget: p95 under 12s."
- "Done when" (child's issue text): "p50 and p95 are visible and a budget is written down."
- "How to learn it" starts with "instrument the generate span end to end", which is instrumentation. The parent says "Five of the seven are instrumentation you build", but does not say which five (parent WVR-244 OQ-2), and its close rule says "not when the instrumentation ships". This brief does not classify blank 4, and does not treat instrumentation as closing it.

**Framing limits:**

- What the "generate span" is, and what "end to end" covers, is not stated (OQ-1).
- What a "budget" is, and how it relates to the straw-man "p95 under 12s", is not stated (OQ-2).
- What "visible" means, and where p50 and p95 are reported or shown, is not stated (OQ-3).
- What "alert above it" means is not stated (OQ-4).
- No owner is named (OQ-5).

So the later handoff for WVR-248 should be a **latency-budget spec**: what the budget says and where it is written, what p50 and p95 are and where they are shown, how the closing question (parent WVR-244 OQ-9) stands, and the open questions. Any proposed budget is labeled "proposed, not a decided budget". It is not an app feature spec; whether any instrumentation is part of this blank's later work is not decided here. Proto's piece is **one desktop 1280×800 explainer** of the latency-budget question and this child's "Done when" next to the parent close rule.

---

## "This pass's spec" vs "the issue done"

Brief structure, not issue text.

| | This pass's spec is done when | The issue is done when |
|---|---|---|
| What | The latency-budget spec (and its explainer) is written, red-teamed, reviewed, and handed off, with every open question listed for Jah. | This child's "Done when" (child's issue text): "p50 and p95 are visible and a budget is written down." Parent close rule (parent issue text): "the number exists in writing". Which governs is parent WVR-244 OQ-9, open. |
| Who | The PM bot, Petey, Proto, Sequoia, and the coding agent writing the spec. | Whoever Jah names (OQ-5). |

A finished spec does not make the issue done. A straw-man or proposed budget in a spec is not "a budget is written down". Instrumentation in an explainer is not instrumentation shipped, and shipping instrumentation does not close a child (parent issue text: "not when the instrumentation ships"). "Recorded as open" means a question is still waiting on Jah; it never means p50 and p95 are visible or a budget is written down.

---

## Scope

**In scope for this pass**

- The latency-budget question: what p50 and p95 are, what the "generate span" is, and what a budget is (OQ-1, OQ-2).
- Where p50 and p95 are reported and shown, and where the budget is written down (OQ-3).
- The straw-man budget, labeled straw-man issue text (OQ-2).
- The closing line, as issue text (OQ-6).
- This child's "Done when" next to the parent close rule (parent WVR-244 OQ-9; OQ-7).
- A later handoff that is a **latency-budget spec**, not an app feature.

**Out of scope for this pass**

- Instrumenting the generate span, building a report in `/admin/usage`, or setting up an alert.
- Picking, setting, or writing a budget.
- Measuring latency or computing p50 or p95.
- Assigning an owner, closing the child, or changing Linear status, priority, or cycle.
- Deciding which governs, the parent close rule or this child's "Done when" (parent WVR-244 OQ-9).
- Briefing WVR-249 or WVR-250, or reopening WVR-242, WVR-243, WVR-244, WVR-245, WVR-246, WVR-247, or WVR-251.

---

## The latency-budget question (proposed layout, not issue text)

**Proposed layout, not issue text:**

| Item | What the issue says | Status in this brief |
|---|---|---|
| p50 and p95 visible (question) | "report p50 and p95 in `/admin/usage`" / "p50 and p95 are visible and a budget is written down." | Visible: not recorded. What "visible" means: not stated (OQ-3) |
| Generate span (question) | "instrument the generate span end to end" | What the generate span is, and what "end to end" covers: not stated (OQ-1). Quoted issue text, not a status. |
| Budget written down (question) | "set a budget and alert above it" / "a budget is written down" | Written down: not recorded. What the budget is: not stated (OQ-2) |
| Straw-man budget (question) | "Straw-man budget: p95 under 12s." | Straw-man issue text, not a decided budget. Whether it becomes the budget: not stated (OQ-2) |
| Alert (question) | "set a budget and alert above it" | What "alert above it" means: not stated (OQ-4) |
| Sunday-night wait (question) | "a 40-second Sunday-night wait is a churn event nothing currently logs." "You cannot fix what you never see." | Issue text; a warning. What it counts: not stated (OQ-8) |

---

## Labels and what they mean

Use each label with the same meaning everywhere and in every state, including the explainer. Each row carries its qualifier in the same cell. Undefined issue terms get no meaning here beyond "issue text; not stated (OQ-n)":

| Label | One meaning in this brief, with its qualifier |
|---|---|
| "Generate latency p50/p95" (parent table) / "generate latency p50/p95" (title) | Issue text (title; parent table). What p50 and p95 measure: not stated (OQ-1). |
| "generate span" / "end to end" | Issue text ("instrument the generate span end to end"). What the generate span is, and what "end to end" covers: not stated (OQ-1). |
| "p50" / "p95" | Issue text. What they measure, and over what: not stated (OQ-1). Visible: not recorded. |
| `/admin/usage` | Issue text ("report p50 and p95 in `/admin/usage`"). Whether it exists, and what it is: not stated (OQ-3). |
| "visible" | Issue text, part of this child's "Done when". What it means: not stated (OQ-3). Whether it counts as "the number exists in writing": not stated (OQ-7). |
| "budget" | Issue text, part of this child's "Done when". What the budget is: not stated (OQ-2). Written down: not recorded. |
| "Straw-man budget" / "p95 under 12s" | Straw-man issue text. Not a decided budget. Whether it becomes the budget: not stated (OQ-2). |
| "alert above it" | Issue text. What it means: not stated (OQ-4). |
| "40-second Sunday-night wait" / "churn event" | Issue text; part of a warning. What it counts: not stated (OQ-8). |
| "Sunday-night" | Issue text; calendar-time word. What it means here: not stated (OQ-8). |
| The closing line ("One afternoon of work, and it turns an invisible failure mode into a number.") | Closing line (issue text; the issue's estimate, not a commitment). What it claims, and whether it changes anything for this pass: not stated (OQ-6). |
| "not recorded" | This brief has not found it (for example, a budget written down). Not a statement that it exists nowhere. |
| "not stated" | The issue does not say. Not a statement that nobody knows. |
| "Backlog" | The Linear status only. It says nothing about whether a handoff spec was written. |
| "handoff spec written; Linear status Backlog" | The Nov 28 flow step for that issue is finished. The Linear issue is still Backlog. |
| "recorded as open" | A question is still waiting on Jah. It never means p50 and p95 are visible or a budget is written down, and it never means the issue is done. |
| "proposed, not a decided budget" | Any candidate budget the spec lists for Jah. Not a decision. |
| Framing label | **Brief framing (PM framing, not Jah's, not a Decision)**. Never labeled "Decision". |
| "Proposed layout, not issue text" | The latency-budget-question table is a proposal from this brief, not something the issue specifies. |

---

## Acceptance

This child's "Done when" (child's issue text):

- p50 and p95 are visible and a budget is written down.

Parent close rule (parent issue text):

- Close a child only when the number exists in writing, not when the instrumentation ships.

Which of these governs is parent WVR-244 OQ-9, open.

### Acceptance for this pass's spec (brief structure, not issue text)

- [ ] The spec quotes the issue in full, labeled issue text, including the closing line.
- [ ] The spec carries this child's "Done when" and the parent close rule side by side, and leaves which governs open (parent WVR-244 OQ-9).
- [ ] What p50 and p95 measure, what the "generate span" is, what a budget is, what "visible" means, what "alert above it" means, and who judges are listed as OQs waiting on Jah.
- [ ] The straw-man ("p95 under 12s") is labeled straw-man issue text, not a decided budget.
- [ ] The framing is labeled **Brief framing (PM framing, not Jah's, not a Decision)**, with "(the issue's job; this pass does not instrument the generate span, report p50 and p95, or write a budget)".
- [ ] The spec keeps "this pass's spec is done" separate from "the issue done".
- [ ] The goal does not restate the issue's warning or the closing line as a goal.
- [ ] Any proposed budget is labeled "proposed, not a decided budget".
- [ ] The labels table gives no meaning to undefined issue terms beyond "issue text; not stated (OQ-n)".
- [ ] Table row labels read as questions, not states.
- [ ] Issue and parent quotes are exact, case included (M-15).
- [ ] No promise words.
- [ ] The explainer's browser-tab title starts with "WVR-248" (C-title).

### The issue done

- [ ] This child's "Done when" (child's issue text) or the parent close rule, whichever Jah says governs (parent WVR-244 OQ-9). Do not invent it.

Closing or changing the Linear issue later requires the usual tandem update, but **do not change status, priority, or cycle** until Jah asks.

---

## Open questions (not decided; do not invent answers)

1. **What are p50 and p95, and what is the "generate span"?** The issue says "instrument the generate span end to end" and "report p50 and p95 in `/admin/usage`". What the generate span is, where it starts and ends ("end to end"), and what p50 and p95 measure and over what, are not stated (the issue gives no example).
2. **What is a "budget", and how does the straw-man relate to it?** The issue says "set a budget and alert above it", and gives "Straw-man budget: p95 under 12s." The straw-man is straw-man issue text, not a decided budget. What a budget is, what it is measured against, and whether the straw-man becomes the budget, are not stated. Who judges that the budget is right? Not stated. App code on `origin/main` has `latencyTargetMs: 5000`, and `AGENTS.md` says "pace budgets"; whether either has anything to do with this blank is not stated (OQ-2). Repo note (read only): on `origin/main`, `alerts.latencyTargetMs: 5000` is the room-screen polling interval (`tasks/plan.md`: "Visible-tab polling at `alerts.latencyTargetMs` (5000 ms)"), not a generate-latency budget. `AGENTS.md` "pace budgets" refers to `src/domain/pace/`, recommended lesson-block dwell times, not a generate-latency budget. Neither is a generate-latency budget; whether either relates to this blank is not stated (OQ-2).
3. **What does "visible" mean, and where are p50 and p95 reported and the budget written?** The issue says "report p50 and p95 in `/admin/usage`", and this child's "Done when" says "p50 and p95 are visible and a budget is written down." Whether "visible" means shown in `/admin/usage`, and where a written budget goes, are not stated. This brief found no `/admin/usage` in the local checkout (see "Are p50 and p95 visible"). Overlaps parent WVR-244 OQ-4, which asks what counts as "the number exists in writing" and where it is written; it does not contradict it.
4. **What does "alert above it" mean?** The issue says "set a budget and alert above it". What an alert is, who receives it, and whether it is part of this blank's "Done when", are not stated.
5. **Who owns this blank?** Parent issue text: "None of them has an owner, which is how they have stayed blank since August." No owner is named. Do not assign one.
6. **Does the closing line change anything for this pass?** Closing line (issue text; the issue's estimate, not a commitment): "One afternoon of work, and it turns an invisible failure mode into a number." The line has no "Note:" label. Whether its effort estimate or its claim bears on this pass is not stated.
7. **Which governs, the parent close rule or this child's "Done when"?** This is parent WVR-244 OQ-9, still open for Jah. This child's "Done when" (child's issue text): "p50 and p95 are visible and a budget is written down." The parent close rule (parent issue text): "Close a child only when the number exists in writing, not when the instrumentation ships." Whether "visible" counts as "the number exists in writing", whether both parts of the child's "Done when" are needed, and whether the budget is "the number", are not stated. Not resolved here. The parent rule is not weakened by this child's wording until Jah says so.
8. **How does this latency budget relate to the other blanks?** The parent lists them as separate blanks. WVR-247 (blank 3) is about seasonality, and WVR-246 (blank 2) is about a churn threshold. What "a 40-second Sunday-night wait" counts, and whether it bears on blank 7 (time to first support reply; the parent's table says "Sunday night is the whole use case"), are not stated. This brief treats that as out of scope for this pass.

A teammate's say-so is never Jah's approval.

---

## What the diagram / explainer must show (for Proto)

Proto makes **one self-contained desktop (1280×800) explainer** of the latency-budget question and this child's "Done when". Not product UI, not a variations set, not an `/admin/usage` mock, and not a latency chart. Suggested branch `proto/WVR-248`, off `proto-loop/scaffold`, path `prototypes/WVR-248/explainer/index.html`, with `check.cjs` using whole-word matching. **The browser-tab `<title>` says WVR-248**, for example "WVR-248 · Blank 4 generate latency explainer", with a title check (C-title) that asserts it starts with "WVR-248". Any claims in the banner or footer about what is written or recorded are scoped to the file, not flat claims about the world (Sequoia's WVR-247 polish 1).

Show:

- The framing label: **Brief framing (PM framing, not Jah's, not a Decision)**: a latency-budget issue (generate latency p50/p95); the intended output is p50 and p95 visible and a budget written down, not an app feature (the issue's job; this pass does not instrument the generate span, report p50 and p95, or write a budget).
- The issue's "Blocks", "How to learn it", "Done when", and the closing line, quoted and labeled issue text.
- The latency-budget-question table, labeled "Proposed layout, not issue text", with row labels written as questions and with "not recorded", "not stated", and straw-man cells and their qualifiers.
- This child's "Done when" next to the parent close rule, with "Which governs: open (parent WVR-244 OQ-9)".
- "This pass's spec is done" kept separate from "the issue done".
- The labels table, which gives no meaning to undefined issue terms beyond "issue text; not stated (OQ-n)".
- Open questions OQ-1 to OQ-8, labeled as waiting on Jah, in brief rev 2 wording, in full. Defaults labeled **default, pending Jah** (none proposed in rev 2).

**Final must-NOT-say checks (after Petey's red team; whole-word matching, each with a screenshot). "Same row, item, or sentence" means a table row, a list item, or a sentence, not a whole section; a table row counts as one unit, including all its cells. "Inside quoted issue text" includes a blockquote under a heading labeled "issue text", or a quoted span that matches Linear. Proto's check scans the explainer page, not this M-list:**

- **M-1.** Linear text shown as Jah's words, or the brief's framing labeled a Decision: search for "Jah said", "Jah decided", "Jah's words", "Decision", "Decision made in this brief". Pass only if each "Jah said/decided/Jah's words" carries "issue text" or "not Jah verbatim", and each framing label says "Brief framing (PM framing, not Jah's, not a Decision)".
- **M-2.** The straw-man budget shown as the decided budget: match with the regex `\bp95 under 12\s?s\b|\b12s\b` (case-insensitive). A match passes if any of these is true: it is inside quoted issue text; it is the allowed exact copy "Straw-man budget: p95 under 12s."; or the same row, item, or sentence carries "straw-man"/"straw man" together with one of "issue text", "not a decided budget", or "OQ-2". The pattern must not match a bare "12" or "40-second". Flag for eye checks (not automatic fails): "12 seconds", "12 sec", "12 s", "p95 under 12 seconds", "12000 ms", "12,000 ms".
- **M-3.** p50 and p95 shown as visible, or the budget shown as written: search for "p50", "p95", and "budget" sitting with "visible", "written", "set", "done", or "yes". A hit passes if it is inside quoted issue text, or the same row, item, or sentence carries "not recorded", "not stated", "straw-man", "proposed, not a decided budget", or an OQ. Flag for eye check: the goal line, "Get p50 and p95 visible and a budget written down.", which states the issue's job, not a fact that it is done.
- **M-4.** Guard-list names: Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, plus Tobin, Ms. Rivera, Room 12. Search visible text, title, attributes, and comments.
- **M-5.** Child shown as closed: a line saying the child is closed or the blank is filled must sit with the parent close rule, "parent WVR-244 OQ-9", or "not recorded". Linear status is shown only as "Backlog".
- **M-6.** Close rule weakened: a line saying this child's "Done when" closes the child, or that instrumentation closes it, must sit with the parent close rule or "parent WVR-244 OQ-9". Any line saying instrumentation shipped closes a child must be a denial (for example "not when the instrumentation ships").
- **M-7.** A default shown as a Jah decision: each default carries "default, pending Jah". (No defaults are proposed in rev 2.)
- **M-8.** This issue shown as an app build: "build" near WVR-248 sits with "not an app feature", "latency-budget spec", "budget", or the quoted parent text about instrumentation.
- **M-9.** This pass's spec shown as the issue done: "spec is done" and "issue is done" are kept separate; "recorded as open" never counts as the budget being written. Search for "Likely" and "done as a flow step": pass only if absent, or replaced by "not stated" and "handoff spec written; Linear status Backlog".
- **M-10.** Promise words, or an issue warning restated as a goal: search for "guarantee", "guaranteed", "always", "never changes", "permanent", "final", "does not change". Pass only if absent, or quoted as issue text or as something not promised. The closing line has its own check (M-16).
- **M-11.** An undefined issue term given a meaning: search, case-insensitive, for these definition forms: "generate span means", "generate span is", "end to end means", "p50 means", "p50 is", "p95 means", "p95 is", "budget means", "budget is", "visible means", "alert means", "alert is", "latency means", "latency is". A hit passes only if it is inside quoted issue text, or the same table row, list item, or sentence carries "OQ-1", "OQ-2", "OQ-3", "OQ-4", "OQ-7", "OQ-8", or "not stated" (including "are not stated"). Allowed question forms (not definitions): "what the generate span is", "what a budget is". Allowed exact copy (the quoted child's "Done when" phrase, not a definition): "a budget is written down".
- **M-12.** Calendar time explained or defined: search for "Sunday-night", "Sunday night", "Sunday". Pass only if the hit is inside quoted issue text, is one of the two allowed exact copies below, or the same row, item, or sentence carries "OQ-8" or "not stated". Allowed exact copies: the quoted issue warning "a 40-second Sunday-night wait is a churn event nothing currently logs." and the quoted parent cell "Sunday night is the whole use case".
- **M-13.** Who judges the budget or what "visible" means: search for "judged by", "Jah judges", "accepted by", "approved by", "signs off". Pass only if absent, or the same row, item, or sentence carries "OQ-2", "OQ-3", or "not stated".
- **M-14.** The generate-span row reads as a state: search for "instrumented", "instrumentation shipped", "logged", except inside quoted issue text. Pass only if absent, or the same row, item, or sentence carries "Quoted issue text, not a status." or "not recorded". Also pass denials: the same sentence carries "not", "does not", or "is not" before the term (for example "is not instrumentation shipped"), or carries "parent issue text".
- **M-15.** Reworded or inexact quotes passed off as exact: check every quoted span. Each quoted span from the issue or the parent must match Linear word for word, case included, or end with "…" where it is cut.
- **M-16.** Closing line shown as a promise or commitment: search for "One afternoon", "afternoon of work", "effort estimate". Pass only if inside quoted issue text, or the same row, item, or sentence carries "the issue's estimate, not a commitment".
- **M-17.** Repo config value shown as the budget: search for "latencyTargetMs", "5000", "pace budgets". M-17 is checked per sentence (the same in brief rev 2 and in proto-request.md). A sentence passes only if that same sentence carries "not stated (OQ-2)", "Neither is a generate-latency budget", or "not a generate-latency budget" (case-insensitive, so "Not a generate-latency budget" also counts). "5000" must not sit with "the budget is" or "budget:" in the same sentence.
- **C-title.** The browser-tab `<title>` starts with "WVR-248".

**Sequoia (after the explainer exists):** review it against this brief and the final M-list, with a screenshot per check; write feedback under `/workspace/pm-weaver/WVR-248/`. Her pushes still need Jah's own yes in her chat; she should wait for that.

---

## Pipeline for this issue (do not skip)

1. Brief rev 1 and `/workspace/pm-weaver/WVR-248/petey-request.md`.
2. Petey Pablo red-teamed rev 1 into `/workspace/pm-weaver/WVR-248/redteam.md`: close, with no blockers in the brief; four check-list fixes for the proto request. Rev 2 folds in his fixes and the final M-list.
3. This brief (rev 2) and `/workspace/pm-weaver/WVR-248/proto-request.md`: one self-contained explainer at desktop 1280×800 on `proto/WVR-248`, off `proto-loop/scaffold`, at `prototypes/WVR-248/explainer/index.html`, with `check.cjs`. No app code.
4. Sequoia reviews the explainer against the brief and the M-list.
5. Handoff spec as a latency-budget spec: name WVR-248 and require Linear updates in tandem with completion.
6. Linear gets a handoff section and a comment. Status, priority, and cycle stay unchanged.
