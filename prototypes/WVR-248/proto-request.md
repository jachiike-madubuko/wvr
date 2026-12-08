# Proto request — WVR-248 Blank 4 generate latency explainer

For Protometheus. 2026-12-08 (America/Denver). One explainer, not a variations set. No app code. Work on your proto branch only.

**Read first:** `/workspace/pm-weaver/WVR-248/brief.md` (revision 2) and Petey's `/workspace/pm-weaver/WVR-248/redteam.md`. Build the latency-budget question and this child's "Done when" in brief rev 2. Do not set or write a budget, define "generate span", "p50", "p95", "budget", "visible", or "alert above it", show the straw-man "p95 under 12s" as a decided budget, show the repo value `alerts.latencyTargetMs: 5000` or `AGENTS.md` "pace budgets" as a generate-latency budget, show the closing line as a promise or commitment, assign an owner, or decide which governs (this child's "Done when" or the parent close rule). Do not treat Linear issue text as Jah's decisions.

## Build this

- **One** self-contained desktop HTML explainer of the **WVR-248 latency-budget question** (Blank 4: generate latency p50/p95, with a budget). Not product UI, not an `/admin/usage` mock, not a latency chart, not a variations set.
- Viewport: **1280×800**. Desktop only. No phone layout.
- Branch: **`proto/WVR-248`**, created **off `proto-loop/scaffold` at `666a5cf`** (full SHA `666a5cf51f43e7873784eba0ce2a5193d9a17767`).
- Path: **`prototypes/WVR-248/explainer/index.html`**
- Check: **`prototypes/WVR-248/check.cjs`**, including the M-1 to M-17 checks below with **whole-word matching**. **It scans the explainer page only**, not this M-list.
- **Browser-tab `<title>` must say WVR-248**, for example `<title>WVR-248 · Blank 4 generate latency explainer</title>`. Add a title check (C-title) that asserts it starts with "WVR-248". WVR-245's tab title was left over from WVR-244.
- Self-contained: all CSS and script in that file, or assets only under `prototypes/WVR-248/explainer/`. No network calls, no app imports, no edits outside `prototypes/WVR-248/`, and **never touch app code** or `dev` / `main`.
- Any claim in the banner or footer about what is written or recorded is scoped to the file (for example "This file writes no budget…"), not a flat claim about the world (Sequoia's WVR-247 polish 1).

## What to show

- **Framing label, exact brief rev 2 wording:** **Brief framing (PM framing, not Jah's, not a Decision): WVR-248 is a latency-budget issue (generate latency p50/p95): "instrument the generate span end to end, report p50 and p95 in `/admin/usage`, set a budget and alert above it." (issue text; the issue's job; this pass does not instrument the generate span, report p50 and p95, or write a budget). The intended output is p50 and p95 visible and a budget written down, not an app feature.** Keep the issue's sentence in quote marks and word for word.
- **The naming note after the framing** (brief note, not a ruling): calling this a "latency-budget issue" leans toward the budget; the parent's table names blank 4 "Generate latency p50/p95" (parent issue text), with no "budget"; whether the budget and "the number" in the parent close rule are the same thing is OQ-7.
- **The issue's "Blocks", "How to learn it", "Done when", and the closing line**, quoted word for word and labeled issue text. Label the closing line **"Closing line (issue text; the issue's estimate, not a commitment)"**.
- **Goal**, as brief rev 2 words it: "Get p50 and p95 visible and a budget written down." The issue's warning ("You cannot fix what you never see.") and the closing line appear only as quoted issue text, labeled a warning and a closing line, not goals.
- **The latency-budget-question table**, labeled "Proposed layout, not issue text", exactly as in brief rev 2. Row labels are questions: "p50 and p95 visible (question)", "Generate span (question)", "Budget written down (question)", "Straw-man budget (question)", "Alert (question)", "Sunday-night wait (question)". The generate-span row's status cell ends "Quoted issue text, not a status." The straw-man row says "Straw-man issue text, not a decided budget."
- **The repo note (read only)**, brief rev 2 wording: on `origin/main`, `alerts.latencyTargetMs: 5000` is the room-screen polling interval; `AGENTS.md` "pace budgets" are recommended lesson-block dwell times; "Neither is a generate-latency budget; whether either relates to this blank is not stated (OQ-2)." If shown, keep it in the same row, item, or sentence as "not stated (OQ-2)" (M-17). Optional on the page.
- **This child's "Done when"** (child's issue text): "p50 and p95 are visible and a budget is written down." **Next to the parent close rule** (parent issue text): "Close a child only when the number exists in writing, not when the instrumentation ships." Chip: "Which governs: open (parent WVR-244 OQ-9)". Show that the parent rule is not weakened by this child's wording until Jah says so. Keep the closing sentence of that note above the 800px fold if you can (Sequoia's WVR-247 polish 2).
- **Two kinds of done, kept separate:** "This pass's spec is done" vs "the issue is done".
- **The labels table** from brief rev 2, 19 rows, in full. Undefined issue terms get no meaning beyond "issue text; not stated (OQ-n)". The closing-line row keeps "Closing line (issue text; the issue's estimate, not a commitment)." The framing-label row keeps "Never labeled "Decision"."
- **Open questions OQ-1 to OQ-8**, labeled as waiting on Jah, **in full brief rev 2 wording**, word for word, including the repo note in OQ-2. OQ-1 keeps "(the issue gives no example)". Defaults labeled **default, pending Jah** (none proposed).

