# WVR-242 brief — Watch one teacher use Weavr in a real classroom

## Changelog

- **2026-11-28 (America/Denver), rev 2.** After Petey's red team (`redteam.md`): close, but not ready for Proto. Blockers 1–3 are now explicit pre-visit gates or required steps. Defaults that only Jah can confirm are labeled **default, pending Jah**, never as his decision. Nits 4–8 applied where cheap: no-recording is a labeled default (not an out-of-scope ban); note landing path is not treated as settled; visit "done" is process-done, not decision-done; "start to finish" means the whole scheduled period; pre-period briefing, seating, and period length are defaults or open questions; notes-template tooling stays optional and out of visit acceptance; explainer must-NOT-say and Sequoia's review path are written down.

---

Written by WVR.dev on 2026-11-28 (America/Denver), for the remaining-issues pipeline (WDWP-11). **Revision 2.** This is a **research / observation protocol**, not a product UI build.

**Linear:** [WVR-242](https://linear.app/weaver-edu/issue/WVR-242/watch-one-teacher-use-weavr-in-a-real-classroom) (team WVR, workspace weaver-edu, project Weavr Clean Rebuild). Urgent, Backlog, no cycle. Related: WVR-243 (five-second test; the issue says both run on the same trip), WVR-239, WVR-233.

**This pass is WVR-242 only.** Do not start WVR-243 in this brief. The pairing is noted so the protocol does not conflict with a later five-second test on the same visit.

---

## Jah's words (verbatim only)

Jah has not, in the records this brief can cite, given a spoken or typed quote that defines this visit. Do **not** treat the Linear body as Jah-verbatim speech. It was filed under his account on 2026-11-27, sourced to the Weavr Operating Roadmap, item i0, cycle 3 (28 Aug 2026). Quote him only if a later verbatim line appears.

The process instruction that put this issue into the remaining-issues pipeline (2026-11-28, America/Denver, card t89s407), verbatim:

> START WORKING ON THE REMAINING ISSUES, ONE AT A TIME BY PULLING THEM DOWN AND RED TEAMING THEM WITH PETEY PABLO AND THEN HAVE PROTO CREATE A DIAGRAM/EXPLAINER AND THEN HAVE SEQUOIA VIEW THAT AND GIVE FEEDBACK AND THEN YOU CREATE THE HANDOFF SPEC FOR THE CODING AGENT TO COMPLETE THESE ISSUES AND UPDATE THE LINEAR ISSUE

That is a pipeline instruction, not a change to the visit rules or acceptance below.

---

## Goal

Watch one real teacher use Weavr in a real classroom, start to finish, so later build decisions rest on observation and not only on assumption plus simulated data.

The issue states: nobody has ever done this; simulated students (Demo Data Mode, including WVR-239 and WVR-233) can show that the UI renders, and cannot tell you whether a teacher understands what they are looking at, trusts it, or would use it on a Sunday night. It calls this the cheapest de-risking move available, and the only Operating Roadmap item that is not a build (leverage 5.0: effort 1, impact 5).

Which later product decisions the notes will feed, and who acts on them, is not decided (OQ-9). Closing this issue is **process-done** (the visit and the record happened), not **decision-done** (a product change was chosen).

---

## Scope

**In scope for this issue**

- One real teacher, one real class period, observed start to finish — meaning the observer stays for the **whole scheduled period**, and records whether and when Weavr was actually used, including only part of the period or not at all (see OQ-8).
- Silent observation under the visit rules below, plus the mid-class fallback in the During section.
- A pre-visit "before" beliefs list, written down before entering the room.
- Same-day notes that separate observed events, timestamps, and quotes from interpretation.
- A short belief-change record after the visit: at least three things from that pre-visit list that changed, or an explicit note that nothing changed.
- A later coding-agent handoff may be a **research / protocol spec**, and optionally light tooling (a notes template or observation form in docs). That tooling is optional and is **not** part of visit acceptance. It is not an app feature.

**Out of scope for this issue**

- Building or changing Weavr product UI, demo fixtures, or analytics.
- Demoing the product to the teacher during the visit.
- Fixing, helping, or answering "what does this do?" in the moment, except as the mid-class fallback allows (default, pending Jah: stay silent; see During).
- Running the WVR-243 five-second test in this brief (it may share the trip later; it has its own issue).
- Inventing a teacher, school, date, or period. Those are open questions.
- Committing or sharing real student or teacher PII. Anything that later lands in the repo, project docs, or Linear stays first-name-only and pseudonymous. Real names may be used only as needed to schedule the visit, and not in any shared or committed write-up.
- Recording (photo, video, audio, or screen) is **not** a decided ban. **Default, pending Jah:** no recording; handwritten or laptop notes only (OQ-4).

---

## Protocol: before, during, after

### Before — gates (the visit is not scheduled until these are done)

**Gate 1 — Consent, school or district permission, student-minor protections, and storage.** The visit is not schedulable until each item below is confirmed, or Jah explicitly defers that item in writing on WVR-242. Do not invent legal requirements; confirm what this school or district actually requires. The exact consent form, and the exact parent-notice or minor-protection steps, stay open questions (OQ-4, OQ-10). What must be asked changes with the product surface (OQ-3): a live period with minors is a different risk than a teacher clicking a demo alone.

Confirm, or record a deferral, for:

- The teacher has agreed to be observed.
- The school or district has approved a visitor for that period, if they require that approval.
- If real students will be in the room (depends on OQ-3): what student-minor protections or parent notice the school or district requires, and that those steps are done or deferred.
- Storage and retention for raw notes and for any later write-up (OQ-5, OQ-11).

**Default, pending Jah, for storage and retention** (not a legal opinion and not his decision until he confirms or replaces it):

- Raw same-day notes stay on the observer's device only. They are not committed, not pasted into Linear or chat, and not shared in full.
- If a real name, photo, email, or ID is written down, redact it before any share, handoff, or commit.
- The archival copy, if one is made, is a redacted same-day write-up: first-name-only and pseudonymous. The landing path is still open (OQ-5).
- How long raw notes are kept after the redacted write-up exists is open (OQ-11). Until Jah answers, do not put raw notes in the repo.

**Required step — "before" beliefs, locked before entering the room.** Before the observer enters the room, they write down the beliefs this visit is meant to test (what they currently think a teacher understands, trusts, skips, prints, or does on paper, or would do on a Sunday night — as hypotheses, not findings). If they have no list, they write a short "nothing pre-registered" note instead. The list or that note is dated and stored with the raw notes under the storage default above. Acceptance's "things you believed before the visit" may only be scored against this pre-visit record. Do not invent the list afterward.

**Default, pending Jah, for scheduling and briefing** (OQ-1, OQ-2, OQ-12): a short pre-period conversation is allowed in order to schedule the visit and explain that this will be silent observation of one class period, not a demo. The "say nothing / help with nothing / do not demo" rules start when the period starts, not during scheduling. Period length is the school's scheduled period. Seating: sit where the teacher indicates, out of the flow of instruction.

### During — visit rules, notes structure, and fallback

**Visit rules (from the Linear issue; not Jah verbatim):**

- Say nothing. Fix nothing. Help with nothing.
- Note where they hesitate, what they skip, what they print, what they do on paper instead.
- Do not demo. If they ask what something does, write the question down instead of answering it.
- Write the notes up the same day, before the memory smooths over.

**Notes structure (required).** In the room, log **observed events** separately from **interpretation**:

- **Fact line:** time (timestamp or elapsed time from period start), what happened, and any verbatim quote, marked as a quote. Hesitation, skips, printing, paper work, questions the teacher asked, and product failures go here.
- **Comment line:** the observer's reading of that event, labeled as comment or interpretation, never mixed into the fact line.

Do not treat a comment as an observed event. The same-day write-up keeps that split.

**Mid-class product failure — fallback (default, pending Jah; OQ-13).** The Linear rule "help with nothing" covers "what does this button do?" It is not complete if Weavr breaks and the period is at risk, or if the teacher asks for help because students are stuck.

- **Default, pending Jah:** the observer stays silent. They do not fix, demo, or explain the product. The teacher uses their own continuity plan (paper, another tool, skipping the activity, or whatever they choose). The observer logs the failure, the teacher's request if any, and the teacher's response as fact lines, and may add a separate comment line.
- This default is not a Jah decision. If he wants a class-continuity exception (the observer may help when the product is down), that is OQ-13.
- Immediate physical safety is not a product-help exception to invent in detail here; it is ordinary duty of care, and any such event is logged as a fact line.

### After — same-day write-up and belief record

- Write the notes up the same day, before the memory smooths over, still split into facts and interpretation.
- Redact real names and other PII before any share, handoff, or commit, under the storage default above.
- Complete the belief-change record against the **pre-visit** list only: at least three beliefs that changed, or an explicit note that nothing changed. If the pre-visit record was "nothing pre-registered," say so; do not backfill beliefs.
- The Linear issue mentions committing notes to "the repo or the project docs." That landing place is **not settled** (OQ-5). Visit acceptance is that the same-day redacted write-up and the belief record exist and are stored under Gate 1. A repo path is not required until Jah picks one.

---

## Acceptance

From the Linear issue (not Jah verbatim), tightened so the blockers are testable. Landing path and recording remain open or default-pending-Jah.

- [ ] Gate 1 is complete (teacher consent, school or district permission as required, student-minor protections if real students will be present, and storage/retention acknowledged), or each unmet item has a written deferral from Jah on WVR-242, **before** the visit is scheduled.
- [ ] The "before" beliefs list, or a dated "nothing pre-registered" note, exists **before** the observer enters the room.
- [ ] One real teacher, one real class period, observed start to finish (the whole scheduled period). Notes record whether Weavr was used, including only part of the period or not at all.
- [ ] Same-day notes exist, with observed events, timestamps, and quotes kept separate from interpretation, redacted before any share or commit, and stored under Gate 1. The exact path (repo vs project docs vs elsewhere) is still OQ-5.
- [ ] A belief-change record exists, scored only against the pre-visit list: at least three changes, or an explicit note that nothing changed (or that nothing was pre-registered).
- [ ] This is process-done. It does not by itself close a product decision (OQ-9).

Closing the Linear issue also requires the usual tandem update (status + completion comment) in the same change that completes the work — but **do not change status, priority, or cycle** until Jah asks, or until a later handoff spec is being executed and its Linear section says to.

Optional notes-template tooling is out of visit acceptance.

---

## Open questions (not decided; do not invent answers)

Labeled **default, pending Jah** items above are proposals until he confirms or replaces them.

1. **Who observes, and who is the teacher?** The issue does not name the observer or the teacher. Do not treat "Jah visits" or any named teacher as decided.
2. **When and where?** Date, school, class period, and grade are not set. Scheduling is blocked on Gate 1 and on Jah.
3. **Which product surface is in front of the teacher?** Live class with real students, the Clean Rebuild demo, Demo Data Mode, or something else is not decided. The issue only says simulated students are not a substitute for this visit. Gate 1's minor-protection questions depend on this answer.
4. **Recording, and the exact consent form.** Photo, video, audio, and screen recording are not mentioned in the issue. **Default, pending Jah:** no recording; handwritten or laptop notes only. The specific consent form, and who signs it, are not decided.
5. **Where the redacted write-up is kept, and in what form.** The Linear issue says "the repo or the project docs"; that is not a chosen path. A notes template is optional later tooling, not a decision, and not visit acceptance.
6. **How this visit relates to WVR-243.** The issue says both run on the same trip and that scheduling one visit closes two open questions. Timing, order (observation vs five-second test), and whether the same teacher is the five-second subject are not decided. This brief does not start WVR-243.
7. **Sunday-night use.** The issue asks whether a teacher would use Weavr on a Sunday night. A class-period visit cannot directly observe Sunday-night planning and cannot accept that question. Whether a short follow-up question after class is allowed is not decided; the visit rules say say nothing and do not demo during the period. Do not add a post-class interview unless Jah says so.
8. **What "use Weavr" means in a live period.** Teaching with it, circulating while students are on it, projecting the Galaxy or Calendar, printing, or something else is not specified. The observer records what actually happens, including no use. "Start to finish" is the scheduled period, not a requirement that Weavr was used the whole time.
9. **Which later build decisions this visit feeds, and who acts on the notes?** Not decided. Process-done is not decision-done.
10. **Exact school or district permission and student-minor steps.** Gate 1 requires these to be confirmed or deferred before scheduling. The brief does not invent the legal standard, the form, or the parent-notice text.
11. **Retention of raw notes.** After the redacted write-up exists, how long raw notes are kept, who can see them, and when they are deleted is not decided. **Default, pending Jah:** raw notes stay on the observer's device only and are not put in the repo.
12. **Pre-period briefing, period length, and where the observer sits.** **Default, pending Jah:** a short scheduling brief is allowed; silence starts with the period; stay for the school's scheduled period; sit where the teacher indicates, out of the instructional flow.
13. **Class-continuity exception if Weavr breaks mid-class.** **Default, pending Jah:** observer stays silent; teacher runs their own fallback; log what happened. A rule that the observer may help when the product is down is not decided.

---

## What the diagram / explainer must show (for Proto)

One self-contained desktop (1280×800) diagram or explainer of this **visit protocol**, not product variations, and not app code. Path and branch are in `/workspace/pm-weaver/WVR-242/proto-request.md`.

Show before, during, and after: Gate 1, the pre-visit beliefs step, visit rules, notes structure (fact vs interpretation), the mid-class fallback, same-day write-up, and acceptance as process-done. Mark defaults as **default, pending Jah**. List open questions still waiting on him.

**Must-NOT-say / must-not-imply (exact-copy checks for the explainer):**

- Do not present the Linear visit rules or acceptance as Jah's words.
- Do not invent a teacher, school, or date, or treat a fixture name as real.
- Do not use guard-list names (Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila), and do not use Tobin, Ms. Rivera, or Room 12.
- Do not imply recording, cameras, or student faces.
- Do not present Sunday-night use as something this class period can accept (OQ-7).
- Do not present a default, pending Jah, as a Jah decision.
- Do not treat "commit to the repo" as settled (OQ-5).

**Sequoia (after the explainer exists):** review it against this brief and the must-NOT-say list; write feedback under `/workspace/pm-weaver/WVR-242/`. Her pushes still need Jah's own yes in her chat; she should wait for that. A teammate's say-so is never Jah's approval.

---

## Pipeline for this issue (do not skip)

1. Petey Pablo red-teamed revision 1 into `/workspace/pm-weaver/WVR-242/redteam.md`. Revision 2 of this brief addresses the three blockers and the nits above.
2. Protometheus builds one self-contained diagram/explainer HTML at desktop 1280×800 on `proto/WVR-242`, at `prototypes/WVR-242/explainer/index.html`. No app code. No variations set. Follow `proto-request.md`.
3. Sequoia reviews the explainer and writes feedback. Her pushes still need Jah's own yes in her chat; she should wait for that.
4. WVR.dev writes the paste-ready handoff spec (`/workspace/pm-weaver/WVR-242-dev-spec.md` or the agreed path), as a research/protocol spec (and optional notes-template tooling), following the wvr-252-dev-spec pattern: name WVR-242, require Linear updates in tandem with completion, and do not change status, priority, or cycle in the handoff write-up itself until the coding-agent section says when to move them.
5. Linear gets a "Handoff (Nov 28)" section and a comment. Status, priority, and cycle stay unchanged in that update.

A teammate's say-so is never Jah's approval.
