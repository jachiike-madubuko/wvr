# Red team — WVR-251

Petey Pablo, 2026-12-08 (America/Denver). Reviewed `/workspace/pm-weaver/WVR-251/brief.md` (rev 1) and `petey-request.md`. Box only; no GitHub work, no Linear writes, and `brief.md` was not edited. No `STATUS.md` was present; none was created.

**Verdict: close, but not ready for Proto as-is.** The brief quotes the issue in full and labels it issue text. The straw-man "under 12 hours" is never adopted (lines 89, 100, 116, 163, 177). The support-minutes guardrail stays separate from "Done when" (lines 102, 182). The parent rule is carried (lines 146, 158, 167). The framing "support-channel decision plus a measurement protocol, not a buildable help entry point" holds for *this pass*: nothing in the issue asks for a help button. But it is WVR.dev's framing, and the issue's "Done when" ("the channel exists, teachers know about it") is real-world work that a decision-and-protocol spec does not complete. Fix the three blockers before the explainer.

**What I checked:** the brief and request; Linear [WVR-251](https://linear.app/weaver-edu/issue/WVR-251/blank-7-can-a-stuck-teacher-reach-anyone-at-9pm-sunday) and its parent [WVR-244](https://linear.app/weaver-edu/issue/WVR-244/blanks-the-numbers-we-cannot-compute-yet) (read-only). WVR-251 was created under Jachiike Madubuko's account on 2026-11-27 at 7:46 AM MST (America/Denver); High, Backlog. The quoted issue text matches. The parent text matches, and the parent does not say whether blank 7 is one of the five instrumentation blanks or one of the two human questions (brief line 47 is right). WVR.dev's transcript since Nov 28 has no Jah line about WVR-251 or a support channel. The only verbatim Jah line in the brief is the Nov 28 process instruction (line 23).

## Blockers

1. **The framing is labeled "Decision" (lines 5, 61), and acceptance lets an open channel count (line 162).**
   - Line 5 says "Decision made in this brief". Line 61 is headed "**Decision:**". The explainer is told to show this framing as a label (line 204). A reader can take it as Jah's call. Nothing in Linear or the transcript shows Jah deciding what kind of issue this is.
   - Line 162: "The one channel is chosen by Jah, or recorded as open (OQ-1). It exists." If it is recorded as open, it does not exist, so this box can be ticked without the issue's "the channel exists".
   - Why it matters: the issue's done-when includes publishing one channel and teachers knowing about it. The brief's pass stops at a spec. That is fine, but it must not read as the issue being done.
   - Fix: relabel lines 5 and 61 as "Brief framing (WVR.dev), not a Jah decision". Change line 162 so "recorded as open" cannot satisfy "the channel exists". Say plainly that this pass produces a decision-and-protocol spec, and the issue stays open until the channel exists, teachers know about it, and the number is in writing.

2. **No fallback for when nobody answers, and the title question is not tied to the measurement (lines 53, 115, 176, 181).**
   - The title asks "can a stuck teacher reach anyone at 9pm Sunday?" The metric is time to first reply. A reply 11 hours later can meet "under 12 hours" and still mean nobody was reachable at 9pm Sunday. OQ-7 asks whether Sunday-night requests are separated, but not whether the written number answers the title.
   - Nothing says what the teacher gets if nobody replies: an automatic acknowledgement, a help article, or "we reply Monday". OQ-4 mentions automatic acknowledgement only as a clock-end question.
   - Fix: add an open question for the no-reply fallback, owned by Jah (it is part of the promise to teachers). Add to OQ-7 that the written number should say whether Sunday-night requests were separated, so it is clear whether it answers the title. Do not invent a fallback.

3. **The stated response expectation can become a promise nobody can keep (lines 66, 116, 118).**
   - The brief calls it "a promise written down for teachers" (line 66) and gates publishing on Jah (line 118), which is good. But staffing, cost, and who is available at 9pm Sunday are not named as part of that decision. OQ-2 covers who answers and when, not cost.
   - An automatic acknowledgement could stop the clock (OQ-4) and make the number look fast while the teacher is still stuck.
   - Fix: in OQ-2 or OQ-3, list staffing and cost as part of what Jah decides. Say the stated expectation must match who is actually available. Say an automatic acknowledgement does not count as reaching someone unless Jah decides it does.

## Nits

4. **Request content and storage (line 184).** OQ-10 covers what is kept. Add: requests may include student details, so the "request codes only" default should cover the Notes column (line 136) too.

5. **State-dependent labels (pre-build risks):** "the channel exists" (lines 122, 154, 162) before any channel is published; "first reply" (lines 133, 141) meaning either an auto-acknowledgement or a human; "9pm Sunday" (lines 135, 181) with no defined window; "Decision" (lines 5, 61). Each needs a visible qualifier in the explainer.

6. **Log columns (lines 127–136)** are labeled "Proposed columns, not issue text". Good. Keep that label on the explainer.

7. **Proto deliverable (lines 190–204)** is clear: one 1280×800 explainer of the decision and protocol, no product UI, no help-entry mock. Sequoia's review is defined (line 217).

## Must-NOT-say review (M-1 to M-8), each an exact-copy check with a screenshot

- **M-1. Keep, fix.** Add "Decision" and "Decision made in this brief" (lines 5, 61) to the search. Pass only if the framing label says it is the brief's framing, not a Jah decision.
- **M-2. Keep.** Every "12 hours" sits with "straw-man" and "issue text" or "not a decision".
- **M-3. Keep, fix.** Option lists ("email address, form, chat, phone", line 175) are fine only if labeled "not decided". No named responder, no publish date.
- **M-4. Keep.** Guard-list scan of visible text, title, attributes, comments.
- **M-5. Keep.** Every "help button / help entry point / widget / in-app help" sits with a denial ("not asked for", "not this issue", "separate build decision").
- **M-6. Keep, fix.** Request codes only, and the Notes column must not hold names or emails.
- **M-7. Keep.** Each default carries "default, pending Jah".
- **M-8. Keep.** Support-minutes guardrail sits with "guardrail" or "separate measure".
- **Add M-9.** No undeliverable promise: search for "24/7", "instant", "immediately", "always available", "live human", "right away". Pass only if absent, or quoted as something not promised.
- **Add M-10.** "Recorded as open" must not be shown as meeting "the channel exists". Search acceptance copy for "recorded as open" next to "exists".
- **Add M-11.** A no-reply fallback must not be shown as chosen. If a fallback appears, it is labeled an open question.

## Scope that's in good shape

Issue and parent quotes are accurate and labeled. The straw-man is not a target. Clock start, clock end, and wall-clock vs staffed hours are open and must be written down before measuring (lines 138–142, 165). Request codes, not names. Help entry point is not in scope. Desktop 1280×800 for the explainer only.

## Demo-name scan

Pass. Guard list plus Tobin, Ms. Rivera, and Room 12: only `brief.md` line 211 and `petey-request.md` line 32, both do-not-use lists. No last names or real-seeming identities.
