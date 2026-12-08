# Leftover risk: WVR-251 Blank 7 explainer

Written by Proto Bot, 2026-12-08 (America/Denver), at the explainer build. Source: `proto-request.md`, `brief.md` Revision 2, and Petey's `redteam.md`. One research / metrics explainer of the support-channel decision and measurement protocol, not a product UI and not a variations set.

## Fixture list (each stand-in and the open question it covers)

Every item is a stand-in or a labeled default, not something Jah has decided. No channel, responder, staffing, cost, response expectation, fallback, or Sunday-night window is invented.

| Stand-in on screen | Covers | Notes |
|---|---|---|
| Framing label in the header, and again in the labels table: "Brief framing (PM framing, not Jah’s, not a Decision): support-channel decision plus a measurement protocol, not a buildable help entry point (not asked for by the issue)." | Brief framing (B1), OQ-9 | The exact wording from brief rev 2, plus a denial "(not asked for by the issue)" for the help-entry mention (M-5). |
| Channel options "email address, form, chat, phone, or something else (options not decided)" | OQ-1 | Listed twice (step 1 and OQ-1), both labeled "not decided". No channel is chosen. |
| No responder, rota, cost figure, or publish date anywhere | OQ-2 | |
| Straw-man box: "Issue text: “Straw-man target: under 12 hours.”" with badges "Issue text" and "Straw-man" | OQ-3 | Not a decided target, SLA, or promise. |
| Clock default: "Default, pending Jah: an automatic acknowledgement does not stop the clock and does not count as reaching someone (OQ-4)." | OQ-4 | About the clock, not a chosen fallback. |
| Log table with one empty body row, labeled "Proposed columns, not issue text" | nit 6, OQ-10 | Columns: Request code, Request received (time), First reply (time), Time to first reply, Day and time of request, Notes. No sample requests. Default, pending Jah: request codes only in every column, including Notes. |
| "9pm Sunday" described as "the moment in the issue title; the window around it is not defined" | OQ-7 | The written result must say whether Sunday-night requests were counted separately. |
| Support-minutes guardrail panel, labeled "separate measure", "not part of “Done when”" | OQ-8 | |
| No-reply fallback listed under open decisions and OQ-11, with the brief's examples (an automatic acknowledgement, a help article, or a message saying when a reply will come), "Owned by Jah; not decided" | OQ-11 | Examples are the brief's, not chosen. |
| Two kinds of done side by side: "This pass’s spec is done when" and "The issue is done when" | B1 | Plus: "Recording a question as open does not satisfy “the channel exists”". |
| Labels table ("the channel exists", "recorded as open", "first reply", "9pm Sunday", framing label, "Proposed columns, not issue text") | nit 5 | One meaning per label, from brief rev 2. |

## Remaining risks

1. **Fold at 1280×800.** The four steps, "Two kinds of done", and the labels table are above the fold. The support-minutes guardrail panel and the OQ-1 to OQ-11 list start right at the 800px bottom edge and are mostly below it (full page about 1097px). Sequoia should scroll for those and screenshot them.

2. **Other uses of "decision" (M-1), for eye check.** None is a heading, chip, or label that calls the framing a Decision. The check lists them:
   - Header framing paragraph, after the label: "support-channel decision plus a measurement protocol…" (lowercase).
   - Step 2: "it would be a separate build decision."
   - Step 4: "(issue text, not a decision)" about the straw-man.
   - Labels table: "Never labeled “Decision”."
   - OQ-9: "That would be a separate build decision."
   - Plural "decisions": banner "not his decisions"; step 1 heading "OPEN DECISIONS" with a "Waiting on Jah" chip; "This pass’s spec" text "support-channel decisions".
   The step 1 heading "OPEN DECISIONS" is a heading, but it names the open choices waiting on Jah, not the framing.

3. **Log table header wraps.** "Request received (time)", "First reply (time)", "Time to first reply", and "Day and time of request" wrap onto two or three lines inside narrow columns. This is table text, not a control, so the wrap check does not flag it. Polish only.

4. **Step 2 heading wraps** ("Publish and let teachers / know"). Cosmetic.

5. **Automatic acknowledgement appears in two roles.** As the OQ-4 clock default (labeled default, pending Jah) and as one of the brief's OQ-11 fallback examples. The page keeps them apart by their OQ numbers. A reader could still link them.

6. **Shared check.cjs.** `proto-loop/scaffold` has no shared check script. The per-issue copy reuses `[LIB]` from the WVR-243 check and adds `[WVR-251]` coverage plus M-1 to M-11, all whole-word. Nothing was pushed to scaffold.

7. **Playwright.** Run with `NODE_PATH=/home/box/.npm/_npx/9833c18b2d85bc59/node_modules`, falling back to `/usr/bin/google-chrome`.

8. **Petey's blockers are represented, not answered.** B1 framing label and two kinds of done, B2 fallback and title-to-number tie, B3 expectation matched to availability, staffing, and cost. All still wait on Jah (OQ-1, OQ-2, OQ-3, OQ-7, OQ-11).
