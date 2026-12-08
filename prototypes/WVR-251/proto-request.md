# Proto request — WVR-251 Blank 7 explainer

For Protometheus. 2026-12-08 (America/Denver). One explainer, not a variations set. No app code. Work on your proto branch only.

**Read first:** `/workspace/pm-weaver/WVR-251/brief.md` (revision 2) and Petey's `/workspace/pm-weaver/WVR-251/redteam.md`. Build the support-channel decision and measurement protocol in brief rev 2. Do not invent a channel, a responder, staffing, a cost, a response expectation, a fallback, or a Sunday-night window, and do not treat Linear issue text, the straw-man, or defaults as Jah's decisions.

## Build this

- **One** self-contained desktop HTML explainer of the **WVR-251 support-channel decision and measurement protocol** (Blank 7: can a stuck teacher reach anyone at 9pm Sunday?). Not product UI, not a help-entry-point mock, not a variations set.
- Viewport: **1280×800**. Desktop only. No phone layout.
- Branch: **`proto/WVR-251`**, created **off `proto-loop/scaffold` at `666a5cf`** (full SHA `666a5cf51f43e7873784eba0ce2a5193d9a17767`).
- Path: **`prototypes/WVR-251/explainer/index.html`**
- Check: **`prototypes/WVR-251/check.cjs`**, including the M-1 to M-11 checks below with **whole-word matching**, as on WVR-243.
- Self-contained: all CSS and script in that file, or assets only under `prototypes/WVR-251/explainer/`. No network calls, no app imports, no edits outside `prototypes/WVR-251/`, and **never touch app code** or `dev` / `main`.

## What to show

- **Title question:** "can a stuck teacher reach anyone at 9pm Sunday?" Tied to the number: the written result must say whether Sunday-night requests were counted separately (OQ-7). The "9pm Sunday" window is not defined.
- **Framing label:** **Brief framing (PM framing, not Jah's, not a Decision):** support-channel decision plus a measurement protocol, not a buildable help entry point.
- **Four steps:** decide → publish and let teachers know → measure time to first reply → write the number down.
- **Open decisions, labeled waiting on Jah:** which one channel (any option list labeled "not decided"), who answers, staffing, cost, Sunday-night availability (OQ-2), the stated response expectation (OQ-3), and the no-reply fallback (OQ-11). The stated expectation must match who is actually available and what staffing and cost allow (OQ-3).
- **Straw-man:** "under 12 hours" labeled **issue text** and **straw-man**, not a decided target or SLA.
- **Log table** labeled **"Proposed columns, not issue text"**: Request code, Request received (time), First reply (time), Time to first reply, Day and time of request, Notes. Request codes only, in every column including Notes. No sample requests filled in.
- **Automatic acknowledgement:** **Default, pending Jah:** it does not stop the clock and does not count as reaching someone (OQ-4).
- **Two kinds of done, kept separate:**
  - **This pass's spec is done:** the spec and explainer are written, reviewed, and handed off.
  - **The issue is done:** real-world work. Issue text "Done when": the channel exists, teachers know about it, and time-to-first-reply is being recorded. Parent issue text: the number exists in writing. Show plainly that "recorded as open" never counts as "the channel exists".
- **Support-minutes guardrail** as a separate measure, not part of "Done when" (OQ-8).
- **Labels and what they mean:** use the brief's table so "the channel exists", "first reply", "9pm Sunday", and "recorded as open" keep one meaning.
- **Open questions OQ-1 to OQ-11**, labeled as waiting on Jah. Defaults labeled **default, pending Jah**.

## Must-NOT-say exact-copy checks (final, after Petey's red team)

Put these in `check.cjs` with **whole-word matching**. They are also Sequoia's checklist, each with a screenshot.

- **M-1.** Linear "how to learn it" or "done when", or the brief's framing, shown as Jah's words or a Decision: search for "Jah said", "Jah decided", "Jah's words", "Decision", "Decision made in this brief". Pass only if each "Jah said/decided/Jah's words" carries "issue text" or "not Jah verbatim", and each framing label says "Brief framing (PM framing, not Jah's, not a Decision)".
- **M-2.** Straw-man target shown as a decided target or SLA: every "12 hours" or "under 12 hours" sits with "straw-man" and with "issue text" or "not a decision".
- **M-3.** Channel, responder, or date shown as chosen: any channel option list (for example "email address, form, chat, phone") is labeled "not decided"; no named responder; no publish date.
- **M-4.** Guard-list names: Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, plus Tobin, Ms. Rivera, Room 12. Search visible text, title, attributes, and comments.
- **M-5.** Help entry point shown as in scope or built: "help button", "help entry point", "widget", "in-app help" sit with "not asked for", "not this issue", or "separate build decision".
- **M-6.** Invented teacher, school, student detail, or email in the log: the log uses request codes only, in every column, including the Notes column.
- **M-7.** A default shown as a Jah decision: each default carries "default, pending Jah".
- **M-8.** Support-minutes guardrail shown as part of "Done when": it sits with "guardrail" or "separate measure".
- **M-9.** Undeliverable promise: search for "24/7", "instant", "immediately", "always available", "live human", "right away". Pass only if absent, or quoted as something not promised.
- **M-10.** "Recorded as open" shown as meeting "the channel exists": in acceptance copy, "recorded as open" never sits with "exists" as a satisfied check. Pass only if the acceptance copy says recording a question as open does not satisfy "the channel exists".
- **M-11.** A no-reply fallback shown as chosen: if a fallback appears (for example "automatic acknowledgement", "help article", "we reply Monday"), it is labeled as an open question (OQ-11).

**Matching notes:**
- Whole-word matching, as on WVR-243's `check.cjs` (M-5 there). "surfaces" contains "face" and is not a hit.
- M-1: "Decision" fails when it labels the framing itself. Uses of "decision" for a choice Jah still has to make (for example "open decisions" or "support-channel decision") are not framing labels; list them in the check output so Sequoia can check them by eye.
- M-5: this request uses "help-entry-point mock" in "not a help-entry-point mock". On the page, every help-entry mention must carry a denial.
- M-11: the automatic-acknowledgement default (OQ-4) is about the clock, not a chosen fallback. Keep it labeled **default, pending Jah**, and keep any fallback example under OQ-11.

## Out of scope

No product-UI variations. No app code. No help button or in-app entry mock. Do not publish a channel or contact anyone. Do not change Linear. Do not reopen WVR-242 or WVR-243.

When the file is on `proto/WVR-251`, leave a preview path or html-preview link in a short note under `/workspace/pm-weaver/WVR-251/` if you already have one; do not wait on Sequoia. Sequoia will review next against brief rev 2 and M-1 to M-11; her pushes still need Jah's own yes in her chat.
