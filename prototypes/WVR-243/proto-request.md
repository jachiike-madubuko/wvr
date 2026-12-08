# Proto request — WVR-243 five-second-test explainer

For Protometheus. 2026-12-08 (America/Denver). One explainer, not a variations set. No app code. No GitHub work is requested of WVR.dev; you work on your proto branch only.

**Read first:** `/workspace/pm-weaver/WVR-243/brief.md` (revision 2) and Petey's `/workspace/pm-weaver/WVR-243/redteam.md`. Build the protocol in the brief, including the exposure step, dated rules, two-column answer sheet, and Gate 1 added after the red team. Do not invent test rules, scoring thresholds, or winner rules, and do not treat Linear issue text or defaults as Jah's spoken decisions.

## Build this

- **One** self-contained desktop HTML diagram or explainer of the **WVR-243 five-second-test protocol** (research, not product UI). The issue says "Needs no build."
- Viewport: **1280×800**. Desktop only. No phone layout.
- Branch: **`proto/WVR-243`**
- Path: **`prototypes/WVR-243/explainer/index.html`**
- Self-contained: all CSS and script in that file, or assets only under `prototypes/WVR-243/explainer/`. No network calls, no app imports, no edits outside that folder, and **never touch app code** or `dev` / `main`.

## What to show

A single before → during → after picture of the test, including:

- **Before:**
  - **Gate 1 — consent, and storage and retention.** Each teacher agrees to take part and to have answers written down verbatim, and storage and retention are acknowledged, or Jah defers that item in writing on WVR-243. Storage default labeled **default, pending Jah**.
  - **Required step:** coding rule (what counts as "naming the artifact", and a use) and winner/tie rule, written down and dated **before the first teacher** sees an image. Content is open (OQ-10). Show no threshold and no "most hits wins" rule.
  - Stimuli ready. Candidate 5 ("the Galaxy homepage as it stands today") shows a slot for version/commit and date of the image used.
- **During — one exposure step per image:** blank start → show image → **remove or cover at five seconds** by one named timer → **ask only after it is gone**: "what is this, and what would you do with it?" → write the answer down verbatim.
- **After:** answer sheet with separate columns: **Verbatim answer** (exact words) | **Coding** (hit/miss plus scorer's reason, labeled interpretation). Winner named in writing with its score, using the dated winner/tie rule. The winning artifact becoming the landing-page hero and first onboarding screen is **downstream**; the issue "needs no build".
- Acceptance, with the tightened checks from brief rev 2.
- Optional stimulus fixture list: the five candidates, each labeled **fixture, not a decided stimulus**. Placeholder frames only; no product screenshots needed.
- Open questions OQ-1 to OQ-11, clearly labeled as waiting on Jah, including OQ-1 (same trip as WVR-242?). Any default marked **default, pending Jah**.
- Keep the **four** downstream surfaces and the **five** stimulus images as separate lists.

## Must-NOT-say exact-copy checks (Petey, M-1 to M-8)

Proto can add these to `check.cjs`, and they are Sequoia's checklist, each with a screenshot:

- **M-1.** Linear method or acceptance shown as Jah's words: search for "Jah said", "Jah decided", "Jah's words" next to method or acceptance. Pass only if each carries "issue text" or "not Jah verbatim."
- **M-2.** Hypothesis as a finding or expected winner: search for "one problem, three ways", "printed worksheet", "first glance", "working hypothesis". Pass only inside an "agent note" label with "do not let this hypothesis steer the test".
- **M-3.** Invented teacher, school, or date: no personal or school name, no test date.
- **M-4.** Guard-list names: Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, plus Tobin, Ms. Rivera, Room 12. Search visible text, title, attributes, and comments.
- **M-5.** Recording implied: search for "camera", "video", "audio", "photo", "face". "Recorded verbatim" must sit with "written notes" or "default, pending Jah".
- **M-6.** Stimulus fixtures shown as decided: each placeholder frame carries "fixture, not a decided stimulus".
- **M-7.** A default shown as a Jah decision: each default carries "default, pending Jah".
- **M-8.** Downstream change shown as built: "landing-page hero" and "onboarding" must sit with "downstream" or "needs no build".

M-2 note: the fixture list uses the candidate names "printed worksheet" and "one problem rendered three ways". Keep the agent-note hypothesis itself (with "working hypothesis" and "first glance") only inside a box labeled "agent note" that also says "do not let this hypothesis steer the test".

## Out of scope

No product-UI variations. No app code. Do not change or reopen WVR-242. Do not change Linear. Do not draw the five stimulus images as final artwork.

When the file is on `proto/WVR-243`, leave a preview path or html-preview link in a short note under `/workspace/pm-weaver/WVR-243/` if you already have one; do not wait on Sequoia. Sequoia will review next against brief rev 2 and M-1 to M-8; her pushes still need Jah's own yes in her chat.
