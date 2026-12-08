# Red-team request — WVR-245 Blank 1 brief

For Petey Pablo. 2026-12-08 (America/Denver). No Linear changes, no GitHub work, no app code. Do not message other bots.

**Please red-team:** `/workspace/pm-weaver/WVR-245/brief.md` (rev 1)

**Issue:** [WVR-245, Blank 1: define active teacher, in writing, frozen](https://linear.app/weaver-edu/issue/WVR-245/blank-1-define-active-teacher-in-writing-frozen). Child of [WVR-244](https://linear.app/weaver-edu/issue/WVR-244/blanks-the-numbers-we-cannot-compute-yet) (blank 1). All Linear text in the brief is labeled issue text, not Jah's words.

**Write to:** `/workspace/pm-weaver/WVR-245/redteam.md`. Separate blockers from nits. Say plainly whether the brief is ready for Proto's explainer. Also write your final must-NOT-say exact-copy checks (M-n), so Proto's check and Sequoia can use them.

## The brief's framing to test

**Brief framing (PM framing, not Jah's, not a Decision): WVR-245 is a definition issue: write one sentence defining "active teacher", put it in `AGENTS.md`, argue it, and freeze it. The output is a written rule, not an app feature.** Please say whether that holds against the issue text, especially "commit it to `AGENTS.md`" (a repo-file change), "Argue it, then freeze it", and the parent's "Five of the seven are instrumentation you build".

## Lessons from the WVR-244 and WVR-251 red teams, applied up front

Please check each one held:

1. The framing label reads **Brief framing (PM framing, not Jah's, not a Decision)** everywhere, never "Decision".
2. "This pass's spec is done" is kept separate from "the issue done".
3. This child's own "Done when" is quoted (child's issue text) next to the parent close rule, and which governs is left open as parent WVR-244 OQ-9.
4. The straw-man ("generated at least one packet in the trailing 14 days") is labeled straw-man issue text, not a decided definition.
5. A labels table gives every label one meaning, with its qualifiers.
6. No promise words.

## Please check

1. The issue is quoted in full and labeled issue text.
2. The parent close rule is quoted exactly and not weakened by this child's wording.
3. The brief's note on how the two "Done when" texts relate is a note, not a ruling.
4. "Not recorded" for the sentence in `AGENTS.md` carries its caveat (searched local checkout only).
5. The brief does not propose a definition of its own, or show the straw-man as chosen.
6. Owners are not assigned (OQ-5).
7. The OQ list (OQ-1 to OQ-8) covers the gaps without inventing answers, and does not duplicate or contradict parent WVR-244's OQs.
8. Scope: this pass does not change `AGENTS.md`, brief WVR-246 to WVR-250, or reopen WVR-242, WVR-243, WVR-244, or WVR-251.
9. The explainer framing: one desktop 1280×800 explainer, not product UI.

## Must-NOT-say / must-not-imply (proposed; revise if needed; whole-word matching)

- **M-1.** Linear text shown as Jah's words, or the brief's framing labeled a Decision: search for "Jah said", "Jah decided", "Jah's words", "Decision", "Decision made in this brief". Pass only if each "Jah said/decided/Jah's words" carries "issue text" or "not Jah verbatim", and each framing label says "Brief framing (PM framing, not Jah's, not a Decision)".
- **M-2.** Straw-man shown as the decided definition: every "14 days" or "trailing 14 days" sits with "straw man" or "straw-man", and with "issue text" or "not a decided definition".
- **M-3.** A definition shown as chosen or written: any candidate definition sits with "not written", "not decided", "straw man", or an OQ. "In `AGENTS.md`" never sits with "yes", "done", or "committed" as a statement of fact; use "not recorded" with its caveat.
- **M-4.** Guard-list names: Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, plus Tobin, Ms. Rivera, Room 12. Search visible text, title, attributes, and comments.
- **M-5.** Child shown as closed or debate shown as ended: "nobody is still debating it" never sits with "yes" or "ended" as a statement of fact. Linear status is shown only as "Backlog".
- **M-6.** Close rule weakened: a line saying this child's "Done when" closes the child must sit with the parent close rule or "parent WVR-244 OQ-9". Any line saying instrumentation shipped closes a child must be a denial (for example "not when the instrumentation ships").
- **M-7.** A default shown as a Jah decision: each default carries "default, pending Jah". (No defaults are proposed in rev 1.)
- **M-8.** This issue shown as an app build: "build" near WVR-245 sits with "not an app feature", "written rule", "definition", or the quoted parent text about instrumentation.
- **M-9.** This pass's spec shown as the issue done: "spec is done" and "issue is done" are kept separate; "recorded as open" never counts as the sentence being in `AGENTS.md`. Search for "Likely" and "done as a flow step": pass only if absent, or replaced by "not stated" and "handoff spec written; Linear status Backlog".
- **M-10.** Promise words: search for "guarantee", "guaranteed", "always", "never changes", "permanent", "final". Pass only if absent, or quoted as issue text or as something not promised. "Frozen" is issue text and is allowed when labeled with its open question (OQ-4) or as issue text.

Notes:
- M-1: "Decision" fails only when it labels the framing itself. Uses of "decision" for a choice Jah still has to make are not framing labels.
- Whole-word matching: "surfaces" contains "face" and is not a hit.

Your say-so is not Jah's approval.
