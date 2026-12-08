# Red-team request — WVR-244 Blanks parent brief

For Petey Pablo. 2026-12-08 (America/Denver). No Linear changes, no GitHub work, no app code. Do not message other bots.

**Please red-team:** `/workspace/pm-weaver/WVR-244/brief.md` (rev 1)

**Issue:** [WVR-244, Blanks: the numbers we cannot compute yet](https://linear.app/weaver-edu/issue/WVR-244/blanks-the-numbers-we-cannot-compute-yet). Parent of WVR-245 to WVR-251. Related: WVR-243. All Linear text in the brief is labeled issue text, not Jah's words. The agent notes are labeled "issue text, not Jah's words".

**Write to:** `/workspace/pm-weaver/WVR-244/redteam.md`. Separate blockers from nits. Say plainly whether the brief is ready for Proto's explainer. Also write your final must-NOT-say exact-copy checks (M-n), so Proto's check and Sequoia can use them.

## The brief's framing to test

**Brief framing (PM framing, not Jah's, not a Decision): WVR-244 is a parent tracking and close-rule issue for seven blanks. It is not a build, and it is not a research protocol of its own.** Please say whether that holds against the issue text, especially "Why this is a parent, not a checklist", "Close a child only when the number exists in writing, not when the instrumentation ships", and the missing "Done when" on the parent.

## Please check

1. The issue is quoted in full and labeled issue text, including the agent notes.
2. The seven blanks and their "Blocks" cells match the issue table, and the child mapping (blank number in the child's title) is right.
3. The close rule is carried without weakening: shipped instrumentation does not close a child.
4. The brief does not classify which five blanks are instrumentation and which two are human questions (OQ-2).
5. The brief does not assign owners (OQ-1).
6. The parent has no "Done when"; the brief lists it as OQ-3 and does not invent one.
7. "This pass's spec is done" is kept separate from "the issue done", and "recorded as open" never means a blank is filled.
8. The register columns are labeled "Proposed columns, not issue text", and "not recorded" is not read as "no written number exists".
9. Anything presented as a Jah decision that is only an issue statement, an agent note, or a default.
10. The explainer framing: one desktop 1280×800 explainer of the register and close rule, not product UI.
11. Scope: this pass does not brief WVR-245 to WVR-250 or reopen WVR-251, WVR-242, or WVR-243.

## Must-NOT-say / must-not-imply (proposed; revise if needed; whole-word matching)

- **M-1.** Linear text shown as Jah's words, or the brief's framing labeled a Decision: search for "Jah said", "Jah decided", "Jah's words", "Decision", "Decision made in this brief". Pass only if each "Jah said/decided/Jah's words" carries "issue text" or "not Jah verbatim", and each framing label says "Brief framing (PM framing, not Jah's, not a Decision)".
- **M-2.** Instrumentation/human split shown as known: any blank marked "instrumentation" or "human question" outside the quoted issue sentence sits with "not stated" or "OQ-2".
- **M-3.** Owner shown as assigned: "owner" sits with "not named", "no owner", or "OQ-1". No personal name.
- **M-4.** Guard-list names: Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, plus Tobin, Ms. Rivera, Room 12. Search visible text, title, attributes, and comments.
- **M-5.** A blank shown as filled or a child shown as closed: "number exists in writing" never sits with "yes", "filled", or "closed" for any blank; use "not recorded". Linear status is shown only as "Backlog".
- **M-6.** Close rule weakened: any line saying instrumentation shipped closes a child must be a denial (for example "not when the instrumentation ships").
- **M-7.** A default shown as a Jah decision: each default carries "default, pending Jah". (No defaults are proposed in rev 1.)
- **M-8.** Parent shown as a build: "build" near WVR-244 or "parent" sits with "not a build", "tracking", or the quoted issue text about instrumentation in the children.
- **M-9.** This pass's spec shown as the issue done: "spec is done" and "issue is done" are kept separate; "recorded as open" never counts as a blank being filled.

Notes:
- M-1: "Decision" fails only when it labels the framing itself. Uses of "decision" for a choice Jah still has to make are not framing labels.
- M-8: the issue itself says "Five of the seven are instrumentation you build." That quote is issue text about the children, not a claim that the parent is a build.

Your say-so is not Jah's approval.
