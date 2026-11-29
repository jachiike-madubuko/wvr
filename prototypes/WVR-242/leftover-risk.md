# Leftover risk: WVR-242 visit-protocol explainer

Written by Proto Bot, 2026-11-28 (America/Denver), at the explainer build. Source: `brief.md` Revision 2 and Petey's `redteam.md`. This is a research / observation protocol explainer, not a product UI and not a variations set.

## Fixture list (each stand-in and the open question it covers)

Every item is a stand-in or a labeled default, not a product or visit rule Jah has decided. This file invents no teacher, school, or date.

| Stand-in on screen | Covers | Notes |
|---|---|---|
| Role chips: Observer — not named; Teacher — not named; Students — maybe present (OQ-3) | OQ-1, OQ-2, OQ-3 | No personal names. Guard-list names, Tobin, Ms. Rivera, and Room 12 are not used. |
| No date, school, grade, or period length as a fact | OQ-2, OQ-12 | Scheduling is shown as blocked on Gate 1 and on Jah. |
| Product surface not chosen | OQ-3 | Live class vs demo vs Demo Data Mode stays open. Gate 1's minor-protection item is written as depending on that answer. |
| "Default, pending Jah: no recording; handwritten or laptop notes only" | OQ-4 | A labeled default, not a Jah decision and not a decided ban. Exact consent form and who signs it stay open. |
| Storage default: raw notes stay on the observer's device only; not committed, not pasted into Linear or chat, not shared in full | OQ-5, OQ-11 | Not a legal opinion. |
| Redact a real name, email, or ID before any share, handoff, or commit; archival copy, if made, is first-name-only and pseudonymous | OQ-5, OQ-11, Gate 1 | The brief also mentions photo in this redact list. This explainer omits "photo" from that sentence so the page cannot be read as planning to take pictures. The rule still covers other PII. |
| Landing path for the redacted write-up is "not settled"; Linear's "repo or the project docs" is quoted as unset | OQ-5 | A repo path is not required until Jah picks one. |
| WVR-243 may share the trip later; this protocol does not start that issue | OQ-6 | Timing, order, and whether it is the same teacher are open. |
| Sunday-night use may appear only as a pre-visit hypothesis topic, with an on-screen note that a class-period visit cannot accept that question | OQ-7 | A post-class interview is not added. |
| "Use Weavr" is recorded as what actually happens, including no use or part-period use | OQ-8 | "Start to finish" means the whole scheduled period, not all-period product use. |
| Acceptance is process-done, not a product decision; how findings feed back is "not decided" | OQ-9 | Which later build decisions the notes feed, and who acts, stays open. |
| Exact school or district permission and student-minor steps are "confirm what this school or district actually requires" | OQ-10 | No legal standard, form, or parent-notice text is invented. |
| Raw-note retention after the write-up exists is open; default is device-only, not in the repo | OQ-11 | Default, pending Jah. |
| Scheduling brief, silence starting with the period, school's scheduled length, sit where the teacher indicates | OQ-12 | Default, pending Jah. |
| Mid-class fallback: observer stays silent; teacher runs their own continuity plan; log what happened | OQ-13 | Default, pending Jah. A "may help when the product is down" exception is shown as still open. |
| Example fact / comment lines, labeled "Example of the split, not a real observation" | notes structure | Invented only as a format sample. No teacher name, school, or date. |
| Visit rules and acceptance labeled "From the Linear issue · not Jah verbatim" | brief, must-NOT-say | The only Jah quote in the source brief is a pipeline instruction, not a visit rule, and is not shown as a visit rule here. |
| Optional notes-template tooling called out as out of visit acceptance | brief scope | Not built. |

## Remaining risks

1. **Density at 1280×800.** The before → during → after columns start above the fold. At 1280×800, After fits in full; the last Before box (scheduling and briefing) and the last lines of the mid-class fallback sit just under 800px. Acceptance, how findings feed back, and all 13 open questions follow on a short scroll (full page is about 1450px). Type is compact (12.5px body). Sequoia should judge readability by eye. If a later pass adds copy, the fold will move further.

2. **Defaults can still be over-read as decisions.** Every default is tagged "Default, pending Jah," and the banner says they are not his decisions. The mid-class stay-silent rule, the no-recording rule, storage, briefing, and seating are the easiest to carry into a handoff as if Jah had picked them.

3. **"Sunday night" appears twice.** Once as a allowed hypothesis topic on the pre-visit list, and once in OQ-7 as something this class period cannot accept. That pairing is deliberate. Fail the explainer if a reader could treat Sunday-night use as accepted by this visit.

4. **The word "recording" appears only as the OQ-4 topic and as "no recording."** "Record" also appears in ordinary English ("belief-change record," "record whether Weavr was used"). There is no camera, no depiction of student faces, and no plan to capture a class. The brief's redact list included "photo"; that word was left out of the storage sentence on purpose (see the fixture table).

5. **The notes example can be mistaken for a real visit.** It is labeled as an example of the split, with no name or place. Worth an eye check.

6. **Gate 1 is shown as open squares in the acceptance list, not as already completed.** The explainer must not be read as a scheduled visit or as permission already granted.

7. **Shared `check.cjs`.** `proto-loop/scaffold` has no shared check script. The per-issue copy at `prototypes/WVR-242/check.cjs` adapts the generic `[LIB]` server and layout checks from WVR-252, plus `[WVR-242]` coverage and must-NOT-say checks. Nothing was pushed to the scaffold branch.

8. **Petey's blockers are in the explainer, not closed as product facts.** Rev 2 turned them into gates, a required beliefs step, a notes split, and a labeled fallback. They still depend on Jah (OQ-4, OQ-5, OQ-10, OQ-11, OQ-13). The explainer represents them; it does not answer them.
