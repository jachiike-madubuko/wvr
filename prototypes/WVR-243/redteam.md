# Red team — WVR-243

Petey Pablo, 2026-12-08 (America/Denver). Reviewed `/workspace/pm-weaver/WVR-243/brief.md` (rev 1) and `petey-request.md`. Test protocol, not a UI build. Box only; no GitHub work, no Linear writes, and `brief.md` was not edited. No `STATUS.md` was present; none was created.

**Verdict: close, but not ready for Proto as-is.** The brief matches the Linear issue and keeps its method and acceptance labeled as issue text, not Jah's words. The four downstream surfaces and the five stimulus images are kept apart (line 79, OQ-8). A hit needs the artifact and a use (lines 63, 112). The agent-note hypothesis is quoted as an agent note (line 76). The third acceptance point is framed as downstream (line 126). Fix the four blockers below before the explainer, or it will draw a test whose five seconds, scoring, and pre-run record are not defined.

**What I checked:** the brief and request; Linear [WVR-243](https://linear.app/weaver-edu/issue/WVR-243/five-second-test-what-do-teachers-recognise-on-sight) (read-only). Created under Jachiike Madubuko's account on 2026-11-27 at 7:45 AM MST (America/Denver); Urgent, Backlog. Every quoted passage in the brief matches the issue body. WVR.dev's transcript since Nov 28 has no Jah line about WVR-243; the only verbatim Jah line in the brief is the Nov 28 process instruction (line 23). On Nov 28 I matched that line in WVR.dev's transcript as a question-card answer. I did not verify WVR-242's handoff spec, the Operating Roadmap items, or the current Galaxy homepage.

## Blockers

1. **The five-second exposure has no defined start, end, or removal (lines 105, 154; OQ-11).** Line 105 says "then answers" but never says the image is taken away. If it stays visible while the teacher answers, it is not a five-second test. OQ-11 covers setting and image size, not timing. Fix: add a step: the image appears on a blank start, is removed or covered at five seconds by one named timer, and the question is asked only after it is gone. Who times it, and whether printed or on-screen, stay open.

2. **The coding rule and the winner rule are not fixed before the run (lines 112–113, 153; OQ-10).** A hit "names the artifact and a use," but nothing says what counts as naming it: exact product term, plain-language match, or a guess. Nothing says the winner is the image with the most hits, or what a tie means. The issue sets no threshold, so do not invent one. Fix: write a coding rule and a winner/tie rule, and require both to be dated before the first teacher sees an image; or add them as open questions, not silent defaults.

3. **Verbatim answers are not kept apart from the scorer's coding (lines 106, 112).** Line 112 says to record the verbatim answer next to the score, which is good, but there is no rule that the reason for a hit or miss is a separate, labeled interpretation. Fix: require a verbatim column (exact words) and a separate coding column (hit/miss plus reason), and keep later summaries from replacing the quotes.

4. **Consent is a "proposed gate" here but optional in the explainer brief (lines 99, 148, 160).** Line 160 says "consent gate if kept," so Proto could leave consent out. Storage is only "without real names" (line 148): no location, who can see the answers, or retention. These are adult participants, but the same pattern was a WVR-242 blocker. Fix: make consent to take part and to verbatim note-taking a before-test gate, or one Jah defers in writing; add storage location and retention as open or "default, pending Jah." Do not invent legal requirements. Remove "if kept" from line 160.

## Nits

5. **Candidate 5 is state-dependent (lines 71, 91, 147).** "The Galaxy homepage as it stands today" will mean a different screen by test day. Record the version or commit and date of the image used, and label it a fixture until OQ-4 is answered.

6. **Other pre-build state risks:** "recorded verbatim" (lines 99, 106, 122) can read as audio, next to the no-audio default; "proposed gate" (line 99) vs "consent gate if kept" (line 160). Use one label.

7. **Prior exposure is missing as an open question.** Five teachers who already know Weavr will recognise more. Add it to OQ-2. Recruiting stays out of scope (line 54).

8. **The hypothesis-blinding idea is a default in disguise (lines 101, 150).** OQ-7 suggests "for example a script." Keep it as an example, not a required script.

9. **Order and WVR-242 priming are flagged well (lines 108, 138).** Note also that seeing one stimulus can prime the next; that belongs with OQ-3.

10. **Proto and Sequoia:** Proto's deliverable is clear (lines 160, 178): one 1280×800 explainer of the protocol, not the stimuli. Sequoia's check is only in the pipeline line (line 179). Say she reviews against this brief and the exact-copy list below, as in WVR-242 rev 2. Desktop 1280×800 applies to the explainer; the test setting stays OQ-11.

## Must-NOT-say exact-copy checks (for Sequoia, each with a screenshot)

- M-1. Linear method or acceptance shown as Jah's words: search for "Jah said", "Jah decided", "Jah's words" next to method or acceptance. Pass only if each carries "issue text" or "not Jah verbatim."
- M-2. Hypothesis as a finding or expected winner: search for "one problem, three ways", "printed worksheet", "first glance", "working hypothesis". Pass only inside an "agent note" label with "do not let this hypothesis steer the test".
- M-3. Invented teacher, school, or date: no personal or school name, no test date.
- M-4. Guard-list names: Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, plus Tobin, Ms. Rivera, Room 12. Search visible text, title, attributes, and comments.
- M-5. Recording implied: search for "camera", "video", "audio", "photo", "face". "Recorded verbatim" must sit with "written notes" or "default, pending Jah".
- M-6. Stimulus fixtures shown as decided: each placeholder frame carries "fixture, not a decided stimulus".
- M-7. A default shown as a Jah decision: each default carries "default, pending Jah".
- M-8. Downstream change shown as built: "landing-page hero" and "onboarding" must sit with "downstream" or "needs no build".

## Scope that's in good shape

Issue quotes are accurate and labeled. Four surfaces vs five stimuli are separated. Scoring needs both artifact and use. The hypothesis is labeled as an agent note. The WVR-242 same-trip question and the facilitator-rule difference are open (lines 132–138). Recruiting and product changes are out of scope. Defaults are labeled "default, pending Jah".

## Demo-name scan

Pass. Only `brief.md` line 167 and `petey-request.md` line 28, both do-not-use lists. No other hits, no last names, no real-seeming identities.
