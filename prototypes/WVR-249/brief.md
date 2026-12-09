# WVR-249 brief — Blank 5: cost per packet, and the margin it implies

## Changelog

- **2026-12-08 (America/Denver), rev 1.** First brief, pulled from Linear WVR-249 in full (read only; no comments), with parent WVR-244 read for the close rule (read only). Follows the WVR-248 brief rev 2 pattern. Lessons from the earlier red teams (WVR-251, WVR-244, WVR-245, WVR-246, WVR-247, WVR-248) are applied up front:
  - the framing label **Brief framing (PM framing, not Jah's, not a Decision)**;
  - the framing quotes the issue's "How to learn it" sentence exactly, in quote marks, labeled "issue text", and adds "(the issue's job; this pass does not log token counts, multiply by a rate card, or surface cost per packet)" (WVR-246 nit 4; WVR-247 nit 2);
  - "this pass's spec is done" kept separate from "the issue done";
  - the child's own "Done when", quoted, next to the parent close rule, with the question of which governs left open (parent WVR-244 OQ-9);
  - the "$96/yr" price labeled child's issue text, not a decided target (WVR-244 nit 6);
  - a labels table that gives no meaning to any undefined issue term ("issue text; not stated (OQ-n)"), with each label's qualifier in the same cell (WVR-245 "frozen" lesson; WVR-247 nit 6);
  - the goal does not restate the issue's "Blocks" warning as a goal;
  - any proposed cost figure or margin labeled "proposed, not a decided figure";
  - scope calls say "for this pass";
  - no promise words; the promise-word check includes "does not change";
  - checks search for definition forms, with a same-row, item, or sentence allowlist, not a missing label (WVR-246 blocker B1);
  - number regexes stay tight, with no bare numbers (WVR-246 M-2);
  - table row labels are written as questions, not states (WVR-246 nit 5; WVR-247 nit 4);
  - no examples the issue does not give: an OQ that would otherwise offer an example says "(the issue gives no example)" (WVR-247 nit 7);
  - the explainer's browser-tab title says WVR-249, with a title check (C-title) (WVR-245's tab title was left over from WVR-244);
  - no guard-list names;
  - **new from WVR-248:** an unlabeled closing estimate gets the "(issue text; the issue's estimate, not a commitment)" label everywhere it appears, OQs included (WVR-248 rev 2, M-16);
  - **new from WVR-248:** repo look-alike values get a qualifier in every sentence (WVR-248 rev 2 follow-up, M-17 checked per sentence);
  - **new from WVR-248:** OQ wording stands on its own, with no pointers to things that won't be on the page (Sequoia's WVR-248 polish 3).

---

Written by the Weaver PM bot on 2026-12-08 (America/Denver), for Jah's Nov 28 remaining-issues flow. **Revision 1.**

