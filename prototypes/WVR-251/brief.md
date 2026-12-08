# WVR-251 brief — Blank 7: can a stuck teacher reach anyone at 9pm Sunday?

## Changelog

- **2026-12-08 (America/Denver), rev 2.** After Petey's red team (`redteam.md`): close, but not ready for Proto. Each red-team item and its fix:

  | Red-team item | Fix in rev 2 |
  |---|---|
  | **B1.** The framing was labeled "Decision" (rev 1 lines 5, 61), the explainer was told to show it as a label (line 204), and acceptance let "recorded as open" count as "the channel exists" (line 162). | The framing is now labeled **Brief framing (PM framing, not Jah's, not a Decision)** in the changelog, the "What kind of issue this is" section, OQ-9, and the explainer section. New section **"This pass's spec" vs "the issue done"** separates the two. Acceptance is split: acceptance for this pass's spec, and the issue's "Done when" as real-world work. The "recorded as open" acceptance line is gone; "recorded as open" never counts as "the channel exists" (M-10). |
  | **B2.** No fallback for when nobody answers, and the title question was not tied to the measurement. | New **OQ-11: no-reply fallback**, owned by Jah. No fallback is invented (M-11). OQ-7 now ties the title question to time to first reply and says the written result must say whether Sunday-night requests were counted separately. New section "The title question and the number". |
  | **B3.** The stated response expectation could become a promise nobody can keep; staffing, cost, and Sunday-night availability were not part of that decision. | OQ-2 now covers who answers, staffing, cost, and Sunday-night availability. OQ-3 says the stated expectation must match who is actually available and what staffing and cost allow. **Default, pending Jah:** an automatic acknowledgement does not stop the clock and does not count as reaching someone (OQ-4). |
  | **Nit 4.** Request content and storage. | The request-code-only default (OQ-10) now covers the Notes column too. |
  | **Nit 5.** State-dependent labels. | New section **"Labels and what they mean"** fixes one meaning per label for "the channel exists", "first reply", "9pm Sunday", "recorded as open", and the framing label. |
  | **Nit 6.** Log columns. | The log table keeps the label **"Proposed columns, not issue text"**, and the explainer must keep it. |
  | **Nit 7.** Proto deliverable. | Unchanged: one desktop 1280×800 explainer, no product UI, no help-entry mock. `proto-request.md` written. |
  | **M-list.** Petey: keep, fix M-1, M-3, M-6; add M-9, M-10, M-11. | Final M-1 to M-11 in the explainer section, whole-word matching. |

- **2026-12-08 (America/Denver), rev 1.** First brief, pulled from Linear WVR-251 in full. Follows the WVR-243 brief pattern. It called the framing "support-channel decision plus a measurement protocol" a decision; rev 2 relabels it as the brief's framing (B1).

---

Written by the Weaver PM bot on 2026-12-08 (America/Denver), for Jah's Nov 28 remaining-issues flow. **Revision 2.** **Brief framing (PM framing, not Jah's, not a Decision):** WVR-251 is a support-channel decision plus a measurement protocol, not a buildable help entry point. The issue does not ask for anything to be built (see below).

