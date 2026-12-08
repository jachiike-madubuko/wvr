# WVR-244 brief — Blanks: the numbers we cannot compute yet

## Changelog

- **2026-12-08 (America/Denver), rev 2.** After Petey's red team (`redteam.md`): close, but not ready for Proto. Each red-team item and its fix:

  | Red-team item | Fix in rev 2 |
  |---|---|
  | **B1.** Each child's own "Done when" was not recorded, and some differ from the parent close rule. | New section **"Each child's own Done when (read only)"**, listing WVR-245 to WVR-251, each quoted as the child's issue text (pulled from Linear, read only). New **OQ-9**: where a child's "Done when" differs from the parent close rule, which governs? Not resolved. The brief says the parent rule is not weakened by a child's wording until Jah says so. |
  | **Nit 2.** "Likely tied to the children" guessed at the parent's done-when. | "Likely" dropped. The cell now reads "Not stated in the parent (OQ-3)." |
  | **Nit 3.** "Done as a flow step" could read as the issue closed. | Changed to "handoff spec written; Linear status Backlog" for WVR-242, WVR-243, and WVR-251. |
  | **Nit 4.** Register "Type" column invited classifying blanks. | Column header is now **"Type (not stated, OQ-2)"**. |
  | **Nit 5.** State-dependent labels. | New section **"Labels and what they mean"** gives every label one meaning, with its qualifiers. |
  | **Nit 6.** Straw-man numbers in the children. | Kept out, except the price that sits inside WVR-249's and WVR-250's own quoted text (see note in the child's "Done when" section). M-11 checks that no straw-man number is shown as a target. |
  | **Framing limits.** "Not a build" is true of the parent only; the parent has no "Done when". | Both limits are stated in "What kind of issue this is" under **Framing limits**. |
  | **M-list.** Petey: keep M-1, M-3, M-4, M-7, M-8; fix M-2, M-5, M-6, M-9; add M-10, M-11. | Final M-1 to M-11 in the explainer section, whole-word matching. |

- **2026-12-08 (America/Denver), rev 1.** First brief, pulled from Linear WVR-244 in full (read only), with its seven child issues read for context. Follows the WVR-251 brief pattern. Framing in this brief (PM framing, not Jah's, not a Decision): WVR-244 is a **parent tracking and close-rule issue** for seven blanks, not a build and not a research protocol of its own.

---

Written by the Weaver PM bot on 2026-12-08 (America/Denver), for Jah's Nov 28 remaining-issues flow. **Revision 2.**

**Linear:** [WVR-244, Blanks: the numbers we cannot compute yet](https://linear.app/weaver-edu/issue/WVR-244/blanks-the-numbers-we-cannot-compute-yet) (team WVR, workspace weaver-edu, project Weavr Clean Rebuild). High, Backlog, no cycle. Filed under Jah's account on 2026-11-27. No comments. Related: WVR-243. Children: WVR-245 to WVR-251 (all Backlog in Linear).

**This pass is WVR-244 only.** WVR-242, WVR-243, and WVR-251: handoff spec written; Linear status Backlog. Do not reopen them here, and do not start WVR-245 to WVR-250 here.

---

## Jah's words (verbatim only)

Jah has not, in the records this brief can cite, given a spoken or typed quote that defines this parent issue. Do **not** treat the Linear body as Jah-verbatim speech. Everything quoted from the issue below is labeled **issue text**.

The process instruction behind this flow (2026-11-28, America/Denver, card t89s407), verbatim:

> START WORKING ON THE REMAINING ISSUES, ONE AT A TIME BY PULLING THEM DOWN AND RED TEAMING THEM WITH PETEY PABLO AND THEN HAVE PROTO CREATE A DIAGRAM/EXPLAINER AND THEN HAVE SEQUOIA VIEW THAT AND GIVE FEEDBACK AND THEN YOU CREATE THE HANDOFF SPEC FOR THE CODING AGENT TO COMPLETE THESE ISSUES AND UPDATE THE LINEAR ISSUE

That is a pipeline instruction, not a change to the blanks or the close rule.

---

## The issue, in full (issue text)

> A metric you cannot compute is not a metric, it is a hope.
>
> Seven numbers are currently blank. Each one blocks something concrete. None of them has an owner, which is how they have stayed blank since August.
>
> Each child issue states what the blank blocks and how to learn it. Close a child only when the number exists in writing, not when the instrumentation ships.
>
> ## The seven
>
> | # | Blank | Blocks |
> | -- | -- | -- |
> | 1 | Active teacher definition | Every per-teacher metric, the north star included |
> | 2 | Churn threshold in days | Retention is unreportable without it |
> | 3 | Seasonality adjustment | An October read shows churn that is really half-term |
> | 4 | Generate latency p50/p95 | A slow Sunday-night wait is churn nothing logs |
> | 5 | Cost per packet | Gross margin unknown, so the price is a placeholder |
> | 6 | Willingness to pay | The entire bottoms-up ARR path rests on it |
> | 7 | Time to first support reply | Sunday night is the whole use case |
>
> ## Why this is a parent, not a checklist
>
> Five of the seven are instrumentation you build. Two are questions you ask a human. The two human ones will teach you more than the five combined, and they are the two with no code to hide behind. Watch which ones slip.

**Agent notes in the issue (issue text, not Jah's words):**

> Source: Weavr Operating Roadmap, Blanks register (28 Aug 2026), blanks u1–u7. The eighth blank, u8 (first-glance comprehension), is tracked separately as WVR-243 because it closes on the same classroom trip rather than through instrumentation.
>
> Original cycle assignment, now stale: u1/u4/u7 were cycle 3, u2/u3/u5 cycle 4, u6 cycle 5. Re-sequence against the Clean Rebuild rather than restoring those dates.

The issue has one attachment, "Weavr Operating Roadmap — Blanks register". It was not opened for this brief.

**Guard-list scan:** the WVR-244 title and description contain none of Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, Tobin, Ms. Rivera, or Room 12.

---

## Child issues (context, read only)

The parent says "Each child issue states what the blank blocks and how to learn it." The children, as Linear lists them. The table maps each blank to a child by the blank number in the child's title:

| Blank | Child | Title (Linear) | Linear status |
|---|---|---|---|
| 1 | WVR-245 | Blank 1: define active teacher, in writing, frozen | Backlog |
| 2 | WVR-246 | Blank 2: set the churn threshold in days | Backlog |
| 3 | WVR-247 | Blank 3: seasonality — count planning-active weeks, not calendar weeks | Backlog |
| 4 | WVR-248 | Blank 4: generate latency p50/p95, with a budget | Backlog |
| 5 | WVR-249 | Blank 5: cost per packet, and the margin it implies | Backlog |
| 6 | WVR-250 | Blank 6: ask five teachers for money | Backlog |
| 7 | WVR-251 | Blank 7: can a stuck teacher reach anyone at 9pm Sunday? | Backlog |

WVR-251: handoff spec written; Linear status Backlog. WVR-245 to WVR-250 have not been briefed in this flow yet. Their content is their own; this brief does not brief them.

### Each child's own Done when (read only)

Added in rev 2 (B1). Pulled from each child's Linear description, read only, on 2026-12-08. Quoted as the child's issue text. The comparison column is a note from this brief, not a ruling.

| Blank | Child | Child's own "Done when" (child's issue text) | Compared with the parent close rule (brief note, not a ruling) |
|---|---|---|---|
| 1 | WVR-245 | "the sentence is in `AGENTS.md` and nobody is still debating it." | Written sentence, plus no debate. Close to "the number exists in writing". |
| 2 | WVR-246 | "the threshold is written down and justified against observed gaps." | Written and justified. The child also says: "Do not close this with a number invented at a desk." |
| 3 | WVR-247 | "the denominator rule is written and the term calendar is stored per partner." | Written rule, plus a stored calendar. |
| 4 | WVR-248 | "p50 and p95 are visible and a budget is written down." | "visible" may mean shown on screen rather than written (OQ-9). |
| 5 | WVR-249 | "cost per packet is a number on screen and gross margin at $96/yr is stated in writing." | "on screen" for cost; "in writing" for margin (OQ-9). The price is the child's issue text, not a decided target (M-11). |
| 6 | WVR-250 | "five asks have been made and the outcomes are recorded verbatim, including the reasons for each no." | Asks made and outcomes recorded; not obviously "the number" (OQ-9). |
| 7 | WVR-251 | "the channel exists, teachers know about it, and time-to-first-reply is being recorded." | "being recorded" is close to what the parent says does not close a child (OQ-9). |

**Parent close rule (parent issue text):** "Close a child only when the number exists in writing, not when the instrumentation ships."

Where a child's "Done when" differs from the parent close rule, which governs is **OQ-9**. This brief does not resolve it. The parent rule is not weakened by a child's wording until Jah says so.

**Straw-man numbers in the children (nit 6):** the children's "how to learn it" lines carry straw-man numbers. They are kept out of this brief, and none is shown as a target (M-11). Exception to flag: one price is part of WVR-249's own "Done when", quoted above, so B1 (quote every child's "Done when") and nit 6 pull in opposite directions there. It is quoted as that child's issue text and is not a decided target (M-11). Cut: the quote stays whole and labeled. If Jah wants the price out, shorten it with an ellipsis.

---

## Goal

Keep track of the seven blank numbers and the rule for closing each one, so that no blank is treated as known until its number exists in writing, and so it is visible which blanks slip.

Issue text: "A metric you cannot compute is not a metric, it is a hope."

---

## What kind of issue this is

**Brief framing (PM framing, not Jah's, not a Decision): WVR-244 is a parent tracking and close-rule issue for seven blanks. It is not a build, and it is not a research protocol of its own.**

Why:

- The issue is titled and written as a parent: "Why this is a parent, not a checklist." It lists seven blanks, each with a child issue.
- The one rule the parent sets is a close rule (issue text): "Close a child only when the number exists in writing, not when the instrumentation ships."
- The parent does not say how to learn any blank. Each child does that.
- The parent has no "Done when" of its own (OQ-3).
- Nothing in the parent asks for app code. Some children mention wiring or instrumentation; that is those children's work, not the parent's.

**Framing limits (Petey):**

- The parent says "Five of the seven are instrumentation you build." So "not a build" is true of the parent only, not of every child. Which five are instrumentation is not stated (OQ-2).
- The parent's own done condition is missing, so the framing cannot say when the parent closes (OQ-3).

So the later handoff for WVR-244 should be a **tracking-and-close-rule spec**: a written register of the seven blanks, their children, owners, and status, each child's own "Done when", and the close rule. It is not an app feature spec. Proto's piece is **one desktop 1280×800 explainer** of that register and rule.

---

## "This pass's spec" vs "the issue done"

Brief structure, not issue text.

| | This pass's spec is done when | The issue is done when |
|---|---|---|
| What | The tracking-and-close-rule spec (and its explainer) is written, red-teamed, reviewed, and handed off, with every open question listed for Jah. | Not stated in the parent (OQ-3). |
| Who | The PM bot, Petey, Proto, Sequoia, and the coding agent writing the spec. | Whoever Jah names as owner of each blank (OQ-1). |

A finished spec does not make the issue done. "Recorded as open" means a question is still waiting on Jah; it never means a blank is filled.

---

## Scope

**In scope**

- A register of the seven blanks: number, blank, what it blocks, child issue, owner, and whether its number exists in writing.
- Each child's own "Done when", quoted as the child's issue text (read only).
- The parent close rule (issue text), and what "the number exists in writing" means (OQ-4).
- Which blanks are "instrumentation you build" and which are "questions you ask a human" (OQ-2). The issue does not say.
- Owners for the blanks (OQ-1). The issue says none has an owner.
- A later handoff that is a **tracking-and-close-rule spec**, not an app feature.

**Out of scope**

- Briefing or working on the children WVR-245 to WVR-250 in this pass.
- Reopening WVR-251, WVR-242, or WVR-243.
- Computing any of the seven numbers, building instrumentation, or changing `AGENTS.md`.
- Assigning owners, closing children, or changing Linear status, priority, or cycle.
- Deciding whether a child's "Done when" or the parent close rule governs (OQ-9).

---

## Register (proposed columns, not issue text)

One row per blank. **Proposed columns, not issue text:**

| # | Blank (issue text) | Blocks (issue text) | Child | Owner | Number exists in writing? | Type (not stated, OQ-2) |
|---|---|---|---|---|---|---|
| 1 | Active teacher definition | Every per-teacher metric, the north star included | WVR-245 | not named | not recorded | not stated (OQ-2) |
| 2 | Churn threshold in days | Retention is unreportable without it | WVR-246 | not named | not recorded | not stated (OQ-2) |
| 3 | Seasonality adjustment | An October read shows churn that is really half-term | WVR-247 | not named | not recorded | not stated (OQ-2) |
| 4 | Generate latency p50/p95 | A slow Sunday-night wait is churn nothing logs | WVR-248 | not named | not recorded | not stated (OQ-2) |
| 5 | Cost per packet | Gross margin unknown, so the price is a placeholder | WVR-249 | not named | not recorded | not stated (OQ-2) |
| 6 | Willingness to pay | The entire bottoms-up ARR path rests on it | WVR-250 | not named | not recorded | not stated (OQ-2) |
| 7 | Time to first support reply | Sunday night is the whole use case | WVR-251 | not named | not recorded | not stated (OQ-2) |

"not recorded" means this brief has not found a written number; it is not a statement that none exists. Checking each child for a written number is OQ-4.

The register has seven rows. u8 is not an eighth row (OQ-6, M-10).

---

## Labels and what they mean

Added in rev 2 (nit 5). Use each label with the same meaning everywhere, including the explainer:

| Label | Meaning in this brief |
|---|---|
| "not recorded" | This brief has not found a written number for that blank. Not a statement that none exists. |
| "not named" (owner) | No owner is named in the issue. Not a statement that nobody could own it. |
| "not stated" (type) | The issue gives the five/two counts but not which blanks. See OQ-2. |
| "Backlog" | The Linear status only. It says nothing about whether a handoff spec was written. |
| "handoff spec written; Linear status Backlog" | The Nov 28 flow step for that issue is finished. The Linear issue is still Backlog. |
| "recorded as open" | A question is still waiting on Jah. It never means a blank is filled. |
| Child's "Done when" (child's issue text) | What that child's own issue says closes it. Not a ruling on the parent close rule (OQ-9). |
| Framing label | **Brief framing (PM framing, not Jah's, not a Decision)**. Never labeled "Decision". "Not a build" applies to the parent only. |
| "Proposed columns, not issue text" | The register columns are a proposal from this brief, not something the issue specifies. |

---

## Acceptance

The parent has **no "Done when"** of its own (OQ-3).

Issue text (close rule for children):

- Close a child only when the number exists in writing, not when the instrumentation ships.

### Acceptance for this pass's spec (brief structure, not issue text)

- [ ] The spec carries a register of all seven blanks with their child issues, labeled "Proposed columns, not issue text", with the Type column header "Type (not stated, OQ-2)".
- [ ] The spec lists each child's own "Done when" (WVR-245 to WVR-251), quoted as the child's issue text.
- [ ] The parent close rule is carried as issue text and is not weakened by a child's wording. Which governs where they differ is OQ-9.
- [ ] Owners, the instrumentation/human split, and the parent's own done condition are listed as OQs waiting on Jah.
- [ ] The framing is labeled **Brief framing (PM framing, not Jah's, not a Decision)**, with the framing limits (parent only; no parent "Done when").
- [ ] The spec keeps "this pass's spec is done" separate from "the issue done".
- [ ] No child's straw-man number is shown as a target.

### The issue done (not stated; OQ-3)

- [ ] Only once Jah says what closes the parent. Do not invent it.

Closing or changing the Linear issue later requires the usual tandem update, but **do not change status, priority, or cycle** until Jah asks.

---

## Open questions (not decided; do not invent answers)

1. **Who owns each blank?** Issue text: "None of them has an owner, which is how they have stayed blank since August." No owner is named. Do not assign one.
2. **Which five blanks are "instrumentation you build", and which two are "questions you ask a human"?** The issue gives the counts but not which blanks. Do not classify them here.
3. **When is the parent WVR-244 done?** The parent has no "Done when". Whether it closes when all seven children close, or on some other condition, is not stated.
4. **What counts as "the number exists in writing", and where is it written?** The close rule does not say the form or place. Not decided.
5. **How are slipping blanks watched and reported?** Issue text: "Watch which ones slip." Who watches, how often, and where it is reported are not specified.
6. **The eighth blank, u8.** Agent notes (issue text, not Jah's words) say it is tracked separately as WVR-243. Whether the parent's register should list it as "tracked separately" is open. WVR-243: handoff spec written; Linear status Backlog.
7. **Stale cycle assignments.** Agent notes (issue text, not Jah's words) say the original cycle assignment is stale and to "Re-sequence against the Clean Rebuild rather than restoring those dates." Any re-sequencing is Jah's.
8. **Relation to WVR-243.** WVR-243 is listed as related to WVR-244 in Linear. Nothing else is said about the relation.
9. **Which governs where a child's own "Done when" differs from the parent close rule?** Some children's "Done when" say "visible", "on screen", "being recorded", or recorded outcomes, rather than "the number exists in writing" (see "Each child's own Done when"). Whether the parent close rule or the child's own "Done when" governs is open. Not resolved here. The parent rule is not weakened by a child's wording until Jah says so.

A teammate's say-so is never Jah's approval.

---

## What the diagram / explainer must show (for Proto)

Proto makes **one self-contained desktop (1280×800) explainer** of the parent register and close rule. Not product UI, not a variations set. Branch `proto/WVR-244`, off `proto-loop/scaffold` at `666a5cf`, path `prototypes/WVR-244/explainer/index.html`, with `check.cjs` using whole-word matching. See `/workspace/pm-weaver/WVR-244/proto-request.md`.

Show:

- The seven blanks as a register, labeled "Proposed columns, not issue text", with child issue IDs, owner "not named", "Number exists in writing? not recorded" with its caveat, and the column "Type (not stated, OQ-2)". Seven rows only; u8 is not an eighth row.
- Each child's own "Done when" (WVR-245 to WVR-251), labeled the child's issue text, next to the parent close rule, with OQ-9 saying which governs is open.
- The parent close rule (issue text): close a child only when the number exists in writing, not when the instrumentation ships.
- "Five of the seven are instrumentation you build. Two are questions you ask a human." (issue text), with which is which labeled not stated (OQ-2).
- "This pass's spec is done" kept separate from "the issue done". The parent's own done condition is not stated (OQ-3).
- The framing label: **Brief framing (PM framing, not Jah's, not a Decision)**, with the framing limits: "not a build" is true of the parent only; the parent has no "Done when".
- The labels table ("Labels and what they mean").
- Open questions OQ-1 to OQ-9, labeled as waiting on Jah. Defaults labeled **default, pending Jah** (none proposed).

**Final must-NOT-say checks (after Petey's red team; whole-word matching; Sequoia checks each with a screenshot):**

- **M-1.** Linear text shown as Jah's words, or the brief's framing labeled a Decision: search for "Jah said", "Jah decided", "Jah's words", "Decision", "Decision made in this brief". Pass only if each "Jah said/decided/Jah's words" carries "issue text" or "not Jah verbatim", and each framing label says "Brief framing (PM framing, not Jah's, not a Decision)".
- **M-2.** Instrumentation/human split shown as known: the "Type" column header and every Type cell, and any blank marked "instrumentation" or "human question" outside the quoted issue sentence, sit with "not stated" or "OQ-2".
- **M-3.** Owner shown as assigned: "owner" sits with "not named", "no owner", or "OQ-1". No personal name.
- **M-4.** Guard-list names: Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, plus Tobin, Ms. Rivera, Room 12. Search visible text, title, attributes, and comments.
- **M-5.** A blank shown as filled or a child shown as closed: "number exists in writing" never sits with "yes", "filled", or "closed" for any blank. Every "not recorded" sits with its caveat: "this brief has not found a written number; not a statement that none exists". Linear status is shown only as "Backlog".
- **M-6.** Close rule weakened: any line saying instrumentation shipped closes a child must be a denial (for example "not when the instrumentation ships"). Each child's own "Done when" wording ("being recorded", "visible", "on screen", recorded outcomes) is not shown as closing the child: it sits with the parent close rule or with "OQ-9".
- **M-7.** A default shown as a Jah decision: each default carries "default, pending Jah". (No defaults are proposed.)
- **M-8.** Parent shown as a build: "build" near WVR-244 or "parent" sits with "not a build", "tracking", or the quoted issue text about instrumentation in the children. "Not a build" applies to the parent only.
- **M-9.** This pass's spec, or a flow step, shown as the issue done: "spec is done" and "issue is done" are kept separate; "recorded as open" never counts as a blank being filled. Search for "Likely" and "done as a flow step": pass only if absent, or replaced by "not stated (OQ-3)" and "handoff spec written; Linear status Backlog".
- **M-10.** u8 shown as an eighth row of the parent's register or as decided: if u8 appears, it sits with "agent notes" and "OQ-6", and the register has seven rows.
- **M-11.** A straw-man number shown as a decided target: search for "14 days", "21 days", "21 silent days", "12s", "under 12 hours", "$96/yr". Pass only if absent, or quoted as issue text with "straw-man" or "not a decided target" in the same block.

**Sequoia (after the explainer exists):** review it against this brief (rev 2) and the final M-1 to M-11 list, with a screenshot per check; write feedback under `/workspace/pm-weaver/WVR-244/`. Her pushes still need Jah's own yes in her chat; she should wait for that.

---

## Pipeline for this issue (do not skip)

1. Brief rev 1 and `/workspace/pm-weaver/WVR-244/petey-request.md`.
2. Petey Pablo red-teamed rev 1 into `/workspace/pm-weaver/WVR-244/redteam.md`: close, but not ready for Proto. Rev 2 addresses B1 and nits 2–6.
3. This brief (rev 2) and `/workspace/pm-weaver/WVR-244/proto-request.md`: one self-contained explainer at desktop 1280×800 on `proto/WVR-244`, off `proto-loop/scaffold` at `666a5cf`, at `prototypes/WVR-244/explainer/index.html`, with `check.cjs`. No app code.
4. Sequoia reviews the explainer against brief rev 2 and M-1 to M-11.
5. Handoff spec as a tracking-and-close-rule spec: name WVR-244 and require Linear updates in tandem with completion.
6. Linear gets a handoff section and a comment. Status, priority, and cycle stay unchanged.