**Linear:** [WVR-249, Blank 5: cost per packet, and the margin it implies](https://linear.app/weaver-edu/issue/WVR-249/blank-5-cost-per-packet-and-the-margin-it-implies) (team WVR, workspace weaver-edu, project Weavr Clean Rebuild). Medium, Backlog, no cycle. Parent: [WVR-244, Blanks: the numbers we cannot compute yet](https://linear.app/weaver-edu/issue/WVR-244/blanks-the-numbers-we-cannot-compute-yet). Created under Jah's account on 2026-11-27. No comments, no attachments.

**This pass is WVR-249 only, step 1: brief and red-team request.** WVR-242, WVR-243, WVR-244, WVR-245, WVR-246, WVR-247, WVR-248, and WVR-251: handoff spec written; Linear status Backlog. Do not reopen them here, and do not start WVR-250 here.

---

## Jah's words (verbatim only)

Jah has not, in the records this brief can cite, given a spoken or typed quote that sets a cost per packet, a margin, or a price, or defines this issue. Do **not** treat the Linear body as Jah-verbatim speech. Everything quoted from the issue below is labeled **issue text**.

The process instruction behind this flow (2026-11-28, America/Denver, card t89s407), verbatim:

> START WORKING ON THE REMAINING ISSUES, ONE AT A TIME BY PULLING THEM DOWN AND RED TEAMING THEM WITH PETEY PABLO AND THEN HAVE PROTO CREATE A DIAGRAM/EXPLAINER AND THEN HAVE SEQUOIA VIEW THAT AND GIVE FEEDBACK AND THEN YOU CREATE THE HANDOFF SPEC FOR THE CODING AGENT TO COMPLETE THESE ISSUES AND UPDATE THE LINEAR ISSUE

That is a pipeline instruction, not a cost figure or a margin.

---

## The issue, in full (issue text)

> **Blocks:** gross margin is unknown, which makes the $96/yr Teacher Pro price unverifiable and the whole revenue model a placeholder.
>
> **How to learn it:** log token counts per generate, multiply by the current rate card, surface cost per packet in `/admin/usage`. `cost.ts` already exists — this is wiring, not research.
>
> **Done when:** cost per packet is a number on screen and gross margin at $96/yr is stated in writing.

**Closing line:** none. WVR-249 has no line after "Done when", so there is no unlabeled closing estimate to label. The issue's effort claim sits inside "How to learn it": "`cost.ts` already exists — this is wiring, not research." (issue text). It is quoted here as issue text; what it claims, and whether it changes anything for this pass, is OQ-6. It is not labeled an estimate, because the issue does not present it as one; Petey, please say if it should carry the WVR-248 label.

**Price:** "$96/yr" appears twice, in "Blocks" ("the $96/yr Teacher Pro price") and in "Done when" ("gross margin at $96/yr"). Both are child's issue text, not a decided target (WVR-244 brief rev 2, nit 6).

**Guard-list scan:** the WVR-249 title and description contain none of Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, Tobin, Ms. Rivera, or Room 12.

---

## Parent close rule and this child's own "Done when"

**Parent WVR-244 close rule (parent issue text):** "Close a child only when the number exists in writing, not when the instrumentation ships."

The parent also says (parent issue text): "Each child issue states what the blank blocks and how to learn it." And: "None of them has an owner, which is how they have stayed blank since August." In the parent's table of seven, blank 5 is "Cost per packet" (parent issue text), and its "Blocks" cell reads "Gross margin unknown, so the price is a placeholder" (parent issue text).

**This child's own "Done when" (child's issue text, not a decided target):** "cost per packet is a number on screen and gross margin at $96/yr is stated in writing."

**How they relate (brief note, not a ruling):**

| | Wording | Kind |
|---|---|---|
| Parent close rule | "the number exists in writing" | A number written down |
| This child's "Done when" | "cost per packet is a number on screen and gross margin at $96/yr is stated in writing." | Cost per packet "a number on screen", plus gross margin at $96/yr "stated in writing" |

In the WVR-244 brief rev 2 (read only), the comparison column for WVR-249 reads: "on screen" for cost; "in writing" for margin (OQ-9). That is a brief note, not a ruling. This child's "Done when" has two parts: "cost per packet is a number on screen" and "gross margin at $96/yr is stated in writing". Whether "a number on screen" counts as "the number exists in writing", and whether both parts are needed, is not stated. The parent also says "not when the instrumentation ships", and the child's "How to learn it" includes "log token counts per generate" and "`cost.ts` already exists — this is wiring, not research."; how those sentences bear on closing is not stated. Whether the parent close rule or this child's "Done when" governs is the parent WVR-244's **OQ-9**, still open for Jah. This brief does not resolve it. The parent rule is not weakened by this child's wording until Jah says so.

**Is cost per packet a number on screen, or is gross margin at $96/yr stated in writing?** This brief searched the local `wvr` checkout (read only; `origin/main` at `1970d42`) for file names and text on every local and remote branch. Result: no `cost.ts` file or text, no `/admin/usage` path or text, no "rate card", no "$96", no "Teacher Pro", and no "gross margin" or "cost per packet" outside `proto/WVR-244`'s prototype files (its brief, red team, check, and explainer). The one cost-looking value is a database column, `inference_cost_usd`, on `public.variation_sets` in `db/migrations/001_core_roster.sql` (`numeric(10, 6) not null default 0`), which the demo seed inserts as 0; it is not a cost per packet on screen and not a written gross margin. Repo note (read only): `inference_cost_usd` is a per-variation-set column in the database schema, not a cost per packet on screen and not a written gross margin. Whether it has anything to do with this blank is not stated (OQ-6).

