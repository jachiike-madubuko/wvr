# Red-team request — WVR-247 Blank 3 brief

For Petey Pablo. 2026-12-08 (America/Denver). No Linear changes, no GitHub work, no app code. Do not message other bots.

**Please red-team:** `/workspace/pm-weaver/WVR-247/brief.md` (rev 1)

**Issue:** [WVR-247, Blank 3: seasonality — count planning-active weeks, not calendar weeks](https://linear.app/weaver-edu/issue/WVR-247/blank-3-seasonality-count-planning-active-weeks-not-calendar-weeks). Child of [WVR-244](https://linear.app/weaver-edu/issue/WVR-244/blanks-the-numbers-we-cannot-compute-yet) (blank 3). All Linear text in the brief is labeled issue text, not Jah's words.

**Write to:** `/workspace/pm-weaver/WVR-247/redteam.md`. Separate blockers from nits. Say plainly whether the brief is ready for Proto's explainer. Also write your final must-NOT-say exact-copy checks (M-n), so Proto's check and Sequoia can use them.

## The brief's framing to test

**Brief framing (PM framing, not Jah's, not a Decision): WVR-247 is a denominator-rule issue (seasonality): record each design partner's term dates and breaks, count planning-active weeks rather than calendar weeks, and write the adjustment into the ledger (issue text, reworded; the issue's job; this pass does not write the denominator rule or store the term calendar). The intended output is a written denominator rule and a term calendar stored per partner, not an app feature.** Please say whether that holds against the issue text, especially "How to learn it" (which adds the ledger), this child's "Done when" ("the denominator rule is written and the term calendar is stored per partner"), the filing note, and the parent's "Five of the seven are instrumentation you build".

## Lessons from earlier red teams, applied up front

Please check each one held:

1. The framing label reads **Brief framing (PM framing, not Jah's, not a Decision)** everywhere, never "Decision".
2. The framing adds "(the issue's job; this pass does not write the denominator rule or store the term calendar)", so it does not read as an action for this pass (WVR-246 nit 4).
3. "This pass's spec is done" is kept separate from "the issue done".
4. This child's own "Done when" is quoted (child's issue text) next to the parent close rule, and which governs is left open as parent WVR-244 OQ-9.
5. The labels table gives no meaning to any undefined issue term ("issue text; not stated (OQ-n)"). This is the WVR-245 "frozen" lesson.
6. The goal does not restate the issue's warnings ("You would kill a working product on a calendar artifact.") as goals.
7. Any proposed rule or adjustment is labeled "proposed, not a decided rule".
8. Scope calls say "for this pass".
9. No promise words; the promise-word check (M-10) includes "does not change".
10. Checks search for definition forms, with a same-row, item, or sentence allowlist (WVR-246 blocker B1).
11. Number regexes stay tight, with no bare numbers (WVR-246 M-2).
12. Calendar words sit with an OQ, or inside quoted issue text (WVR-246 M-12).
13. "Who judges" is an OQ (WVR-246 OQ-3): OQ-2 and OQ-4.
14. Table row labels are written as questions, not states: "Denominator rule (question)", "Term calendar (question)", and so on (WVR-246 nit 5).

## Please check

1. The issue is quoted in full and labeled issue text, including the filing note.
2. The parent close rule is quoted exactly and not weakened by this child's wording.
3. The brief's note on how the two "Done when" texts relate is a note, not a ruling.
4. "Not recorded" for a written denominator rule or stored term calendar carries its caveat. The `AGENTS.md` search behind it is in the brief's "Is a denominator rule written" note.
5. The brief does not write a denominator rule, define "planning-active weeks", "the adjustment", "the ledger", "week-2 return", or "design partner", or say which breaks count.
6. The filing note's dates ("27 November", "between now and January") are not shown as a live deadline or a current window.
7. Owners are not assigned (OQ-5).
8. The OQ list (OQ-1 to OQ-8) covers the gaps without inventing answers, and does not duplicate or contradict parent WVR-244's OQs or WVR-246's OQ-2.
9. Scope: this pass does not collect term dates, store a calendar, compute or adjust numbers, contact partners, brief WVR-248 to WVR-250, or reopen earlier issues.
10. The explainer framing: one desktop 1280×800 explainer, not product UI, not a chart of weeks.
11. The "Term calendar (question)" row says "Stored: not recorded" and adds "This row lists issue steps; it does not show them done." Please say whether that is enough, or whether a shorter wording is better.

## Must-NOT-say / must-not-imply (proposed; revise if needed; whole-word matching)

"Same row, item, or sentence" means a table row, a list item, or a sentence, not a whole section. Proto's check scans the explainer page, not this M-list.

- **M-1.** Linear text shown as Jah's words, or the brief's framing labeled a Decision: search for "Jah said", "Jah decided", "Jah's words", "Decision", "Decision made in this brief". Pass only if each "Jah said/decided/Jah's words" carries "issue text" or "not Jah verbatim", and each framing label says "Brief framing (PM framing, not Jah's, not a Decision)".
- **M-2.** The filing-note dates shown as a live deadline or a current window: match with the regex `\b27[- ]November\b|\bbetween now and January\b` (case-insensitive). Each match sits in the same row, item, or sentence as "issue text" and "Note", or with "OQ-6". Flag for eye checks (not automatic fails): "deadline", "overdue", "until January". The note's "now" is the filing date, 27 November; the page must not say the window is open or closed today.
- **M-3.** The denominator rule, the adjustment, or the term calendar shown as written or stored: "denominator rule", "adjustment", and "term calendar" never sit with "written", "stored", "done", or "yes" as a statement of fact; use "not recorded" with its caveat. Any candidate rule or adjustment sits with "proposed, not a decided rule" or an OQ.
- **M-4.** Guard-list names: Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, plus Tobin, Ms. Rivera, Room 12. Search visible text, title, attributes, and comments.
- **M-5.** Child shown as closed: a line saying the child is closed or the blank is filled must sit with the parent close rule, "parent WVR-244 OQ-9", or "not recorded". Linear status is shown only as "Backlog".
- **M-6.** Close rule weakened: a line saying this child's "Done when" closes the child must sit with the parent close rule or "parent WVR-244 OQ-9". Any line saying instrumentation shipped closes a child must be a denial (for example "not when the instrumentation ships").
- **M-7.** A default shown as a Jah decision: each default carries "default, pending Jah". (No defaults are proposed in rev 1.)
- **M-8.** This issue shown as an app build: "build" near WVR-247 sits with "not an app feature", "denominator-rule spec", "rule", or the quoted parent text about instrumentation.
- **M-9.** This pass's spec shown as the issue done: "spec is done" and "issue is done" are kept separate; "recorded as open" never counts as the rule being written. Search for "Likely" and "done as a flow step": pass only if absent, or replaced by "not stated" and "handoff spec written; Linear status Backlog".
- **M-10.** Promise words, or an issue warning restated as a goal: search for "guarantee", "guaranteed", "always", "never changes", "permanent", "final", "does not change". Pass only if absent, or quoted as issue text or as something not promised.
- **M-11.** An undefined issue term given a meaning: search, case-insensitive, for these definition forms: "planning-active means", "planning-active week means", "planning-active is", "planning active =", "seasonality means", "denominator rule means", "denominator means", "adjustment means", "ledger means", "ledger is", "term calendar means", "design partner means", "design partner is", "week-2 return means", "week-2 return is", "calendar artifact means". A hit passes only if it is inside quoted issue text, or the same table row, list item, or sentence carries "OQ-1", "OQ-2", "OQ-3", "OQ-4", "OQ-8", or "not stated" (including "are not stated").
- **M-12.** Calendar time explained or defined: search for "late October", "winter break", "half-term", "weekend", "weekends", "holiday", "holidays", "school break", "term dates". Pass only if the hit is inside quoted issue text, or is a search or out-of-scope list of terms (for example the `AGENTS.md` search), or the same row, item, or sentence carries "OQ-1", "OQ-2", "OQ-4", "OQ-6", "OQ-8", "not stated", or "issue text, reworded".
- **M-13.** Who judges the rule, the adjustment, or the calendar: search for "judged by", "Jah judges", "accepted by", "approved by", "signs off". Pass only if absent, or the same row, item, or sentence carries "OQ-2", "OQ-4", or "not stated".

Notes:
- M-1: "Decision" fails only when it labels the framing itself.
- M-2: tested by the PM bot. The pattern matches "27 November" and "27-November", and does not match "week-2 return", "2026-11-27", "line 27", "WVR-227", or a bare "January".
- Whole-word matching: "surfaces" contains "face" and is not a hit.
- The brief's relation note links OQ-8 to WVR-246 OQ-2 (weekends, holidays, and school breaks as silent days). That is a cross-reference, not an answer.

Your say-so is not Jah's approval.
