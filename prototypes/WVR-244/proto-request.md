# Proto request — WVR-244 Blanks parent explainer

For Protometheus. 2026-12-08 (America/Denver). One explainer, not a variations set. No app code. Work on your proto branch only.

**Read first:** `/workspace/pm-weaver/WVR-244/brief.md` (revision 2) and Petey's `/workspace/pm-weaver/WVR-244/redteam.md`. Build the parent register and close rule in brief rev 2. Do not assign an owner, do not classify blanks as instrumentation or human, do not say when the parent closes, do not decide which governs where a child's "Done when" differs from the parent close rule, and do not treat Linear issue text or a child's straw-man number as Jah's decision.

## Build this

- **One** self-contained desktop HTML explainer of the **WVR-244 parent tracking and close rule** for the seven blanks. Not product UI, not a dashboard build, not a variations set.
- Viewport: **1280×800**. Desktop only. No phone layout.
- Branch: **`proto/WVR-244`**, created **off `proto-loop/scaffold` at `666a5cf`** (full SHA `666a5cf51f43e7873784eba0ce2a5193d9a17767`).
- Path: **`prototypes/WVR-244/explainer/index.html`**
- Check: **`prototypes/WVR-244/check.cjs`**, including the M-1 to M-11 checks below with **whole-word matching**, as on WVR-243 and WVR-251.
- Self-contained: all CSS and script in that file, or assets only under `prototypes/WVR-244/explainer/`. No network calls, no app imports, no edits outside `prototypes/WVR-244/`, and **never touch app code** or `dev` / `main`.

## What to show

- **Framing label:** **Brief framing (PM framing, not Jah's, not a Decision):** WVR-244 is a parent tracking and close-rule issue for seven blanks, not a build, and not a research protocol of its own.
- **Framing limits:** "not a build" is true of the parent only, because the parent says "Five of the seven are instrumentation you build." The parent has no "Done when" of its own (OQ-3).
- **Register of the seven blanks**, labeled **"Proposed columns, not issue text"**: #, Blank (issue text), Blocks (issue text), Child, Owner "not named", "Number exists in writing? not recorded", and the column **"Type (not stated, OQ-2)"**. Use the brief's rows exactly. Seven rows only.
- **"not recorded" caveat**, right next to the cells: "this brief has not found a written number; not a statement that none exists".
- **Parent close rule (issue text):** "Close a child only when the number exists in writing, not when the instrumentation ships."
- **Each child's own "Done when" (child's issue text)**, read only, WVR-245 to WVR-251, quoted as in brief rev 2, placed next to the parent close rule. Show OQ-9: where a child's "Done when" differs from the parent close rule, which governs is open. Do not resolve it. Show that the parent rule is not weakened by a child's wording until Jah says so. Child's "Done when" wording such as "visible", "on screen", "being recorded", or recorded outcomes must sit with the parent rule or with "OQ-9".
- **Split (issue text):** "Five of the seven are instrumentation you build. Two are questions you ask a human." Which is which is **not stated (OQ-2)**.
- **u8 (agent notes, issue text, not Jah's words):** if shown, only as "tracked separately as WVR-243 (agent notes)", with "OQ-6". Not an eighth register row, not decided.
- **Two kinds of done, kept separate:**
  - **This pass's spec is done:** the tracking-and-close-rule spec and explainer are written, red-teamed, reviewed, and handed off, with every open question listed for Jah.
  - **The issue is done:** not stated in the parent (OQ-3).
- **WVR-242, WVR-243, WVR-251:** if mentioned, "handoff spec written; Linear status Backlog".
- **Labels and what they mean:** use the brief's table so "not recorded", "not named", "not stated", "Backlog", "recorded as open", and the child's "Done when" keep one meaning each.
- **Open questions OQ-1 to OQ-9**, labeled as waiting on Jah. Defaults labeled **default, pending Jah** (none proposed).
- **Straw-man numbers:** leave the children's straw-man numbers out. The one price inside WVR-249's own quoted "Done when" stays labeled as the child's issue text, not a decided target (M-11).

## Must-NOT-say exact-copy checks (final, after Petey's red team)

Put these in `check.cjs` with **whole-word matching**. They are also Sequoia's checklist, each with a screenshot.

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

**Matching notes:**

- Whole-word matching, as on WVR-243's `check.cjs`. "surfaces" contains "face" and is not a hit; "rebuild" contains "build" and is not a hit, but list it in the check output for M-8 anyway.
- M-1: "Decision" fails when it labels the framing itself. Uses of "decision" for a choice Jah still has to make (for example "open decisions") are not framing labels; list them in the check output so Sequoia can check them by eye.
- M-2: the quoted issue sentence "Five of the seven are instrumentation you build. Two are questions you ask a human." is allowed when labeled issue text.
- M-6: the parent close rule itself contains "not when the instrumentation ships"; that is a denial and passes.
- M-9: the page must not contain "Likely" or "done as a flow step".
- M-10: if the register has an eighth row for u8, fail.
- M-11: the only expected hit is the price inside WVR-249's quoted "Done when". Label that block "child's issue text, not a decided target". Do not add the other straw-man numbers.

## Out of scope

No product-UI variations. No app code. No dashboard or register feature in the app. No instrumentation. Do not assign owners, classify blanks, or close children. Do not change Linear. Do not reopen WVR-242, WVR-243, or WVR-251, and do not start WVR-245 to WVR-250.

When the file is on `proto/WVR-244`, leave a preview path or html-preview link in a short note under `/workspace/pm-weaver/WVR-244/` if you already have one; do not wait on Sequoia. Sequoia will review next against brief rev 2 and M-1 to M-11; her pushes still need Jah's own yes in her chat.
