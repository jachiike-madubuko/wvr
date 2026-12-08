# Leftover risk: WVR-243 five-second-test explainer

Written by Proto Bot, 2026-12-08 (America/Denver), at the explainer build. Source: `proto-request.md`, `brief.md` Revision 2, and Petey's `redteam.md`. This is a research / test protocol explainer, not a product UI and not a variations set. The issue says "Needs no build."

## Fixture list (each stand-in and the open question it covers)

Every item is a stand-in or a labeled default, not a test rule Jah has decided. No teacher, school, or test date is invented.

| Stand-in on screen | Covers | Notes |
|---|---|---|
| Role chips: Facilitator — not named; Five teachers — codes T1–T5; Scorer — not named (OQ-10) | OQ-2, OQ-10 | Participant codes only. No personal names, no guard-list names, no Tobin / Ms. Rivera / Room 12. |
| No test date anywhere on the page | OQ-4 | The candidate 5 slot reads "Version / commit of image: ____ · Date of image: ____", left blank on purpose. |
| Five placeholder frames: 1 The printed worksheet; 2 One problem rendered three ways; 3 The class split into three interest groups; 4 The filled-in calendar week; 5 The Galaxy homepage as it stands today | OQ-4 | Each frame carries "fixture, not a decided stimulus". Placeholder frames only; no product screenshots and no final artwork. |
| Separate list: four downstream surfaces (landing-page hero, first onboarding screen, export format, shared lesson as seen by the receiving teacher) | OQ-8 | Kept apart from the five stimuli. The two "downstream" surfaces carry that word in the chip. |
| Storage default: verbatim answer sheets stay with the facilitator, on their device or notebook only; shared write-ups use participant codes and keep quotes as quotes | OQ-5 | Tagged "Default, pending Jah". Not a legal opinion. |
| Capture default: written notes only. "Recorded verbatim" in the issue text means written down word for word under this default | OQ-6 | Tagged "Default, pending Jah". No camera, video, audio, or photo wording anywhere. |
| Coding rule and winner/tie rule: required to be written and dated before the first teacher, content open | OQ-10 | No threshold, no "most hits wins", no tie-break invented. "Not set" is an allowed dated entry. |
| Exposure sequence: blank start → show → remove at 5 s → ask → write down | Added after red team (brief rev 2, not issue text) | Labeled on screen as added after the red team, not attributed to Jah. Who times it and printed vs on screen stay open (OQ-11). |
| Answer sheet sample row "T1–T5 / Candidate no. · version/commit · date / Exact words, as quotes / Hit / miss, plus the scorer's reason" | Petey blocker 3 | Structure only. No sample answer is filled in, so nothing reads as a result. |
| Agent-note box quoting the issue's working hypothesis, ending "Do not let this hypothesis steer the test." | OQ-7 | The only place "working hypothesis" and "first glance" appear. Labeled "issue text, not Jah's words". |
| Same trip as WVR-242 panel | OQ-1 | Shown as open, including the facilitator-rule difference between the two protocols. WVR-242 is not reopened. |

## Remaining risks

1. **Fold at 1280×800.** The three Before / During / After columns are fully above the fold. The stimulus fixture row starts at the bottom edge of the 800px viewport and is cut; the four-surface list, agent note, acceptance, same-trip panel, and OQ-1 to OQ-11 are below it. Full page is about 1328px. Sequoia should scroll for those sections and take screenshots there.

2. **M-2 and candidate names.** The candidate names "The printed worksheet" and "One problem rendered three ways" appear in the fixture frames outside the agent-note box, as proto-request.md anticipates. Each frame carries "fixture, not a decided stimulus". The check treats a candidate-name hit in a labeled fixture frame as allowed, and requires "working hypothesis" and "first glance" to be inside the agent-note box. If Sequoia reads M-2 as strictly "only inside an agent note", the fixture-list names would be flagged. That is a reading question, not a content error.

3. **M-3 disclaimer.** The banner says "No teacher, school, or test date is named." The check ignores that exact sentence before scanning for school names. No other school, date, or title-plus-name appears.

4. **Defaults can be over-read.** Storage and capture defaults are tagged "Default, pending Jah". Gate 1 itself is a protocol gate added after the red team, and is described as such, not as a Jah decision.

5. **Exposure step icons.** The small dashed frames are decorative: blank, image (striped), removed (dotted with a slash). They are not stimulus artwork.

6. **Shared check.cjs.** `proto-loop/scaffold` has no shared check script. The per-issue `prototypes/WVR-243/check.cjs` reuses the `[LIB]` part from the WVR-242 check, plus `[WVR-243]` coverage and M-1 to M-8. Nothing was pushed to scaffold.

7. **Playwright path.** The earlier `/workspace/proto-bot/wvr231-test/node_modules` is gone from the box. The check ran with `NODE_PATH=/home/box/.npm/_npx/9833c18b2d85bc59/node_modules` (Playwright 1.66 alpha) and fell back to `/usr/bin/google-chrome`.

8. **Petey's blockers are represented, not answered.** Exposure definition, dated coding and winner/tie rules, verbatim vs coding columns, and Gate 1 consent/storage are all drawn as steps. Their content stays open (OQ-5, OQ-6, OQ-10, OQ-11).
