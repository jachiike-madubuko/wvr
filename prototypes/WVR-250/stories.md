# User stories: WVR-250

Written by WVR.dev. **Revision 2, 2026-12-10 (America/Denver).** Status: Petey's single red-team pass (redteam.md) folded in: no blockers, nits applied. Ready for Proto. Sequoia will test against `checklist.md`.

Source: the WVR-250 issue text, read from Linear on Dec 10. There is no separate brief for this issue. This is a normal daily loop run under the Dec 8 limits: one round, 2 variations (v1 and v2), one Petey pass, one Sequoia pass. Desktop only, 1280×800.

> **Labels.** Quotes from the issue are **issue text**, not Jah's words. Quotes from WVR-244 are **parent issue text**. The "$96/yr" price is child's issue text, not a decided target. Framing below marked "PM framing" is WVR.dev's, not Jah's, and not a decision. No teacher response is shown anywhere; every outcome and every reason reads "not recorded" or is left empty, and nothing else. Every "not recorded" on the page carries the page-level note: "not found by this pass; not a statement that it exists nowhere."

## Issue

- Linear: [WVR-250, Blank 6: ask five teachers for money](https://linear.app/weaver-edu/issue/WVR-250/blank-6-ask-five-teachers-for-money). Child of [WVR-244, Blanks: the numbers we cannot compute yet](https://linear.app/weaver-edu/issue/WVR-244/blanks-the-numbers-we-cannot-compute-yet) (blank 6). Backlog. Priority: High.
- Parent table row 6 (parent issue text) names this blank "Willingness to pay" and says "The entire bottoms-up ARR path rests on it".
- What this prototype is testing (PM framing, not Jah's, not a Decision): **two ways to lay out the ask and its record**: v1 is the screen a teacher sees during one ask; v2 is the log where the five outcomes get written down. It does not test a price, a payment flow, or any teacher's answer.
- This pass does not classify WVR-250 as "instrumentation you build" or "questions you ask a human" (the parent says two of the seven are questions but does not say which two).

## Issue text (verbatim)

> **Blocks:** freemium to Teacher Pro at $96/yr is asserted and has never been tested. The entire bottoms-up path to $1M ARR rests on it.
>
> **How to learn it:** ask five teachers for money. A real ask, with a real number and a real card field.
>
> Not a survey. Not a willingness-to-pay scale. A yes and a no are both findings; a survey answer is neither.
>
> **Done when:** five asks have been made and the outcomes are recorded verbatim, including the reasons for each no.

Parent close rule (parent issue text): "Close a child only when the number exists in writing, not when the instrumentation ships."

## What the two variations test

The two variations start from different content and have different layouts. Neither repeats the other's main screen.

- **v1, the ask itself, one teacher at a time (single-ask screen).** The main area is one ask. At the top, a step marker reads "Ask 1 of 5" with "Teacher 1". Below it, the offer as shown to the teacher, reading only "Teacher Pro, $96/yr". The label "(child's issue text, not a decided target)" sits beside or under the offer, in small caption text, not inside the offer text the teacher reads. Below the offer, one mock card field, labeled as a prototype placeholder that does not charge, does not store a card, and is not a live payment. Then a two-option choice, "Yes" / "No", with nothing selected. Directly next to the "Yes" / "No" choice, this exact-copy line: "Prototype only. Answering Yes does not commit you to pay and charges nothing." Then one empty field, "Teacher 1's reason, recorded verbatim", reading "not recorded". The issue paragraphs, the parent close rule and the two "done" rules sit in a side panel, not in the main area. v1 has no five-row log and shows no other teacher's outcome.
- **v2, the record of five asks (log, no ask screen).** The main area is a five-row table, "Ask 1" to "Ask 5", one row per teacher labeled "Teacher 1" to "Teacher 5". Each row has two cells: "Outcome (yes / no)", empty, and "Reason, recorded verbatim", reading "not recorded". Above the table, the issue line "Not a survey. Not a willingness-to-pay scale. A yes and a no are both findings; a survey answer is neither." is shown large, labeled issue text. v2 does not show the offer screen, the step marker, or any per-row card field. If it mentions the card field at all, it is one shared note above the table, text only, with no input box (for example: The issue calls for "a real card field" (issue text). This prototype has no card field, charges nothing, and stores nothing.), not five card fields. Below the table, a counter reads "Asks recorded: not recorded" (no number filled in).

How they differ, in one line: v1 tests what a single ask looks like to the teacher (offer, card field, yes/no, reason); v2 tests whether five recorded outcomes, with verbatim reasons, can be read at a glance against the "Done when".

Both variations carry this line: "A finished prototype or spec does not make the issue done."

Both variations are desktop 1280×800, self-contained `index.html` files, no network, no app code.

## Stories

### US-1: See exactly what the issue says

As Jah, I want the issue's own wording on the page, labeled as issue text, so that the ask and its record are judged against what was actually written.

Acceptance:

- [ ] (both) The issue paragraphs (Blocks, How to learn it with its "Not a survey…" paragraph, Done when) are shown word for word, each labeled "issue text".
- [ ] (both) The parent close rule is shown word for word, labeled "parent issue text".
- [ ] (both) Every "$96/yr" outside a quoted issue block carries "child's issue text, not a decided target" in the same sentence, row, or label.
- [ ] (both) The browser-tab `<title>` starts with "WVR-250".
- [ ] (both) The page does not call itself a survey, a poll, or a willingness-to-pay scale, and shows no rating scale, slider, or price-range picker.

### US-2: Make one ask (v1)

As Jah, in v1, I want to see one ask the way a teacher would meet it, so that I can judge whether it reads as a real ask with a real number and a card field.

Acceptance:

- [ ] (v1) A step marker reads "Ask 1 of 5" and names "Teacher 1". No other teacher's outcome is visible.
- [ ] (v1) The offer text the teacher reads is only "Teacher Pro, $96/yr". The label "(child's issue text, not a decided target)" is visible beside or under the offer, as a caption, not inside the offer text.
- [ ] (v1) Exactly one mock card field appears. Its label says, in words, that it is a prototype placeholder, does not charge, does not store a card, and is not a live payment. It is not built to collect a real card number (no card-number formatting, no validation, no submit to anywhere).
- [ ] (v1) A "Yes" / "No" choice appears with neither option selected on load.
- [ ] (v1) Directly next to the "Yes" / "No" choice, the exact line "Prototype only. Answering Yes does not commit you to pay and charges nothing." is visible.
- [ ] (v1) One field labeled "Teacher 1's reason, recorded verbatim" is empty or reads "not recorded" on load.

### US-3: Read the record of five asks (v2)

As Jah, in v2, I want all five asks in one log, so that I can see at a glance which outcomes and reasons are still missing.

Acceptance:

- [ ] (v2) A table has exactly five rows, "Ask 1" to "Ask 5", labeled "Teacher 1" to "Teacher 5".
- [ ] (v2) Each row has an "Outcome (yes / no)" cell that is empty on load and a "Reason, recorded verbatim" cell that reads "not recorded" or is empty.
- [ ] (v2) The line "Not a survey. Not a willingness-to-pay scale. A yes and a no are both findings; a survey answer is neither." appears word for word, labeled issue text, above the table.
- [ ] (v2) No offer screen, no step marker, and no per-row card field. At most one shared note about the card field, and that note is text only, with no input box.
- [ ] (v2) Any count of asks made reads "not recorded", not a number.

### US-4: See the two "done" rules next to each other

As Jah, I want this child's "Done when" and the parent close rule side by side, so that I can say which one governs.

Acceptance:

- [ ] (both) Both rules appear next to each other, each with its label ("issue text", "parent issue text").
- [ ] (both) The page says which governs is open (parent WVR-244 OQ-9), and does not pick one.
- [ ] (both) "A finished prototype or spec does not make the issue done." appears.

### US-5: Keep blanks blank

As Jah, I want every unknown shown as blank, so that the prototype never looks like any teacher was asked or answered.

Acceptance:

- [ ] (both) No yes/no is selected and no reason is filled in. Every unknown reads "not recorded" or is empty.
- [ ] (both) A page-level note reads, exactly: "“not recorded” means: not found by this pass; not a statement that it exists nowhere."
- [ ] (both) No teacher quote, sample reason, placeholder reason text (e.g. "Too expensive"), percentage, or conversion figure appears.
- [ ] (both) Teachers are "Teacher 1" to "Teacher 5" only. No name from the guard list, and no other personal name.
- [ ] (both) No dollar figure other than "$96/yr" (child's issue text, not a decided target) appears, and "$1M ARR" appears only inside quoted issue text.

## Out of scope (do not build)

- A real payment form, a payment provider, card-number collection, or anything that charges or stores a card.
- A survey, poll, rating scale, willingness-to-pay scale, or price-range picker.
- Any sample or invented teacher response, reason, or outcome count.
- A pricing page, plan comparison, or any price other than the issue's "$96/yr" (child's issue text, not a decided target).
- Saving outcomes anywhere but this page (no network, no Linear writes).
- Phone layouts. Desktop only.
- Any name on the demo-name guard list (Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, Tobin, Ms. Rivera, Room 12).

## Open questions the issue leaves unanswered (not decided)

1. What counts as "a real ask"? (Who makes it, in what setting, and what makes it real rather than hypothetical, the issue does not say.)
2. What is "a real number"? Is it the $96/yr Teacher Pro price (child's issue text, not a decided target), or another number?
3. What does "a real card field" require? Does a teacher enter a card, is anything charged, and where does the card field live?
4. What does "recorded verbatim" mean in practice, and where are the outcomes recorded?
5. Does "five asks" mean five different teachers, and which teachers qualify?
6. The "Done when" names "the reasons for each no". Is anything recorded for a yes beyond the outcome?
7. Which governs, the parent close rule ("the number exists in writing") or this child's "Done when" ("five asks have been made and the outcomes are recorded verbatim")? (Parent WVR-244 OQ-9.)
8. Is WVR-250 one of the parent's "questions you ask a human" or one of the "Five of the seven" that are "instrumentation you build"? (Parent issue text: "Five of the seven are instrumentation you build. Two are questions you ask a human." The parent does not say which two.)
9. Who owns this blank?
10. Consent and storage: are teachers told the ask is a test, do they agree to have their words recorded verbatim, and where and for how long are the outcomes and reasons kept?

## Changelog

- Rev 1 (Dec 10): First draft from the WVR-250 issue text. v1 and v2 differences stated up front (improvements.md item 1 from the WVR-249 round). Awaiting Petey's single red-team pass.
- Rev 2 (Dec 10): Petey's single red-team pass folded in (no blockers). Nit 1: v1 gets the exact-copy line "Prototype only. Answering Yes does not commit you to pay and charges nothing." next to Yes/No. Nit 2: OQ-10 added (consent and storage), left open. Nit 3: v2's shared card-field note is text only, with no input box. Nit 4: the "(child's issue text, not a decided target)" label moves beside or under the v1 offer, out of the text the teacher reads. Nit 5: parent quotes fixed to the parent's case and wording ("questions you ask a human", "Five of the seven"). Nit 6: page-level caveat added for every "not recorded".
