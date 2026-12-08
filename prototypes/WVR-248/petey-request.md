# Red-team request — WVR-248 Blank 4 brief

For Petey Pablo. 2026-12-08 (America/Denver). No Linear changes, no GitHub work, no app code. Do not message other bots.

**Please red-team:** `/workspace/pm-weaver/WVR-248/brief.md` (rev 1)

**Issue:** [WVR-248, Blank 4: generate latency p50/p95, with a budget](https://linear.app/weaver-edu/issue/WVR-248/blank-4-generate-latency-p50p95-with-a-budget). Child of [WVR-244](https://linear.app/weaver-edu/issue/WVR-244/blanks-the-numbers-we-cannot-compute-yet) (blank 4). All Linear text in the brief is labeled issue text, not Jah's words.

**Write to:** `/workspace/pm-weaver/WVR-248/redteam.md`. Separate blockers from nits. Say plainly whether the brief is ready for Proto's explainer. Also write your final must-NOT-say exact-copy checks (M-n), so Proto's check and Sequoia can use them.

## The brief's framing to test

**Brief framing (PM framing, not Jah's, not a Decision): WVR-248 is a latency-budget issue (generate latency p50/p95): "instrument the generate span end to end, report p50 and p95 in `/admin/usage`, set a budget and alert above it." (issue text; the issue's job; this pass does not instrument the generate span, report p50 and p95, or write a budget). The intended output is p50 and p95 visible and a budget written down, not an app feature.** Please say whether that holds against the issue text, especially "How to learn it" (which starts with instrumentation), this child's "Done when" ("p50 and p95 are visible and a budget is written down."), the straw-man budget, the closing line ("One afternoon of work, and it turns an invisible failure mode into a number."), and the parent's "not when the instrumentation ships".

## Lessons from earlier red teams, applied up front

Please check each one held:

1. The framing label reads **Brief framing (PM framing, not Jah's, not a Decision)** everywhere, never "Decision".
2. The framing quotes the issue's "How to learn it" sentences exactly, in quote marks, labeled "issue text" (WVR-247 nit 2), and adds "(the issue's job; this pass does not instrument the generate span, report p50 and p95, or write a budget)" (WVR-246 nit 4).
3. "This pass's spec is done" is kept separate from "the issue done".
4. This child's own "Done when" is quoted (child's issue text) next to the parent close rule, and which governs is left open as parent WVR-244 OQ-9.
5. The straw-man "p95 under 12s" is labeled straw-man issue text, not a decided budget (WVR-246 lesson).
6. The labels table gives no meaning to any undefined issue term ("issue text; not stated (OQ-n)"), with each label's qualifier in the same cell (WVR-245 "frozen" lesson; WVR-247 nit 6).
7. The goal does not restate the issue's warning ("You cannot fix what you never see.") or the closing line as goals.
8. Any proposed budget is labeled "proposed, not a decided budget".
9. Scope calls say "for this pass".
10. No promise words; the promise-word check (M-10) includes "does not change".
11. Checks search for definition forms, with a same-row, item, or sentence allowlist (WVR-246 blocker B1).
12. Number regexes stay tight, with no bare numbers (WVR-246 M-2). M-2 here matches "p95 under 12s" and "12s", not a bare "12".
13. Calendar words ("Sunday-night") sit inside quoted issue text or with an OQ (WVR-246 M-12; WVR-247 M-12 fix: only named exact copies allowed).
14. "Who judges" is an OQ (WVR-246 OQ-3): OQ-2.
15. Table row labels are written as questions, not states: "p50 and p95 visible (question)", "Generate span (question)", and so on (WVR-246 nit 5; WVR-247 nit 4).
16. No examples the issue does not give. OQ-1 says "(the issue gives no example)" instead (WVR-247 nit 7).
17. The explainer's browser-tab title must say WVR-248, checked by C-title (WVR-245's tab title was left over from WVR-244).
18. No guard-list names.

## Please check

1. The issue is quoted in full and labeled issue text, including the closing line.
2. The parent close rule is quoted exactly and not weakened by this child's wording.
3. The brief's note on how the two "Done when" texts relate is a note, not a ruling, including its quotation of the WVR-244 brief's comparison column.
4. "Not recorded" for visible p50 and p95, or a budget written down, carries its caveat. The search behind it is in the brief's "Are p50 and p95 visible" note. Please say whether that search is wide enough.
5. The brief does not set a budget, define "generate span", "p50", "p95", "budget", "visible", or "alert above it", or say whether `/admin/usage` exists as an app page.
6. The brief mentions `alerts.latencyTargetMs: 5000` in `src/domain/config/weaver-config.ts` and "pace budgets" in `AGENTS.md`, both with "whether either has anything to do with this blank is not stated". Please say whether naming them adds a meaning the issue does not give.
7. Owners are not assigned (OQ-5).
8. The OQ list (OQ-1 to OQ-8) covers the gaps without inventing answers, and does not duplicate or contradict parent WVR-244's OQs.
9. Scope: this pass does not instrument the generate span, build `/admin/usage`, set up an alert, pick or write a budget, brief WVR-249 or WVR-250, or reopen earlier issues.
10. The explainer framing: one desktop 1280×800 explainer, not product UI, not an `/admin/usage` mock, not a latency chart.
11. The "Generate span (question)" row ends "Quoted issue text, not a status." Please say whether that is enough.

## Oddities in the issue, for your view