**Linear:** [WVR-251, Blank 7: can a stuck teacher reach anyone at 9pm Sunday?](https://linear.app/weaver-edu/issue/WVR-251/blank-7-can-a-stuck-teacher-reach-anyone-at-9pm-sunday) (team WVR, workspace weaver-edu, project Weavr Clean Rebuild). High, Backlog, no cycle. Parent: WVR-244 (Blanks: the numbers we cannot compute yet). Filed under Jah's account on 2026-11-27. No comments, no related or blocking issues.

**This pass is WVR-251 only.** WVR-242 and WVR-243 are done. Do not reopen them here.

---

## Jah's words (verbatim only)

Jah has not, in the records this brief can cite, given a spoken or typed quote that defines this blank. Do **not** treat the Linear body as Jah-verbatim speech. Everything quoted from the issue below is labeled **issue text**.

The process instruction behind this flow (2026-11-28, America/Denver, card t89s407), verbatim:

> START WORKING ON THE REMAINING ISSUES, ONE AT A TIME BY PULLING THEM DOWN AND RED TEAMING THEM WITH PETEY PABLO AND THEN HAVE PROTO CREATE A DIAGRAM/EXPLAINER AND THEN HAVE SEQUOIA VIEW THAT AND GIVE FEEDBACK AND THEN YOU CREATE THE HANDOFF SPEC FOR THE CODING AGENT TO COMPLETE THESE ISSUES AND UPDATE THE LINEAR ISSUE

That is a pipeline instruction, not a change to how this blank is learned or when it is done.

---

## The issue, in full (issue text)

> **Blocks:** Sunday night is the whole use case. A teacher blocked at 9pm Sunday does not come back, and the churn looks unexplained.
>
> **How to learn it:** publish one channel with a stated response expectation, then measure time to first reply. Straw-man target: under 12 hours.
>
> This also caps your own exposure. Support minutes per active teacher is a guardrail, not a vanity number: if retention works, this is the line item that eats build time.
>
> **Done when:** the channel exists, teachers know about it, and time-to-first-reply is being recorded.

There are no agent notes in the WVR-251 body.

**Parent context, WVR-244 (issue text of the parent):**

> Close a child only when the number exists in writing, not when the instrumentation ships.
>
> Five of the seven are instrumentation you build. Two are questions you ask a human.

The parent's table lists blank 7 as "Time to first support reply", blocking "Sunday night is the whole use case". The parent does not say whether blank 7 is one of the five instrumentation blanks or one of the two human questions.

---

## Goal

Find out whether a teacher who gets stuck at 9pm on a Sunday can reach someone, and how long the first reply takes, so the blank "time to first support reply" becomes a number in writing.

The method in the issue (issue text) is: "publish one channel with a stated response expectation, then measure time to first reply."

---

## What kind of issue this is

**Brief framing (PM framing, not Jah's, not a Decision): WVR-251 is a support-channel decision plus a measurement protocol. It is not a buildable help entry point.**

Why:

- **"Publish one channel"** is a choice of channel (for example an email address, a form, a chat, or a phone line; options not decided) and of who answers it. The issue does not say which. That is a decision for Jah (OQ-1, OQ-2).
- **"With a stated response expectation"** is a promise written down for teachers. It must match who is actually available and what staffing and cost allow (OQ-2, OQ-3). The only number in the issue is the straw-man "under 12 hours", which is issue text, not a decision (OQ-3).
- **"Then measure time to first reply"** and **"time-to-first-reply is being recorded"** are a measurement protocol: what starts and stops the clock, where the times are logged, and how the number is written up (OQ-4, OQ-5).
- **Nothing in the issue asks for a help button, widget, or in-app entry point.** A help entry point inside the app could be one way to publish the channel, but that is a later option, not what this issue asks for (OQ-9).
- The parent's rule, "Close a child only when the number exists in writing, not when the instrumentation ships", fits a measurement protocol better than a build.

So the later handoff should be a **spec for the support-channel decisions and the measurement protocol**: it lists which channel, expectation, and fallback Jah still has to pick, and how time to first reply is recorded and written up. It is not an app feature spec. If Jah later wants an in-app help entry point, that is a separate build decision.

---

## "This pass's spec" vs "the issue done"

Added in rev 2 (B1). The two are different:

| | This pass's spec is done when | The issue is done when |
|---|---|---|
| What | The spec for the support-channel decisions and the measurement protocol (and its explainer) is written, red-teamed, reviewed, and handed off, with every open question listed for Jah. | Real-world work has happened: the channel exists, teachers know about it, time-to-first-reply is being recorded (issue text, "Done when"), and the number exists in writing (parent issue text). |
| Who | The PM bot, Petey, Proto, Sequoia, and the coding agent writing the spec. | Whoever Jah picks to publish the channel, answer it, and measure (OQ-1, OQ-2). |

A finished spec does not make the issue done. "Recorded as open" is a note that a question is still waiting on Jah. It never counts as "the channel exists", "teachers know about it", or "the number exists in writing".

---

## Scope

**In scope**

- Naming the open decisions: which one channel, who answers it, staffing, cost, Sunday-night availability, what response expectation is stated, and the no-reply fallback.
- A measurement protocol for time to first reply: define the start, define the end ("first reply"), and say where each request and reply time is logged.
- Tying the title question to the written number (OQ-7).
- How teachers come to know about the channel, as an open question.
- Writing the number down, as the parent requires.
- A later handoff that is a **spec for the support-channel decisions and the measurement protocol**, not an app feature.

**Out of scope**

- Building a help entry point, support widget, chat, or ticketing feature in the app.
- Choosing the channel, the responder, the staffing, the response expectation, or the no-reply fallback on Jah's behalf.
- Treating the straw-man "under 12 hours" as a target or SLA.
- Setting up support minutes per active teacher as a metric. The issue calls it a guardrail; how it is measured is open (OQ-8).
- Contacting teachers, publishing anything, or opening a channel.
- Reopening WVR-242 or WVR-243.

---

## How to learn it (issue text)

> publish one channel with a stated response expectation, then measure time to first reply. Straw-man target: under 12 hours.

**The straw-man target.** "Straw-man target: under 12 hours" is issue text. It is a proposal to react to, not a decided target, SLA, or promise. This brief does not adopt it. Whether the stated response expectation is under 12 hours or something else is OQ-3.

**Guardrail (issue text):** "Support minutes per active teacher is a guardrail, not a vanity number: if retention works, this is the line item that eats build time." This is a second measure, separate from time to first reply. It is not in "Done when". How it is defined or measured is open (OQ-8).

---

## The title question and the number

Added in rev 2 (B2). The title asks: "can a stuck teacher reach anyone at 9pm Sunday?" The metric is time to first reply. A reply within the straw-man "under 12 hours" (issue text, not a decision) can still mean nobody was reachable at 9pm Sunday.

So the written result must say:
- whether Sunday-night requests were counted separately from other requests, and
- if they were, the Sunday-night time to first reply on its own.

What counts as "Sunday night" is open (OQ-7). This brief does not define the window.

---

## Labels and what they mean

Added in rev 2 (nit 5). Use each label with the same meaning everywhere, including the explainer:

| Label | Meaning in this brief |
|---|---|
| "the channel exists" | The one channel has actually been published and can receive a teacher's request. Real-world work. "Recorded as open" never means this. |
| "recorded as open" | A question is still waiting on Jah. It is not progress on the issue's "Done when". |
| "first reply" | The reply that stops the clock. **Default, pending Jah:** a human reply, not an automatic acknowledgement (OQ-4). |
| "9pm Sunday" | The moment in the issue title. The window around it is not defined (OQ-7). |
| Framing label | **Brief framing (PM framing, not Jah's, not a Decision)**. Never labeled "Decision". |
| "Proposed columns, not issue text" | The log table is a proposal from this brief, not something the issue specifies. Keep the label on the explainer (nit 6). |

---

## Protocol: decide, publish, measure, write down

This layout is a brief structure for the protocol, not issue text.

### 1. Decide (before anything is published)

Decisions only Jah can make, listed as open questions:

- Which **one** channel (OQ-1).
- Who answers, staffing, cost, and when they are available, including Sunday night (OQ-2).
- What response expectation is stated to teachers, matching who is actually available (OQ-3). The straw-man "under 12 hours" is an option in the issue text, not a decision.
- What the teacher gets if nobody answers (OQ-11, no-reply fallback).

No channel is published and nothing is promised to teachers until these are decided or deferred by Jah in writing.

### 2. Publish and let teachers know

- "The channel exists" and "teachers know about it" are two of the three "Done when" points (issue text). Both are real-world work.
- How teachers are told is not specified (OQ-6). An in-app help entry point is one possible way, but not asked for by the issue (OQ-9).

### 3. Measure time to first reply

Each support request is one row in a log. **Proposed columns, not issue text:**

| Column | Contents |
|---|---|
| Request code | A code for the request, not a teacher's name or email |
| Request received (time) | When the teacher's request arrived on the channel |
| First reply (time) | When the first reply went out. **Default, pending Jah:** a human reply; an automatic acknowledgement does not stop the clock (OQ-4) |
| Time to first reply | First reply minus request received |
| Day and time of request | For example whether it came on a Sunday night (OQ-7) |
| Notes | Notes about the request. **Default, pending Jah:** request codes only; no teacher names, student details, or emails (OQ-10) |

Definitions that must be set before measuring, all open:

- **Start of the clock:** when the teacher sends, or when the channel receives (OQ-4).
- **End of the clock, "first reply":** an automatic acknowledgement, or a human reply (OQ-4). **Default, pending Jah:** an automatic acknowledgement does not stop the clock and does not count as reaching someone.
- **Clock hours:** wall-clock hours, or only staffed hours (OQ-4).

### 4. Write the number down

Parent issue text: "Close a child only when the number exists in writing, not when the instrumentation ships." Recording must lead to a written number (OQ-5). The written result must say whether Sunday-night requests were counted separately (OQ-7). Where it is written and in what form is open.

---

## Acceptance

Issue text ("Done when"):

- The channel exists.
- Teachers know about it.
- Time-to-first-reply is being recorded.

Parent issue text: "Close a child only when the number exists in writing, not when the instrumentation ships."

### Acceptance for this pass's spec (brief structure, not issue text)

- [ ] The spec lists the open decisions (channel, who answers, staffing, cost, Sunday-night availability, stated expectation, no-reply fallback) as OQs waiting on Jah, and does not pick any of them.
- [ ] The framing is labeled **Brief framing (PM framing, not Jah's, not a Decision)**.
- [ ] The spec keeps the issue's "Done when" as real-world work and does not present a finished spec as the issue done.
- [ ] The straw-man "under 12 hours" is labeled issue text and straw-man, not a decided target.
- [ ] The clock definitions are listed as open (OQ-4), with the automatic-acknowledgement default labeled **default, pending Jah**.
- [ ] The written-result requirement (say whether Sunday-night requests were counted separately) is included (OQ-7).

### The issue's "Done when" (real-world work, issue text plus parent rule)

- [ ] The one channel exists: it has been published and can receive a teacher's request. **Recording the channel question as open does not satisfy "the channel exists".**
- [ ] Teachers know about the channel.
- [ ] The response expectation stated to teachers is the one Jah chose, and it matches who is actually available and what staffing and cost allow (OQ-2, OQ-3).
- [ ] The clock's start and end, and whether it counts wall-clock or staffed hours, are written down before measuring (OQ-4).
- [ ] Time to first reply is being recorded in a log that uses request codes, including in the Notes column, not teacher names, student details, or emails.
- [ ] The number exists in writing (parent rule), and says whether Sunday-night requests were counted separately (OQ-7).

Closing the Linear issue later requires the usual tandem update, but **do not change status, priority, or cycle** until Jah asks.

---

## Open questions (not decided; do not invent answers)

1. **Which one channel?** Email address, form, chat, phone, or something else (options not decided). The issue says "one channel" but does not say which. Not decided.
2. **Who answers, with what staffing and cost, and when are they available?** Who replies to a teacher stuck at 9pm Sunday, whether anyone is available then, and what staffing and cost that takes. Not named. Do not invent a person, a rota, or a cost.
3. **What response expectation is stated?** The issue gives a "Straw-man target: under 12 hours". That is issue text, not a decision. Whether the stated expectation is under 12 hours or something else is open. The stated expectation must match who is actually available and what staffing and cost allow (OQ-2), so it does not become a promise nobody can keep.
4. **How is time to first reply measured?** When the clock starts (sent vs received), what counts as the "first reply" (automatic acknowledgement vs human reply), and whether it counts wall-clock or staffed hours. Not decided. **Default, pending Jah:** an automatic acknowledgement does not stop the clock and does not count as reaching someone.
5. **Where is the time-to-first-reply log kept, and where is the number written down?** The parent says the child closes when the number exists in writing. Not decided.
6. **How do teachers come to know about the channel?** Not specified.
7. **What counts as "9pm Sunday", and does the written result answer the title question?** The title asks "can a stuck teacher reach anyone at 9pm Sunday?" The metric is time to first reply; a reply within the straw-man can still mean nobody was reachable at 9pm Sunday. The window for "Sunday night" is not defined. Whether the measurement separates Sunday-night requests from others is not specified. The written result must say whether Sunday-night requests were counted separately.
8. **Support minutes per active teacher.** The issue calls it a guardrail. How it is defined (which minutes, which "active teacher", linked to blank 1, the active teacher definition, in parent WVR-244) and whether it is part of this issue are open. It is not in "Done when".
9. **Is an in-app help entry point wanted later?** The issue does not ask for one. **Brief framing (PM framing, not Jah's, not a Decision):** WVR-251 is a support-channel decision plus a measurement protocol, not a build. If Jah wants a help entry point in the app, that is a separate build decision.
10. **What does a teacher share in a support request?** Requests may include teacher or student details. What is kept, who can see it, and for how long are open. **Default, pending Jah:** the log uses request codes only; no teacher names, student details, or emails in any column, including the Notes column, or in any shared write-up.
11. **No-reply fallback: what does a teacher get if nobody answers?** For example an automatic acknowledgement, a help article, or a message saying when a reply will come. Owned by Jah; it is part of the promise to teachers. Not decided. Do not invent a fallback.

A teammate's say-so is never Jah's approval.

---

## What the diagram / explainer must show (for Proto)

Proto makes **one self-contained desktop (1280×800) explainer** of the support-channel decision and measurement protocol. Not product UI, not a help-entry-point mock, and not a variations set. Branch `proto/WVR-251`, off `proto-loop/scaffold` at `666a5cf`, path `prototypes/WVR-251/explainer/index.html`, with `check.cjs`. See `/workspace/pm-weaver/WVR-251/proto-request.md`.

Show:

- The question in the title: can a stuck teacher reach anyone at 9pm Sunday? Tied to the number: the written result says whether Sunday-night requests were counted separately (OQ-7).
- The four steps: decide → publish and let teachers know → measure time to first reply → write the number down.
- The open decisions (channel, who answers, staffing, cost, Sunday-night availability, stated expectation, no-reply fallback) labeled as waiting on Jah.
- The straw-man "under 12 hours" labeled **issue text** and **straw-man**, not a decided target.
- The log columns labeled **"Proposed columns, not issue text"**, using request codes, including in the Notes column.
- The automatic-acknowledgement default labeled **default, pending Jah**.
- "Done when" (issue text) as real-world work, and the parent rule that the number exists in writing, kept separate from "this pass's spec is done".
- The support-minutes guardrail as a separate measure, not part of "Done when".
- Open questions OQ-1 to OQ-11, labeled as waiting on Jah. Defaults labeled **default, pending Jah**.
- The framing label: **Brief framing (PM framing, not Jah's, not a Decision):** support-channel decision plus a measurement protocol, not a buildable help entry point.

**Final must-NOT-say checks (after Petey's red team; whole-word matching; Sequoia checks each with a screenshot):**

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

**Matching note:** use whole-word matching, as on WVR-243. For example, "surfaces" contains "face" and is not a hit. "Decision" as a banned framing label is matched as a whole word, case-insensitive. It fails when it labels the framing itself. Uses of "decision" for a choice Jah still has to make (for example "open decisions" or "support-channel decision") are not framing labels; check those by eye.

**Sequoia (after the explainer exists):** review it against this brief (rev 2) and the final M-1 to M-11 list, with a screenshot per check; write feedback under `/workspace/pm-weaver/WVR-251/`. Her pushes still need Jah's own yes in her chat; she should wait for that.

---

## Pipeline for this issue (do not skip)

1. Brief rev 1 and `/workspace/pm-weaver/WVR-251/petey-request.md`.
2. Petey Pablo red-teamed rev 1 into `/workspace/pm-weaver/WVR-251/redteam.md`: close, but not ready for Proto. Rev 2 addresses B1–B3 and nits 4–7.
3. This brief (rev 2) and `/workspace/pm-weaver/WVR-251/proto-request.md`: one self-contained explainer at desktop 1280×800 on `proto/WVR-251`, off `proto-loop/scaffold` at `666a5cf`, at `prototypes/WVR-251/explainer/index.html`, with `check.cjs`. No app code.
4. Sequoia reviews the explainer against brief rev 2 and M-1 to M-11.
5. Handoff spec for the support-channel decisions and the measurement protocol: name WVR-251 and require Linear updates in tandem with completion.
6. Linear gets a handoff section and a comment. Status, priority, and cycle stay unchanged.
