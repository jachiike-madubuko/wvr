# WVR-247 brief — Blank 3: seasonality — count planning-active weeks, not calendar weeks

## Changelog

- **2026-12-08 (America/Denver), rev 2.** After Petey's red team (`redteam.md`): close, with no blockers in the brief; two check-list fixes (M-2, M-12) for the proto request. Each red-team item and its fix:

  | Red-team item | Fix in rev 2 |
  |---|---|
  | **Nit 2.** The framing reworded the issue's "Count planning-active weeks, not calendar weeks" by swapping "not" for "rather than", and dropped the ledger's reason. | The framing now quotes the three "How to learn it" sentences exactly, in quote marks, labeled "issue text", including "so a later reader cannot mistake it for a fudge" (changelog line and framing section). |
  | **Nit 3.** "Denominator-rule issue" leans toward the denominator rule over the parent's "Seasonality adjustment". | A note after the framing says so: the parent's table names blank 3 "Seasonality adjustment" (parent issue text), and whether the denominator rule and the adjustment are the same thing is OQ-2. |
  | **Nit 4.** The term-calendar row's extra sentence (Petey's nit 4 quotes it) is unclear and can read as a state. | Replaced with "Quoted issue text, not a status." |
  | **Nit 5.** OQ-3 quoted the ledger sentence starting with a lower-case "w", and did not ask who keeps the ledger. | OQ-3 now quotes "Write the adjustment into the ledger" exactly, and adds "Who keeps the ledger, and whether a ledger exists? Not stated." |
  | **Filing-note gap.** Neither the brief nor OQ-6 said the note's "now" is the filing date. | The filing-note labels row and OQ-6 now say: "The note's "now" is the filing date, 27 November." |
  | **Nit 6.** Labels-table glosses: "Not further defined in the issue" (calendar weeks; calendar artifact / fudge) and "naming times a read can mislead" (late October, winter break, half-term). | Glosses removed. Each of those rows now says "Issue text. What it means: not stated (OQ-n)." |
  | **Nit 7.** The OQ-1 example ("whether the week falls in a partner's term or break") leaned toward "planning-active = in term". | Example removed: now "(the issue gives no example)". |
  | **Nit 8.** Labels that change with state, including nit 4's row sentence. | Covered by nit 4's fix. Each labels row carries its qualifier in the same cell, so each label has one meaning in every state. |
  | **M-list.** M-2 and M-12 fixed; M-3 and M-11 made exact; M-13 gets an eye-check flag; M-14 and M-15 added. | Final M-1 to M-15 in the explainer section. |

