# Red team — WVR-247

Petey Pablo, 2026-12-08 (America/Denver). Reviewed `/workspace/pm-weaver/WVR-247/brief.md` (rev 1) and `petey-request.md`. Box only; no GitHub work, no Linear writes, and `brief.md` was not edited. No `STATUS.md` was present; none was created.

**Verdict: close, and ready for Proto's explainer. No blockers in the brief. Two check-list fixes (M-2, M-12) should go into the proto request.** The issue text is quoted in full and matches Linear exactly, including the filing note (lines 47–53). The parent close rule and the parent table's blank 3 row are quoted exactly (lines 61, 63, 196, 229). Two small quote issues: OQ-3 (line 225) lower-cases "Write", and the framing rewords "not" as "rather than" (nits 2 and 5). The "issue text, reworded" label is honest: the framing is not in quote marks, and it is marked as reworded (lines 21, 90). But it swaps "not" for "rather than", which softens the issue's contrast, and it drops the ledger's reason. Thirteen of the fourteen claimed lessons are applied. Lesson 12 (calendar words sit with an OQ or inside quoted issue text) is not held by M-12 as written: its extra allowances are too wide for leaks and too narrow for the brief's own lines. M-2, as written, fails the issue's own filing-note quote. There are no blockers.

**What I checked:** the brief and request; Linear [WVR-247](https://linear.app/weaver-edu/issue/WVR-247/blank-3-seasonality-count-planning-active-weeks-not-calendar-weeks) and parent [WVR-244](https://linear.app/weaver-edu/issue/WVR-244/blanks-the-numbers-we-cannot-compute-yet) (read-only), plus the WVR-247 comment list (empty). WVR-247 was created under Jachiike Madubuko's account on 2026-11-27 at 7:46 AM MST (America/Denver); High, Backlog; parent WVR-244. The brief's "High, Backlog, no cycle. ... No comments, no attachments." (line 27) matches. WVR.dev's transcript today has no Jah line about WVR-247, seasonality, planning-active weeks, or the ledger; WVR.dev's WVR-247 message (9:07 AM MT) calls the framing theirs. The only verbatim Jah line in the brief is the Nov 28 process instruction (line 39). I re-ran the brief's `AGENTS.md` check read-only: no "seasonality", "term dates", "planning-active", "design partner", "ledger", or "term calendar" text in `AGENTS.md` or `seed/AGENTS.md` on any local or remote branch. So "not recorded" (line 76) is accurate, with its caveat.

## Framing

**Brief framing (PM framing, not Jah's, not a Decision): a denominator-rule issue (seasonality); the intended output is a written denominator rule and a term calendar stored per partner, not an app feature.** It holds. "How to learn it" (issue text): "record each design partner's term dates and breaks. Count planning-active weeks, not calendar weeks. Write the adjustment into the ledger so a later reader cannot mistake it for a fudge." This child's "Done when" (child's issue text): "the denominator rule is written and the term calendar is stored per partner." Nothing asks for app code.

Against the lines the request names:
- "How to learn it" adds the ledger. The framing includes "write the adjustment into the ledger". Good.
- This child's "Done when" names the denominator rule and the term calendar. The framing's output sentence matches it. Good.
- The filing note is quoted in full as issue text (line 53) and kept as OQ-6. Good.
- Parent "Five of the seven are instrumentation you build": the brief does not classify blank 3 (line 97, parent OQ-2). Good.
- "(the issue's job; this pass does not write the denominator rule or store the term calendar)" is in the framing (lines 21, 90, 205, 242). Good.

**"Issue text, reworded" (lines 21, 90):** the reworded passage is not in quotation marks, and the label sits right after it. So it is not passed off as exact issue text. Two shifts, both small:
- The issue says "Count planning-active weeks, **not** calendar weeks." The framing says "count planning-active weeks **rather than** calendar weeks". "Not" is a contrast; "rather than" reads as a preference. See nit 2.
- It drops "so a later reader cannot mistake it for a fudge". That omission does not add meaning.

One naming lean, not a leak: the framing calls this a "denominator-rule issue". The parent's table names blank 3 "Seasonality adjustment", and the issue says "Write the adjustment into the ledger". OQ-2 (line 224) asks whether the two are the same thing and keeps it open. The framing label is marked PM framing. See nit 3.

## Claimed lessons

1. Framing label: applied. Every framing label reads "Brief framing (PM framing, not Jah's, not a Decision)" (lines 6, 21, 90, 183, 205, 242).
2. Framing adds "(the issue's job; ...)": applied (lines 7, 21, 90, 205, 242).
3. Spec-done vs issue-done: applied (lines 110–119, 213–215). "A proposed rule in a spec is not 'the denominator rule is written'."
4. Child's "Done when" next to the parent rule: applied (lines 59–74, 190–198, 229, 245). Which governs is parent WVR-244 OQ-9, open.
5. Labels table gives no meaning to undefined terms: applied (lines 165–176). Each undefined term reads "Issue text. ... not stated (OQ-n)", except two mild glosses: line 167 "Not further defined in the issue" and line 175 "naming times a read can mislead". See nit 6.
6. Goal does not restate the warning: applied (lines 82–84). The warning and the ledger reason are labeled "not goals set by this brief".
7. Proposed rule labeled "proposed, not a decided rule": applied. None proposed in rev 1 (lines 12, 106, 182, 208).
8. Scope says "for this pass": applied (lines 125, 133, 230).
9. Promise words, including "does not change": applied (M-10, line 261). No promise words in the brief body.
10. Checks search for definition forms: applied (M-11, line 262). It has one gap: see the M review.
11. Number regexes stay tight: applied. The only date pattern is `\b27[- ]November\b|\bbetween now and January\b`. No bare numbers.
12. Calendar words sit with an OQ or inside quoted issue text: **not held by M-12 as written.** See the M review.
13. "Who judges" is an OQ: applied. OQ-2 (line 224) and OQ-4 (line 226).
14. Table row labels written as questions: applied (lines 150–155). The extra sentence on the term-calendar row is a nit; see nit 4.

## Blockers

None in the brief.

## Nits

2. **The reworded framing softens "not" to "rather than" (lines 21, 90).** The issue and the title say "Count planning-active weeks, not calendar weeks." "Rather than" can read as a preference between two options, not a contrast. Fix: use the issue's own "not calendar weeks" inside the framing, or put the three issue sentences in quotation marks as exact issue text and drop "reworded".
3. **"Denominator-rule issue" leans toward the denominator rule over "the adjustment" (lines 21, 90).** The parent names blank 3 "Seasonality adjustment" (parent issue text, line 63). OQ-2 keeps the question open. Optional: "denominator-rule / seasonality issue", or add "(whether the denominator rule and the adjustment are the same thing: OQ-2)".
4. **Term-calendar row wording (line 152): "This row lists issue steps; it does not show them done."** It is not clear. "Issue steps" mixes a "How to learn it" step ("record each design partner's term dates and breaks") with a "Done when" part ("the term calendar is stored per partner"). "Does not show them done" is a double-meaning phrase: it can read as "this row is not a status", or as "these steps are not done". The status cell already says "Stored: not recorded." Shorter is better: drop the sentence, or use "Quoted issue text, not a status."
5. **OQ-3 quote, lower-case "w" (line 225):** "The issue says "write the adjustment into the ledger"". The issue has "Write the adjustment into the ledger". It is a quote with a changed first letter. Fix: "Write". Also, OQ-3 does not ask who keeps the ledger, or whether a ledger exists. The `AGENTS.md` search (line 76) found no "ledger" text, so "not recorded" covers existence for the files searched, but the OQ does not say so.
6. **Labels-table glosses (lines 167, 175).** Line 175: ""late October", "winter break", "half-term" | Issue text, naming times a read can mislead." "Naming times a read can mislead" is a mild gloss of what those words do. Line 167: "Not further defined in the issue". Both are mild and carry OQ-1 nearby (line 175). Optional.
7. **OQ-1 example (line 223):** "What makes a week planning-active (for example, whether the week falls in a partner's term or break)". The example leans toward "planning-active = in term". It is marked "for example" and ends "are not stated". Mild.
8. **State-dependent labels (pre-build risks):**
   - Row labels "(question)" (lines 150–155): fine.
   - "Stored: not recorded" and "Not written: not recorded" (lines 150, 152): fine, with the caveat at line 177.
   - "Issue text, a dated note" (line 176): fine.
   - "This row lists issue steps; it does not show them done" (line 152): can read as a state. See nit 4.
   - "recorded as open", "Backlog", "not stated": each has its qualifier in the same cell (lines 177–181). Fine.

## Leak check

- **What counts as "planning-active":** not leaked. Labels row (line 166): "What counts as a planning-active week: not stated (OQ-1)." OQ-1 (line 223) is open, including whether it depends on WVR-245's "active teacher" or WVR-246's "silent days". The OQ-1 example is nit 7.
- **Denominator rule vs seasonal adjustment:** not picked. OQ-2 (line 224) asks whether they are the same thing. The framing's name leans; see nit 3.
- **The ledger:** not leaked. Labels row (line 170): "What it is and where it is: not stated (OQ-3)." OQ-3 lists examples ("`AGENTS.md`, a repo file, a sheet, or Linear") as examples, not answers. Who keeps the ledger is not asked (nit 5).
- **Design partners:** not leaked. No names, schools, or count. Labels row (line 172) and OQ-4 (line 226): "Who counts as a design partner ... not stated."
- **Who judges:** not leaked. OQ-2 and OQ-4 ask it. M-13 search terms are absent from the brief body.
- **Filing note:** issue text, quoted exactly (line 53). The labels row says "Issue text, a dated note" (line 176). OQ-6 (line 228) asks whether it changes anything for this pass. The brief does not say the window is open or closed today, and does not call it a deadline. It is labeled dated context, not a commitment. One gap: neither the brief nor OQ-6 says the note's "now" is the filing date, 27 November. M-2's note says it (line 253). Today is 2026-12-08, still before January, so a reader could take "between now and January" as current. Suggest adding to line 176: "The note's "now" is the filing date, 27 November."
- **Numbers:** no invented numbers. The numbers in the brief are issue IDs, dates (2026-12-08, 2026-11-27, 2026-11-28), "27 November", "week-2", 1280×800, and OQ/M numbers.

## Quoted-text check

- **Full issue quote (lines 47–53):** exact, including the filing note. Case-sensitive diff: no differences.
- **Parent close rule (lines 61, 196, 229):** exact.
- **Parent table blank 3 (line 63):** "Seasonality adjustment", "An October read shows churn that is really half-term": exact.
- **Line 95:** quoted "How to learn it" cut with "…" after "ledger". The ellipsis marks the cut. Acceptable.
- **Line 176:** filing note cut with "…" after "27 November". The ellipsis marks the cut. Acceptable.
- **Line 225:** "write the adjustment into the ledger" changes the capital W. Nit 5.
- **Framing (lines 21, 90):** not in quotation marks; labeled "issue text, reworded". Nit 2.

## OQ review (OQ-1 to OQ-8)

- **OQ-1** planning-active week vs calendar week: open. The example leans (nit 7). It asks whether it depends on WVR-245 and WVR-246. Good.
- **OQ-2** denominator rule and the adjustment; who judges: open. Good.
- **OQ-3** where written, what the ledger is: open. Missing: who keeps the ledger (nit 5). It cross-references parent WVR-244 OQ-4 and says it does not contradict it. Correct.
- **OQ-4** term calendar and design partners; who supplies dates; who judges: open.
- **OQ-5** owner: open; parent text quoted.
- **OQ-6** filing note: open. It does not say the note's "now" is 27 November. It suggests "marked, or re-read later" as options; both are framed as not stated. Fine.
- **OQ-7** which governs: parent WVR-244 OQ-9, open. It also asks whether a written denominator rule counts as "the number exists in writing", and whether both parts are needed. Good.
- **OQ-8** relation to blanks 2 and 1: open; scope says "for this pass". It says "WVR-246 OQ-2 asks whether weekends, holidays, or school breaks count as silent days (see WVR-247)." That matches WVR-246 brief rev 2 OQ-2. Cross-reference, not an answer.
- Leading or pre-answered: none, apart from the mild OQ-1 example.

## Must-NOT-say review (M-1 to M-13), each an exact-copy check with a screenshot

- **M-1. Keep.** Framing label exact.
- **M-2. Fix. As written, it fails the issue's own filing-note quote (line 53).** The pattern `\b27[- ]November\b|\bbetween now and January\b` is tight and fine. The pass rule is the problem: "Each match sits in the same row, item, or sentence as "issue text" and "Note", or with "OQ-6"."
  - Line 53 is the blockquote of the filing note, under the heading "The issue, in full (issue text)" (line 45). The line itself has "Note" but not "issue text", and no "OQ-6".
  - Line 228 (OQ-6) has "Issue text:" and "Note" but not the string "OQ-6"; the list number is "6.".
  - The filing note is two sentences. "Any retention number read between now and January ..." does not contain "Note".
  - Fix: a match passes if any of these is true: it is inside quoted issue text (a blockquote under a heading labeled "issue text", or a quoted span that matches Linear); the same row, item, or sentence carries "issue text"; or it carries "OQ-6". Drop the requirement that "Note" be present. Add to the explainer a label "The note's "now" is the filing date, 27 November." Keep the eye-check flags "deadline", "overdue", "until January", and add "window is open" and "still inside the window".
- **M-3. Fix.** "denominator rule", "adjustment", and "term calendar" sit with "written" or "stored" in the child's own "Done when" (lines 51, 65, 72, 96, 116, 192, 229), and in the goal (line 82). The check says "as a statement of fact", which needs a judgment. Make it exact: pass if the hit is inside quoted issue text, or the same row, item, or sentence carries "not recorded", "not stated", "proposed, not a decided rule", or an OQ. Flag for eye check: the goal line (line 82), "Get the denominator rule written and the term calendar stored per partner", which states the issue's job, not a fact that it is done.
- **M-4. Keep.** Guard-list names. Pass on the box files.
- **M-5. Keep.**
- **M-6. Keep.**
- **M-7. Keep.** No defaults in rev 1.
- **M-8. Keep.**
- **M-9. Keep.**
- **M-10. Keep.** Includes "does not change".
- **M-11. Keep, fix.** Definition-form search is the right shape. One gap: "ledger is" hits OQ-3's "does not say what the ledger is" (line 225). At list-item level it passes because the item ends "Not stated." At sentence level it fails. Add "what the ledger is" and "what is "the ledger"" to the allowed copies, or say the question form "what X is" is not a definition. Also, "OQ-4" in the allowlist matches "parent WVR-244 OQ-4" on line 225. Write "this brief's OQ-4" or accept it; it does not leak.
- **M-12. Fix. The extra allowances are both too wide and too narrow.** Tested against the brief:
  - **"issue text, reworded" is too wide.** A reworded passage is by definition not exact issue text, so this allowance lets a reworded sentence explain calendar time and still pass. Example that would pass: "Winter break is not planning-active (issue text, reworded)." Drop this allowance. The framing (lines 21, 90) contains "term dates" and passes without it only if "term dates" inside the framing is treated as quoted issue wording. Safer: allow the framing only as the exact framing sentence, listed as an allowed copy.
  - **"a search or out-of-scope list of terms" is not exact-copy.** It needs a judgment about what counts as a list. It exists to save line 76 (the `AGENTS.md` search) and line 135 (out of scope: "collecting term dates"). Replace it with two allowed exact copies: line 76's sentence, and "Writing a denominator rule, collecting term dates, or storing a term calendar."
  - **Too narrow for the brief's own lines at sentence level.** At row or item level, lines 152 and 226 pass because their row or item carries "OQ-4" or "not stated". If "sentence" is applied alone, the quoted cell "| "record each design partner's term dates and breaks" / ..." (line 152) has no allow word in that cell. State that a table row counts as one unit, including all its cells.
  - **Blockquote lines 47 and 49** are quoted issue text, but the words "issue text" are in the heading (line 45). Same fix as M-2: "inside quoted issue text" includes a blockquote under an "issue text" heading.
- **M-13. Keep.** Add "who keeps the ledger" as an eye-check flag, since who keeps it is not an OQ.

**Added checks (exact copy, with a screenshot):**

- **M-14.** Reworded issue text passed off as exact: search for "rather than calendar weeks". Pass only if the same row, item, or sentence carries "issue text, reworded". Search for any quoted span; each quoted span must match Linear word for word, case included, or end with "…" where it is cut. (Nits 2, 5.)
- **M-15.** Term-calendar row reads as a state: search for "lists issue steps", "does not show them done". Pass only if absent, or replaced by "Quoted issue text, not a status." (Nit 4.)

## Scope that's in good shape

The issue quote is exact, including the filing note (lines 47–53). The parent close rule is exact and not weakened (lines 61, 196, 229). The relation note is a note, not a ruling (lines 67, 74). `AGENTS.md` check confirmed. Owners not assigned. Out of scope excludes writing a rule, collecting term dates, storing a calendar, computing or adjusting numbers, and contacting partners (lines 135–137). Desktop 1280×800 explainer only, not a chart of weeks (line 238).

## Demo-name scan (run first)

Pass. Guard list (first names only: Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila) plus Tobin, Ms. Rivera, and Room 12: the only hits are `brief.md` lines 55 and 255 and `petey-request.md` line 55, all guard-list lines. No partner names, schools, or real-seeming identities.
