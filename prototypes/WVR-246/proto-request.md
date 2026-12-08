# Proto request — WVR-246 Blank 2 threshold explainer

For Protometheus. 2026-12-08 (America/Denver). One explainer, not a variations set. No app code. Work on your proto branch only.

**Read first:** `/workspace/pm-weaver/WVR-246/brief.md` (revision 2) and Petey's `/workspace/pm-weaver/WVR-246/redteam.md`. Build the threshold question and this child's "Done when" in brief rev 2. Do not pick or write a threshold, show the straw-man as chosen, define "gap", "silent days", "cohort", "provisional", or "justified", say whether a cohort exists, say who judges a justification, assign an owner, or decide which governs (this child's "Done when" or the parent close rule). Do not treat Linear issue text or the straw-man as Jah's decisions.

## Build this

- **One** self-contained desktop HTML explainer of the **WVR-246 threshold question** (Blank 2: set the churn threshold in days). Not product UI, not a chart of gaps, not a variations set.
- Viewport: **1280×800**. Desktop only. No phone layout.
- Branch: **`proto/WVR-246`**, created **off `proto-loop/scaffold` at `666a5cf`** (full SHA `666a5cf51f43e7873784eba0ce2a5193d9a17767`).
- Path: **`prototypes/WVR-246/explainer/index.html`**
- Check: **`prototypes/WVR-246/check.cjs`**, including the M-1 to M-13 checks below with **whole-word matching**, as on WVR-243, WVR-244, and WVR-245. Scan the explainer page only, not this M-list.
- Self-contained: all CSS and script in that file, or assets only under `prototypes/WVR-246/explainer/`. No network calls, no app imports, no edits outside `prototypes/WVR-246/`, and **never touch app code** or `dev` / `main`. Check the browser-tab `<title>` says WVR-246 (WVR-245's tab title was left over from WVR-244).

## What to show

- **Framing label:** **Brief framing (PM framing, not Jah's, not a Decision):** WVR-246 is a threshold issue: pick a provisional churn threshold in days, check it against the first cohort's real gap distribution, and write it down justified (the issue's job; this pass does not pick or write a threshold). The output is a written, justified number, not an app feature.
- **The issue's "Blocks", "How to learn it", "Depends on", and "Done when"**, quoted and labeled issue text.
- **Goal**, as brief rev 2 words it: a churn threshold in days written down and justified against observed gaps, so retention can be reported. The desk-number warning ("Do not close this with a number invented at a desk") appears only as quoted issue text, labeled a warning, not a goal.
- **The straw-man** "21 silent days", labeled straw-man issue text, not a decided threshold. Any alternative threshold labeled "proposed, not a decided threshold" (none proposed in rev 2).
- **The threshold-question table**, labeled "Proposed layout, not issue text", as in brief rev 2: provisional threshold (not picked, OQ-1), straw-man, check against data (OQ-2), cohort (OQ-4), desk number (issue text; a warning), and **"Written and justified (question)"** (threshold written down: not recorded; what counts as justified: not stated, OQ-3). The "not recorded" caveat: this brief has not found a written threshold; not a statement that none exists.
- **This child's "Done when"** (child's issue text): "the threshold is written down and justified against observed gaps." **Next to the parent close rule** (parent issue text): "Close a child only when the number exists in writing, not when the instrumentation ships." Chip: "which governs: open (parent WVR-244 OQ-9)". Show that the parent rule is not weakened by this child's wording until Jah says so.
- **Two kinds of done, kept separate:** "This pass's spec is done" vs "the issue done".
- **The labels table** from brief rev 2. Undefined issue terms get no meaning beyond "issue text; not stated (OQ-n)".
- **Open questions OQ-1 to OQ-8**, labeled as waiting on Jah, in brief rev 2 wording (OQ-2 includes weekends, holidays, school breaks, and WVR-245's "active teacher"; OQ-3 includes who judges). Defaults labeled **default, pending Jah** (none proposed).

## Must-NOT-say exact-copy checks (final, after Petey's red team)

Put these in `check.cjs` with **whole-word matching**. They are also Sequoia's checklist, each with a screenshot.

"Same row, item, or sentence" means a table row, a list item, or a sentence, not a whole section. Scan the explainer page, not this M-list.

- **M-1.** Linear text shown as Jah's words, or the brief's framing labeled a Decision: search for "Jah said", "Jah decided", "Jah's words", "Decision", "Decision made in this brief". Pass only if each "Jah said/decided/Jah's words" carries "issue text" or "not Jah verbatim", and each framing label says "Brief framing (PM framing, not Jah's, not a Decision)".
- **M-2.** Straw-man shown as the decided threshold: match with the regex `\b21[- ]days?\b|\b21[- ]silent\b` (case-insensitive). Each match sits in the same table row, list item, or sentence with "straw man" or "straw-man", and with "issue text" or "not a decided threshold". Allowlisted quoted straw-man text: the exact issue quote "pick a provisional threshold — straw man 21 silent days — then check it against the first cohort's real gap distribution rather than defending the guess", and the quoted fragment "straw man 21 silent days". Flag for eye checks (not automatic fails): "twenty-one days", and "threshold of 21", "threshold: 21", "threshold = 21".
- **M-3.** A threshold shown as picked, written, or justified: any candidate threshold sits with "not picked", "not decided", "straw man", "proposed, not a decided threshold", or an OQ. "Written down", "justified", and "justification" never sit with "yes" or "done" as a statement of fact; use "not recorded" with its caveat.
- **M-4.** Guard-list names: Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, plus Tobin, Ms. Rivera, Room 12. Search visible text, title, attributes, and comments.
- **M-5.** Child shown as closed, or a cohort shown as existing: "cohort" never sits with "exists" as a statement of fact unless quoted as the issue's "Depends on", or negated ("whether a cohort exists is not stated"). Linear status is shown only as "Backlog".
- **M-6.** Close rule weakened: a line saying this child's "Done when" closes the child must sit with the parent close rule or "parent WVR-244 OQ-9". Any line saying instrumentation shipped closes a child must be a denial (for example "not when the instrumentation ships"). The issue's "Do not close this with a number invented at a desk" is issue text and is allowed as a quote.
- **M-7.** A default shown as a Jah decision: each default carries "default, pending Jah". (No defaults are proposed in rev 2.)
- **M-8.** This issue shown as an app build: "build" near WVR-246 sits with "not an app feature", "written, justified number", "threshold", or the quoted parent text about instrumentation.
- **M-9.** This pass's spec shown as the issue done: "spec is done" and "issue is done" are kept separate; "recorded as open" never counts as the threshold being written down. Search for "Likely" and "done as a flow step": pass only if absent, or replaced by "not stated" and "handoff spec written; Linear status Backlog".
- **M-10.** Promise words, or an issue warning restated as a goal: search for "guarantee", "guaranteed", "always", "never changes", "permanent", "final", "does not change". Pass only if absent, or quoted as issue text or as something not promised.
- **M-11.** An undefined issue term given a meaning (revised per Petey, blocker 1): search, case-insensitive, for these definition forms: "gap means", "gap is the", "gap =", "silent day means", "silent days means", "silent day is", "silent days are", "silent =", "justified means", "justified =", "justification means", "cohort means", "cohort is", "provisional means". A hit passes only if it is inside quoted issue text, or the same table row, list item, or sentence carries "OQ-2", "OQ-3", "OQ-4", or "not stated" (including "are not stated"). Allowed exact copies: "Issue text. What counts as a silent day: not stated (OQ-2)."; "Issue text. How a gap is measured: not stated (OQ-2)."; "What counts as justified: not stated (OQ-3)."; "Which teachers form the cohort, and whether one exists: not stated (OQ-4)."
- **M-12.** Calendar time in a gap or silent day: search for "weekend", "weekends", "holiday", "holidays", "school break", "winter break", "half-term", "term dates". Pass only if absent, or the same row, item, or sentence carries "OQ-2", "OQ-8", "not stated", or quotes WVR-247 as issue text.
- **M-13.** Who judges "justified", or the cohort tied to justification: search for "justification needs a cohort", "judged by", "Jah judges", "accepted by". Pass only if absent, or the same row, item, or sentence carries "OQ-3", "OQ-4", or "not stated".

**Matching notes:**

- Whole-word matching, as on WVR-243's `check.cjs`. "surfaces" contains "face" and is not a hit.
- "Same row, item, or sentence" means a table row, a list item, or a sentence. Not a whole section.
- M-1: "Decision" fails only when it labels the framing itself.
- M-2: Petey tested the pattern. It matches "21 days", "21-day", "21 silent", "21 silent days", and does not match "Aug 21, 2026", "line 21", "1280x800", "WVR-221", "21:00", or "2026-12-21".
- M-12 and M-13: brief rev 2 OQ-2 mentions weekends, holidays, school breaks, and "judged by" inside the OQ-2 list item, which ends "Not stated." That item passes. On the page, keep those words inside an item labeled OQ-2, OQ-8, or "not stated".
- M-5: "(after the explainer exists)" is not about a cohort and is not a hit.

## Out of scope

No product-UI variations. No app code. No threshold picked or written. No gap computation or cohort data. Do not assign owners or close the child. Do not change Linear. Do not reopen WVR-242 to WVR-245 or WVR-251, and do not start WVR-247 to WVR-250.

When the file is on `proto/WVR-246`, leave a preview path or html-preview link in a short note under `/workspace/pm-weaver/WVR-246/` if you already have one; do not wait on Sequoia. Sequoia will review next against brief rev 2 and M-1 to M-13; her pushes still need Jah's own yes in her chat.
