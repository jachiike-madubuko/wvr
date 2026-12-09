# User stories: WVR-249

Written by WVR.dev. **Revision 2, 2026-12-09 (America/Denver).** Status: Petey's single red-team pass (redteam.md) folded in. Ready for Proto. Sequoia tests against `checklist.md`.

Source: the WVR-249 brief rev 1 at `/workspace/pm-weaver/WVR-249/brief.md`. This is a normal daily loop run under the Dec 8 limits: one round, 2 variations (v1 and v2), one Petey pass, one Sequoia pass. Desktop only, 1280×800.

> **Labels stay as in the brief.** Quotes from the issue are **issue text**, not Jah's words. The "$96/yr" price is child's issue text, not a decided target. No cost figure or margin is shown anywhere as a real value; every unknown value reads "not recorded" or is left empty, and nothing else.

## Issue

- Linear: [WVR-249, Blank 5: cost per packet, and the margin it implies](https://linear.app/weaver-edu/issue/WVR-249/blank-5-cost-per-packet-and-the-margin-it-implies). Child of [WVR-244](https://linear.app/weaver-edu/issue/WVR-244/blanks-the-numbers-we-cannot-compute-yet) (blank 5). Backlog.
- What this prototype is testing (Brief framing (PM framing, not Jah's, not a Decision)): **two ways for Jah to look at and answer the open questions behind cost per packet and gross margin.** It tests the layout for answering the blanks, not the app's `/admin/usage` page and not a computed cost.

## Issue text (verbatim)

> **Blocks:** gross margin is unknown, which makes the $96/yr Teacher Pro price unverifiable and the whole revenue model a placeholder.
>
> **How to learn it:** log token counts per generate, multiply by the current rate card, surface cost per packet in `/admin/usage`. `cost.ts` already exists — this is wiring, not research.
>
> **Done when:** cost per packet is a number on screen and gross margin at $96/yr is stated in writing.

Parent close rule (parent issue text): "Close a child only when the number exists in writing, not when the instrumentation ships."

## What the two variations test

- **v1, one question per card.** A short stack of question cards, one per open question (OQ-1 to OQ-5 and OQ-8), each showing the exact issue wording it comes from and an empty answer box for Jah, labeled "Jah's answer". Nothing is pre-filled.
- **v2, side-by-side comparison (not a form).** One page with two columns that compare the two quantities. The left column is "Cost per packet (question)"; it lists every issue sentence that mentions cost per packet, and names OQ-1, OQ-2 and OQ-4 by number and question only. The right column is "Gross margin at $96/yr (question; child's issue text, not a decided target)"; it lists every issue sentence that mentions gross margin or $96/yr, and names OQ-3 and OQ-5 by number and question only. Below both columns, this child's "Done when" and the parent close rule sit side by side, with the difference marked: this child says "a number on screen", the parent says "in writing". v2 has exactly one answer field, labeled "Jah's answer", for OQ-8 (which governs), and no other answer fields.

Both variations carry this line: "A finished prototype or spec does not make the issue done."

Both variations are desktop 1280×800, self-contained `index.html` files, no network, no app code.

## Stories

### US-1: See exactly what the issue says

As Jah, I want the issue's own wording on the page, labeled as issue text, so that I can answer the blanks against what was actually written.

Acceptance:

- [ ] The page shows the three issue paragraphs (Blocks, How to learn it, Done when) word for word, each labeled "issue text".
- [ ] The parent close rule is shown word for word, labeled "parent issue text".
- [ ] Every "$96/yr" on the page carries "child's issue text, not a decided target" in the same sentence, row, or label.
- [ ] The browser-tab `<title>` starts with "WVR-249".

### US-2: Answer each open question

As Jah, in v1, I want each open question with its own empty answer field, so that I can fill in what a packet is, what the rate card is, and what gross margin means.

Acceptance:

- [ ] (v1) OQ-1 to OQ-5 and OQ-8 from the brief each appear once, worded as in the brief, including "(the issue gives no example)" where the brief has it.
- [ ] (v1) Each of those questions has an empty field labeled "Jah's answer". No field is pre-filled, and no answer is suggested.
- [ ] (v2) OQ-1 to OQ-5 appear by number and question only, in the columns named above, with no answer fields. OQ-8 has the single "Jah's answer" field.
- [ ] (both) OQ-6 (`cost.ts`), OQ-7 (owner) and OQ-9 (other blanks) appear in a short "Also open" list, worded as in the brief, without answer fields.

### US-3: See the two "done" rules next to each other

As Jah, I want this child's "Done when" and the parent close rule side by side, so that I can say which one governs.

Acceptance:

- [ ] Both rules appear next to each other, each with its label.
- [ ] The page says which governs is open (parent WVR-244 OQ-9), and does not pick one.
- [ ] (both) An empty field labeled "Jah's answer" is offered for OQ-8.
- [ ] (v2) The difference between "a number on screen" and "in writing" is visibly marked.

### US-4: Keep blanks blank

As Jah, I want every unknown value shown as blank, so that the prototype never looks like it found a cost or a margin.

Acceptance:

- [ ] No number appears as a cost per packet or a gross margin. Every unknown value reads "not recorded" or is empty.
- [ ] Every "Jah's answer" field is empty on load.
- [ ] `inference_cost_usd` does not appear, unless the same sentence says it is not a cost per packet and not a written gross margin.
- [ ] "`cost.ts` already exists — this is wiring, not research." appears only inside quoted issue text.

## Out of scope (do not build)

- Logging token counts, wiring `cost.ts`, an `/admin/usage` mock, a cost chart, or computing a cost or margin.
- Any real or sample dollar figure for cost or margin.
- Saving answers anywhere but this page (no network, no Linear writes).
- Phone layouts. Desktop only.
- Any name on the demo-name guard list (Maya, Jordan, Avery, Riley, Casey, Quinn, Morgan, Jamie, Taylor, Drew, Skyler, Parker, Cameron, Rowan, Nico, Andre, Lila, Tobin, Ms. Rivera, Room 12).

## Open questions carried from the brief (not decided)

1. What is a "packet", and what does "cost per packet" count?
2. What are "token counts per generate" and "the current rate card"?
3. What is "gross margin", and how does it relate to cost per packet and $96/yr?
4. What does "a number on screen" mean, and where is cost per packet shown?
5. Where is gross margin at $96/yr "stated in writing"?
6. Does "`cost.ts` already exists — this is wiring, not research." change anything for this pass?
7. Who owns this blank?
8. Which governs, the parent close rule or this child's "Done when"?
9. How does this cost and margin relate to the other blanks?

## Changelog

- Rev 2 (Dec 9): Petey's blocker fixed. v2 is now a comparison, not a form, with one OQ-8 answer field. One placeholder wording ("not recorded" or empty). Framing label added. "A finished prototype or spec does not make the issue done." added. v2's gross-margin header is labeled child's issue text. OQ-6, OQ-7 and OQ-9 placement is set for both variations. M-11 is widened and M-19 is added in checklist.md.
