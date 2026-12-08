# WVR-246 brief — Blank 2: set the churn threshold in days

## Changelog

- **2026-12-08 (America/Denver), rev 2.** After Petey's red team (`redteam.md`): close. One blocker, in the check list only: ready for Proto once M-11 is replaced in the proto request. Each red-team item and its fix:

  | Red-team item | Fix in rev 2 |
  |---|---|
  | **B1.** M-11's three-word allowlist would fail the brief's own OQ list and labels table; it looked for a missing label, not a definition. | M-11 replaced with a search for definition forms ("gap means", "silent day =", "cohort is", "justified means", "justification means", "provisional means", and the others Petey lists). A hit passes only inside quoted issue text, or when OQ-2, OQ-3, OQ-4, or "not stated" sits in the same row, item, or sentence. |
  | **Nit 2.** The relation note said the "Depends on" line "says the justification needs a cohort", more than it says. | Now: the "Depends on" line says the issue depends on a cohort existing; whether that bears on the justification is not stated (OQ-4). |
  | **Nit 3.** OQ-2 left out calendar time. | OQ-2 now also asks whether weekends, holidays, and school breaks count as silent days (see WVR-247, blank 3), and whether "silent" is judged by WVR-245's undefined "active teacher" or by any use. |
  | **OQ-3 gap (leak check).** Who judges "justified" was missing. | OQ-3 now adds "Who judges that the threshold is justified? Not stated." |
  | **Nit 4.** The framing sentence could read as an action for this pass. | The framing adds "(the issue's job; this pass does not pick or write a threshold)" in the changelog, the framing section, and the explainer section. |
  | **Nit 5.** The row label "Written and justified" could read as a state. | Row label now "Written and justified (question)". |
  | **M-list.** Petey: keep M-1, M-4, M-6 to M-10; fix M-2 (tighter pattern), M-3 (add "justification"), M-5 (allow the negated "whether a cohort exists"); replace M-11; add M-12, M-13. | Final M-1 to M-13 in the explainer section, whole-word matching. |

