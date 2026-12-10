# Leftover risk: WVR-250 Blank 6, ask five teachers for money (v1 and v2)

Written by Proto Bot, 2026-12-10 (America/Denver). Source: `stories.md` rev 2, `checklist.md` (S-1 to S-9, M-1 to M-13, C-title), and Petey's `redteam.md`. There is no separate brief for WVR-250. One round, two variations, desktop 1280×800, low-fi, self-contained, no network, no app code.

Browser-tab titles: v1 "WVR-250 · Blank 6 v1 single-ask screen"; v2 "WVR-250 · Blank 6 v2 five-row log". The check asserts each starts with "WVR-250" (C-title).

## Fixture list (each stand-in and what it covers)

Everything on screen is quoted issue text, stories wording, or a blank. No teacher response, outcome, reason, count, percentage, price or name is shown. Teachers are "Teacher 1" to "Teacher 5" only. The only dollar figure is "$96/yr" (and "$1M ARR" inside the quoted issue). Nothing can be typed into a card field, nothing is sent anywhere, and there is no form.

| Stand-in on screen | Where | Covers |
|---|---|---|
| Eyebrow, h1 = Linear title "Blank 6: ask five teachers for money", badge "Issue title (issue text)" | v1, v2 | US-1 |
| Framing box "Framing (PM framing, not Jah's, not a Decision):" plus the stories sentence "two ways to lay out the ask and its record: …" | v1, v2 | Framing, M-1 |
| Page-level note, always visible, exact: "“not recorded” means: not found by this pass; not a statement that it exists nowhere." | v1, v2 | S-5 |
| Collapsible banner: quotes are issue text, not Jah's words; no teacher response shown; the mock card field is not a live payment, charges nothing, stores nothing, nothing can be typed in it; defaults none proposed | v1, v2 | M-1, M-6 |
| "The issue, in full" table (issue text): Blocks, How to learn it with the "Not a survey…" paragraph, Done when, word for word | v1 (side panel), v2 (bottom left) | S-1 |
| "This child's "Done when", next to the parent close rule": two boxes side by side (issue text / parent issue text), "Which governs: open (parent WVR-244 OQ-9). This page does not pick one." | v1 (side panel), v2 (bottom right) | S-4 |
| Line "A finished prototype or spec does not make the issue done." and the footer | v1, v2 | S-6 |
| v1 main area, "Mock screen, not the app": step marker "Ask 1 of 5" and "Teacher 1"; offer "Teacher Pro, $96/yr" with the caption "(child's issue text, not a decided target)" in its own element under it; one mock card field (a dashed, hatched box reading "Nothing can be typed here.") labeled as a prototype placeholder that does not charge, does not store a card, and is not a live payment; Yes / No, nothing selected; the exact line "Prototype only. Answering Yes does not commit you to pay and charges nothing." directly under them; empty reason field "Teacher 1's reason, recorded verbatim" with "not recorded" beside the label | v1 | S-2, S-7, M-13 |
| v2 large line (20px, boxed, chip "Issue text"): "Not a survey. Not a willingness-to-pay scale. A yes and a no are both findings; a survey answer is neither." above the table | v2 | S-3 |
| v2 shared card-field note, text only: The issue calls for "a real card field" (issue text). This prototype has no card field, charges nothing, and stores nothing. | v2 | S-3, Petey nit 3 |
| v2 five-row log, chip "Proposed layout, not issue text": rows "Ask 1".."Ask 5", "Teacher 1".."Teacher 5", Outcome (yes / no) empty, Reason, recorded verbatim "not recorded"; below it "Asks recorded: not recorded" | v2 | S-3 |

## Wording beyond stories.md