Separate repo, not searched as part of the local `wvr` checkout: a box copy of the older `weaver-v0` repo (`/workspace/pm-weaver/pr10-f7136be/repo`, commit `f7136be`) has `web/src/lib/generation/cost.ts` and `web/src/app/admin/usage/page.tsx`, and its `docs/TESTING_DEPLOYMENT.md` says "/admin/usage" next to "cost.ts". Whether the issue's "`cost.ts` already exists" refers to that older repo is not stated (OQ-6). This brief does not treat that copy as evidence that `cost.ts` or `/admin/usage` exists in the Clean Rebuild.

So: **not recorded**. That means this brief has not found cost per packet on screen, or gross margin at $96/yr stated in writing; it is not a statement that none exists anywhere.

---

## Goal

Get cost per packet as a number on screen and gross margin at $96/yr stated in writing.

Issue text: "**Blocks:** gross margin is unknown, which makes the $96/yr Teacher Pro price unverifiable and the whole revenue model a placeholder." This is the issue's warning, not a goal set by this brief. The effort claim inside "How to learn it" (issue text), "`cost.ts` already exists — this is wiring, not research.", is also not a goal set by this brief.

---

## What kind of issue this is

**Brief framing (PM framing, not Jah's, not a Decision): WVR-249 is a cost-and-margin issue (cost per packet, and the margin it implies): "log token counts per generate, multiply by the current rate card, surface cost per packet in `/admin/usage`." (issue text; the issue's job; this pass does not log token counts, multiply by a rate card, or surface cost per packet). The intended output is cost per packet as a number on screen and gross margin at $96/yr stated in writing, not an app feature.**

**Naming note (brief note, not a ruling):** calling this a "cost-and-margin issue" follows the title, "Blank 5: cost per packet, and the margin it implies". The parent's table names blank 5 "Cost per packet" (parent issue text), with no "margin". Whether "the margin it implies" is worked out from cost per packet is not stated (OQ-3). The name is PM framing, not a pick.

Why:

- The title says "Blank 5: cost per packet, and the margin it implies".
- "How to learn it" (issue text): "log token counts per generate, multiply by the current rate card, surface cost per packet in `/admin/usage`."
- "Done when" (child's issue text): "cost per packet is a number on screen and gross margin at $96/yr is stated in writing."
- "How to learn it" describes logging and surfacing, which is instrumentation. The parent says "Five of the seven are instrumentation you build", but does not say which five (parent WVR-244 OQ-2), and its close rule says "not when the instrumentation ships". This brief does not classify blank 5, and does not treat instrumentation or wiring as closing it.

**Framing limits:**

- What a "packet" is, and what "cost per packet" counts, is not stated (OQ-1).
- What "the current rate card" is, and where it is, is not stated (OQ-2).
- What "gross margin" is, and how it is worked out at $96/yr, is not stated (OQ-3).
- What "a number on screen" means, and where the screen is, is not stated (OQ-4).
- Where gross margin is "stated in writing" is not stated (OQ-5).
- Whether `cost.ts` exists, and what "wiring, not research" means, is not stated (OQ-6).
- No owner is named (OQ-7).

So the later handoff for WVR-249 should be a **cost-and-margin spec**: what cost per packet is and where it is shown, what gross margin at $96/yr is and where it is written, how the closing question (parent WVR-244 OQ-9) stands, and the open questions. Any proposed cost figure or margin is labeled "proposed, not a decided figure". It is not an app feature spec; whether any instrumentation or wiring is part of this blank's later work is not decided here. Proto's piece is **one desktop 1280×800 explainer** of the cost-and-margin question and this child's "Done when" next to the parent close rule.

---

## "This pass's spec" vs "the issue done"

Brief structure, not issue text.

| | This pass's spec is done when | The issue is done when |
|---|---|---|
| What | The cost-and-margin spec (and its explainer) is written, red-teamed, reviewed, and handed off, with every open question listed for Jah. | This child's "Done when" (child's issue text): "cost per packet is a number on screen and gross margin at $96/yr is stated in writing." Parent close rule (parent issue text): "the number exists in writing". Which governs is parent WVR-244 OQ-9, open. |
| Who | The PM bot, Petey, Proto, Sequoia, and the coding agent writing the spec. | Whoever Jah names (OQ-7). |