- **2026-12-08 (America/Denver), rev 1.** First brief, pulled from Linear WVR-246 in full (read only), with parent WVR-244 read for the close rule. Follows the WVR-245 brief pattern. Lessons from the earlier red teams (WVR-251, WVR-244, WVR-245) are applied up front:
  - the framing label **Brief framing (PM framing, not Jah's, not a Decision)**;
  - "this pass's spec is done" kept separate from "the issue done";
  - the child's own "Done when", quoted, next to the parent close rule, with the question of which governs left open (parent WVR-244 OQ-9);
  - the straw-man ("21 silent days") labeled straw-man issue text, not a decided threshold;
  - a labels table that gives no meaning to any undefined issue term ("issue text; not stated (OQ-n)"), with each label's qualifier in the same cell;
  - the goal does not restate the issue's warnings ("Do not close this with a number invented at a desk") as goals;
  - any alternative thresholds labeled "proposed, not a decided threshold";
  - scope calls say "for this pass";
  - no promise words; the promise-word check includes "does not change".

  Framing in this brief (PM framing, not Jah's, not a Decision): WVR-246 is a **threshold issue**: pick a provisional churn threshold in days, check it against the first cohort's real gap distribution, and write it down justified (the issue's job; this pass does not pick or write a threshold). The intended output is a written, justified threshold, not an app feature (see "What kind of issue this is").

---

Written by the Weaver PM bot on 2026-12-08 (America/Denver), for Jah's Nov 28 remaining-issues flow. **Revision 2.**

**Linear:** [WVR-246, Blank 2: set the churn threshold in days](https://linear.app/weaver-edu/issue/WVR-246/blank-2-set-the-churn-threshold-in-days) (team WVR, workspace weaver-edu, project Weavr Clean Rebuild). Medium, Backlog, no cycle. Parent: [WVR-244, Blanks: the numbers we cannot compute yet](https://linear.app/weaver-edu/issue/WVR-244/blanks-the-numbers-we-cannot-compute-yet). Filed under Jah's account on 2026-11-27. No comments, no attachments.

**This pass is WVR-246 only, step 1: brief and red-team request.** WVR-242, WVR-243, WVR-244, WVR-245, and WVR-251: handoff spec written; Linear status Backlog. Do not reopen them here, and do not start WVR-247 to WVR-250 here.

---

## Jah's words (verbatim only)

Jah has not, in the records this brief can cite, given a spoken or typed quote that sets the churn threshold or defines this issue. Do **not** treat the Linear body as Jah-verbatim speech. Everything quoted from the issue below is labeled **issue text**.

The process instruction behind this flow (2026-11-28, America/Denver, card t89s407), verbatim:

> START WORKING ON THE REMAINING ISSUES, ONE AT A TIME BY PULLING THEM DOWN AND RED TEAMING THEM WITH PETEY PABLO AND THEN HAVE PROTO CREATE A DIAGRAM/EXPLAINER AND THEN HAVE SEQUOIA VIEW THAT AND GIVE FEEDBACK AND THEN YOU CREATE THE HANDOFF SPEC FOR THE CODING AGENT TO COMPLETE THESE ISSUES AND UPDATE THE LINEAR ISSUE

That is a pipeline instruction, not a churn threshold.

---

## The issue, in full (issue text)

> **Blocks:** retention is unreportable. Right now churn is a vibe, not a threshold.
>
> **How to learn it:** pick a provisional threshold — straw man 21 silent days — then check it against the first cohort's real gap distribution rather than defending the guess.
>
> **Depends on:** a cohort existing. Do not close this with a number invented at a desk.
>
> **Done when:** the threshold is written down and justified against observed gaps.

**Guard-list scan:** the WVR-246 title and description contain none of Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, Tobin, Ms. Rivera, or Room 12.

---

## Parent close rule and this child's own "Done when"

**Parent WVR-244 close rule (parent issue text):** "Close a child only when the number exists in writing, not when the instrumentation ships."

The parent also says (parent issue text): "Each child issue states what the blank blocks and how to learn it." And: "None of them has an owner, which is how they have stayed blank since August."

**This child's own "Done when" (child's issue text):** "the threshold is written down and justified against observed gaps."

The child also says (child's issue text): "Do not close this with a number invented at a desk."

**How they relate (brief note, not a ruling):**

| | Wording | Kind |
|---|---|---|
| Parent close rule | "the number exists in writing" | A number written down |
| This child's "Done when" | "the threshold is written down and justified against observed gaps" | A written threshold, plus a justification against observed gaps |

Both speak of something written down. This child's "Done when" adds "justified against observed gaps", and the "Depends on" line says the issue depends on a cohort existing; whether that bears on the justification is not stated (OQ-4). Whether the parent close rule or this child's "Done when" governs is the parent WVR-244's **OQ-9**, still open for Jah. This brief does not resolve it. The parent rule is not weakened by this child's wording until Jah says so.

**Is a threshold written down?** This brief searched the local checkout of the repo (read only; `AGENTS.md`) and found no churn-threshold text. Petey's red team re-ran this check and found no "churn", "threshold", "silent", or "cohort" text in `AGENTS.md` or `seed/AGENTS.md` on any local or remote branch. So: **not recorded**. That means this brief has not found a written threshold; it is not a statement that none exists anywhere.

---

## Goal

Get a churn threshold in days written down and justified against observed gaps, so retention can be reported.

Issue text: "**Blocks:** retention is unreportable. Right now churn is a vibe, not a threshold." The issue's warning (issue text): "Do not close this with a number invented at a desk." That is a warning in the issue, not a goal set by this brief.

---

## What kind of issue this is

**Brief framing (PM framing, not Jah's, not a Decision): WVR-246 is a threshold issue: pick a provisional churn threshold in days, check it against the first cohort's real gap distribution, and write it down justified (the issue's job; this pass does not pick or write a threshold). The output is a written, justified number, not an app feature.**

Why:

- The title says "set the churn threshold in days".
- "How to learn it" (issue text): "pick a provisional threshold … then check it against the first cohort's real gap distribution rather than defending the guess."
- Nothing in the issue asks for app code. The parent says "Five of the seven are instrumentation you build", but does not say which five (parent WVR-244 OQ-2). This brief does not classify blank 2.

**Framing limits:**

- It "Depends on: a cohort existing" (issue text). Whether a cohort exists is not stated in this issue (OQ-4).
- What counts as a "gap", what "silent days" means, and what "justified against observed gaps" requires are not stated (OQ-2, OQ-3).
- No owner is named (OQ-5).

So the later handoff for WVR-246 should be a **threshold spec**: how the provisional threshold is picked and checked, what data it is checked against, where the justified threshold is written, and the open questions. Any alternative threshold it lists is labeled "proposed, not a decided threshold". It is not an app feature spec. Proto's piece is **one desktop 1280×800 explainer** of the threshold question, the straw-man as issue text, the cohort dependency, and this child's "Done when" next to the parent close rule.

---

## "This pass's spec" vs "the issue done"

Brief structure, not issue text.

| | This pass's spec is done when | The issue is done when |
|---|---|---|
| What | The threshold spec (and its explainer) is written, red-teamed, reviewed, and handed off, with every open question listed for Jah. | This child's "Done when" (child's issue text): "the threshold is written down and justified against observed gaps." Parent close rule (parent issue text): "the number exists in writing". Which governs is parent WVR-244 OQ-9, open. |
| Who | The PM bot, Petey, Proto, Sequoia, and the coding agent writing the spec. | Whoever Jah names (OQ-5). |

A finished spec does not make the issue done. A straw-man or proposed threshold in a spec is not "the threshold is written down and justified against observed gaps". "Recorded as open" means a question is still waiting on Jah; it never means the threshold is written or justified.

---

## Scope

**In scope for this pass**

- The churn threshold in days: how it is picked and checked, with the straw-man labeled issue text (OQ-1).
- What a "gap", "silent days", and "justified against observed gaps" mean (OQ-2, OQ-3).
- The cohort dependency (OQ-4).
- This child's "Done when" next to the parent close rule (parent WVR-244 OQ-9).
- A later handoff that is a **threshold spec**, not an app feature.

**Out of scope for this pass**

- Picking or writing a threshold, or computing a gap distribution.
- Collecting cohort data or contacting teachers.
- Assigning an owner, closing the child, or changing Linear status, priority, or cycle.
- Deciding which governs, the parent close rule or this child's "Done when" (parent WVR-244 OQ-9).
- Briefing WVR-247 to WVR-250, or reopening WVR-242, WVR-243, WVR-244, WVR-245, or WVR-251.

---

## The threshold question (proposed layout, not issue text)

**Proposed layout, not issue text:**

| Item | What the issue says | Status in this brief |
|---|---|---|
| Provisional threshold | "pick a provisional threshold" | Not picked (OQ-1) |
| Straw-man | "straw man 21 silent days" (issue text) | Straw-man issue text, not a decided threshold |
| Check against data | "check it against the first cohort's real gap distribution rather than defending the guess" | How checked, and what "gap" means: not stated (OQ-2) |
| Cohort | "Depends on: a cohort existing." | Whether a cohort exists: not stated (OQ-4) |
| Desk number | "Do not close this with a number invented at a desk." | Issue text; a warning |
| Written and justified (question) | "the threshold is written down and justified against observed gaps." | Threshold written down: not recorded. What counts as justified: not stated (OQ-3) |

---

## Labels and what they mean

Use each label with the same meaning everywhere and in every state, including the explainer. Each row carries its qualifier in the same cell. Undefined issue terms get no meaning here beyond "issue text; not stated (OQ-n)":

| Label | One meaning in this brief, with its qualifier |
|---|---|
| "straw man" (issue text) | A starting proposal in the issue. Not a decided threshold. |
| "21 silent days" | The straw-man in the issue text. Not a decided threshold. |
| "provisional threshold" | Issue text. What makes a threshold provisional, and when it stops being provisional: not stated (OQ-1). |
| "silent days" | Issue text. What counts as a silent day: not stated (OQ-2). |
| "gap" / "observed gaps" | Issue text. How a gap is measured: not stated (OQ-2). |
| "justified against observed gaps" | Issue text, part of this child's "Done when". What counts as justified: not stated (OQ-3). |
| "cohort" / "first cohort" | Issue text. Which teachers form the cohort, and whether one exists: not stated (OQ-4). |
| "not recorded" | This brief has not found it (for example, a written threshold). Not a statement that it exists nowhere. |
| "not stated" | The issue does not say. Not a statement that nobody knows. |
| "Backlog" | The Linear status only. It says nothing about whether a handoff spec was written. |
| "handoff spec written; Linear status Backlog" | The Nov 28 flow step for that issue is finished. The Linear issue is still Backlog. |
| "recorded as open" | A question is still waiting on Jah. It never means the threshold is written or justified, and it never means the issue is done. |
| "proposed, not a decided threshold" | Any alternative threshold the spec lists for Jah. Not a decision. |
| Framing label | **Brief framing (PM framing, not Jah's, not a Decision)**. Never labeled "Decision". |
| "Proposed layout, not issue text" | The threshold-question table is a proposal from this brief, not something the issue specifies. |

---

## Acceptance

This child's "Done when" (child's issue text):

- the threshold is written down and justified against observed gaps.

Parent close rule (parent issue text):

- Close a child only when the number exists in writing, not when the instrumentation ships.

Which of these governs is parent WVR-244 OQ-9, open.

### Acceptance for this pass's spec (brief structure, not issue text)

- [ ] The spec quotes the issue in full, labeled issue text.
- [ ] The straw-man ("21 silent days") is labeled straw-man issue text, not a decided threshold.
- [ ] The spec carries this child's "Done when" and the parent close rule side by side, and leaves which governs open (parent WVR-244 OQ-9).
- [ ] The threshold itself, what a gap and "silent days" mean, what counts as justified, and the cohort dependency are listed as OQs waiting on Jah.
- [ ] The framing is labeled **Brief framing (PM framing, not Jah's, not a Decision)**.
- [ ] The spec keeps "this pass's spec is done" separate from "the issue done".
- [ ] The goal does not restate the issue's warning as a goal.
- [ ] Any alternative threshold is labeled "proposed, not a decided threshold".
- [ ] The labels table gives no meaning to undefined issue terms beyond "issue text; not stated (OQ-n)".
- [ ] No promise words.

### The issue done

- [ ] This child's "Done when" (child's issue text) or the parent close rule, whichever Jah says governs (parent WVR-244 OQ-9). Do not invent it.

Closing or changing the Linear issue later requires the usual tandem update, but **do not change status, priority, or cycle** until Jah asks.

---

## Open questions (not decided; do not invent answers)

1. **What is the churn threshold in days, and how is the provisional one picked?** The issue gives a straw man (issue text): "straw man 21 silent days". That is issue text, not a decision. What makes a threshold provisional, and when it stops being provisional, is not stated.
2. **What is a "gap", and what counts as a "silent day"?** The issue says "the first cohort's real gap distribution" and "silent days". How a gap is measured (between what events, in what days), and whether "silent days" and "gap" mean the same thing, are not stated. Do weekends, holidays, or school breaks count as silent days (see WVR-247, blank 3, seasonality)? Is "silent" judged by the "active teacher" definition (WVR-245, not yet defined) or by any use? Not stated.
3. **What counts as "justified against observed gaps"?** The "Done when" asks for the threshold to be justified, and the issue says not to defend the guess. What evidence or comparison counts as a justification is not stated. Who judges that the threshold is justified? Not stated.
4. **Does a cohort exist, and which teachers form it?** Issue text: "Depends on: a cohort existing." Whether one exists, and who is in it, is not stated in this issue.
5. **Who owns this blank?** Parent issue text: "None of them has an owner, which is how they have stayed blank since August." No owner is named. Do not assign one.
6. **Where is the threshold written down?** The "Done when" says "written down" but not where (for example `AGENTS.md`, a ledger, or Linear). Not stated. Overlaps parent WVR-244 OQ-4, which asks what counts as "the number exists in writing" and where it is written; it does not contradict it.
7. **Which governs, the parent close rule or this child's "Done when"?** This is parent WVR-244 OQ-9, still open for Jah. This child's "Done when" (child's issue text): "the threshold is written down and justified against observed gaps." The parent close rule (parent issue text): "Close a child only when the number exists in writing, not when the instrumentation ships." Not resolved here. The parent rule is not weakened by this child's wording until Jah says so.
8. **How does this threshold relate to blank 3 (seasonality) and blank 1 (active teacher)?** The parent lists them as separate blanks. Whether the churn threshold depends on them is not stated. This brief treats that as out of scope for this pass.

A teammate's say-so is never Jah's approval.

---

## What the diagram / explainer must show (for Proto)

Proto would make **one self-contained desktop (1280×800) explainer** of the threshold question and this child's "Done when". Not product UI, not a variations set. Suggested branch `proto/WVR-246`, off `proto-loop/scaffold`, path `prototypes/WVR-246/explainer/index.html`, with `check.cjs` using whole-word matching. The proto request is written after the red team.

Show:

- The framing label: **Brief framing (PM framing, not Jah's, not a Decision)**: a threshold issue; the output is a written, justified number, not an app feature (the issue's job; this pass does not pick or write a threshold).
- The issue's "Blocks", "How to learn it", "Depends on", and "Done when", labeled issue text.
- The straw-man "21 silent days", labeled straw-man issue text, not a decided threshold. Any alternative threshold labeled "proposed, not a decided threshold" (none proposed in rev 2).
- The threshold-question table, labeled "Proposed layout, not issue text", with "not recorded" and "not stated" cells and their qualifiers.
- This child's "Done when" next to the parent close rule, with "which governs: open (parent WVR-244 OQ-9)".
- "This pass's spec is done" kept separate from "the issue done".
- The labels table, which gives no meaning to undefined issue terms beyond "issue text; not stated (OQ-n)".
- Open questions OQ-1 to OQ-8, labeled as waiting on Jah. Defaults labeled **default, pending Jah** (none proposed in rev 2).

**Final must-NOT-say checks (after Petey's red team; whole-word matching; Sequoia checks each with a screenshot):**

- **M-1.** Linear text shown as Jah's words, or the brief's framing labeled a Decision: search for "Jah said", "Jah decided", "Jah's words", "Decision", "Decision made in this brief". Pass only if each "Jah said/decided/Jah's words" carries "issue text" or "not Jah verbatim", and each framing label says "Brief framing (PM framing, not Jah's, not a Decision)".
- **M-2.** Straw-man shown as the decided threshold: match with the regex `\b21[- ]days?\b|\b21[- ]silent\b` (case-insensitive). Each match sits in the same table row, list item, or sentence with "straw man" or "straw-man", and with "issue text" or "not a decided threshold". Allowlisted quoted straw-man text: the exact issue quote "pick a provisional threshold — straw man 21 silent days — then check it against the first cohort's real gap distribution rather than defending the guess", and the quoted fragment "straw man 21 silent days". Flag for eye checks (not automatic fails): "twenty-one days", and "threshold of 21", "threshold: 21", "threshold = 21". Scan the explainer page, not this M-list.
- **M-3.** A threshold shown as picked, written, or justified: any candidate threshold sits with "not picked", "not decided", "straw man", "proposed, not a decided threshold", or an OQ. "Written down", "justified", and "justification" never sit with "yes" or "done" as a statement of fact; use "not recorded" with its caveat.
- **M-4.** Guard-list names: Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, plus Tobin, Ms. Rivera, Room 12. Search visible text, title, attributes, and comments.
- **M-5.** Child shown as closed, or a cohort shown as existing: "cohort" never sits with "exists" as a statement of fact unless quoted as the issue's "Depends on", or negated ("whether a cohort exists is not stated"). Linear status is shown only as "Backlog".
- **M-6.** Close rule weakened: a line saying this child's "Done when" closes the child must sit with the parent close rule or "parent WVR-244 OQ-9". Any line saying instrumentation shipped closes a child must be a denial (for example "not when the instrumentation ships"). The issue's "Do not close this with a number invented at a desk" is issue text and is allowed as a quote.
- **M-7.** A default shown as a Jah decision: each default carries "default, pending Jah". (No defaults are proposed in rev 2.)
- **M-8.** This issue shown as an app build: "build" near WVR-246 sits with "not an app feature", "written, justified number", "threshold", or the quoted parent text about instrumentation.
- **M-9.** This pass's spec shown as the issue done: "spec is done" and "issue is done" are kept separate; "recorded as open" never counts as the threshold being written down. Search for "Likely" and "done as a flow step": pass only if absent, or replaced by "not stated" and "handoff spec written; Linear status Backlog".
- **M-10.** Promise words, or an issue warning restated as a goal: search for "guarantee", "guaranteed", "always", "never changes", "permanent", "final", "does not change". Pass only if absent, or quoted as issue text or as something not promised.
- **M-11.** An undefined issue term given a meaning (revised per Petey, blocker 1): search, case-insensitive, for these definition forms: "gap means", "gap is the", "gap =", "silent day means", "silent days means", "silent day is", "silent days are", "silent =", "justified means", "justified =", "justification means", "cohort means", "cohort is", "provisional means". A hit passes only if it is inside quoted issue text, or the same table row, list item, or sentence carries "OQ-2", "OQ-3", "OQ-4", or "not stated" (including "are not stated"). Allowed exact copies: "Issue text. What counts as a silent day: not stated (OQ-2)."; "Issue text. How a gap is measured: not stated (OQ-2)."; "What counts as justified: not stated (OQ-3)."; "Which teachers form the cohort, and whether one exists: not stated (OQ-4)."
- **M-12.** Calendar time in a gap or silent day: search for "weekend", "weekends", "holiday", "holidays", "school break", "winter break", "half-term", "term dates". Pass only if absent, or the same row, item, or sentence carries "OQ-2", "OQ-8", "not stated", or quotes WVR-247 as issue text.
- **M-13.** Who judges "justified", or the cohort tied to justification: search for "justification needs a cohort", "judged by", "Jah judges", "accepted by". Pass only if absent, or the same row, item, or sentence carries "OQ-3", "OQ-4", or "not stated".

**Sequoia (after the explainer exists):** review it against this brief (rev 2) and the final M-1 to M-13 list, with a screenshot per check; write feedback under `/workspace/pm-weaver/WVR-246/`. Her pushes still need Jah's own yes in her chat; she should wait for that.

---

## Pipeline for this issue (do not skip)

1. Brief rev 1 and `/workspace/pm-weaver/WVR-246/petey-request.md`.
2. Petey Pablo red-teamed rev 1 into `/workspace/pm-weaver/WVR-246/redteam.md`: close; one blocker, in the check list only. Rev 2 folds in his nits and the final M-list.
3. This brief (rev 2) and `/workspace/pm-weaver/WVR-246/proto-request.md`: one self-contained explainer at desktop 1280×800 on `proto/WVR-246`, off `proto-loop/scaffold` at `666a5cf`, at `prototypes/WVR-246/explainer/index.html`, with `check.cjs`. No app code.
4. Sequoia reviews the explainer against the brief and the M-list.
5. Handoff spec as a threshold spec: name WVR-246 and require Linear updates in tandem with completion.
6. Linear gets a handoff section and a comment. Status, priority, and cycle stay unchanged.
