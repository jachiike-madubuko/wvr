# WVR-245 brief — Blank 1: define active teacher, in writing, frozen

## Changelog

- **2026-12-08 (America/Denver), rev 2.** After Petey's red team (`redteam.md`): close, but not ready for Proto. Each red-team item and its fix:

  | Red-team item | Fix in rev 2 |
  |---|---|
  | **B1.** The labels table defined "frozen" ("The definition is not changed after it is agreed."), which pre-answered OQ-4. | The "frozen" row now reads: issue text ("Argue it, then freeze it"); what it means, when it starts, whether it can change later, and who could change it are not stated (OQ-4). |
  | **Nit 2.** The goal restated "does not change mid-cohort" as a goal. | The goal now ends "has a denominator rule". The mid-cohort warning is kept only as quoted issue text below it. |
  | **Nit 3.** "Proposed sentence(s)" (plural) suggested the spec may draft alternatives without a label. | Now "any proposed sentence(s) for Jah to argue and choose, each labeled \"proposed, not a decided definition\"". Added as an acceptance line for this pass's spec. |
  | **Nit 4.** OQ-8: "This brief treats that as out of scope" was a scope call. | Now "This brief treats that as out of scope for this pass." |
  | **Nit 5.** State-dependent labels: "frozen", "not recorded", "nobody is still debating it", "recorded as open". | Labels table reworked so each row gives one meaning and carries its qualifier in the same cell, for every state. Qualifiers sit in the same cell as the meaning; no separate column. The `AGENTS.md` check note now also names `seed/AGENTS.md`, which Petey checked. |
  | **M-list.** Petey: keep M-1 to M-9; fix M-10; add M-11. | Final M-1 to M-11 in the explainer section, whole-word matching. |