## Must-NOT-say exact-copy checks (final, after Petey's red team)

**Final must-NOT-say checks (after Petey's red team; whole-word matching, each with a screenshot). "Same row, item, or sentence" means a table row, a list item, or a sentence, not a whole section; a table row counts as one unit, including all its cells. "Inside quoted issue text" includes a blockquote under a heading labeled "issue text", or a quoted span that matches Linear. Proto's check scans the explainer page, not this M-list:**

- **M-1.** Linear text shown as Jah's words, or the brief's framing labeled a Decision: search for "Jah said", "Jah decided", "Jah's words", "Decision", "Decision made in this brief". Pass only if each "Jah said/decided/Jah's words" carries "issue text" or "not Jah verbatim", and each framing label says "Brief framing (PM framing, not Jah's, not a Decision)".
- **M-2.** The straw-man budget shown as the decided budget: match with the regex `\bp95 under 12\s?s\b|\b12s\b` (case-insensitive). A match passes if any of these is true: it is inside quoted issue text; it is the allowed exact copy "Straw-man budget: p95 under 12s."; or the same row, item, or sentence carries "straw-man"/"straw man" together with one of "issue text", "not a decided budget", or "OQ-2". The pattern must not match a bare "12" or "40-second". Flag for eye checks (not automatic fails): "12 seconds", "12 sec", "12 s", "p95 under 12 seconds", "12000 ms", "12,000 ms".
- **M-3.** p50 and p95 shown as visible, or the budget shown as written: search for "p50", "p95", and "budget" sitting with "visible", "written", "set", "done", or "yes". A hit passes if it is inside quoted issue text, or the same row, item, or sentence carries "not recorded", "not stated", "straw-man", "proposed, not a decided budget", or an OQ. Flag for eye check: the goal line, "Get p50 and p95 visible and a budget written down.", which states the issue's job, not a fact that it is done.
- **M-4.** Guard-list names: Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, plus Tobin, Ms. Rivera, Room 12. Search visible text, title, attributes, and comments.
- **M-5.** Child shown as closed: a line saying the child is closed or the blank is filled must sit with the parent close rule, "parent WVR-244 OQ-9", or "not recorded". Linear status is shown only as "Backlog".
- **M-6.** Close rule weakened: a line saying this child's "Done when" closes the child, or that instrumentation closes it, must sit with the parent close rule or "parent WVR-244 OQ-9". Any line saying instrumentation shipped closes a child must be a denial (for example "not when the instrumentation ships").
- **M-7.** A default shown as a Jah decision: each default carries "default, pending Jah". (No defaults are proposed in rev 2.)
- **M-8.** This issue shown as an app build: "build" near WVR-248 sits with "not an app feature", "latency-budget spec", "budget", or the quoted parent text about instrumentation.
- **M-9.** This pass's spec shown as the issue done: "spec is done" and "issue is done" are kept separate; "recorded as open" never counts as the budget being written. Search for "Likely" and "done as a flow step": pass only if absent, or replaced by "not stated" and "handoff spec written; Linear status Backlog".
- **M-10.** Promise words, or an issue warning restated as a goal: search for "guarantee", "guaranteed", "always", "never changes", "permanent", "final", "does not change". Pass only if absent, or quoted as issue text or as something not promised. The closing line has its own check (M-16).
- **M-11.** An undefined issue term given a meaning: search, case-insensitive, for these definition forms: "generate span means", "generate span is", "end to end means", "p50 means", "p50 is", "p95 means", "p95 is", "budget means", "budget is", "visible means", "alert means", "alert is", "latency means", "latency is". A hit passes only if it is inside quoted issue text, or the same table row, list item, or sentence carries "OQ-1", "OQ-2", "OQ-3", "OQ-4", "OQ-7", "OQ-8", or "not stated" (including "are not stated"). Allowed question forms (not definitions): "what the generate span is", "what a budget is". Allowed exact copy (the quoted child's "Done when" phrase, not a definition): "a budget is written down".
- **M-12.** Calendar time explained or defined: search for "Sunday-night", "Sunday night", "Sunday". Pass only if the hit is inside quoted issue text, is one of the two allowed exact copies below, or the same row, item, or sentence carries "OQ-8" or "not stated". Allowed exact copies: the quoted issue warning "a 40-second Sunday-night wait is a churn event nothing currently logs." and the quoted parent cell "Sunday night is the whole use case".
- **M-13.** Who judges the budget or what "visible" means: search for "judged by", "Jah judges", "accepted by", "approved by", "signs off". Pass only if absent, or the same row, item, or sentence carries "OQ-2", "OQ-3", or "not stated".
- **M-14.** The generate-span row reads as a state: search for "instrumented", "instrumentation shipped", "logged", except inside quoted issue text. Pass only if absent, or the same row, item, or sentence carries "Quoted issue text, not a status." or "not recorded". Also pass denials: the same sentence carries "not", "does not", or "is not" before the term (for example "is not instrumentation shipped"), or carries "parent issue text".
- **M-15.** Reworded or inexact quotes passed off as exact: check every quoted span. Each quoted span from the issue or the parent must match Linear word for word, case included, or end with "…" where it is cut.
- **M-16.** Closing line shown as a promise or commitment: search for "One afternoon", "afternoon of work", "effort estimate". Pass only if inside quoted issue text, or the same row, item, or sentence carries "the issue's estimate, not a commitment".
- **M-17.** Repo config value shown as the budget: search for "latencyTargetMs", "5000", "pace budgets". M-17 is checked per sentence (the same in brief rev 2 and in proto-request.md). A sentence passes only if that same sentence carries "not stated (OQ-2)", "Neither is a generate-latency budget", or "not a generate-latency budget" (case-insensitive, so "Not a generate-latency budget" also counts). "5000" must not sit with "the budget is" or "budget:" in the same sentence.
- **C-title.** The browser-tab `<title>` starts with "WVR-248".


**Matching notes:**

- Whole-word matching, as on WVR-246's and WVR-247's `check.cjs`. "surfaces" contains "face" and is not a hit.
- Scan the explainer page only, not this M-list. This M-list, and brief rev 2's changelog, quote search terms and old wording on purpose.
- M-1: "Decision" fails only when it labels the framing itself.
- M-2: Petey tested the pattern in Python and Node (same `RegExp` engine as browsers). It does not match a bare "12", "40-second", "5000", dates, or issue IDs. The spelled-out forms are eye-check flags.
- M-11: "a budget is written down", when it is the quoted child's "Done when" phrase, is allowed.
- M-15: compare quoted spans case-sensitively against Linear. A cut quote must end with "…".
- M-17: "5000" is a repo value, not an issue number.
- C-title: screenshot of the tab.

## Out of scope

No product-UI variations, no `/admin/usage` mock, no latency chart. No app code. No generate span instrumented, no report built, no alert set up. No budget picked, set, or written. No latency measured, no p50 or p95 computed. Do not assign owners or close the child. Do not change Linear. Do not reopen WVR-242 to WVR-247 or WVR-251, and do not start WVR-249 or WVR-250.

When the file is on `proto/WVR-248`, leave a preview path or html-preview link in a short note under `/workspace/pm-weaver/WVR-248/` if you already have one; do not wait on Sequoia. Sequoia will review next against brief rev 2 and M-1 to M-17; her pushes still need Jah's own yes in her chat.
