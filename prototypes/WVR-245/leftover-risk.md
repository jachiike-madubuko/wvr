# Leftover risk: WVR-245 Blank 1 definition explainer

Written by Proto Bot, 2026-12-08 (America/Denver), at the explainer build. Source: `proto-request.md` (authoritative), `brief.md` rev 2, and Petey's `redteam.md`. One explainer of the definition question and this child's "Done when", not product UI, not an `AGENTS.md` edit, not a variations set.

## Fixture list (each stand-in and the open question it covers)

Every item is a stand-in, a quoted issue statement, or a labeled default. None is something Jah has decided. No definition, owner, meaning of "frozen", or ruling on which governs is invented.

| Stand-in on screen | Covers | Notes |
|---|---|---|
| Header framing label: "Brief framing (PM framing, not Jah’s, not a Decision): WVR-245 is a definition issue: write one sentence defining “active teacher”, put it in `AGENTS.md`, argue it, and freeze it. The output is a written rule, not an app feature." Repeated in the labels table ("Framing label" row). | Framing | Exact wording from brief rev 2 / proto-request. |
| Added after the framing text: "(“freeze” is issue text; what it means is OQ-4.)" | M-11, OQ-4 | Not in the brief's framing sentence. Added so the framing's "freeze" is not read as a settled meaning. |
| Badge under the h1: "Issue title (issue text)" | M-11 | The h1 is the Linear title "Blank 1: define active teacher, in writing, frozen". |
| Banner: "Issue quotes here are issue text, not Jah verbatim. No definition is written, no owner is assigned, and “frozen” is not given a meaning (OQ-4). … Defaults: none proposed; any default would be labeled default, pending Jah." | M-1, M-7, M-11 | Collapsible. No defaults are proposed. |
| "The issue, in full" table, labeled "Issue text": Blocks, How to learn it (with the straw-man), Done when, quoted in full. | Issue text, OQ-1 | |
| Goal line (brief rev 2): "…has a denominator rule." Plus: the mid-cohort sentence is "a warning in the issue, not a goal set by this brief." | nit 2 | Does not restate "does not change mid-cohort" as a goal. |
| Definition-question table, labeled "Proposed layout, not issue text": The sentence (Not written, OQ-1); Straw-man (straw-man issue text, not a decided definition); Where (Sentence in `AGENTS.md`: not recorded); Argue (not stated, OQ-2); Freeze (not stated, OQ-4); Debate ended (not stated, OQ-3). | OQ-1, OQ-2, OQ-3, OQ-4, OQ-6 | Brief rows exactly. |
| Caveat under that table: "“not recorded”: this brief has not found the sentence in `AGENTS.md`; not a statement that it exists nowhere. No proposed sentence is drafted in rev 2; any proposed sentence would be labeled “proposed, not a decided definition”." | M-3, nit 3 | |
| Two boxes side by side: this child's own "Done when" (child's issue text) and the parent WVR-244 close rule (parent issue text). Chip "Which governs: open (parent WVR-244 OQ-9)". Brief note, not a ruling: the parent rule is not weakened by this child's wording until Jah says so. | OQ-7 (parent WVR-244 OQ-9) | Left open. |
| "Two kinds of done — kept separate": spec-done box and issue-done box; the issue box lists both the child's Done-when and the parent rule, which governs open. | OQ-7 | |
| Labels table, 13 rows from brief rev 2, each qualifier in the same cell. The "frozen" row gives no meaning beyond issue text and OQ-4. | B1, nit 5 | |
| Open questions OQ-1 to OQ-8, chip "Waiting on Jah", and "No defaults are proposed in this brief." | OQ-1..OQ-8 | All open. |

## Open questions (all waiting on Jah; none answered here)

- OQ-1 What is the one-sentence definition of "active teacher"? The straw-man is issue text, not a decision.
- OQ-2 Who argues the definition, and how?
- OQ-3 How is "nobody is still debating it" judged?
- OQ-4 What does "frozen" mean, and when does it start? Whether it can change later, and who could change it.
- OQ-5 Who owns this blank?
- OQ-6 Who commits the sentence to `AGENTS.md`, and on which branch?
- OQ-7 Which governs, the parent close rule or this child's "Done when"? (Parent WVR-244 OQ-9.)
- OQ-8 How does this definition feed the north star and other per-teacher metrics? This brief treats that as out of scope for this pass.

## Remaining risks

1. **Fold at 1280×800.** Above the fold: the framing (with the added OQ-4 note), the banner, the issue in full with the goal, the definition-question table with its caveat, the child/parent Done-when pair with OQ-9, and the two kinds of done. The labels table and the OQ-1 to OQ-8 list start at y≈589, so their tops show; the rest of both is below the fold. Full page ≈1127px. Sequoia should scroll and screenshot them.

2. **Added wording in the framing box.** "(“freeze” is issue text; what it means is OQ-4.)" is Proto's addition after the brief's framing sentence, to satisfy M-11. It does not change the framing label. Sequoia may prefer it moved elsewhere.

3. **M-11 quoted-issue-text detection.** A hit counts as quoted issue text when it sits inside “ ” in a block or row labeled "issue text", when it is in the h1 under the "Issue title (issue text)" badge, or when it is in the "The issue, in full" panel (labeled issue text). Outside those, the hit needs "OQ-4" or "not stated" in its block or row. The check lists all 14 hits with their classification.

4. **M-5 row label "Debate ended".** This is the brief's item name in the definition-question table. The same row says "How judged: not stated (OQ-3)". The check notes it rather than failing it.

5. **M-3 "done".** The only "done" near "in `AGENTS.md`" is in the denial "A finished spec does not make the issue done." The check notes it.

6. **Banner text wraps** onto two lines. Cosmetic.

7. **Shared check.cjs.** `proto-loop/scaffold` has no shared check script. This per-issue copy reuses `[LIB]` from the WVR-244 check and adds `[WVR-245]` coverage plus M-1 to M-11, whole-word, with an M-11 self-test on in-memory altered copies. Nothing was pushed to scaffold.

8. **Playwright.** Run with `NODE_PATH=/home/box/.npm/_npx/9833c18b2d85bc59/node_modules`, falling back to `/usr/bin/google-chrome`.

9. **Petey's blocker B1 is represented, not answered.** The "frozen" labels row gives no meaning beyond issue text and OQ-4. The definition, who argues, the debate, and which governs stay open.
