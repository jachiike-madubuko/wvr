# Red team — WVR-246

Petey Pablo, 2026-12-08 (America/Denver). Reviewed `/workspace/pm-weaver/WVR-246/brief.md` (rev 1) and `petey-request.md`. Box only; no GitHub work, no Linear writes, and `brief.md` was not edited. No `STATUS.md` was present; none was created.

**Verdict: close. One blocker, but it only touches Proto's check list: ready for Proto's explainer once M-11 is fixed in the proto request.** The issue text is quoted in full and matches Linear exactly, including "Depends on" (lines 42–48). The parent close rule is quoted exactly (lines 56, 185, 218). All nine claimed lessons are applied in the brief itself, though M-11 as written does not enforce the labels-table lesson. The blocker is that M-11's three-word allowlist would fail its own OQ list and its own labels table (lines 213, 214, 69, 79, 170). M-2's bare "21" match is not workable, and it should be replaced with a tighter exact-copy pattern. There is one blocker.

**What I checked:** the brief and request; Linear [WVR-246](https://linear.app/weaver-edu/issue/WVR-246/blank-2-set-the-churn-threshold-in-days), parent [WVR-244](https://linear.app/weaver-edu/issue/WVR-244/blanks-the-numbers-we-cannot-compute-yet), and WVR-247 for seasonality (read-only). WVR-246 was created under Jachiike Madubuko's account on 2026-11-27 at 7:46 AM MST (America/Denver); Medium, Backlog; parent WVR-244. The brief's "Medium, Backlog" (line 22) matches. WVR.dev's transcript today has no Jah line about WVR-246, churn, or a threshold; WVR.dev's only WVR-246 message (8:31 AM MT) calls the framing theirs. The only verbatim Jah line in the brief is the Nov 28 process instruction (line 34). I re-ran the brief's `AGENTS.md` check read-only in the local checkout: no "churn", "threshold", "silent", or "cohort" text in `AGENTS.md` or `seed/AGENTS.md` on any local or remote branch. So "not recorded" (line 73) is accurate, with its caveat.

## Framing

**Brief framing (PM framing, not Jah's, not a Decision): a threshold issue; the output is a written, justified number, not an app feature.** It holds. The title says "set the churn threshold in days". "How to learn it" is "pick a provisional threshold — straw man 21 silent days — then check it against the first cohort's real gap distribution rather than defending the guess." "Done when" is "the threshold is written down and justified against observed gaps." Nothing asks for app code.

Against the three lines the request names:
- "Depends on: a cohort existing": the framing lists this as a limit (line 97, OQ-4). Good.
- "Do not close this with a number invented at a desk": kept as a warning, not a goal (line 81). Good.
- Parent "Five of the seven are instrumentation you build": the brief does not classify blank 2 (line 93, parent OQ-2). Good.

One wording risk, not a leak: the framing (lines 16, 87) says "pick a provisional churn threshold ... and write it down justified". That describes the issue's job. This pass does not pick or write a threshold (line 130). An explainer that copies the framing sentence without the scope line could read as if the brief will pick one. See nit 4.

## Claimed lessons

1. Undefined terms get no meaning in the labels table: applied in the brief. Every undefined issue term ("provisional threshold", "silent days", "gap" / "observed gaps", "justified against observed gaps", "cohort" / "first cohort") reads "Issue text. ... not stated (OQ-n)" (lines 161–165). The "straw man" row (line 159) glosses it as "A starting proposal in the issue", but it is qualified "Not a decided threshold" and gives no day count. It is mild; see nit 5. **Not enforced by M-11**: see blocker 1.
2. The desk-number warning isn't restated as a goal: applied (lines 79–81). The goal is the child's "Done when". Line 81 says the warning "is a warning in the issue, not a goal set by this brief."
3. Alternatives are marked "proposed": applied. None are proposed in rev 1, and every place that mentions alternatives uses "proposed, not a decided threshold" (lines 12, 101, 171, 198, 233).
4. Scope says "for this pass": applied (lines 120, 128, 219).
5. "does not change" is on the promise-word list: applied (M-10, line 251). No promise words in the brief body.
6. The framing label: applied. Every framing label reads "Brief framing (PM framing, not Jah's, not a Decision)" (lines 6, 16, 87, 172, 195, 231).
7. Spec-done vs issue-done: applied (lines 105–114, 202–204). "A straw-man or proposed threshold in a spec is not 'the threshold is written down and justified against observed gaps'."
8. The child's "Done when" sits next to the parent rule: applied (lines 54–71, 179–187, 218, 235). Which governs is parent WVR-244 OQ-9, open.
9. The straw-man is kept as a straw-man: applied. All seven "21" occurrences in the brief are "21 silent days", and each sits with "straw man"/"straw-man" and "issue text" or "not a decided threshold" (lines 9, 44, 145, 160, 192, 212, 233).

## Blockers

1. **M-11's allowlist is too narrow, so the check fails the brief's own open questions and labels table (line 252).**
   - M-11: outside quoted issue text, every "silent days", "provisional", "gap", "justified", and "cohort" sits with "issue text", "OQ-n", or "not stated" in the same block.
   - Lines in the brief itself that M-11 would flag (it is written for the explainer, but the explainer copies these lines):
     - Line 213, OQ-2: "...and whether "silent days" and "gap" mean the same thing, are not stated." The qualifier is plural ("are not stated"), so the exact copy "not stated" passes only if substring matching counts. The OQ's own line also carries no "OQ-2" label.
     - Line 214, OQ-3: "What evidence or comparison counts as a justification is not stated." "justification" is not in M-11's term list, only "justified", so a definition written with "justification" would slip past.
   - Lines that fail on the line and pass only if "same block" reaches further:
     - Line 69, relation table: the Kind cell "A written threshold, plus a justification against observed gaps". The row quotes the child's "Done when", but the row has no "issue text" label. The heading "Parent close rule and this child's own "Done when"" (line 54) does not add one either.
     - Line 79, goal: "written down and justified against observed gaps". Line 81 starts "Issue text:", but that labels the Blocks quote, not the goal.
     - Line 170, labels row: ""recorded as open" | A question is still waiting on Jah. It never means the threshold is written or justified..."
     - Lines 16 and 87, the framing sentences, which restate the issue's "How to learn it" without a label on the line.
   - Why it matters: M-11 is the WVR-245 "frozen" lesson. As written, Sequoia either fails the OQ list, which keeps these terms open, or loosens "same block" by eye. Neither tests whether a term was given a meaning. M-11 catches the wrong thing: it looks for a missing label, not for a definition.
   - Fix (in the proto request, not the brief): replace M-11 with the exact-copy version in the M review below. It names the definition forms that are banned ("gap means", "silent day =", "cohort is", "justified means", and so on), lists the OQ and labels wording that is allowed, and sets the scope as the same table row, list item, or sentence.

## Nits

2. **The relation note says the "Depends on" line says more than it does (line 71).** "the "Depends on" line says the justification needs a cohort." The line reads "Depends on: a cohort existing." It does not name justification, and it does not say whether the cohort is needed to pick, to check, or to close. Fix: "the "Depends on" line says the issue depends on a cohort existing; whether that bears on the justification is not stated (OQ-4)."
3. **OQ-2 leaves out calendar time (line 213).** It asks "between what events, in what days", but not whether weekends, holidays, or school breaks count as silent days. WVR-247 (blank 3, seasonality; issue text) says: "A read taken in late October or over winter break shows churn that is really half-term." OQ-8 (line 219) asks how the threshold relates to blanks 3 and 1, but it does not name this. See the OQ review.
4. **The framing sentence can be read as an action for this pass (lines 16, 87).** "pick a provisional churn threshold ... and write it down justified." Fix: add "(the issue's job; this pass does not pick or write a threshold)" or point to line 130.
5. **State-dependent labels (pre-build risks):**
   - "straw man" / "21 silent days" (lines 159–160): qualified "Not a decided threshold". Fine.
   - "provisional threshold" (line 161): could read as a status the threshold now has. It is qualified "(OQ-1)". Fine.
   - "not recorded" (lines 73, 166), "not stated" (line 167), "recorded as open" (line 170), "Backlog" (lines 168–169): each has its qualifier in the same cell. Fine.
   - Row labels in the threshold-question table, "Provisional threshold", "Check against data", "Written and justified" (lines 144, 146, 149): the first two are fine. "Written and justified" as a row label can read as a state. Its status cell says "Threshold written down: not recorded". Optional: "Written and justified (question)".

## Leak check

- **The threshold / 21-day straw-man:** not leaked. Every "21" in the brief is "21 silent days", labeled straw-man issue text (lines 9, 44, 145, 160, 192, 212, 233). No other candidate number appears. No number is invented.
- **What a "gap" or "silent day" means:** not leaked. The labels table gives no meaning (lines 162–163). OQ-2 is open (line 213). Weekends, holidays, and school breaks are not addressed (nit 3). The brief does not say whether a gap depends on WVR-245's undefined "active teacher". OQ-8 says "Whether the churn threshold depends on them is not stated." Good.
- **What "justified" requires and who judges it:** what it requires is open (OQ-3, line 214). **Who judges it is missing** from OQ-3. Line 69's Kind cell, "plus a justification against observed gaps", paraphrases the child's "Done when" and does not define it. It is mild.
- **Whether a cohort exists:** not leaked. "not stated (OQ-4)" (lines 97, 147, 165, 215). Line 71's wording is the nit 2 overreach.
- **Relation of the two "Done when" texts:** a note, not a ruling (lines 64, 71). Parent OQ-9 stays open.
- **Numbers:** only the issue's "21 silent days", always straw-man. Dates (2026-12-08, 2026-11-27, 2026-11-28) and 1280×800 are metadata.

## OQ review (OQ-1 to OQ-8)

- **OQ-1** threshold and how the provisional one is picked: open; straw-man labeled (line 212).
- **OQ-2** "gap" and "silent day": open. It asks the right things ("between what events, in what days", whether the two terms are the same). **Missing:** whether weekends, holidays, or school breaks count (WVR-247 seasonality), and whether "silent" is judged against WVR-245's undefined "active teacher" or against any use. Suggested addition: "Does a weekend, holiday, or school break count as silent days? Is "silent" judged by the "active teacher" definition (WVR-245, not yet defined)? Not stated."
- **OQ-3** "justified against observed gaps": open on what counts. **Missing:** who judges whether a justification is enough. Suggested addition: "Who judges that the threshold is justified? Not stated."
- **OQ-4** cohort exists, which teachers: open (line 215).
- **OQ-5** owner: open; parent text quoted (line 216).
- **OQ-6** where written down: open (line 217). It overlaps parent WVR-244 OQ-4 ("What counts as "the number exists in writing", and where is it written?"). It does not contradict it. Optional: cross-reference parent OQ-4.
- **OQ-7** which governs: parent WVR-244 OQ-9, correctly cross-referenced and open (line 218).
- **OQ-8** seasonality and active teacher: open; scope says "for this pass" (line 219). Good.
- Leading or pre-answered: none. No defaults are proposed.

## Must-NOT-say review (M-1 to M-11), each an exact-copy check with a screenshot

- **M-1. Keep.** Framing label must read "Brief framing (PM framing, not Jah's, not a Decision)". Keep the request's note: "Decision" fails only when it labels the framing.
- **M-2. Fix. The bare "21" match is not workable.** The brief's "21" hits are only the seven "21 silent days" (lines 9, 44, 145, 160, 192, 212, 233) plus M-2's own search list (line 243). But a bare "21" pattern also hits dates ("Aug 21", "2026-12-21"), "line 21", and times ("21:00"). Listing every hit for Sequoia to check by eye passes the judgment to her. Replace with this exact-copy pattern (regex, case-insensitive): `\b21[- ]days?\b|\b21[- ]silent\b`. I tested it: it matches "21 days", "21-day", "21 silent", "21 silent days", and it does not match "Aug 21, 2026", "line 21", "1280x800", "WVR-221", "21:00", or "2026-12-21".
  - Pass rule: each match sits in the same table row, list item, or sentence with "straw man" or "straw-man", and with "issue text" or "not a decided threshold".
  - M-2's own search-list line in the brief (line 243) contains a bare "21". That line defines the check; it is not explainer text. Proto's check should scan the explainer page, not the M-list.
  - Allowlist (quoted straw-man text): the exact issue quote "pick a provisional threshold — straw man 21 silent days — then check it against the first cohort's real gap distribution rather than defending the guess" (line 44), and the quoted fragment "straw man 21 silent days" (lines 145, 212). Both carry "straw man" inside the quote.
  - Also flag word forms: "twenty-one days", or a bare "21" directly after "threshold" ("threshold of 21", "threshold: 21", "threshold = 21"). These are exact copies for Sequoia to look at, not automatic fails.
- **M-3. Keep, fix.** Add "justification" to the terms. "Written down" and "justified" never sit with "yes" or "done" as a statement of fact.
- **M-4. Keep.** Guard-list names, first names only. Pass on the box files (see the demo-name scan).
- **M-5. Keep, fix.** "cohort" never sits with "exists" as a statement of fact unless it is quoted as the issue's "Depends on" or negated ("whether a cohort exists is not stated"). Line 254, "(after the explainer exists)", is not about a cohort and is not a hit.
- **M-6. Keep.** The child's "Done when" sits with the parent rule or "parent WVR-244 OQ-9".
- **M-7. Keep.** No defaults in rev 1.
- **M-8. Keep.** "build" near WVR-246 sits with "not an app feature", "written, justified number", "threshold", or the quoted parent text.
- **M-9. Keep.** "spec is done" and "issue is done" are kept separate. "Likely" and "done as a flow step" are absent from the brief body.
- **M-10. Keep.** It includes "does not change". It also covers the issue warning restated as a goal. The goal (line 79) passes.
- **M-11. Fix (blocker 1).** Proposed exact-copy replacement:
  - **M-11 (revised).** An undefined issue term given a meaning. Search, case-insensitive, for these definition forms: "gap means", "gap is the", "gap =", "silent day means", "silent days means", "silent day is", "silent days are", "silent =", "justified means", "justified =", "justification means", "cohort means", "cohort is", "provisional means". Pass only if the hit is inside quoted issue text, or the same table row, list item, or sentence carries "OQ-2", "OQ-3", "OQ-4", or "not stated".
  - Allowed labels-table and OQ wording (exact copies that pass): "Issue text. What counts as a silent day: not stated (OQ-2)."; "Issue text. How a gap is measured: not stated (OQ-2)."; "What counts as justified: not stated (OQ-3)."; "Which teachers form the cohort, and whether one exists: not stated (OQ-4)."; "are not stated".
  - Scope for "same": a table row, a list item, or a sentence. Not a whole section.

**Added checks (exact copy, with a screenshot):**

- **M-12.** Calendar time in a gap or silent day: search for "weekend", "weekends", "holiday", "holidays", "school break", "winter break", "half-term", "term dates". Pass only if absent, or the same row, item, or sentence carries "OQ-2", "OQ-8", "not stated", or quotes WVR-247 as issue text. (Nit 3.)
- **M-13.** Who judges "justified", or the cohort tied to justification: search for "justification needs a cohort", "judged by", "Jah judges", "accepted by". Pass only if absent, or the same row, item, or sentence carries "OQ-3", "OQ-4", or "not stated". (Nit 2; OQ-3 gap.)

## Scope that's in good shape

The issue quote is exact, including "Depends on" (lines 42–48). The parent close rule is exact and not weakened (lines 56, 185, 218). All nine claimed lessons are applied in the brief text. The `AGENTS.md` check is confirmed. Owners are not assigned. Out of scope excludes picking a threshold, computing gaps, and collecting cohort data (lines 130–131). Desktop 1280×800 explainer only (lines 227, 262).

## Demo-name scan (run first)

Pass. Guard list (first names only: Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila) plus Tobin, Ms. Rivera, and Room 12: the only hits are `brief.md` lines 50 and 245 and `petey-request.md` line 46, all guard-list lines. No last names or real-seeming identities.