- **2026-12-08 (America/Denver), rev 1.** First brief, pulled from Linear WVR-247 in full (read only), with parent WVR-244 read for the close rule and WVR-246 brief rev 2 used as the pattern. Lessons from the earlier red teams (WVR-251, WVR-244, WVR-245, WVR-246) are applied up front:
  - the framing label **Brief framing (PM framing, not Jah's, not a Decision)**;
  - the framing adds "(the issue's job; this pass does not write the denominator rule or store the term calendar)" (WVR-246 nit 4);
  - "this pass's spec is done" kept separate from "the issue done";
  - the child's own "Done when", quoted, next to the parent close rule, with the question of which governs left open (parent WVR-244 OQ-9);
  - a labels table that gives no meaning to any undefined issue term ("issue text; not stated (OQ-n)"), with each label's qualifier in the same cell (WVR-245 "frozen" lesson);
  - the goal does not restate the issue's warnings ("You would kill a working product on a calendar artifact.") as goals;
  - any proposed rule or adjustment labeled "proposed, not a decided rule";
  - scope calls say "for this pass";
  - no promise words; the promise-word check includes "does not change";
  - checks search for definition forms, with a same-row, item, or sentence allowlist, not a missing label (WVR-246 blocker B1);
  - number regexes stay tight, with no bare numbers (WVR-246 M-2);
  - calendar words sit with an OQ (WVR-246 M-12);
  - "who judges" is an OQ (WVR-246 OQ-3);
  - table row labels are written as questions, not states (WVR-246 nit 5).

  Framing in this brief (PM framing, not Jah's, not a Decision): WVR-247 is a **denominator-rule issue (seasonality)**: "record each design partner's term dates and breaks. Count planning-active weeks, not calendar weeks. Write the adjustment into the ledger so a later reader cannot mistake it for a fudge." (issue text; the issue's job; this pass does not write the denominator rule or store the term calendar). The intended output is a written denominator rule and a term calendar stored per partner, not an app feature.

---

Written by the Weaver PM bot on 2026-12-08 (America/Denver), for Jah's Nov 28 remaining-issues flow. **Revision 2.**

**Linear:** [WVR-247, Blank 3: seasonality — count planning-active weeks, not calendar weeks](https://linear.app/weaver-edu/issue/WVR-247/blank-3-seasonality-count-planning-active-weeks-not-calendar-weeks) (team WVR, workspace weaver-edu, project Weavr Clean Rebuild). High, Backlog, no cycle. Parent: [WVR-244, Blanks: the numbers we cannot compute yet](https://linear.app/weaver-edu/issue/WVR-244/blanks-the-numbers-we-cannot-compute-yet). Filed under Jah's account on 2026-11-27. No comments, no attachments.

**This pass is WVR-247 only, step 1: brief and red-team request.** WVR-242, WVR-243, WVR-244, WVR-245, WVR-246, and WVR-251: handoff spec written; Linear status Backlog. Do not reopen them here, and do not start WVR-248 to WVR-250 here.

---

## Jah's words (verbatim only)

Jah has not, in the records this brief can cite, given a spoken or typed quote that sets the seasonality adjustment or defines this issue. Do **not** treat the Linear body as Jah-verbatim speech. Everything quoted from the issue below is labeled **issue text**.

The process instruction behind this flow (2026-11-28, America/Denver, card t89s407), verbatim:

> START WORKING ON THE REMAINING ISSUES, ONE AT A TIME BY PULLING THEM DOWN AND RED TEAMING THEM WITH PETEY PABLO AND THEN HAVE PROTO CREATE A DIAGRAM/EXPLAINER AND THEN HAVE SEQUOIA VIEW THAT AND GIVE FEEDBACK AND THEN YOU CREATE THE HANDOFF SPEC FOR THE CODING AGENT TO COMPLETE THESE ISSUES AND UPDATE THE LINEAR ISSUE

That is a pipeline instruction, not a seasonality adjustment.

---

## The issue, in full (issue text)

> **Blocks:** reading week-2 return honestly. A read taken in late October or over winter break shows churn that is really half-term. You would kill a working product on a calendar artifact.
>
> **How to learn it:** record each design partner's term dates and breaks. Count planning-active weeks, not calendar weeks. Write the adjustment into the ledger so a later reader cannot mistake it for a fudge.
>
> **Done when:** the denominator rule is written and the term calendar is stored per partner.
>
> Note: this issue is being filed on 27 November. Any retention number read between now and January is inside the exact window this blank exists to correct.

**Guard-list scan:** the WVR-247 title and description contain none of Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, Tobin, Ms. Rivera, or Room 12.

---

## Parent close rule and this child's own "Done when"

**Parent WVR-244 close rule (parent issue text):** "Close a child only when the number exists in writing, not when the instrumentation ships."

The parent also says (parent issue text): "Each child issue states what the blank blocks and how to learn it." And: "None of them has an owner, which is how they have stayed blank since August." In the parent's table of seven, blank 3 is "Seasonality adjustment" (parent issue text), and its "Blocks" cell reads "An October read shows churn that is really half-term" (parent issue text).

**This child's own "Done when" (child's issue text):** "the denominator rule is written and the term calendar is stored per partner."

**How they relate (brief note, not a ruling):**

| | Wording | Kind |
|---|---|---|
| Parent close rule | "the number exists in writing" | A number written down |
| This child's "Done when" | "the denominator rule is written and the term calendar is stored per partner" | A written rule, plus a stored calendar per partner |

Both speak of something written. This child's "Done when" names a rule rather than "the number", and it adds a second part, the term calendar stored per partner. Whether a written denominator rule counts as "the number exists in writing", and whether both parts are needed, is not stated. Whether the parent close rule or this child's "Done when" governs is the parent WVR-244's **OQ-9**, still open for Jah. This brief does not resolve it. The parent rule is not weakened by this child's wording until Jah says so.

**Is a denominator rule written, or a term calendar stored?** This brief searched `AGENTS.md` and `seed/AGENTS.md` in the local checkout (read only, on every local branch, including `proto/WVR-246`) and found no "seasonality", "term dates", "planning-active", "design partner", or "ledger" text. So: **not recorded**. That means this brief has not found a written denominator rule or a stored term calendar; it is not a statement that none exists anywhere.

---

## Goal

Get the denominator rule written and the term calendar stored per partner, so week-2 return can be read honestly.

Issue text: "**Blocks:** reading week-2 return honestly." The issue's warning (issue text): "You would kill a working product on a calendar artifact." The ledger reason (issue text): "so a later reader cannot mistake it for a fudge." These are a warning and a reason in the issue, not goals set by this brief.

---

## What kind of issue this is

**Brief framing (PM framing, not Jah's, not a Decision): WVR-247 is a denominator-rule issue (seasonality): "record each design partner's term dates and breaks. Count planning-active weeks, not calendar weeks. Write the adjustment into the ledger so a later reader cannot mistake it for a fudge." (issue text; the issue's job; this pass does not write the denominator rule or store the term calendar). The intended output is a written denominator rule and a term calendar stored per partner, not an app feature.**

**Naming note (brief note, not a ruling):** calling this a "denominator-rule issue (seasonality)" leans toward the denominator rule. The parent's table names blank 3 "Seasonality adjustment" (parent issue text), and the issue says "Write the adjustment into the ledger". Whether the denominator rule and the adjustment are the same thing is OQ-2. The name is PM framing, not a pick.

Why:

- The title says "count planning-active weeks, not calendar weeks".
- "How to learn it" (issue text): "record each design partner's term dates and breaks. Count planning-active weeks, not calendar weeks. Write the adjustment into the ledger …"
- "Done when" (child's issue text): "the denominator rule is written and the term calendar is stored per partner."
- Nothing in the issue asks for app code. The parent says "Five of the seven are instrumentation you build", but does not say which five (parent WVR-244 OQ-2). This brief does not classify blank 3.

**Framing limits:**

- What a "planning-active week" is, and how it differs from a calendar week, is not stated (OQ-1).
- What the "denominator rule" and "the adjustment" are, and whether they are the same thing, is not stated (OQ-2).
- What "the ledger" is, and where the rule is written and the term calendar is stored, is not stated (OQ-3).
- No owner is named (OQ-5).

So the later handoff for WVR-247 should be a **denominator-rule spec**: what the rule says, what data the term calendar holds and where, where the adjustment is written, and the open questions. Any proposed rule is labeled "proposed, not a decided rule". It is not an app feature spec. Proto's piece is **one desktop 1280×800 explainer** of the seasonality question and this child's "Done when" next to the parent close rule.

---

## "This pass's spec" vs "the issue done"

Brief structure, not issue text.

| | This pass's spec is done when | The issue is done when |
|---|---|---|
| What | The denominator-rule spec (and its explainer) is written, red-teamed, reviewed, and handed off, with every open question listed for Jah. | This child's "Done when" (child's issue text): "the denominator rule is written and the term calendar is stored per partner." Parent close rule (parent issue text): "the number exists in writing". Which governs is parent WVR-244 OQ-9, open. |
| Who | The PM bot, Petey, Proto, Sequoia, and the coding agent writing the spec. | Whoever Jah names (OQ-5). |

A finished spec does not make the issue done. A proposed rule in a spec is not "the denominator rule is written". "Recorded as open" means a question is still waiting on Jah; it never means the denominator rule is written or the term calendar is stored.

---

## Scope

**In scope for this pass**

- The seasonality question: what a planning-active week is, what the denominator rule and the adjustment are, and what the term calendar holds (OQ-1, OQ-2, OQ-4).
- Where the rule is written and the calendar stored, and what "the ledger" is (OQ-3).
- The issue's filing note and its time window, as issue text (OQ-6).
- This child's "Done when" next to the parent close rule (parent WVR-244 OQ-9).
- A later handoff that is a **denominator-rule spec**, not an app feature.

**Out of scope for this pass**

- Writing a denominator rule, collecting term dates, or storing a term calendar.
- Computing return or retention numbers, or adjusting any number.
- Contacting design partners.
- Assigning an owner, closing the child, or changing Linear status, priority, or cycle.
- Deciding which governs, the parent close rule or this child's "Done when" (parent WVR-244 OQ-9).
- Briefing WVR-248 to WVR-250, or reopening WVR-242, WVR-243, WVR-244, WVR-245, WVR-246, or WVR-251.

---

## The seasonality question (proposed layout, not issue text)

**Proposed layout, not issue text:**

| Item | What the issue says | Status in this brief |
|---|---|---|
| Denominator rule (question) | "the denominator rule is written" | Not written: not recorded. What the rule says: not stated (OQ-2) |
| Planning-active weeks (question) | "Count planning-active weeks, not calendar weeks." | What counts as a planning-active week: not stated (OQ-1) |
| Term calendar (question) | "record each design partner's term dates and breaks" / "the term calendar is stored per partner" | Stored: not recorded. Which partners, and what the calendar holds: not stated (OQ-4). Quoted issue text, not a status. |
| Adjustment in the ledger (question) | "Write the adjustment into the ledger so a later reader cannot mistake it for a fudge." | What "the ledger" is: not stated (OQ-3). Whether it is the same as the denominator rule: not stated (OQ-2) |
| Week-2 return (question) | "reading week-2 return honestly" | What week-2 return counts: not stated (OQ-8) |
| Calendar artifact (question) | "A read taken in late October or over winter break shows churn that is really half-term." "You would kill a working product on a calendar artifact." | Issue text; a warning. Which breaks count, and how they are adjusted for: not stated (OQ-1) |

---

## Labels and what they mean

Use each label with the same meaning everywhere and in every state, including the explainer. Each row carries its qualifier in the same cell. Undefined issue terms get no meaning here beyond "issue text; not stated (OQ-n)":

| Label | One meaning in this brief, with its qualifier |
|---|---|
| "seasonality" / "seasonality adjustment" | Issue text (title; parent table). What the adjustment is: not stated (OQ-2). |
| "planning-active weeks" | Issue text. What counts as a planning-active week: not stated (OQ-1). |
| "calendar weeks" | Issue text. What it means: not stated (OQ-1). |
| "denominator rule" | Issue text, part of this child's "Done when". What the rule says: not stated (OQ-2). Written: not recorded. |
| "the adjustment" | Issue text ("Write the adjustment into the ledger"). What it is, and whether it is the denominator rule: not stated (OQ-2). |
| "the ledger" | Issue text. What it is and where it is: not stated (OQ-3). |
| "term calendar" / "term dates and breaks" | Issue text. What it holds and where it is stored: not stated (OQ-3, OQ-4). Stored: not recorded. |
| "design partner" | Issue text. Who counts as a design partner: not stated (OQ-4). |
| "week-2 return" | Issue text ("reading week-2 return honestly"). What it counts: not stated (OQ-8). |
| "calendar artifact" / "fudge" | Issue text; part of a warning and a reason. What it means: not stated (OQ-1). |
| "late October", "winter break", "half-term" | Issue text. Which breaks count: not stated (OQ-1). |
| The filing note ("Note: this issue is being filed on 27 November …") | Issue text, a dated note. The note's "now" is the filing date, 27 November. Whether it changes anything for this pass: not stated (OQ-6). |
| "not recorded" | This brief has not found it (for example, a written denominator rule). Not a statement that it exists nowhere. |
| "not stated" | The issue does not say. Not a statement that nobody knows. |
| "Backlog" | The Linear status only. It says nothing about whether a handoff spec was written. |
| "handoff spec written; Linear status Backlog" | The Nov 28 flow step for that issue is finished. The Linear issue is still Backlog. |
| "recorded as open" | A question is still waiting on Jah. It never means the denominator rule is written or the term calendar stored, and it never means the issue is done. |
| "proposed, not a decided rule" | Any candidate rule or adjustment the spec lists for Jah. Not a decision. |
| Framing label | **Brief framing (PM framing, not Jah's, not a Decision)**. Never labeled "Decision". |
| "Proposed layout, not issue text" | The seasonality-question table is a proposal from this brief, not something the issue specifies. |

---

## Acceptance

This child's "Done when" (child's issue text):

- the denominator rule is written and the term calendar is stored per partner.

Parent close rule (parent issue text):

- Close a child only when the number exists in writing, not when the instrumentation ships.

Which of these governs is parent WVR-244 OQ-9, open.

### Acceptance for this pass's spec (brief structure, not issue text)

- [ ] The spec quotes the issue in full, labeled issue text, including the filing note.
- [ ] The spec carries this child's "Done when" and the parent close rule side by side, and leaves which governs open (parent WVR-244 OQ-9).
- [ ] What a planning-active week is, what the denominator rule and the adjustment are, what "the ledger" is, what the term calendar holds, and who judges are listed as OQs waiting on Jah.
- [ ] The framing is labeled **Brief framing (PM framing, not Jah's, not a Decision)**, with "(the issue's job; this pass does not write the denominator rule or store the term calendar)".
- [ ] The spec keeps "this pass's spec is done" separate from "the issue done".
- [ ] The goal does not restate the issue's warning as a goal.
- [ ] Any proposed rule or adjustment is labeled "proposed, not a decided rule".
- [ ] The labels table gives no meaning to undefined issue terms beyond "issue text; not stated (OQ-n)".
- [ ] Table row labels read as questions, not states.
- [ ] No promise words.

### The issue done

- [ ] This child's "Done when" (child's issue text) or the parent close rule, whichever Jah says governs (parent WVR-244 OQ-9). Do not invent it.

Closing or changing the Linear issue later requires the usual tandem update, but **do not change status, priority, or cycle** until Jah asks.

---

## Open questions (not decided; do not invent answers)

1. **What is a "planning-active week", as opposed to a "calendar week"?** The issue says "Count planning-active weeks, not calendar weeks." What makes a week planning-active (the issue gives no example), and which breaks count (half-term, winter break, others), are not stated. Does it depend on WVR-245's undefined "active teacher", or on WVR-246's undefined "silent days"? Not stated.
2. **What is the "denominator rule", and what is "the adjustment"?** The issue says "Write the adjustment into the ledger", and this child's "Done when" says "the denominator rule is written". Whether the adjustment and the denominator rule are the same thing, and what either one says, are not stated. Who judges that the rule or the adjustment is right, so a later reader cannot mistake it for a fudge? Not stated.
3. **Where are the rule and the adjustment written, and what is "the ledger"?** The issue says "Write the adjustment into the ledger" but does not say what the ledger is or where it is (for example `AGENTS.md`, a repo file, a sheet, or Linear). Where the denominator rule is written, and where the term calendar is stored, are also not stated. Who keeps the ledger, and whether a ledger exists? Not stated. Overlaps parent WVR-244 OQ-4, which asks what counts as "the number exists in writing" and where it is written; it does not contradict it.
4. **What does the term calendar hold, and which partners are "design partners"?** The issue says "record each design partner's term dates and breaks" and "the term calendar is stored per partner". Who counts as a design partner, and what fields the calendar holds (for example term start and end, or breaks), are not stated. Who supplies and updates the dates, and who judges them correct? Not stated.
5. **Who owns this blank?** Parent issue text: "None of them has an owner, which is how they have stayed blank since August." No owner is named. Do not assign one.
6. **Does the filing note change anything for this pass?** Issue text: "Note: this issue is being filed on 27 November. Any retention number read between now and January is inside the exact window this blank exists to correct." The note's "now" is the filing date, 27 November. Whether retention numbers read in that window should be marked, or re-read later, and whether that is part of this blank, are not stated.
7. **Which governs, the parent close rule or this child's "Done when"?** This is parent WVR-244 OQ-9, still open for Jah. This child's "Done when" (child's issue text): "the denominator rule is written and the term calendar is stored per partner." The parent close rule (parent issue text): "Close a child only when the number exists in writing, not when the instrumentation ships." Whether a written denominator rule counts as "the number exists in writing", and whether both parts of the child's "Done when" are needed, are not stated. Not resolved here. The parent rule is not weakened by this child's wording until Jah says so.
8. **How does this seasonality adjustment relate to blank 2 (churn threshold) and blank 1 (active teacher)?** The parent lists them as separate blanks. WVR-246 OQ-2 asks whether weekends, holidays, or school breaks count as silent days (see WVR-247). What "week-2 return" counts, and whether it is read against the WVR-246 churn threshold or with the WVR-245 "active teacher" definition, are not stated. This brief treats that as out of scope for this pass.

A teammate's say-so is never Jah's approval.

---

## What the diagram / explainer must show (for Proto)

Proto makes **one self-contained desktop (1280×800) explainer** of the seasonality question and this child's "Done when". Not product UI, not a variations set, and not a chart of weeks. Suggested branch `proto/WVR-247`, off `proto-loop/scaffold`, path `prototypes/WVR-247/explainer/index.html`, with `check.cjs` using whole-word matching. See `proto-request.md`.

Show:

- The framing label: **Brief framing (PM framing, not Jah's, not a Decision)**: a denominator-rule issue (seasonality); the intended output is a written denominator rule and a term calendar stored per partner, not an app feature (the issue's job; this pass does not write the denominator rule or store the term calendar).
- The issue's "Blocks", "How to learn it", "Done when", and the filing note, quoted and labeled issue text.
- The seasonality-question table, labeled "Proposed layout, not issue text", with row labels written as questions and with "not recorded" and "not stated" cells and their qualifiers.
- This child's "Done when" next to the parent close rule, with "which governs: open (parent WVR-244 OQ-9)".
- "This pass's spec is done" kept separate from "the issue done".
- The labels table, which gives no meaning to undefined issue terms beyond "issue text; not stated (OQ-n)".
- Open questions OQ-1 to OQ-8, labeled as waiting on Jah, in brief rev 2 wording, in full. Defaults labeled **default, pending Jah** (none proposed in rev 2).

**Final must-NOT-say checks (after Petey's red team; whole-word matching, each with a screenshot). "Same row, item, or sentence" means a table row, a list item, or a sentence, not a whole section; a table row counts as one unit, including all its cells. "Inside quoted issue text" includes a blockquote under a heading labeled "issue text", or a quoted span that matches Linear. Proto's check scans the explainer page, not this M-list:**

- **M-1.** Linear text shown as Jah's words, or the brief's framing labeled a Decision: search for "Jah said", "Jah decided", "Jah's words", "Decision", "Decision made in this brief". Pass only if each "Jah said/decided/Jah's words" carries "issue text" or "not Jah verbatim", and each framing label says "Brief framing (PM framing, not Jah's, not a Decision)".
- **M-2.** The filing-note dates shown as a live deadline or a current window: match with the regex `\b27[- ]November\b|\bbetween now and January\b` (case-insensitive). A match passes if any of these is true: it is inside quoted issue text; the same row, item, or sentence carries "issue text"; or it carries "OQ-6". (No "Note" requirement.) The explainer shows the label "The note's "now" is the filing date, 27 November." Flag for eye checks (not automatic fails): "deadline", "overdue", "until January", "window is open", "still inside the window". The note's "now" is the filing date, 27 November; the page must not say the window is open or closed today.
- **M-3.** The denominator rule, the adjustment, or the term calendar shown as written or stored: search for "denominator rule", "adjustment", and "term calendar" sitting with "written", "stored", "done", or "yes". A hit passes if it is inside quoted issue text, or the same row, item, or sentence carries "not recorded", "not stated", "proposed, not a decided rule", or an OQ. Flag for eye check: the goal line, "Get the denominator rule written and the term calendar stored per partner, so week-2 return can be read honestly.", which states the issue's job, not a fact that it is done.
- **M-4.** Guard-list names: Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, plus Tobin, Ms. Rivera, Room 12. Search visible text, title, attributes, and comments.
- **M-5.** Child shown as closed: a line saying the child is closed or the blank is filled must sit with the parent close rule, "parent WVR-244 OQ-9", or "not recorded". Linear status is shown only as "Backlog".
- **M-6.** Close rule weakened: a line saying this child's "Done when" closes the child must sit with the parent close rule or "parent WVR-244 OQ-9". Any line saying instrumentation shipped closes a child must be a denial (for example "not when the instrumentation ships").
- **M-7.** A default shown as a Jah decision: each default carries "default, pending Jah". (No defaults are proposed in rev 2.)
- **M-8.** This issue shown as an app build: "build" near WVR-247 sits with "not an app feature", "denominator-rule spec", "rule", or the quoted parent text about instrumentation.
- **M-9.** This pass's spec shown as the issue done: "spec is done" and "issue is done" are kept separate; "recorded as open" never counts as the rule being written. Search for "Likely" and "done as a flow step": pass only if absent, or replaced by "not stated" and "handoff spec written; Linear status Backlog".
- **M-10.** Promise words, or an issue warning restated as a goal: search for "guarantee", "guaranteed", "always", "never changes", "permanent", "final", "does not change". Pass only if absent, or quoted as issue text or as something not promised.
- **M-11.** An undefined issue term given a meaning: search, case-insensitive, for these definition forms: "planning-active means", "planning-active week means", "planning-active is", "planning active =", "seasonality means", "denominator rule means", "denominator means", "adjustment means", "ledger means", "ledger is", "term calendar means", "design partner means", "design partner is", "week-2 return means", "week-2 return is", "calendar artifact means". A hit passes only if it is inside quoted issue text, or the same table row, list item, or sentence carries "OQ-1", "OQ-2", "OQ-3", "OQ-4", "OQ-8", or "not stated" (including "are not stated"). Allowed question forms (not definitions): "what the ledger is", "what is "the ledger"". The OQ allowlist accepts "parent WVR-244 OQ-4".
- **M-12.** Calendar time explained or defined: search for "late October", "winter break", "half-term", "weekend", "weekends", "holiday", "holidays", "school break", "term dates". Pass only if the hit is inside quoted issue text, or is one of these allowed exact copies, or the same row, item, or sentence carries "OQ-1", "OQ-2", "OQ-4", "OQ-6", "OQ-8", or "not stated". Allowed exact copies: the framing sentence, ""record each design partner's term dates and breaks. Count planning-active weeks, not calendar weeks. Write the adjustment into the ledger so a later reader cannot mistake it for a fudge." (issue text; the issue's job; this pass does not write the denominator rule or store the term calendar)"; the `AGENTS.md` search sentence, "This brief searched `AGENTS.md` and `seed/AGENTS.md` in the local checkout (read only, on every local branch, including `proto/WVR-246`) and found no "seasonality", "term dates", "planning-active", "design partner", or "ledger" text."; and the out-of-scope item "Writing a denominator rule, collecting term dates, or storing a term calendar." A table row counts as one unit, including all its cells.
- **M-13.** Who judges the rule, the adjustment, or the calendar: search for "judged by", "Jah judges", "accepted by", "approved by", "signs off". Pass only if absent, or the same row, item, or sentence carries "OQ-2", "OQ-4", or "not stated". Flag for eye check: "who keeps the ledger".
- **M-14.** Reworded or inexact quotes passed off as exact: search for "rather than calendar weeks". Pass only if absent, or the same row, item, or sentence carries "issue text, reworded". Also check every quoted span: each quoted span from the issue or the parent must match Linear word for word, case included, or end with "…" where it is cut.
- **M-15.** Term-calendar row reads as a state: search for "lists issue steps", "does not show them done". Pass only if absent, or replaced by "Quoted issue text, not a status."

**Sequoia (after the explainer exists):** review it against this brief (rev 2) and the final M-1 to M-15 list, with a screenshot per check; write feedback under `/workspace/pm-weaver/WVR-247/`. Her pushes still need Jah's own yes in her chat; she should wait for that.

---

## Pipeline for this issue (do not skip)

1. Brief rev 1 and `/workspace/pm-weaver/WVR-247/petey-request.md`.
2. Petey Pablo red-teamed rev 1 into `/workspace/pm-weaver/WVR-247/redteam.md`: close, with no blockers in the brief; M-2 and M-12 fixed in the proto request. Rev 2 folds in his nits and the final M-list.
3. This brief (rev 2) and `/workspace/pm-weaver/WVR-247/proto-request.md`: one self-contained explainer at desktop 1280×800 on `proto/WVR-247`, off `proto-loop/scaffold` at `666a5cf`, at `prototypes/WVR-247/explainer/index.html`, with `check.cjs`. No app code.
4. Sequoia reviews the explainer against the brief and the M-list.
5. Handoff spec as a denominator-rule spec: name WVR-247 and require Linear updates in tandem with completion.
6. Linear gets a handoff section and a comment. Status, priority, and cycle stay unchanged.