- Eyebrows: "WVR-250 · Blank 6 · v1 · one ask, one teacher · not the app" and "… v2 · the record of five asks · not the app". Chips: "Issue title (issue text)", "Issue text", "Parent issue text", "Mock screen, not the app", "Proposed layout, not issue text" (v2 log).
- Framing label "Framing (PM framing, not Jah's, not a Decision):" in front of the stories sentence.
- Banner text, and "Nothing can be typed here." inside the mock card field.
- "This page does not pick one." after "Which governs: open (parent WVR-244 OQ-9)."
- Panel headings: "The issue, in full", "The record of five asks", "This child's "Done when", next to the parent close rule"; footer "Explainer only. This file records no ask, no outcome and no reason, assigns no owner, closes no child, and changes no Linear status."
- v2 table header "Who" for the Teacher column (see risk 3); step-marker and teacher label shown as two bold items.

## Remaining risks, allowances beyond the checklist, and what a human must judge

1. **Fold at 1280×800.** Both pages fit above the fold (full page 800px). v1: ask card y 169-533, issue text y 169-382, done pair y 390-571. v2: large line y 169-232, log y 293-474, issue text and done pair y 513-696.
2. **Mock card field is not an input.** It is a styled `div` with no input, textarea or select inside, so it cannot collect anything and has no autocomplete, inputmode, pattern, length, name or type attribute. The check proves this at source level (C-no-card-pattern, with altered-source self-tests) and at DOM level (0 inputs in `#mockCard`). If Sequoia wants a literal disabled `<input>`, that is a change for a later round.
3. **v2 table header is "Who", not "Teacher".** The M-9 regex `\bTeacher\s+(?!Pro\b)(?![1-5]\b)\S+` matches a bare "Teacher" header followed by the next header cell in page text. Rows still read "Teacher 1" to "Teacher 5".
4. **Yes / No are two `role="radio"` buttons** with `aria-checked="false"` on load. A tiny inline script switches them like one choice when clicked (so Sequoia can see a selected state); nothing is sent, no form, no `fetch`. C-v1-choice checks the toggle and the reset to unselected.
5. **M-2 allowance (as the checklist describes):** the teacher-facing offer text "Teacher Pro, $96/yr" carries no label; the caption in the next sibling element counts as its label. The check requires `#offerCaption` to be the next sibling of `#offerText` and to contain "child's issue text" / "not a decided target", and reports the allowance.
6. **M-6 / M-7 / M-12 are sentence-level** (not row-level) for payment words, survey words and done words, so a label elsewhere in a row cannot rescue an unqualified sentence. Quoted issue text passes M-7 and M-12. The issue table and the large v2 line count as quoted issue text.
7. **M-11.** 5 quoted spans on v1 (4 exact Linear, 1 non-issue label "not recorded" from the exact page note) and 7 on v2 (6 and 1). No cut quotes, no case mismatches. The page quotes the parent only in the close rule.
8. **Extra checks beyond the checklist:** C-no-submit and C-no-card-pattern (source and DOM, with altered-source self-tests), C-no-sample-text (no "too expensive" and similar), C-framing (stories sentence word for word), C-note (exact page note, once), C-v1-ask, C-v1-choice, C-v2-log, C-v2-rows, C-distinct, and C-close.
9. **Open questions are not shown on the pages.** The stories list OQ-1 to OQ-10 but no acceptance item asks for them on screen; the only open question shown is which governs (parent WVR-244 OQ-9).
10. **S-items left for a human (Sequoia).** S-2: whether the caption reads as a caption beside or under the offer and not as part of the offer text; whether v1 reads as a real ask with a real number and a card field; S-2/S-3 "side panel" and "above the table" placement by eye; S-3 whether the large line is large enough; S-5 screenshots of empty fields and the exact note; S-7 whether the commitment line reads as directly next to Yes / No; S-8 hscroll by eye (the check measures it); S-9 whether v1 and v2 look visibly different; M-13 ethics screenshot; the low-fi look.
11. **Chip text is upper-cased by CSS** and innerText follows it; every qualifier test on rows is case-insensitive. Headings that carry quoted issue text ("Done when") are not upper-cased, so the quote stays exact.
12. **Shared check.cjs.** The scaffold has none. This per-issue copy reuses `[LIB]` and the hit finder from the WVR-249 check and adds `[WVR-250]`.
13. **Playwright.** Run with `NODE_PATH=/home/box/.npm/_npx/9833c18b2d85bc59/node_modules`, falling back to `/usr/bin/google-chrome`.