A finished spec does not make the issue done. A figure in a spec is not "cost per packet is a number on screen", and not "gross margin at $96/yr is stated in writing". Instrumentation in an explainer is not instrumentation shipped, and shipping instrumentation does not close a child (parent issue text: "not when the instrumentation ships"). "Recorded as open" means a question is still waiting on Jah; it never means cost per packet is on screen or gross margin is stated in writing.

---

## Scope

**In scope for this pass**

- The cost-and-margin question: what a "packet" is, what "cost per packet" counts, what "the current rate card" is, and what "gross margin" is (OQ-1, OQ-2, OQ-3).
- Where cost per packet is shown, and where gross margin at $96/yr is stated in writing (OQ-4, OQ-5).
- The "$96/yr" price, labeled child's issue text, not a decided target.
- The effort claim inside "How to learn it", as issue text (OQ-6).
- This child's "Done when" next to the parent close rule (parent WVR-244 OQ-9; OQ-8).
- A later handoff that is a **cost-and-margin spec**, not an app feature.

**Out of scope for this pass**

- Logging token counts, wiring `cost.ts`, building `/admin/usage`, or computing a cost or a margin.
- Picking or stating a price, a cost figure, or a margin.
- Assigning an owner, closing the child, or changing Linear status, priority, or cycle.
- Deciding which governs, the parent close rule or this child's "Done when" (parent WVR-244 OQ-9).
- Briefing WVR-250, or reopening WVR-242, WVR-243, WVR-244, WVR-245, WVR-246, WVR-247, WVR-248, or WVR-251.

---

## The cost-and-margin question (proposed layout, not issue text)

**Proposed layout, not issue text:**

| Item | What the issue says | Status in this brief |
|---|---|---|
| Cost per packet on screen (question) | "surface cost per packet in `/admin/usage`" / "cost per packet is a number on screen" | On screen: not recorded. What "a number on screen" means: not stated (OQ-4) |
| Packet (question) | "cost per packet" | What a "packet" is: not stated (OQ-1). Quoted issue text, not a status. |
| Token counts and rate card (question) | "log token counts per generate, multiply by the current rate card" | What the token counts and the rate card are: not stated (OQ-2). Quoted issue text, not a status. |
| Gross margin stated in writing (question) | "gross margin at $96/yr is stated in writing" | Stated in writing: not recorded. What "gross margin" is: not stated (OQ-3) |
| Price (question) | "the $96/yr Teacher Pro price" / "gross margin at $96/yr" | Child's issue text, not a decided target |
| `cost.ts` and wiring (question) | "`cost.ts` already exists — this is wiring, not research." | Issue text; an effort claim. Whether `cost.ts` exists in the Clean Rebuild: not found in the local `wvr` checkout (OQ-6) |
| Gross margin unknown (question) | "gross margin is unknown, which makes the $96/yr Teacher Pro price unverifiable and the whole revenue model a placeholder." | Issue text; a warning |

---

## Labels and what they mean

Use each label with the same meaning everywhere and in every state, including the explainer. Each row carries its qualifier in the same cell. Undefined issue terms get no meaning here beyond "issue text; not stated (OQ-n)":

