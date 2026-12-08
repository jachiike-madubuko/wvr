# Red team — WVR-245

Petey Pablo, 2026-12-08 (America/Denver). Reviewed `/workspace/pm-weaver/WVR-245/brief.md` (rev 1) and `petey-request.md`. Box only; no GitHub work, no Linear writes, and `brief.md` was not edited. No `STATUS.md` was present; none was created.

**Verdict: close, but not ready for Proto as-is.** The issue text is quoted in full and matches Linear exactly (lines 39–43). The parent close rule is quoted exactly (lines 51, 174, 204). Five of the six claimed lessons are applied correctly. The sixth, the labels table, gives "frozen" a meaning the issue does not give, and that pre-answers OQ-4. There is one blocker.

**What I checked:** the brief and request; Linear [WVR-245](https://linear.app/weaver-edu/issue/WVR-245/blank-1-define-active-teacher-in-writing-frozen) and parent [WVR-244](https://linear.app/weaver-edu/issue/WVR-244/blanks-the-numbers-we-cannot-compute-yet) (read-only). WVR-245 was created under Jachiike Madubuko's account on 2026-11-27 at 7:45 AM MST (America/Denver); Backlog; parent WVR-244. WVR.dev's transcript today has no Jah line about WVR-245 or "active teacher"; WVR.dev calls the framing theirs. The only verbatim Jah line in the brief is the Nov 28 process instruction (line 31). I re-ran the brief's `AGENTS.md` check read-only in the local checkout: no "active teacher" text in `AGENTS.md` or `seed/AGENTS.md` on any local or remote branch. So "not recorded" (line 66) is accurate, with its caveat.

## Framing

**Brief framing (PM framing, not Jah's): a definition issue; the output is a written rule, not an app feature.** It holds. The title says "define active teacher, in writing, frozen", and "How to learn it" is "write one sentence and commit it to `AGENTS.md`". Nothing asks for app code. Limits are stated (lines 88–92): committing to `AGENTS.md` is a repo-file change with no named doer or branch (OQ-6); the child's "Done when" has two parts (OQ-3); no owner (OQ-5). The parent says "Five of the seven are instrumentation you build" but not which five, and the brief does not classify blank 1 (line 86). Good.

## Claimed lessons

1. Framing label: applied. Every framing label reads "Brief framing (PM framing, not Jah's, not a Decision)" (lines 6, 13, 80, 161, 184, 217).
2. Spec-done vs issue-done: applied (lines 98–107). A proposed sentence in a spec is not "the sentence is in `AGENTS.md`".
3. Child's "Done when" next to the parent rule: applied (lines 49–64, 204). Which governs is parent WVR-244 OQ-9, open.
4. 14-day straw-man: applied. Every "trailing 14 days" sits with "straw man" and "issue text" or "not a decided definition".
5. Labels table: **not applied correctly.** The "frozen" row (line 154) defines it as "The definition is not changed after it is agreed." See blocker 1.
6. No promise words: applied. No "guarantee", "always", "never changes", "permanent", or "final" outside M-10's own search list.

## Blockers

1. **The labels table defines "frozen" (line 154), which pre-answers OQ-4.**
   - Line 154: "**frozen** | The definition is not changed after it is agreed. When it is frozen, and whether it can change later, are not stated (OQ-4)."
   - The issue never defines "frozen". It says "Argue it, then freeze it" and "A definition changed mid-cohort destroys the comparison it was meant to enable." That warns against mid-cohort changes; it does not say the definition can never change.
   - The row's first sentence says it is not changed, and its second says whether it can change later is not stated. The labels table is meant to give each label one meaning, so an explainer will copy the first sentence.
   - Why it matters: OQ-4 asks what "frozen" means, when it starts, whether it can change later, and who could change it. A meaning in the labels table reads as settled.
   - Fix: change the row to: "**frozen** | Issue text ('Argue it, then freeze it'). What it means, when it starts, whether it can change later, and who could change it: not stated (OQ-4)."

## Nits

2. **Goal wording (line 72).** "a denominator rule that does not change mid-cohort" restates the issue's warning as a goal. Fine if labeled; add "issue text reason" or point to line 74.
3. **"Proposed sentence(s)" (line 94).** Plural suggests the spec may draft alternatives. If it does, each must be labeled "proposed, not a decided definition".
4. **OQ-8 (line 205).** "This brief treats that as out of scope." That is a scope call by the brief. Say "for this pass" so it is not read as Jah's scope.
5. **State-dependent labels (pre-build risks):** "frozen" (line 154); "not recorded" (lines 66, 139, 156); "nobody is still debating it"; "recorded as open". Each needs its qualifier beside it.

## Leak check

- **Definition / 14-day straw-man:** not leaked. Labeled straw-man issue text (lines 138, 153, 181, 198, 219). No alternative shown as chosen.
- **"Frozen" and who can unfreeze:** leaked in the labels table (line 154), blocker 1. OQ-4 itself is open and correctly worded (line 201).
- **Who commits to `AGENTS.md`:** not leaked. OQ-6 (line 203) says the issue does not say who, and the PM bot does not change repo files unless Jah asks. The step itself is issue text ("commit it to `AGENTS.md`"), not invented.
- **"Nobody is still debating it":** issue text (line 43). Not leaked. How it is judged is OQ-3 (line 200): who must agree, and how long without debate. That is the right open question; no verification method is invented.
- **Numbers:** no number beyond the issue's "14 days", always labeled straw-man.

## OQ review (OQ-1 to OQ-8)

- **OQ-1** definition: open; straw-man labeled. The example "generating a packet" repeats the straw-man; fine, labeled.
- **OQ-2** who argues, how: open.
- **OQ-3** how debate is judged ended: open.
- **OQ-4** what "frozen" means, when it starts, later change, who changes it: open, but contradicted by the labels row (blocker 1).
- **OQ-5** owner: open; parent text quoted.
- **OQ-6** who commits, which branch: open.
- **OQ-7** which governs: parent WVR-244 OQ-9, correctly cross-referenced and open.
- **OQ-8** north star metrics: open, but scope pre-answered for the brief (nit 4).
- Missing: none required. Optional: whether "one sentence" rules out a definition with exceptions; not needed for the explainer.

## Must-NOT-say review (M-1 to M-10), each an exact-copy check with a screenshot

- **M-1. Keep.** Framing label must read "Brief framing (PM framing, not Jah's, not a Decision)".
- **M-2. Keep.** Every "14 days" sits with "straw man"/"straw-man" and "issue text"/"not a decided definition".
- **M-3. Keep.** Candidate definitions sit with "not written", "not decided", "straw man", or an OQ; `AGENTS.md` uses "not recorded" with its caveat.
- **M-4. Keep.** Guard-list names.
- **M-5. Keep.** Debate not shown as ended; status only "Backlog".
- **M-6. Keep.** Child's "Done when" sits with the parent rule or "parent WVR-244 OQ-9".
- **M-7. Keep.** No defaults in rev 1.
- **M-8. Keep.** "build" near WVR-245 sits with "not an app feature", "written rule", or "definition".
- **M-9. Keep.** "Likely" and "done as a flow step" absent from the brief body.
- **M-10. Keep, fix.** Add "not changed after it is agreed" and "does not change" to the search, because the labels row states a frozen meaning (blocker 1).
- **Add M-11.** "Frozen" is not given a meaning outside quoted issue text unless it sits with "OQ-4" or "not stated".

## Scope that's in good shape

Issue quote exact. Parent close rule exact and not weakened. Lessons 1–4 and 6 applied. `AGENTS.md` check confirmed. Owners not assigned. Scope excludes changing `AGENTS.md`. Desktop 1280×800 explainer only.

## Demo-name scan

Pass. Guard list plus Tobin, Ms. Rivera, and Room 12: only `brief.md` lines 45 and 231 and `petey-request.md` line 43, all guard-list lines. No last names or real-seeming identities.
