# Leftover risk: WVR-244 Blanks parent explainer

Written by Proto Bot, 2026-12-08 (America/Denver), at the explainer build. Source: `proto-request.md` (authoritative), `brief.md` rev 2, and Petey's `redteam.md`. One explainer of the parent register and close rule for the seven blanks, not product UI, not a dashboard, not a variations set.

## Fixture list (each stand-in and the open question it covers)

Every item is a stand-in, a quoted issue statement, or a labeled default. None is something Jah has decided. No owner, classification, parent done condition, or straw-man number is invented.

| Stand-in on screen | Covers | Notes |
|---|---|---|
| Header framing label: "Brief framing (PM framing, not Jah’s, not a Decision): WVR-244 is a parent tracking and close-rule issue for seven blanks, not a build, and not a research protocol of its own." Repeated in the labels table ("Framing label" row). | Framing, Petey framing | Exact wording from brief rev 2 / proto-request. |
| "Framing limits:" line under the framing label: "not a build" is true of the parent only, because the parent says "Five of the seven are instrumentation you build." The parent has no "Done when" of its own (OQ-3). | Framing limits | Parent only. |
| Banner: "Issue quotes here are issue text, not Jah verbatim. … Defaults: none proposed; any default would be labeled default, pending Jah." | M-1, M-7 | Collapsible. No defaults are proposed. |
| Register of seven blanks labeled "Proposed columns, not issue text". Columns: #, Blank (issue text), Blocks (issue text), Child, Owner, Number exists in writing?, Type (not stated, OQ-2). Seven rows, brief rows exactly. | Register, OQ-1, OQ-2, OQ-4 | Owner cells "not named"; number cells "not recorded"; Type cells "not stated (OQ-2)". |
| Caveat line directly under the register: "“not recorded”: this brief has not found a written number; not a statement that none exists. Checking each child for a written number is OQ-4. “not named”: no owner is named in the issue (OQ-1)." | M-5, OQ-1, OQ-4 | Next to the cells. |
| Parent close rule box, labeled "Parent issue text": "Close a child only when the number exists in writing, not when the instrumentation ships." | Close rule | Placed directly above the children's table. |
| "Each child’s own “Done when”" table, labeled "Child’s issue text · read only", WVR-245 to WVR-251, plus the brief's comparison column ("brief note, not a ruling"). Chip "Which governs: open (OQ-9)" and an OQ-9 note: the parent rule is not weakened by a child’s wording until Jah says so. | B1, OQ-9 | OQ-9 left open. |
| WVR-249 cell: the full quoted Done when including "$96/yr", with the badge "Child’s issue text, not a decided target" in the same cell. | M-11, nit 6 | The only dollar amount on the page. Other straw-man numbers (14 days, 21 days, 21 silent days, 12s, under 12 hours) are left out. |
| "The split" panel: issue-text quote "Five of the seven are instrumentation you build. Two are questions you ask a human." with "Which is which is not stated (OQ-2)." | OQ-2 | No blank is classified. |
| "Two kinds of done — kept separate": "This pass’s spec is done when" box and "The issue is done when: Not stated in the parent (OQ-3)." box. | OQ-3 | Plus: a finished spec does not make the issue done; "recorded as open" never means a blank is filled. |
| "Related issues": "WVR-242, WVR-243, WVR-251: handoff spec written; Linear status Backlog." u8 line: "u8 (first-glance comprehension): tracked separately as WVR-243 (agent notes, issue text, not Jah’s words). Not an eighth register row, not decided (OQ-6)." | OQ-6, nit 3 | u8 is not a register row. |
| Labels table ("Labels and what they mean"), nine rows from brief rev 2. | nit 5 | One meaning per label. |
| Open questions OQ-1 to OQ-9, chip "Waiting on Jah", and "No defaults are proposed in this brief." | OQ-1..OQ-9 | All open. |

## Open questions (all waiting on Jah; none answered here)

- OQ-1 Who owns each blank? No owner is named.
- OQ-2 Which five blanks are "instrumentation you build", and which two are "questions you ask a human"?
- OQ-3 When is the parent WVR-244 done? The parent has no "Done when".
- OQ-4 What counts as "the number exists in writing", and where is it written?
- OQ-5 How are slipping blanks watched and reported?
- OQ-6 u8, tracked separately as WVR-243 (agent notes): should the register list it as tracked separately?
- OQ-7 Stale cycle assignments; any re-sequencing is Jah’s.
- OQ-8 Relation to WVR-243.
- OQ-9 Which governs where a child’s own "Done when" differs from the parent close rule?

## Remaining risks

1. **Fold at 1280×800.** Above the fold: the framing and its limits, the banner, the seven-row register with its caveat, the parent close rule, all seven children’s "Done when" (including the WVR-249 "$96/yr" badge), the OQ-9 note, the split, two kinds of done, and related issues/u8. The "Labels and what they mean" table and the OQ-1 to OQ-9 list start at the 800px bottom edge (y≈799) and are below the fold. Full page ≈1153px. Sequoia should scroll for those two panels and screenshot them.

2. **M-2 judgment calls, for eye check.** Three "instrumentation" hits are not in the quoted split panel or next to "OQ-2":
   - The framing limits quote the parent: "the parent says “Five of the seven are instrumentation you build.”" This is the first half of the quoted issue sentence, under the banner "Issue quotes here are issue text, not Jah verbatim". The check treats it as quoted issue text.
   - The parent close rule: "not when the instrumentation ships". This is not a classification of a blank.
   The check lists each hit with its reason.

3. **M-3 "Owner" column header.** The header is the brief’s "Owner" with no qualifier in the header cell itself. Its seven cells all say "not named", and the caveat line right under the table says "“not named”: no owner is named in the issue (OQ-1)". The check passes the header on that basis. If Sequoia wants the qualifier in the header, it would read "Owner (not named)", which departs from the brief’s header.

4. **M-5 labels-table definition.** The labels table defines "not recorded" with the brief’s own wording: "This brief has not found a written number for that blank. Not a statement that none exists." That is the same caveat in slightly different words ("for that blank"). The check accepts that row as the caveat.

5. **WVR-249 price.** "$96/yr" is kept inside WVR-249’s quoted Done when and labeled "Child’s issue text, not a decided target". Brief rev 2 says: if Jah wants the price out, shorten it with an ellipsis. That is Jah’s call and is not made here.

6. **Banner text wraps** onto two lines at 1280 ("…close / rule…"), and the labels-table first column wraps "handoff spec written; Linear status Backlog". Table and banner text only, not controls. Cosmetic.

7. **Shared check.cjs.** `proto-loop/scaffold` has no shared check script. This per-issue copy reuses `[LIB]` from the WVR-251 check (panel-overlap selector extended to `.panel`) and adds `[WVR-244]` coverage plus M-1 to M-11, all whole-word. Nothing was pushed to scaffold.

8. **M-11 self-test.** The check also runs four mutated copies in memory (label removed; unlabeled "Target price: $96/yr." added; labeled straw-man quote added; label swapped to "straw-man") to show the labeled case passes and unlabeled dollar targets fail. The page itself is not changed.

9. **Playwright.** Run with `NODE_PATH=/home/box/.npm/_npx/9833c18b2d85bc59/node_modules`, falling back to `/usr/bin/google-chrome`.

10. **Petey's blocker B1 is represented, not answered.** Each child’s own "Done when" is quoted read-only next to the parent close rule, with OQ-9 open. Owners, the split, and the parent’s done condition stay open (OQ-1, OQ-2, OQ-3).