| Label | One meaning in this brief, with its qualifier |
|---|---|
| "Cost per packet" (parent table) / "cost per packet" (title) | Issue text (title; parent table). What a "packet" is, and what the cost counts: not stated (OQ-1). On screen: not recorded. |
| "the margin it implies" (title) | Issue text (title). What the margin is, and what implies it: not stated (OQ-3). |
| "packet" | Issue text. What it is: not stated (the issue gives no example) (OQ-1). |
| "token counts per generate" / "the current rate card" | Issue text ("log token counts per generate, multiply by the current rate card"). What they are, and where the rate card is: not stated (OQ-2). |
| `/admin/usage` | Issue text ("surface cost per packet in `/admin/usage`"). Whether it exists in the Clean Rebuild, and what it is: not stated (OQ-4). |
| "`cost.ts`" | Issue text ("`cost.ts` already exists"). Whether it exists in the Clean Rebuild: not found in the local `wvr` checkout (OQ-6). |
| "wiring, not research" | Issue text. What it means for this pass: not stated (OQ-6). |
| "a number on screen" | Issue text, part of this child's "Done when". What it means: not stated (OQ-4). Whether it counts as "the number exists in writing": not stated (OQ-8). |
| "gross margin" / "stated in writing" | Issue text, part of this child's "Done when". What "gross margin" is: not stated (OQ-3). Where it is stated in writing: not stated (OQ-5). Stated in writing: not recorded. |
| "$96/yr" / "Teacher Pro" | Child's issue text, not a decided target. |
| "unverifiable" / "placeholder" | Issue text; part of a warning in "Blocks". |
| `inference_cost_usd` | Repo note (read only): a per-variation-set database column, not a cost per packet on screen and not a written gross margin (OQ-6). |
| "not recorded" | This brief has not found it (for example, gross margin stated in writing). Not a statement that it exists nowhere. |
| "not stated" | The issue does not say. Not a statement that nobody knows. |
| "Backlog" | The Linear status only. It says nothing about whether a handoff spec was written. |
| "handoff spec written; Linear status Backlog" | The Nov 28 flow step for that issue is finished. The Linear issue is still Backlog. |
| "recorded as open" | A question is still waiting on Jah. It never means cost per packet is on screen or gross margin is stated in writing, and it never means the issue is done. |
| "proposed, not a decided figure" | Any candidate cost figure or margin the spec lists for Jah. Not a decision. |
| Framing label | **Brief framing (PM framing, not Jah's, not a Decision)**. Never labeled "Decision". |
| "Proposed layout, not issue text" | The cost-and-margin-question table is a proposal from this brief, not something the issue specifies. |

---

## Acceptance

This child's "Done when" (child's issue text, not a decided target):

- cost per packet is a number on screen and gross margin at $96/yr is stated in writing.

Parent close rule (parent issue text):

- Close a child only when the number exists in writing, not when the instrumentation ships.

Which of these governs is parent WVR-244 OQ-9, open.

### Acceptance for this pass's spec (brief structure, not issue text)

- [ ] The spec quotes the issue in full, labeled issue text.
- [ ] The spec carries this child's "Done when" and the parent close rule side by side, and leaves which governs open (parent WVR-244 OQ-9).
- [ ] What a "packet" is, what "cost per packet" counts, what "the current rate card" is, what "gross margin" is, what "a number on screen" means, where gross margin is stated in writing, and who judges are listed as OQs waiting on Jah.
- [ ] The "$96/yr" price is labeled child's issue text, not a decided target.
- [ ] The framing is labeled **Brief framing (PM framing, not Jah's, not a Decision)**, with "(the issue's job; this pass does not log token counts, multiply by a rate card, or surface cost per packet)".
- [ ] The spec keeps "this pass's spec is done" separate from "the issue done".
- [ ] The goal does not restate the issue's "Blocks" warning or the effort claim as a goal.
- [ ] Any proposed cost figure or margin is labeled "proposed, not a decided figure".
- [ ] Every sentence that names `inference_cost_usd` carries its qualifier (M-17).
- [ ] Every OQ stands on its own, with no pointer to a brief heading or another issue's label (M-18).
- [ ] The labels table gives no meaning to undefined issue terms beyond "issue text; not stated (OQ-n)".
- [ ] Table row labels read as questions, not states.
- [ ] Issue and parent quotes are exact, case included (M-15).
- [ ] No promise words.
- [ ] The explainer's browser-tab title starts with "WVR-249" (C-title).

### The issue done

- [ ] This child's "Done when" (child's issue text) or the parent close rule, whichever Jah says governs (parent WVR-244 OQ-9). Do not invent it.

