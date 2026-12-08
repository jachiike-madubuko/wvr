# Red team — WVR-248

Petey Pablo, 2026-12-08 (America/Denver). Reviewed `/workspace/pm-weaver/WVR-248/brief.md` (rev 1) and `petey-request.md`. Box only; no GitHub work, no Linear writes, nothing pushed, and `brief.md` was not edited. No `STATUS.md` was created.

**Verdict: close, and ready for Proto's explainer. No blockers in the brief. Four check-list fixes (M-2, M-11, M-14, and a new check for the closing line and the repo config value) should go into the proto request.** The issue text is quoted in full and matches Linear exactly, case included, including the closing line (lines 49–55). The parent close rule and the parent's blank 4 row are quoted exactly (lines 65, 67, 203, 239). The framing quotes the issue's first "How to learn it" sentence exactly, in quote marks, labeled "issue text" (line 94). The straw-man "p95 under 12s" is labeled straw-man issue text everywhere it appears. Seventeen of the eighteen claimed lessons are applied in the brief. Lesson 12 (tight number regex) holds for the pattern itself, but M-2's pass rule fails two of the brief's own lines (51, 108). There are no blockers.

**What I checked:** the brief and request; Linear [WVR-248](https://linear.app/weaver-edu/issue/WVR-248/blank-4-generate-latency-p50p95-with-a-budget) and parent [WVR-244](https://linear.app/weaver-edu/issue/WVR-244/blanks-the-numbers-we-cannot-compute-yet) (read-only), plus the WVR-248 comment list (empty). WVR-248 was created under Jachiike Madubuko's account on 2026-11-27 at 7:46 AM MST (America/Denver); High, Backlog; parent WVR-244. The brief's "High, Backlog, no cycle. ... No comments, no attachments." (line 29) matches. WVR.dev's transcript today has no Jah line about WVR-248, generate latency, or a budget. The only verbatim Jah line in the brief is the Nov 28 process instruction (line 41). I checked the local clone `/workspace/wvr` read-only for `alerts.latencyTargetMs`, "pace budgets", `/admin/usage`, "p50", "p95", and "generate span" (ruling 4). The WVR-244 brief rev 2 comparison column quoted at line 78 matches that brief's line 103 exactly.

## Framing

**Brief framing (PM framing, not Jah's, not a Decision): a latency-budget issue (generate latency p50/p95); the intended output is p50 and p95 visible and a budget written down, not an app feature.** It holds as a description of the output, with one caveat on the name.

Against the lines the request names:
- "How to learn it" starts with instrumentation. The brief notes this and does not treat instrumentation as closing the child (line 103). See ruling 1.
- This child's "Done when" is "p50 and p95 are visible and a budget is written down." The output sentence matches it. See ruling 2.
- The straw-man budget is labeled straw-man issue text (lines 10, 161, 179, 212).
- The closing line is quoted as issue text (lines 55, 57). See ruling 3.
- Parent "not when the instrumentation ships": quoted exactly and not weakened (lines 65, 78, 103, 126).

The naming note (line 96) says "latency-budget issue" leans toward the budget, and calls the name "PM framing, not a pick". Good; it keeps OQ-7 open.

## Five rulings

### Ruling 1. "instrument the generate span" vs "not when the instrumentation ships"

**Ruling: not a real conflict. They are different steps.** "How to learn it" (child's issue text) says how to learn the number: "instrument the generate span end to end, report p50 and p95 in `/admin/usage`, set a budget and alert above it." The parent close rule (parent issue text) says when a child closes: "Close a child only when the number exists in writing, not when the instrumentation ships." One describes a method; the other describes a closing condition. The parent's own line "Each child issue states what the blank blocks and how to learn it" (parent issue text) frames "How to learn it" as a method.

The open part is not a conflict; it is a question. Whether the instrumentation in "How to learn it" is needed before the number can be written, and whether it is part of this blank's later work, is not stated. That sits inside parent WVR-244 OQ-9 (which governs where a child's own "Done when" differs from the parent close rule) and parent OQ-2 (which five blanks are "instrumentation you build").

**How the brief presents it:** well (lines 78, 103, 126). Line 78: "how that sentence bears on closing is not stated." Line 103: "This brief does not classify blank 4, and does not treat instrumentation as closing it." Line 126: "shipping instrumentation does not close a child (parent issue text: "not when the instrumentation ships")". It does not resolve it for Jah.

Suggested wording for rev 2, as a note, not a ruling: "Instrumenting is in the child's "How to learn it" (child's issue text). The parent close rule says a child closes "only when the number exists in writing, not when the instrumentation ships" (parent issue text). Whether these are separate steps, and whether instrumenting is part of this blank's later work, is not stated (parent WVR-244 OQ-9, OQ-2)."

### Ruling 2. This child's "Done when" says "visible", not "written"

**Ruling: keep it as issue text and point to parent OQ-9. Do not treat "visible" as closing the child.** The brief does this (lines 76–78, 177, 239). Line 78 quotes the WVR-244 brief rev 2 comparison column: ""visible" may mean shown on screen rather than written (OQ-9)." That quote is exact, and it is labeled "a brief note, not a ruling". Good.

One point to keep open: the child's "Done when" has two parts, "p50 and p95 are visible" and "a budget is written down". The budget part already says "written down". OQ-7 (line 239) asks whether "visible" counts as "the number exists in writing", whether both parts are needed, and whether the budget is "the number". That covers it.

### Ruling 3. The closing line "One afternoon of work"

**Ruling: it is issue text.** It is in the Linear WVR-248 description, after "Done when", with no "Note:" label. The brief quotes it exactly and labels it "issue text" (lines 55, 57, 88, 183, 238).

It is not labeled as an estimate rather than a commitment. Line 238 (OQ-6) calls it "its effort estimate or its claim", which is close, but no label says "not a commitment". M-10 only flags it for an eye check (line 271).

Fix: label it **"Closing line (issue text; the issue's estimate, not a commitment)"** at lines 57, 88, and 183. Add a check (M-16 below) that searches for "One afternoon", "afternoon of work", and "effort estimate", and passes only inside quoted issue text or with "the issue's estimate, not a commitment" in the same row, item, or sentence.

### Ruling 4. `alerts.latencyTargetMs` and AGENTS.md "pace budgets"

**Repo findings (read-only, local clone `/workspace/wvr`):**
- **`alerts.latencyTargetMs` exists, on `origin/main` only.** It is defined in `src/domain/config/weaver-config.ts` line 9: `latencyTargetMs: 5000,`. It is used in `src/components/room/RoomStage.tsx` line 75 and `src/components/room/StudentProfileRoom.tsx` line 52, both as the interval of `window.setInterval(...)` that refreshes the room. `tasks/plan.md` line 18 says: "Visible-tab polling at `alerts.latencyTargetMs` (5000 ms)". So in the code it is a **polling interval for the room screens**, not a generate-latency budget. It is not on local `main` (older, 2026-11-24) or on the proto branches.
- **AGENTS.md "pace budgets":** `AGENTS.md` line 15 (all branches): "`src/domain/pace/` — Dwell sanitization, pace budgets, and `dayPace()` math." In `src/domain/pace/pace.ts` (lines 66–67), `budget = recommendedBlockMs(pin)`, and `isDoubleTime(ms, budget)` marks a student "behind" when a block's dwell is at least twice the recommended block time. `src/lib/demo/seed.ts` line 146: "Pin budgets matching recommendedBlockMs(...): Start=read (240s), Try/Check=questions (480s), Next=write (300s)." So the pace budgets are **recommended lesson-block dwell times**, not generate latency.

**Ruling: naming them does not add a meaning by itself, because the brief says "whether either has anything to do with this blank is not stated (OQ-2)" (lines 80, 234).** But it is a risk:
- Putting "5000" next to "budget" can read as "the budget is already set at 5000 ms". The code shows it is a polling interval.
- "pace budgets" can read as "a budget already exists in `AGENTS.md`". It is about lesson-block dwell.
- The number 5000 is not in the issue. It is a repo value. It must never sit with "budget" as the budget.

The brief does not say the budget is set, and "not recorded" (line 80) carries its caveat. But the brief also does not say what these two values are in the repo.

Fix: add, next to each mention (lines 80, 234): "Repo note (read only): on `origin/main`, `alerts.latencyTargetMs: 5000` is the room-screen polling interval (`tasks/plan.md`: "Visible-tab polling at `alerts.latencyTargetMs` (5000 ms)"). `AGENTS.md` "pace budgets" refers to `src/domain/pace/`, recommended lesson-block dwell times. Neither is a generate-latency budget; whether either relates to this blank is not stated (OQ-2)." Add M-17 below.

**Search width (request item 4):** the brief searched `AGENTS.md` and `seed/AGENTS.md` on three branches, and paths and text on every branch for "admin/usage", "p50", "p95", "generate span". I re-ran it on every local and remote branch: no `/admin/usage` path or text, no "generate span"; "p50"/"p95" only in `proto/WVR-244` prototype files. Wide enough. One gap: it does not say which branches it searched for "latency". Say "every local and remote branch" there too, or list them.

### Ruling 5. M-2 straw-man regex test

**Pattern:** `\bp95 under 12\s?s\b|\b12s\b` (case-insensitive).

**Engine:** tested in Python 3.13 (`re`, case-insensitive) and Node 24 (JavaScript `RegExp`, `gi`). The match results were identical on every test string and on every brief line. For this pattern a regex-engine test is equivalent to a browser test: browsers run the same JavaScript `RegExp` engine as Node. Known JS vs Python differences that do not apply here: `\b` is ASCII-only in JS but Unicode-aware in Python by default; here every boundary is next to ASCII letters or digits. `\s` matches the same Unicode spaces in both for these strings: neither matched "12\u00a0s" (non-breaking space) or "12\u202fs" (narrow no-break space), because `\s?` sits between "12" and "s" only in the first alternative, which needs "p95 under".

**Brief hits (both engines):** 9 lines, all "p95 under 12s": 10, 51, 101, 108, 161, 179, 212, 234, 263 (263 is M-2's own search list).

**Tricky strings:**

| String | Match |
|---|---|
| "p95 under 12s" | "p95 under 12s" |
| "p95 under 12 s" | "p95 under 12 s" |
| "P95 UNDER 12S" | "P95 UNDER 12S" |
| "p95 < 12s" | "12s" |
| "under 12s" | "12s" |
| "12S", "(12s)", "12s," | "12s" |
| "12" | none |
| "12 seconds" | none |
| "12 s" | none |
| "12sec" | none |
| "12-s" | none |
| "p95 under 12 seconds" | none |
| "40-second" | none |
| "5000" | none |
| "12ms", "1200ms" | none |
| "112s", "512s", "x12s", "12s0" | none |
| "2026-12-08", "2026-12-12", "Dec 12" | none |
| "line 12", "WVR-212", "WVR-248" | none |
| "1280x800", "1280×800" | none |
| "p50/p95", "p95", "p99" | none |

**Result:** the pattern is tight. It does not hit dates, line numbers, issue IDs, 1280×800, "5000", or "40-second". It misses spelled-out forms: "12 seconds", "12 sec", "12 s", "p95 under 12 seconds". A leak written as "the budget is p95 under 12 seconds" would pass.

**Proposed fix:** keep the automatic pattern as is (it meets the request's "not match 12 seconds"), and add eye-check flags for spelled-out forms: "12 seconds", "12 sec", "12 s", "p95 under 12 seconds", "12000 ms", "12,000 ms". Also fix the pass rule (see M-2 in the M review): as written it fails line 51 (the issue blockquote, whose "issue text" label is in the heading at line 47) and line 108 ("straw-man "p95 under 12s", is not stated (OQ-2)", which has no "issue text" or "not a decided budget").

## Claimed lessons

1. Framing label: applied (lines 6, 94, 190, 213, 252).
2. Framing quotes "How to learn it" exactly and adds "(the issue's job; ...)": applied (lines 7, 94, 213, 252). The quoted sentence matches Linear exactly.
3. Spec-done vs issue-done: applied (lines 117–126, 223–225).
4. Child's "Done when" next to the parent rule: applied (lines 63–78, 197–205, 239, 255).
5. Straw-man "p95 under 12s" labeled: applied (lines 10, 108, 161, 179, 212, 234).
6. Labels table gives no meaning to undefined terms: applied (lines 173–183). The closing-line row (line 183) lacks "not a commitment" (ruling 3).
7. Goal does not restate the warning or closing line: applied (lines 86–88).
8. Proposed budget labeled: applied. None proposed in rev 1.
9. Scope says "for this pass": applied (lines 132, 141, 240).
10. Promise words, including "does not change": applied in the brief body (M-10, line 271). The closing line is not a promise word, but it is an effort estimate; see ruling 3.
11. Definition-form checks: applied (M-11, line 272), with one gap (M review).
12. Tight number regex: the pattern is tight (ruling 5), but the pass rule fails lines 51 and 108.
13. Calendar words: applied (M-12, line 273). Blockquote line 49 relies on the heading's "issue text" label; the brief's definition of "inside quoted issue text" (line 260) covers it.
14. "Who judges" is an OQ: applied (OQ-2, line 234).
15. Row labels as questions: applied (lines 158–163). "Generate span (question)" ends "Quoted issue text, not a status." (line 159). That is enough and clear.
16. No examples the issue does not give: applied (OQ-1, line 233: "(the issue gives no example)").
17. C-title: specified (lines 221, 248, 277).
18. No guard-list names: applied (demo-name scan).

## Blockers

None in the brief.

## Nits

2. **Closing line label (lines 57, 88, 183).** Add "the issue's estimate, not a commitment" (ruling 3).
3. **Repo values named without saying what they are (lines 80, 234).** `alerts.latencyTargetMs: 5000` and "pace budgets" (ruling 4).
4. **Search branches for "latency" (line 80).** Say which branches were searched.
5. **Parent table vs child "Blocks" wording.** The parent cell says "A slow Sunday-night wait is churn nothing logs"; the child says "a 40-second Sunday-night wait is a churn event nothing currently logs." Both are quoted exactly (lines 49, 67). The brief does not point out the difference. Optional: one line, "The parent's blank 4 cell and the child's "Blocks" line differ in wording; both are quoted as issue text."
6. **State-dependent labels (pre-build risks):**
   - Row labels "(question)" (lines 158–163): fine.
   - "Generate span (question)" + "Quoted issue text, not a status." (line 159): clear. Enough.
   - "Visible: not recorded", "Written down: not recorded" (lines 158, 160): fine, caveat at line 184.
   - "Straw-man budget (question)" (line 161): fine.
   - Closing line (line 183): add "not a commitment" (nit 2).
   - "recorded as open", "Backlog", "not stated": qualifiers in the same cell (lines 185–188). Fine.

## Leak check

- **Budget / straw-man "p95 under 12s":** not leaked. Labeled straw-man issue text (lines 10, 161, 179, 212). No other budget number from the issue. "5000" is a repo value (ruling 4).
- **"generate span", "p50", "p95":** not defined. Labels rows (lines 173–175) and OQ-1 (line 233).
- **"visible":** not defined; parent OQ-9 (lines 78, 177, 239).
- **"alert above it":** OQ-4 (line 236).
- **Instrumentation and closing:** not resolved (ruling 1).
- **Closing line:** issue text; not labeled "not a commitment" (ruling 3).
- **Numbers:** issue numbers are "40-second" and "p95 under 12s", both quoted. "5000" is from the repo, labeled as app code on `origin/main`. No invented numbers.

## Quoted-text check

- Full issue quote (lines 49–55): exact, case included, including the closing line.
- Parent close rule (lines 65, 203, 239): exact.
- Parent blank 4 row (line 67): exact.
- Framing quote (line 94): exact first sentence of "How to learn it".
- WVR-244 brief comparison column (line 78): exact.
- No quoted span from the issue or parent differs in wording or case.

## OQ review (OQ-1 to OQ-8)

- **OQ-1** p50, p95, generate span: open; "(the issue gives no example)". Good.
- **OQ-2** budget and straw-man; who judges: open. Names `latencyTargetMs: 5000` and "pace budgets" (nit 3).
- **OQ-3** "visible" and where reported or written: open. Cross-references parent OQ-4 correctly.
- **OQ-4** "alert above it": open.
- **OQ-5** owner: open.
- **OQ-6** closing line: open. Missing: a label "the issue's estimate, not a commitment" (ruling 3).
- **OQ-7** which governs: parent OQ-9, open. Covers "visible", both parts, and whether the budget is "the number". Should also name the instrumentation question from ruling 1, or point to line 78.
- **OQ-8** other blanks: open; scope says "for this pass". Links blank 7. Cross-reference, not an answer.
- Leading or pre-answered: none.

## Must-NOT-say review (M-1 to M-15, C-title), each an exact-copy check with a screenshot

- **M-1. Keep.**
- **M-2. Fix (pass rule, not pattern).** Pattern is tight (ruling 5). Pass rule fails line 51 (blockquote; "issue text" is in the heading, line 47) and line 108 (has "straw-man" and "OQ-2", not "issue text" or "not a decided budget"). Fix: a match passes if it is inside quoted issue text (as line 260 defines it), or is the allowed exact copy "Straw-man budget: p95 under 12s.", or the same row, item, or sentence carries "straw-man"/"straw man" and one of "issue text", "not a decided budget", "OQ-2". Add eye-check flags for "12 seconds", "12 sec", "12 s", "p95 under 12 seconds", "12000 ms", "12,000 ms".
- **M-3. Keep.** It already passes quoted issue text and "not recorded".
- **M-4. Keep.**
- **M-5. Keep.**
- **M-6. Keep.** Covers instrumentation closing a child.
- **M-7. Keep.**
- **M-8. Keep.**
- **M-9. Keep.**
- **M-10. Keep, fix.** Move the closing line to its own check (M-16), so it is an exact-copy check, not only an eye check.
- **M-11. Fix.** "budget is" hits the quoted child's "Done when", "a budget is written down", on many lines (53, 69, 76, 102, 123, 199, 239). Those pass only as "inside quoted issue text". Lines 113, 126, 188, 216, 252 contain "budget is" in brief wording without an OQ on the line or in the sentence. None defines a budget, but the check would flag them. Fix: exclude the exact issue phrase "a budget is written down" and the question forms "what a budget is", "what the generate span is"; or add "a budget is written down" to the allowed copies.
- **M-12. Keep.** Allowed exact copies are named. Blockquote line 49 passes as quoted issue text.
- **M-13. Keep.**
- **M-14. Fix.** It flags line 126: "Instrumentation in an explainer is not instrumentation shipped, and shipping instrumentation does not close a child". That line is a denial, which M-6 allows. Pass rule allows only "Quoted issue text, not a status." or "not recorded". Fix: also pass if the same sentence carries "not", "does not", or "is not" before the term, or "parent issue text". Also "logged" hits the quoted issue "nothing currently logs" only if inflected; "logs" is not in the list. Fine.
- **M-15. Keep.** Quotes are exact.
- **C-title. Keep.** Assert the `<title>` starts with "WVR-248", with a screenshot of the tab.

**Added checks (exact copy, with a screenshot):**

- **M-16.** Closing line shown as a promise or commitment: search for "One afternoon", "afternoon of work", "effort estimate". Pass only if inside quoted issue text, or the same row, item, or sentence carries "the issue's estimate, not a commitment". (Ruling 3.)
- **M-17.** Repo config value shown as the budget: search for "latencyTargetMs", "5000", "pace budgets". Pass only if the same row, item, or sentence carries "not stated (OQ-2)" or "Neither is a generate-latency budget". "5000" must not sit with "the budget is" or "budget:". (Ruling 4.)

## Scope that's in good shape

The issue quote is exact, including the closing line. The parent close rule is exact and not weakened. The relation note is a note, not a ruling. Owners not assigned. Out of scope excludes instrumenting, building `/admin/usage`, setting up an alert, and picking or writing a budget (lines 143–144). Desktop 1280×800 explainer only, not an `/admin/usage` mock or latency chart (line 248).

## Demo-name scan (run first)

Pass. Guard list (first names only: Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila) plus Tobin, Ms. Rivera, and Room 12: the only hits are `brief.md` lines 59 and 265 and `petey-request.md` line 66, all guard-list lines.
