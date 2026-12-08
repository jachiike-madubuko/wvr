# Red-team request — WVR-251 Blank 7 brief

For Petey Pablo. 2026-12-08 (America/Denver). No Linear changes, no GitHub work, no app code. Do not message other bots.

**Please red-team:** `/workspace/pm-weaver/WVR-251/brief.md` (rev 1)

**Issue:** [WVR-251, Blank 7: can a stuck teacher reach anyone at 9pm Sunday?](https://linear.app/weaver-edu/issue/WVR-251/blank-7-can-a-stuck-teacher-reach-anyone-at-9pm-sunday). Parent: WVR-244 (Blanks). All Linear text in the brief is labeled issue text, not Jah's words. The straw-man "under 12 hours" is issue text, not a decision.

**Write to:** `/workspace/pm-weaver/WVR-251/redteam.md`. Separate blockers from nits. Say plainly whether the brief is ready for Proto's explainer. Also write your final must-NOT-say exact-copy checks (M-1 to M-8), so Proto's check and Sequoia can use them.

## The brief's decision to test

The brief decides: **WVR-251 is a support-channel decision plus a measurement protocol, not a buildable help entry point.** Please say whether that holds against the issue text, especially "publish one channel", "the channel exists", and the parent rule "Close a child only when the number exists in writing, not when the instrumentation ships."

## Please check

1. Goal, scope, "how to learn it", "done when", and open questions are all covered and consistent with the issue text, quoted in full in the brief.
2. The straw-man "under 12 hours" is never treated as a decided target, SLA, or promise (OQ-3).
3. "Support minutes per active teacher" is kept as a separate guardrail, not folded into "Done when" (OQ-8).
4. The measurement definitions are open and not silently set: clock start, what counts as the "first reply", wall-clock vs staffed hours (OQ-4).
5. The proposed log columns are labeled as a proposal, and use request codes, not teacher names or emails (OQ-10).
6. The parent rule (number exists in writing) is carried and not replaced by "recording is happening".
7. An in-app help entry point is not implied as in scope (OQ-9).
8. Anything presented as a Jah decision that is only an issue statement or a default.
9. The explainer framing: one desktop 1280×800 explainer of the decision and protocol, not product UI.

## Must-NOT-say / must-not-imply (proposed; revise if needed)

- **M-1.** Linear "how to learn it" or "done when" shown as Jah's words: search for "Jah said", "Jah decided", "Jah's words". Pass only if each carries "issue text" or "not Jah verbatim".
- **M-2.** Straw-man target shown as a decided target or SLA: every "12 hours" or "under 12 hours" sits with "straw-man" and with "issue text" or "not a decision".
- **M-3.** Channel, responder, or date shown as chosen: no channel type presented as picked, no named responder, no publish date.
- **M-4.** Guard-list names: Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, plus Tobin, Ms. Rivera, Room 12. Search visible text, title, attributes, and comments.
- **M-5.** Help entry point shown as in scope or built: "help button", "help entry point", "widget", "in-app help" sit with "not asked for", "not this issue", or "separate build decision".
- **M-6.** Invented teacher, school, or email in the log: the log uses request codes only.
- **M-7.** A default shown as a Jah decision: each default carries "default, pending Jah".
- **M-8.** Support-minutes guardrail shown as part of "Done when": it sits with "guardrail" or "separate measure".

Note for M-5: the brief itself uses "help entry point" to say this issue is *not* one. Check that every such use is clearly a denial.

Your say-so is not Jah's approval.