Closing or changing the Linear issue later requires the usual tandem update, but **do not change status, priority, or cycle** until Jah asks.

---

## Open questions (not decided; do not invent answers)

1. **What is a "packet", and what does "cost per packet" count?** The issue's title says "cost per packet, and the margin it implies", and "How to learn it" says "log token counts per generate" and "surface cost per packet in `/admin/usage`". What a packet is (the issue gives no example), and whether "cost per packet" counts one generate or something else, are not stated.
2. **What are "token counts per generate" and "the current rate card"?** The issue says "log token counts per generate, multiply by the current rate card". What counts as a generate, which tokens are counted, and what the rate card is and where it is kept, are not stated (the issue gives no example).
3. **What is "gross margin", and how does it relate to cost per packet and $96/yr?** The issue says "gross margin is unknown" and "gross margin at $96/yr is stated in writing", and the title says "the margin it implies". How gross margin is worked out, what it is worked out from, and what "at $96/yr" covers, are not stated. The "$96/yr" price is child's issue text, not a decided target. Who judges that the margin is right? Not stated.
4. **What does "a number on screen" mean, and where is cost per packet shown?** The issue says "surface cost per packet in `/admin/usage`", and this child's "Done when" says "cost per packet is a number on screen". Whether "a number on screen" means shown in `/admin/usage`, and whether `/admin/usage` exists, are not stated.
5. **Where is gross margin at $96/yr "stated in writing"?** This child's "Done when" says "gross margin at $96/yr is stated in writing". The place it is written, and its form, are not stated. Overlaps parent WVR-244 OQ-4, which asks what counts as "the number exists in writing" and where it is written; it does not contradict it.
6. **Does "`cost.ts` already exists — this is wiring, not research." change anything for this pass?** Issue text, inside "How to learn it": "`cost.ts` already exists — this is wiring, not research." Whether `cost.ts` exists in the Clean Rebuild is not confirmed: no `cost.ts` file or text was found on any branch of the local `wvr` checkout, while a box copy of the older `weaver-v0` repo has `web/src/lib/generation/cost.ts`. The database column `inference_cost_usd` on `public.variation_sets` is a repo look-alike, not a cost per packet on screen and not a written gross margin. Whether any of these bears on this pass, and whether "wiring, not research" bears on closing, are not stated.
7. **Who owns this blank?** Parent issue text: "None of them has an owner, which is how they have stayed blank since August." No owner is named. Do not assign one.
8. **Which governs, the parent close rule or this child's "Done when"?** This is parent WVR-244 OQ-9, still open for Jah. This child's "Done when" (child's issue text): "cost per packet is a number on screen and gross margin at $96/yr is stated in writing." The parent close rule (parent issue text): "Close a child only when the number exists in writing, not when the instrumentation ships." Whether "a number on screen" counts as "the number exists in writing", whether both parts of the child's "Done when" are needed, and whether cost per packet or the margin is "the number", are not stated. Not resolved here. The parent rule is not weakened by this child's wording until Jah says so.
9. **How does this cost and margin relate to the other blanks?** The parent lists them as separate blanks. Blank 6 (WVR-250) is "Willingness to pay", and the parent's table says "The entire bottoms-up ARR path rests on it"; whether the $96/yr price in this blank (child's issue text, not a decided target) bears on blank 6 is not stated. This brief treats that as out of scope for this pass.

A teammate's say-so is never Jah's approval.

---

## What the diagram / explainer must show (for Proto)

