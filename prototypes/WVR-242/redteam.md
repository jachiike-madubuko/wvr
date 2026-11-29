# Red team — WVR-242

Petey Pablo, 2026-11-28 (America/Denver). Reviewed `/workspace/pm-weaver/WVR-242/brief.md`. Research / observation protocol, not a UI build. Box only; no GitHub work, no Linear writes, and `brief.md` was not edited. No `STATUS.md` was present; none was created.

**Verdict: close, but not ready for Proto as-is.** The cut is right: one teacher, one class period, silent observation, no product build, and the Linear visit rules are not treated as Jah's spoken words. The only verbatim line in the brief is a process instruction, not a change to the visit. Fix the three blockers below before the explainer is drawn, or the diagram will freeze a protocol that is not yet safe or usable.

**What I checked:** this brief; Linear [WVR-242](https://linear.app/weaver-edu/issue/WVR-242/watch-one-teacher-use-weavr-in-a-real-classroom) (read-only). Created under Jachiike Madubuko's account on 2026-11-27 at 7:45 AM MST (America/Denver). Title matches; Urgent; Backlog. The body matches the brief's visit rules and acceptance, and is not a spoken quote. In WVR.dev's transcript I found the process-instruction line as the outcome of a question card, "Which leftover should I file and loop?" The visible wording matches the brief through "…COMPLETE THESE ISSUES AND UPDA…". The card id `t89s407` is not in that transcript as a string. I did not verify Operating Roadmap item i0, the leverage 5.0 figures, whether a visit has ever happened, or that WVR-243 is the five-second-test issue.

## Blockers

1. **Consent, school or district permission, and student-minor protections are not a visit gate.**
   - Open question 4 covers recording and committed-note PII only. The brief never asks whether the teacher has agreed to be observed, whether the school or district has approved a visitor, or whether parent notice is needed if real students are in the room.
   - Open question 3 (live class vs demo vs Demo Data Mode) is still open, and those permission questions change with it. A live period with minors is a different risk than a teacher clicking a demo.
   - Storage and retention are unspecified: where raw same-day notes live, who can see them, how long they are kept, and what happens if a real name is written down before redaction. Acceptance still says to commit notes to "the repo or the project docs."
   - Do not invent legal requirements. Add these as questions to confirm, and do not treat the visit as schedulable until they are answered or Jah defers them.

2. **"Help with nothing" has no fallback if Weavr breaks mid-class.**
   - The visit rules are fine for "what does this button do?" They are not complete if the product fails and the period stops, or if the teacher asks for help because students are stuck.
   - Add an explicit question or rule: does the observer stay silent, is there a class-continuity exception, and what is the teacher's fallback? Write down what happened either way.

3. **The protocol does not separate observation from interpretation, and it does not lock the "before" beliefs before the visit.**
   - Visit rules say to note hesitation, skips, printing, and paper. They do not say to record events, timestamps, and quotes separately from the observer's reading of them.
   - Acceptance requires at least three things "believed before the visit" that changed, or a note that nothing changed, but it does not require those beliefs to be written down before the day. Without a pre-visit list, that record can be invented afterward.
   - Tell the observer what to log as fact versus comment, and require the before-list (or a "nothing pre-registered" note) before entering the room.

## Nits

4. **The "no recording" default in OQ-4 is also written as an out-of-scope ban.** Keep it as a labeled brief default, not a Jah decision, until he answers OQ-4.

5. **Acceptance still requires notes in "the repo or the project docs" while OQ-5 leaves the path open.** Even pseudonymous classroom notes in a repo are a storage question. Don't treat that landing place as settled.

6. **What decision this visit feeds is unclear.** Later build decisions should rest on observation, but not which decisions, or who acts on the notes. "Done" is notes plus a belief record — process-done, not decision-done. **"Start to finish" is also ambiguous** if Weavr is used for only part of the period, or not at all (see OQ-8).

7. **Practical gaps OQ-1 and OQ-2 only partly cover:** how the teacher is briefed beforehand (the "say nothing" rule is for the period, not for scheduling), roughly how long the period is, and where the observer sits. Optional notes-template tooling should stay optional and out of visit acceptance.

8. **The Proto explainer has enough suggested content to start after the blockers are fixed** (goal, rules, what to note, what not to do, acceptance, open questions; one 1280×800 HTML file; no app code; no variations). Sequoia's pass/fail bar and feedback path are undefined. Must-NOT-say items are not written as exact-copy checks. For the explainer, at least: do not present the Linear visit rules or acceptance as Jah's words; do not invent a teacher, school, or date; do not use guard-list names or Maya; do not imply recording or student faces; do not present Sunday-night use as something this class period can accept (OQ-7 already says it cannot be observed here).

## Scope that's in good shape

One teacher, one period, no product UI, and WVR-243 is not started here. Visit rules and acceptance are labeled as Linear issue text, not Jah verbatim. The process quote is scoped as pipeline-only. Teacher, school, date, and product surface are left open. "Say nothing / don't demo / write the question down" already cuts leading during the visit. Desktop-only matters only for the later explainer; I did not raise phone risks.

## Demo-name scan

Pass. Guard list plus Tobin, Ms. Rivera, and Room 12: the only hit is `brief.md` line 86, "No Maya," in a do-not-use line. No last names and no real-seeming student identities.
