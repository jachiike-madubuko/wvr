# Proto request — WVR-245 Blank 1 definition explainer

For Protometheus. 2026-12-08 (America/Denver). One explainer, not a variations set. No app code. Work on your proto branch only.

**Read first:** `/workspace/pm-weaver/WVR-245/brief.md` (revision 2) and Petey's `/workspace/pm-weaver/WVR-245/redteam.md`. Build the definition question and this child's "Done when" in brief rev 2. Do not write a definition, show the straw-man as chosen, give "frozen" a meaning, assign an owner, say who commits to `AGENTS.md`, or decide which governs (this child's "Done when" or the parent close rule). Do not treat Linear issue text or the straw-man as Jah's decisions.

## Build this

- **One** self-contained desktop HTML explainer of the **WVR-245 definition question** (Blank 1: define active teacher, in writing, frozen). Not product UI, not an `AGENTS.md` edit, not a variations set.
- Viewport: **1280×800**. Desktop only. No phone layout.
- Branch: **`proto/WVR-245`**, created **off `proto-loop/scaffold` at `666a5cf`** (full SHA `666a5cf51f43e7873784eba0ce2a5193d9a17767`).
- Path: **`prototypes/WVR-245/explainer/index.html`**
- Check: **`prototypes/WVR-245/check.cjs`**, including the M-1 to M-11 checks below with **whole-word matching**, as on WVR-243, WVR-251, and WVR-244.
- Self-contained: all CSS and script in that file, or assets only under `prototypes/WVR-245/explainer/`. No network calls, no app imports, no edits outside `prototypes/WVR-245/`, and **never touch app code, `AGENTS.md`,** or `dev` / `main`.

## What to show

- **Framing label:** **Brief framing (PM framing, not Jah's, not a Decision):** WVR-245 is a definition issue: write one sentence defining "active teacher", put it in `AGENTS.md`, argue it, and freeze it. The output is a written rule, not an app feature.
- **The issue's "Blocks", "How to learn it", and "Done when"**, quoted and labeled issue text.
- **Goal**, as brief rev 2 words it: one written definition of "active teacher" in `AGENTS.md`, so every per-teacher metric has a denominator rule. Do not restate "does not change mid-cohort" as a goal; that sentence appears only as quoted issue text ("A definition changed mid-cohort destroys the comparison it was meant to enable.").
- **The straw-man** "generated at least one packet in the trailing 14 days", labeled straw-man issue text, not a decided definition. No alternative definitions shown as chosen. If any proposed sentence appears, label it "proposed, not a decided definition" (none are proposed in rev 2).
- **The definition-question table**, labeled "Proposed layout, not issue text", as in brief rev 2: the sentence (not written, OQ-1), the straw-man, where (sentence in `AGENTS.md`: not recorded), argue (OQ-2), freeze (OQ-4), debate ended (OQ-3). The "not recorded" caveat sits beside it: this brief has not found the sentence in `AGENTS.md`; not a statement that it exists nowhere.
- **This child's "Done when"** (child's issue text): "the sentence is in `AGENTS.md` and nobody is still debating it." **Next to the parent close rule** (parent issue text): "Close a child only when the number exists in writing, not when the instrumentation ships." Chip: "which governs: open (parent WVR-244 OQ-9)". Show that the parent rule is not weakened by this child's wording until Jah says so.
- **Two kinds of done, kept separate:** "This pass's spec is done" vs "the issue done", with this child's "Done when" and the parent rule both listed for the issue, and which governs open.
- **The labels table** from brief rev 2, each qualifier in the same cell. The "frozen" row: issue text ("Argue it, then freeze it"; also in the title); what it means, when it starts, whether it can change later, and who could change it are not stated (OQ-4).
- **Open questions OQ-1 to OQ-8**, labeled as waiting on Jah. Defaults labeled **default, pending Jah** (none proposed).

## Must-NOT-say exact-copy checks (final, after Petey's red team)

Put these in `check.cjs` with **whole-word matching**. They are also Sequoia's checklist, each with a screenshot.

- **M-1.** Linear text shown as Jah's words, or the brief's framing labeled a Decision: search for "Jah said", "Jah decided", "Jah's words", "Decision", "Decision made in this brief". Pass only if each "Jah said/decided/Jah's words" carries "issue text" or "not Jah verbatim", and each framing label says "Brief framing (PM framing, not Jah's, not a Decision)".
- **M-2.** Straw-man shown as the decided definition: every "14 days" or "trailing 14 days" sits with "straw man" or "straw-man", and with "issue text" or "not a decided definition".
- **M-3.** A definition shown as chosen or written: any candidate definition sits with "not written", "not decided", "straw man", "proposed, not a decided definition", or an OQ. "In `AGENTS.md`" never sits with "yes", "done", or "committed" as a statement of fact; use "not recorded" with its caveat.
- **M-4.** Guard-list names: Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, plus Tobin, Ms. Rivera, Room 12. Search visible text, title, attributes, and comments.
- **M-5.** Child shown as closed or debate shown as ended: "nobody is still debating it" never sits with "yes" or "ended" as a statement of fact. Linear status is shown only as "Backlog".
- **M-6.** Close rule weakened: a line saying this child's "Done when" closes the child must sit with the parent close rule or "parent WVR-244 OQ-9". Any line saying instrumentation shipped closes a child must be a denial (for example "not when the instrumentation ships").
- **M-7.** A default shown as a Jah decision: each default carries "default, pending Jah". (No defaults are proposed.)
- **M-8.** This issue shown as an app build: "build" near WVR-245 sits with "not an app feature", "written rule", "definition", or the quoted parent text about instrumentation.
- **M-9.** This pass's spec shown as the issue done: "spec is done" and "issue is done" are kept separate; "recorded as open" never counts as the sentence being in `AGENTS.md`. Search for "Likely" and "done as a flow step": pass only if absent, or replaced by "not stated" and "handoff spec written; Linear status Backlog".
- **M-10.** Promise words, or a settled meaning for "frozen": search for "guarantee", "guaranteed", "always", "never changes", "permanent", "final", "not changed after it is agreed", "does not change". Pass only if absent, or quoted as issue text or as something not promised.
- **M-11.** "Frozen" given a meaning: outside quoted issue text, every "frozen" sits with "OQ-4" or "not stated" in the same block.

**Matching notes:**

- Whole-word matching, as on WVR-243's `check.cjs`. "surfaces" contains "face" and is not a hit.
- M-1: "Decision" fails when it labels the framing itself. Uses of "decision" for a choice Jah still has to make are not framing labels; list them for Sequoia to check by eye.
- M-8: "rebuild" contains "build" and is not a whole-word hit; list it for M-8 anyway.
- M-10: the issue sentence "A definition changed mid-cohort destroys the comparison it was meant to enable." does not contain "does not change". The page must not add "does not change mid-cohort" as a goal.
- M-11: the title "Blank 1: define active teacher, in writing, frozen" is issue text. "Freeze" (the verb in "Argue it, then freeze it") is the same word family; treat "freeze" and "frozen" alike when they are not quoted issue text, and list both in the check output.

## Out of scope

No product-UI variations. No app code. No change to `AGENTS.md`. No definition written. Do not assign owners or close the child. Do not change Linear. Do not reopen WVR-242, WVR-243, WVR-244, or WVR-251, and do not start WVR-246 to WVR-250.

When the file is on `proto/WVR-245`, leave a preview path or html-preview link in a short note under `/workspace/pm-weaver/WVR-245/` if you already have one; do not wait on Sequoia. Sequoia will review next against brief rev 2 and M-1 to M-11; her pushes still need Jah's own yes in her chat.