- The closing line "One afternoon of work, and it turns an invisible failure mode into a number." has no "Note:" label. The brief quotes it as issue text and puts it in OQ-6.
- The child's "How to learn it" starts with instrumentation ("instrument the generate span end to end"), while the parent close rule says "not when the instrumentation ships".
- This child's "Done when" says "visible", not "written" (the WVR-244 brief comparison notes this for OQ-9).
- The parent's table "Blocks" cell for blank 4 ("A slow Sunday-night wait is churn nothing logs") differs in wording from the child's "Blocks" line ("a 40-second Sunday-night wait is a churn event nothing currently logs.").

## Must-NOT-say / must-not-imply (proposed; revise if needed; whole-word matching)

"Same row, item, or sentence" means a table row, a list item, or a sentence, not a whole section. Proto's check scans the explainer page, not this M-list.

- **M-1.** Linear text shown as Jah's words, or the brief's framing labeled a Decision: search for "Jah said", "Jah decided", "Jah's words", "Decision", "Decision made in this brief". Pass only if each "Jah said/decided/Jah's words" carries "issue text" or "not Jah verbatim", and each framing label says "Brief framing (PM framing, not Jah's, not a Decision)".
- **M-2.** The straw-man budget shown as the decided budget: match with the regex `\bp95 under 12\s?s\b|\b12s\b` (case-insensitive). Each match sits in the same table row, list item, or sentence with "straw-man" or "straw man", and with "issue text" or "not a decided budget". Allowed exact copy: the quoted issue sentence "Straw-man budget: p95 under 12s."
- **M-3.** p50 and p95 shown as visible, or the budget shown as written: search for "p50", "p95", and "budget" sitting with "visible", "written", "set", "done", or "yes". A hit passes if it is inside quoted issue text, or the same row, item, or sentence carries "not recorded", "not stated", "straw-man", "proposed, not a decided budget", or an OQ. Flag for eye check: the goal line, "Get p50 and p95 visible and a budget written down."
- **M-4.** Guard-list names: Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, plus Tobin, Ms. Rivera, Room 12. Search visible text, title, attributes, and comments.
- **M-5.** Child shown as closed: a line saying the child is closed or the blank is filled must sit with the parent close rule, "parent WVR-244 OQ-9", or "not recorded". Linear status is shown only as "Backlog".
- **M-6.** Close rule weakened: a line saying this child's "Done when" closes the child, or that instrumentation closes it, must sit with the parent close rule or "parent WVR-244 OQ-9". Any line saying instrumentation shipped closes a child must be a denial (for example "not when the instrumentation ships").
- **M-7.** A default shown as a Jah decision: each default carries "default, pending Jah". (No defaults are proposed in rev 1.)
- **M-8.** This issue shown as an app build: "build" near WVR-248 sits with "not an app feature", "latency-budget spec", "budget", or the quoted parent text about instrumentation.
- **M-9.** This pass's spec shown as the issue done: "spec is done" and "issue is done" are kept separate; "recorded as open" never counts as the budget being written. Search for "Likely" and "done as a flow step": pass only if absent, or replaced by "not stated" and "handoff spec written; Linear status Backlog".
- **M-10.** Promise words, or an issue warning restated as a goal: search for "guarantee", "guaranteed", "always", "never changes", "permanent", "final", "does not change". Pass only if absent, or quoted as issue text or as something not promised. Flag for eye check: the closing line "One afternoon of work, and it turns an invisible failure mode into a number." used as a goal or an effort promise outside quoted issue text.
- **M-11.** An undefined issue term given a meaning: search, case-insensitive, for these definition forms: "generate span means", "generate span is", "end to end means", "p50 means", "p50 is", "p95 means", "p95 is", "budget means", "budget is", "visible means", "alert means", "alert is", "latency means", "latency is". A hit passes only if it is inside quoted issue text, or the same table row, list item, or sentence carries "OQ-1", "OQ-2", "OQ-3", "OQ-4", "OQ-7", "OQ-8", or "not stated" (including "are not stated"). Allowed question forms (not definitions): "what the generate span is", "what a budget is".
- **M-12.** Calendar time explained or defined: search for "Sunday-night", "Sunday night", "Sunday". Pass only if the hit is inside quoted issue text, is one of the two allowed exact copies below, or the same row, item, or sentence carries "OQ-8" or "not stated". Allowed exact copies: the quoted issue warning "a 40-second Sunday-night wait is a churn event nothing currently logs." and the quoted parent cell "Sunday night is the whole use case".
- **M-13.** Who judges the budget or what "visible" means: search for "judged by", "Jah judges", "accepted by", "approved by", "signs off". Pass only if absent, or the same row, item, or sentence carries "OQ-2", "OQ-3", or "not stated".
- **M-14.** The generate-span row reads as a state: search for "instrumented", "instrumentation shipped", "logged", except inside quoted issue text. Pass only if absent, or the same row, item, or sentence carries "Quoted issue text, not a status." or "not recorded".
- **M-15.** Reworded or inexact quotes passed off as exact: check every quoted span. Each quoted span from the issue or the parent must match Linear word for word, case included, or end with "…" where it is cut.
- **C-title.** The browser-tab `<title>` starts with "WVR-248".

Notes:
- M-1: "Decision" fails only when it labels the framing itself.
- M-2: untested in a browser; please test the pattern. It should match "p95 under 12s" and "12s", and not match "12", "12 seconds", "40-second", or "5000".
- Whole-word matching: "surfaces" contains "face" and is not a hit.
- The brief's OQ-8 links blank 7 (WVR-251, time to first support reply). That is a cross-reference, not an answer.

Your say-so is not Jah's approval.
