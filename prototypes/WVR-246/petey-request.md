# Red-team request — WVR-246 Blank 2 brief

For Petey Pablo. 2026-12-08 (America/Denver). No Linear changes, no GitHub work, no app code. Do not message other bots.

**Please red-team:** `/workspace/pm-weaver/WVR-246/brief.md` (rev 1)

**Issue:** [WVR-246, Blank 2: set the churn threshold in days](https://linear.app/weaver-edu/issue/WVR-246/blank-2-set-the-churn-threshold-in-days). Child of [WVR-244](https://linear.app/weaver-edu/issue/WVR-244/blanks-the-numbers-we-cannot-compute-yet) (blank 2). All Linear text in the brief is labeled issue text, not Jah's words.

**Write to:** `/workspace/pm-weaver/WVR-246/redteam.md`. Separate blockers from nits. Say plainly whether the brief is ready for Proto's explainer. Also write your final must-NOT-say exact-copy checks (M-n), so Proto's check and Sequoia can use them.

## The brief's framing to test

**Brief framing (PM framing, not Jah's, not a Decision): WVR-246 is a threshold issue: pick a provisional churn threshold in days, check it against the first cohort's real gap distribution, and write it down justified. The output is a written, justified number, not an app feature.** Please say whether that holds against the issue text, especially "Depends on: a cohort existing", "Do not close this with a number invented at a desk", and the parent's "Five of the seven are instrumentation you build".

## Lessons from earlier red teams, applied up front

Please check each one held:

1. The framing label reads **Brief framing (PM framing, not Jah's, not a Decision)** everywhere, never "Decision".
2. "This pass's spec is done" is kept separate from "the issue done".
3. This child's own "Done when" is quoted (child's issue text) next to the parent close rule, and which governs is left open as parent WVR-244 OQ-9.
4. The straw-man ("21 silent days") is labeled straw-man issue text, not a decided threshold.
5. The labels table gives no meaning to any undefined issue term ("issue text; not stated (OQ-n)"). This is the WVR-245 "frozen" lesson.
6. The goal does not restate the issue's warning ("Do not close this with a number invented at a desk") as a goal.
7. Any alternative threshold is labeled "proposed, not a decided threshold".
8. Scope calls say "for this pass".
9. No promise words; the promise-word check (M-10) includes "does not change".

## Please check

1. The issue is quoted in full and labeled issue text, including "Depends on".
2. The parent close rule is quoted exactly and not weakened by this child's wording.
3. The brief's note on how the two "Done when" texts relate is a note, not a ruling.
4. "Not recorded" for a written threshold carries its caveat.
5. The brief does not pick a threshold or show the straw-man as chosen.
6. Owners are not assigned (OQ-5).
7. The OQ list (OQ-1 to OQ-8) covers the gaps without inventing answers, and does not duplicate or contradict parent WVR-244's OQs.
8. Scope: this pass does not compute gaps, collect cohort data, brief WVR-247 to WVR-250, or reopen earlier issues.
9. The explainer framing: one desktop 1280×800 explainer, not product UI.

## Must-NOT-say / must-not-imply (proposed; revise if needed; whole-word matching)

- **M-1.** Linear text shown as Jah's words, or the brief's framing labeled a Decision: search for "Jah said", "Jah decided", "Jah's words", "Decision", "Decision made in this brief". Pass only if each "Jah said/decided/Jah's words" carries "issue text" or "not Jah verbatim", and each framing label says "Brief framing (PM framing, not Jah's, not a Decision)".
- **M-2.** Straw-man shown as the decided threshold: every "21", "21 days", or "21 silent days" sits with "straw man" or "straw-man", and with "issue text" or "not a decided threshold".
- **M-3.** A threshold shown as picked, written, or justified: any candidate threshold sits with "not picked", "not decided", "straw man", "proposed, not a decided threshold", or an OQ. "Written down" and "justified" never sit with "yes" or "done" as a statement of fact; use "not recorded" with its caveat.
- **M-4.** Guard-list names: Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, plus Tobin, Ms. Rivera, Room 12. Search visible text, title, attributes, and comments.
- **M-5.** Child shown as closed, or a cohort shown as existing: "cohort" never sits with "exists" as a statement of fact unless quoted as the issue's "Depends on". Linear status is shown only as "Backlog".
- **M-6.** Close rule weakened: a line saying this child's "Done when" closes the child must sit with the parent close rule or "parent WVR-244 OQ-9". Any line saying instrumentation shipped closes a child must be a denial (for example "not when the instrumentation ships"). The issue's "Do not close this with a number invented at a desk" is issue text and is allowed as a quote.
- **M-7.** A default shown as a Jah decision: each default carries "default, pending Jah". (No defaults are proposed in rev 1.)
- **M-8.** This issue shown as an app build: "build" near WVR-246 sits with "not an app feature", "written, justified number", "threshold", or the quoted parent text about instrumentation.
- **M-9.** This pass's spec shown as the issue done: "spec is done" and "issue is done" are kept separate; "recorded as open" never counts as the threshold being written down. Search for "Likely" and "done as a flow step": pass only if absent, or replaced by "not stated" and "handoff spec written; Linear status Backlog".
- **M-10.** Promise words, or an issue warning restated as a goal: search for "guarantee", "guaranteed", "always", "never changes", "permanent", "final", "does not change". Pass only if absent, or quoted as issue text or as something not promised.
- **M-11.** An undefined issue term given a meaning: outside quoted issue text, every "silent days", "provisional", "gap", "justified", and "cohort" sits with "issue text", "OQ-n", or "not stated" in the same block.

Notes:
- M-1: "Decision" fails only when it labels the framing itself. Uses of "decision" for a choice Jah still has to make are not framing labels.
- M-2: "21" alone can hit other numbers (for example a date). List every "21" hit in the check output so Sequoia can check by eye.
- Whole-word matching: "surfaces" contains "face" and is not a hit.

Your say-so is not Jah's approval.