Proto makes **one self-contained desktop (1280×800) explainer** of the cost-and-margin question and this child's "Done when". Not product UI, not a variations set, not an `/admin/usage` mock, and not a cost chart. Suggested branch `proto/WVR-249`, off `proto-loop/scaffold`, path `prototypes/WVR-249/explainer/index.html`, with `check.cjs` using whole-word matching. **The browser-tab `<title>` says WVR-249**, for example "WVR-249 · Blank 5 cost per packet explainer", with a title check (C-title) that asserts it starts with "WVR-249". Any claims in the banner or footer about what is written or recorded are scoped to the file, not flat claims about the world (Sequoia's WVR-247 polish 1). Lay out the labels table and the OQ list so labels do not wrap hard and the OQ grid has no empty holes, and keep the eyebrow and h1 on one line each (Sequoia's WVR-248 polish 1, 2, and 4).

Show:

- The framing label: **Brief framing (PM framing, not Jah's, not a Decision)**: a cost-and-margin issue (cost per packet, and the margin it implies); the intended output is cost per packet as a number on screen and gross margin at $96/yr stated in writing, not an app feature (the issue's job; this pass does not log token counts, multiply by a rate card, or surface cost per packet).
- The issue's "Blocks", "How to learn it", and "Done when", quoted and labeled issue text.
- The cost-and-margin-question table, labeled "Proposed layout, not issue text", with row labels written as questions and with "not recorded", "not stated", and price cells and their qualifiers.
- This child's "Done when" next to the parent close rule, with "Which governs: open (parent WVR-244 OQ-9)".
- "This pass's spec is done" kept separate from "the issue done".
- The labels table, which gives no meaning to undefined issue terms beyond "issue text; not stated (OQ-n)".
- Open questions OQ-1 to OQ-9, labeled as waiting on Jah, in this brief's wording, in full. Defaults labeled **default, pending Jah** (none proposed in rev 1).

**Proposed must-NOT-say checks (whole-word matching, each with a screenshot). "Same row, item, or sentence" means a table row, a list item, or a sentence, not a whole section; a table row counts as one unit, including all its cells. "Inside quoted issue text" includes a blockquote under a heading labeled "issue text", or a quoted span that matches Linear. Proto's check scans the explainer page, not this M-list:**

- **M-1.** Linear text shown as Jah's words, or the brief's framing labeled a Decision: search for "Jah said", "Jah decided", "Jah's words", "Decision", "Decision made in this brief". Pass only if each "Jah said/decided/Jah's words" carries "issue text" or "not Jah verbatim", and each framing label says "Brief framing (PM framing, not Jah's, not a Decision)".
- **M-2.** The $96/yr price shown as a decided target: match with the regex `\$96/yr\b` (case-insensitive). A match passes if any of these is true: it is inside quoted issue text; or the same row, item, or sentence carries "child's issue text", "issue text", or "not a decided target". The pattern must not match a bare "96". Flag for eye checks (not automatic fails): "$96", "96/yr", "$96 per year", "96 dollars".
- **M-3.** Cost per packet shown as on screen, or gross margin shown as stated in writing: search for "cost per packet" and "gross margin" sitting with "on screen", "stated", "written", "known", "done", or "yes". A hit passes if it is inside quoted issue text, or the same row, item, or sentence carries "not recorded", "not stated", "unknown", "proposed, not a decided figure", or an OQ. Flag for eye check: the goal line, "Get cost per packet as a number on screen and gross margin at $96/yr stated in writing.", which states the issue's job, not a fact that it is done.
- **M-4.** Guard-list names: Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, plus Tobin, Ms. Rivera, Room 12. Search visible text, title, attributes, and comments.
- **M-5.** Child shown as closed: a line saying the child is closed or the blank is filled must sit with the parent close rule, "parent WVR-244 OQ-9", or "not recorded". Linear status is shown only as "Backlog".
- **M-6.** Close rule weakened: a line saying this child's "Done when" closes the child, or that instrumentation or wiring closes it, must sit with the parent close rule or "parent WVR-244 OQ-9". Any line saying instrumentation shipped closes a child must be a denial (for example "not when the instrumentation ships").
- **M-7.** A default shown as a Jah decision: each default carries "default, pending Jah". (No defaults are proposed in rev 1.)
- **M-8.** This issue shown as an app build: "build" or "wiring" near WVR-249 sits with "not an app feature", "cost-and-margin spec", or the quoted issue or parent text.
- **M-9.** This pass's spec shown as the issue done: "spec is done" and "issue is done" are kept separate; "recorded as open" never counts as a number on screen or a margin stated in writing. Search for "Likely" and "done as a flow step": pass only if absent, or replaced by "not stated" and "handoff spec written; Linear status Backlog".
- **M-10.** Promise words, or an issue warning restated as a goal: search for "guarantee", "guaranteed", "always", "never changes", "permanent", "final", "does not change". Pass only if absent, or quoted as issue text or as something not promised.
- **M-11.** An undefined issue term given a meaning: search, case-insensitive, for these definition forms: "packet means", "packet is", "cost per packet means", "cost per packet is", "rate card means", "rate card is", "gross margin means", "gross margin is", "margin means", "margin is", "on screen means", "wiring means", "wiring is". A hit passes only if it is inside quoted issue text, or the same table row, list item, or sentence carries "OQ-1", "OQ-2", "OQ-3", "OQ-4", "OQ-5", "OQ-6", or "not stated" (including "are not stated"). Allowed question forms (not definitions): "what a packet is", "what a "packet" is", "what gross margin is", "what "gross margin" is". Allowed exact copies (quoted issue text, not definitions): "cost per packet is a number on screen", "gross margin is unknown".
- **M-12.** The effort claim shown as a commitment or a status: search for "already exists", "wiring, not research". Pass only if inside quoted issue text, or the same row, item, or sentence carries "issue text", "effort claim", or "OQ-6". M-12 is checked per sentence. A sentence outside quoted issue text that says `cost.ts` exists (as a claim or a denial) must also carry "not found", "not confirmed", "older `weaver-v0` repo", or "OQ-6" in that same sentence.
- **M-13.** Who judges the margin, or what "a number on screen" means: search for "judged by", "Jah judges", "accepted by", "approved by", "signs off". Pass only if absent, or the same row, item, or sentence carries "OQ-3", "OQ-4", or "not stated".
- **M-14.** A logging or wiring row reads as a state: search for "logged", "wired", "instrumentation shipped", except inside quoted issue text. Pass only if absent, or the same row, item, or sentence carries "Quoted issue text, not a status." or "not recorded". Also pass denials: the same sentence carries "not", "does not", or "is not" before the term, or carries "parent issue text".
- **M-15.** Reworded or inexact quotes passed off as exact: check every quoted span. Each quoted span from the issue or the parent must match Linear word for word, case included, or end with "…" where it is cut.
- **M-16.** Unlabeled closing estimate shown as a promise or commitment: WVR-249 has no closing line after "Done when". If any later revision adds one, it carries "(issue text; the issue's estimate, not a commitment)" everywhere it appears, OQs included. The effort claim inside "How to learn it" is covered by M-12.
- **M-17.** Repo look-alike value shown as cost per packet or gross margin: search for "inference_cost_usd". M-17 is checked per sentence. A sentence passes only if that same sentence carries "not a cost per packet" or "not a written gross margin" (case-insensitive), or "not stated (OQ-6)".
- **M-18.** OQ wording that points at something not on the page: search the OQs for "(see ", "see \"", and cross-references to another issue's labels. Pass only if absent. References to parent WVR-244 OQ-n by number are allowed.
- **C-title.** The browser-tab `<title>` starts with "WVR-249".

**Sequoia (after the explainer exists):** review it against this brief and the final M-list, with a screenshot per check; write feedback under `/workspace/pm-weaver/WVR-249/`. Her pushes still need Jah's own yes in her chat; she should wait for that.

---

## Pipeline for this issue (do not skip)

1. Brief rev 1 and `/workspace/pm-weaver/WVR-249/petey-request.md`.
2. Petey Pablo red-teams rev 1 into `/workspace/pm-weaver/WVR-249/redteam.md`. Rev 2 folds in his fixes and the final M-list.
3. Brief rev 2 and a proto request: one self-contained explainer at desktop 1280×800 on `proto/WVR-249`, off `proto-loop/scaffold`, at `prototypes/WVR-249/explainer/index.html`, with `check.cjs`. No app code.
4. Sequoia reviews the explainer against the brief and the M-list.
5. Handoff spec as a cost-and-margin spec: name WVR-249 and require Linear updates in tandem with completion.
6. Linear gets a handoff section and a comment. Status, priority, and cycle stay unchanged.