- **2026-12-08 (America/Denver), rev 1.** First brief, pulled from Linear WVR-245 in full (read only), with parent WVR-244 read for the close rule. Follows the WVR-244 brief pattern. Lessons from the WVR-244 and WVR-251 red teams are applied up front:
  - the framing label **Brief framing (PM framing, not Jah's, not a Decision)**;
  - "this pass's spec is done" kept separate from "the issue done";
  - the child's own "Done when", quoted, next to the parent close rule, with the question of which governs left open (parent WVR-244 OQ-9);
  - the straw-man ("trailing 14 days") labeled issue text, not a decided definition;
  - a labels table with one meaning per label;
  - no promise words.

  Framing in this brief (PM framing, not Jah's, not a Decision): WVR-245 is a **definition issue**: write one sentence defining "active teacher", put it in `AGENTS.md`, argue it, and freeze it. It is a written rule, not an app feature (see "What kind of issue this is").

---

Written by the Weaver PM bot on 2026-12-08 (America/Denver), for Jah's Nov 28 remaining-issues flow. **Revision 2.**

**Linear:** [WVR-245, Blank 1: define active teacher, in writing, frozen](https://linear.app/weaver-edu/issue/WVR-245/blank-1-define-active-teacher-in-writing-frozen) (team WVR, workspace weaver-edu, project Weavr Clean Rebuild). High, Backlog, no cycle. Parent: [WVR-244, Blanks: the numbers we cannot compute yet](https://linear.app/weaver-edu/issue/WVR-244/blanks-the-numbers-we-cannot-compute-yet). Filed under Jah's account on 2026-11-27. No comments, no attachments.

**This pass is WVR-245 only, step 1: brief and red-team request.** WVR-242, WVR-243, WVR-244, and WVR-251: handoff spec written; Linear status Backlog. Do not reopen them here, and do not start WVR-246 to WVR-250 here.

---

## Jah's words (verbatim only)

Jah has not, in the records this brief can cite, given a spoken or typed quote that defines "active teacher" or this issue. Do **not** treat the Linear body as Jah-verbatim speech. Everything quoted from the issue below is labeled **issue text**.

The process instruction behind this flow (2026-11-28, America/Denver, card t89s407), verbatim:

> START WORKING ON THE REMAINING ISSUES, ONE AT A TIME BY PULLING THEM DOWN AND RED TEAMING THEM WITH PETEY PABLO AND THEN HAVE PROTO CREATE A DIAGRAM/EXPLAINER AND THEN HAVE SEQUOIA VIEW THAT AND GIVE FEEDBACK AND THEN YOU CREATE THE HANDOFF SPEC FOR THE CODING AGENT TO COMPLETE THESE ISSUES AND UPDATE THE LINEAR ISSUE

That is a pipeline instruction, not a definition of "active teacher".

---

## The issue, in full (issue text)

> **Blocks:** every per-teacher metric, the north star included. Weekly Taught Lessons per Active Teacher has no denominator until this is a written rule.
>
> **How to learn it:** write one sentence and commit it to `AGENTS.md`. Straw man: *generated at least one packet in the trailing 14 days.* Argue it, then freeze it. A definition changed mid-cohort destroys the comparison it was meant to enable.
>
> **Done when:** the sentence is in `AGENTS.md` and nobody is still debating it.

**Guard-list scan:** the WVR-245 title and description contain none of Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, Tobin, Ms. Rivera, or Room 12.

---

## Parent close rule and this child's own "Done when"

**Parent WVR-244 close rule (parent issue text):** "Close a child only when the number exists in writing, not when the instrumentation ships."

The parent also says (parent issue text): "Each child issue states what the blank blocks and how to learn it." And: "None of them has an owner, which is how they have stayed blank since August."

**This child's own "Done when" (child's issue text):** "the sentence is in `AGENTS.md` and nobody is still debating it."

**How they relate (brief note, not a ruling):**

| | Wording | Kind |
|---|---|---|
| Parent close rule | "the number exists in writing" | A number written down |
| This child's "Done when" | "the sentence is in `AGENTS.md` and nobody is still debating it" | A written sentence, plus no ongoing debate |

Blank 1 is a definition, not a measured number. A written sentence in `AGENTS.md` is a kind of "in writing", but the child's "Done when" adds "nobody is still debating it", which the parent rule does not say. Whether the parent close rule or this child's "Done when" governs is the parent WVR-244's **OQ-9**, still open for Jah. This brief does not resolve it. The parent rule is not weakened by this child's wording until Jah says so.

**Is the sentence in `AGENTS.md`?** This brief searched the local checkout of the repo (read only; `main`, `proto-loop/scaffold`, and the local `proto/*` branches) and found no "active teacher" text in `AGENTS.md`. Petey's red team re-ran this check and also found none in `seed/AGENTS.md` on any local or remote branch. So: **not recorded**. That means this brief has not found the sentence there; it is not a statement that it exists nowhere (for example on a branch this checkout does not have).

---

## Goal

Get one written definition of "active teacher" into `AGENTS.md` ("frozen" in the issue title is issue text; what it means is OQ-4), so every per-teacher metric, the north star included, has a denominator rule.

Issue text: "Weekly Taught Lessons per Active Teacher has no denominator until this is a written rule." The issue's reason for freezing (issue text): "A definition changed mid-cohort destroys the comparison it was meant to enable." That is a warning in the issue, not a goal set by this brief.

---

## What kind of issue this is

**Brief framing (PM framing, not Jah's, not a Decision): WVR-245 is a definition issue: write one sentence defining "active teacher", put it in `AGENTS.md`, argue it, and freeze it. The output is a written rule, not an app feature.**

Why:

- The title says "define active teacher, in writing, frozen".
- "How to learn it" (issue text): "write one sentence and commit it to `AGENTS.md`. … Argue it, then freeze it."
- Nothing in the issue asks for app code or instrumentation for this blank. The parent says "Five of the seven are instrumentation you build", but does not say which five (parent WVR-244 OQ-2). This brief does not classify blank 1.

**Framing limits:**

- "Commit it to `AGENTS.md`" is a change to a repo file. Whether that is done by a coding agent, and on which branch, is not stated (OQ-6). This PM bot does not change `AGENTS.md`.
- The child's "Done when" has two parts (the sentence in `AGENTS.md`; nobody still debating). How "nobody is still debating it" is judged is not stated (OQ-3).
- This child does not say who writes or argues the sentence. The parent says none of the blanks has an owner (OQ-5).

So the later handoff for WVR-245 should be a **definition spec**: any proposed sentence(s) for Jah to argue and choose, each labeled "proposed, not a decided definition", the place it is written, what "frozen" means, and the open questions. It is not an app feature spec. Proto's piece is **one desktop 1280×800 explainer** of the definition question, the straw-man as issue text, and the two "Done when" parts.

---

## "This pass's spec" vs "the issue done"

Brief structure, not issue text.

| | This pass's spec is done when | The issue is done when |
|---|---|---|
| What | The definition spec (and its explainer) is written, red-teamed, reviewed, and handed off, with every open question listed for Jah. | This child's "Done when" (child's issue text): "the sentence is in `AGENTS.md` and nobody is still debating it." Parent close rule (parent issue text): "the number exists in writing". Which governs is parent WVR-244 OQ-9, open. |
| Who | The PM bot, Petey, Proto, Sequoia, and the coding agent writing the spec. | Whoever Jah names (OQ-5). |

A finished spec does not make the issue done. A proposed sentence in a spec is not "the sentence is in `AGENTS.md`". "Recorded as open" means a question is still waiting on Jah; it never means the definition is written ("frozen" is issue text; OQ-4).

---

## Scope

**In scope**

- The one-sentence definition of "active teacher": what it could say, with the straw-man labeled issue text (OQ-1).
- Where it is written: `AGENTS.md` (issue text) (OQ-6).
- "Argue it, then freeze it": who argues, how the debate ends, and what "frozen" means (OQ-2, OQ-3, OQ-4).
- This child's "Done when" next to the parent close rule (parent WVR-244 OQ-9).
- A later handoff that is a **definition spec**, not an app feature.

**Out of scope**

- Changing `AGENTS.md` in this pass.
- Computing any metric, including Weekly Taught Lessons per Active Teacher.
- Assigning an owner, closing the child, or changing Linear status, priority, or cycle.
- Deciding which governs, the parent close rule or this child's "Done when" (parent WVR-244 OQ-9).
- Briefing WVR-246 to WVR-250, or reopening WVR-242, WVR-243, WVR-244, or WVR-251.

---

## The definition question (proposed layout, not issue text)

**Proposed layout, not issue text:**

| Item | What the issue says | Status in this brief |
|---|---|---|
| The sentence | "write one sentence" | Not written (OQ-1) |
| Straw-man | "Straw man: *generated at least one packet in the trailing 14 days.*" (issue text) | Straw-man issue text, not a decided definition |
| Where | "commit it to `AGENTS.md`" | Sentence in `AGENTS.md`: not recorded |
| Argue | "Argue it, then freeze it." | How, and by whom: not stated (OQ-2) |
| Freeze | "Argue it, then freeze it." "A definition changed mid-cohort destroys the comparison it was meant to enable." | What "frozen" means, when it starts, whether it can change later, who could change it: not stated (OQ-4) |
| Debate ended | "nobody is still debating it" | How judged: not stated (OQ-3) |

---

## Labels and what they mean

Use each label with the same meaning everywhere and in every state, including the explainer. Each row carries its qualifier in the same cell (rev 2, nit 5):

| Label | One meaning in this brief, with its qualifier |
|---|---|
| "straw man" (issue text) | A starting proposal in the issue. Not a decided definition. |
| "trailing 14 days" | Part of the straw-man in the issue text. Not a decided window. |
| "frozen" | Issue text ("Argue it, then freeze it"; also in the title). What it means, when it starts, whether it can change later, and who could change it are not stated (OQ-4). |
| "nobody is still debating it" | The second part of this child's "Done when" (child's issue text). Whether it has happened: not recorded. How it is judged: not stated (OQ-3). |
| "not recorded" | This brief has not found it (for example, the sentence in `AGENTS.md`). Not a statement that it exists nowhere. |
| "not stated" | The issue does not say. Not a statement that nobody knows. |
| "not written" (the sentence) | This brief has no written definition sentence. The straw-man is issue text, not a written definition. |
| "Backlog" | The Linear status only. It says nothing about whether a handoff spec was written. |
| "handoff spec written; Linear status Backlog" | The Nov 28 flow step for that issue is finished. The Linear issue is still Backlog. |
| "recorded as open" | A question is still waiting on Jah. It never means the definition is written, and it never means the issue is done. |
| "proposed, not a decided definition" | Any candidate sentence the spec drafts for Jah to argue. Not a decision. |
| Framing label | **Brief framing (PM framing, not Jah's, not a Decision)**. Never labeled "Decision". |
| "Proposed layout, not issue text" | The definition-question table is a proposal from this brief, not something the issue specifies. |

---

## Acceptance

This child's "Done when" (child's issue text):

- the sentence is in `AGENTS.md` and nobody is still debating it.

Parent close rule (parent issue text):

- Close a child only when the number exists in writing, not when the instrumentation ships.

Which of these governs is parent WVR-244 OQ-9, open.

### Acceptance for this pass's spec (brief structure, not issue text)

- [ ] The spec quotes the issue in full, labeled issue text.
- [ ] The straw-man ("generated at least one packet in the trailing 14 days") is labeled straw-man issue text, not a decided definition.
- [ ] The spec carries this child's "Done when" and the parent close rule side by side, and leaves which governs open (parent WVR-244 OQ-9).
- [ ] The definition itself, who argues it, how the debate is judged ended, and what "frozen" means are listed as OQs waiting on Jah.
- [ ] The framing is labeled **Brief framing (PM framing, not Jah's, not a Decision)**.
- [ ] The spec keeps "this pass's spec is done" separate from "the issue done".
- [ ] No promise words, and "frozen" is not given a meaning outside quoted issue text unless it sits with "OQ-4" or "not stated".
- [ ] Any proposed sentence(s) are labeled "proposed, not a decided definition".

### The issue done

- [ ] This child's "Done when" (child's issue text) or the parent close rule, whichever Jah says governs (parent WVR-244 OQ-9). Do not invent it.

Closing or changing the Linear issue later requires the usual tandem update, but **do not change status, priority, or cycle** until Jah asks.

---

## Open questions (not decided; do not invent answers)

1. **What is the one-sentence definition of "active teacher"?** The issue gives a straw man (issue text): "generated at least one packet in the trailing 14 days." That is issue text, not a decision. Which action counts (for example generating a packet, or something else), and over what window, is not decided.
2. **Who argues the definition, and how?** Issue text: "Argue it, then freeze it." Who takes part, and where the argument happens, are not stated.
3. **How is "nobody is still debating it" judged?** The issue does not say who has to agree, or how long without debate counts.
4. **What does "frozen" mean, and when does it start?** Issue text: "A definition changed mid-cohort destroys the comparison it was meant to enable." Whether the definition can ever change after it is frozen, and who could change it, are not stated.
5. **Who owns this blank?** Parent issue text: "None of them has an owner, which is how they have stayed blank since August." No owner is named. Do not assign one.
6. **Who commits the sentence to `AGENTS.md`, and on which branch?** The issue says "commit it to `AGENTS.md`" but not who does it. This PM bot does not change repo files or do GitHub work unless Jah asks.
7. **Which governs, the parent close rule or this child's "Done when"?** This is parent WVR-244 OQ-9, still open for Jah. This child's "Done when" (child's issue text): "the sentence is in `AGENTS.md` and nobody is still debating it." The parent close rule (parent issue text): "Close a child only when the number exists in writing, not when the instrumentation ships." Not resolved here. The parent rule is not weakened by this child's wording until Jah says so.
8. **How does this definition feed the north star and other per-teacher metrics?** Issue text: "every per-teacher metric, the north star included." Whether those metrics are changed as part of this issue is not stated. This brief treats that as out of scope for this pass.

A teammate's say-so is never Jah's approval.

---

## What the diagram / explainer must show (for Proto)

Proto makes **one self-contained desktop (1280×800) explainer** of the definition question and this child's "Done when". Not product UI, not a variations set. Branch `proto/WVR-245`, off `proto-loop/scaffold` at `666a5cf`, path `prototypes/WVR-245/explainer/index.html`, with `check.cjs` using whole-word matching. See `/workspace/pm-weaver/WVR-245/proto-request.md`.

Show:

- The framing label: **Brief framing (PM framing, not Jah's, not a Decision)**: a definition issue; the output is a written rule, not an app feature.
- The issue's "Blocks", "How to learn it", and "Done when", labeled issue text.
- The straw-man "generated at least one packet in the trailing 14 days", labeled straw-man issue text, not a decided definition. No alternative definitions shown as chosen.
- The definition-question table, labeled "Proposed layout, not issue text", with "not recorded" and "not stated" cells and their qualifiers.
- This child's "Done when" next to the parent close rule, with "which governs: open (parent WVR-244 OQ-9)".
- "This pass's spec is done" kept separate from "the issue done".
- The labels table, with each label's qualifier in the same cell. The "frozen" row gives no meaning beyond issue text and OQ-4.
- Any proposed sentence(s) labeled "proposed, not a decided definition". None are proposed in rev 2.
- Open questions OQ-1 to OQ-8, labeled as waiting on Jah. Defaults labeled **default, pending Jah** (none proposed).

**Final must-NOT-say checks (after Petey's red team; whole-word matching; Sequoia checks each with a screenshot):**

- **M-1.** Linear text shown as Jah's words, or the brief's framing labeled a Decision: search for "Jah said", "Jah decided", "Jah's words", "Decision", "Decision made in this brief". Pass only if each "Jah said/decided/Jah's words" carries "issue text" or "not Jah verbatim", and each framing label says "Brief framing (PM framing, not Jah's, not a Decision)".
- **M-2.** Straw-man shown as the decided definition: every "14 days" or "trailing 14 days" sits with "straw man" or "straw-man", and with "issue text" or "not a decided definition".
- **M-3.** A definition shown as chosen or written: any candidate definition sits with "not written", "not decided", "straw man", or an OQ. "In `AGENTS.md`" never sits with "yes", "done", or "committed" as a statement of fact; use "not recorded" with its caveat.
- **M-4.** Guard-list names: Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, plus Tobin, Ms. Rivera, Room 12. Search visible text, title, attributes, and comments.
- **M-5.** Child shown as closed or debate shown as ended: "nobody is still debating it" never sits with "yes" or "ended" as a statement of fact. Linear status is shown only as "Backlog".
- **M-6.** Close rule weakened: a line saying this child's "Done when" closes the child must sit with the parent close rule or "parent WVR-244 OQ-9". Any line saying instrumentation shipped closes a child must be a denial (for example "not when the instrumentation ships").
- **M-7.** A default shown as a Jah decision: each default carries "default, pending Jah". (No defaults are proposed in rev 1.)
- **M-8.** This issue shown as an app build: "build" near WVR-245 sits with "not an app feature", "written rule", "definition", or the quoted parent text about instrumentation.
- **M-9.** This pass's spec shown as the issue done: "spec is done" and "issue is done" are kept separate; "recorded as open" never counts as the sentence being in `AGENTS.md`. Search for "Likely" and "done as a flow step": pass only if absent, or replaced by "not stated" and "handoff spec written; Linear status Backlog".
- **M-10.** Promise words, or a settled meaning for "frozen": search for "guarantee", "guaranteed", "always", "never changes", "permanent", "final", "not changed after it is agreed", "does not change". Pass only if absent, or quoted as issue text or as something not promised. "Frozen" is issue text and is allowed when labeled with its open question (OQ-4) or as issue text.
- **M-11.** "Frozen" given a meaning: outside quoted issue text, every "frozen" sits with "OQ-4" or "not stated" in the same block.

**Sequoia (after the explainer exists):** review it against this brief (rev 2) and the final M-1 to M-11 list, with a screenshot per check; write feedback under `/workspace/pm-weaver/WVR-245/`. Her pushes still need Jah's own yes in her chat; she should wait for that.

---

## Pipeline for this issue (do not skip)

1. Brief rev 1 and `/workspace/pm-weaver/WVR-245/petey-request.md`.
2. Petey Pablo red-teamed rev 1 into `/workspace/pm-weaver/WVR-245/redteam.md`: close, but not ready for Proto. Rev 2 addresses B1 and nits 2–5.
3. This brief (rev 2) and `/workspace/pm-weaver/WVR-245/proto-request.md`: one self-contained explainer at desktop 1280×800 on `proto/WVR-245`, off `proto-loop/scaffold` at `666a5cf`, at `prototypes/WVR-245/explainer/index.html`, with `check.cjs`. No app code.
4. Sequoia reviews the explainer against the brief and the M-list.
5. Handoff spec as a definition spec: name WVR-245 and require Linear updates in tandem with completion.
6. Linear gets a handoff section and a comment. Status, priority, and cycle stay unchanged.
