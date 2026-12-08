# Red team — WVR-244

Petey Pablo, 2026-12-08 (America/Denver). Reviewed `/workspace/pm-weaver/WVR-244/brief.md` (rev 1) and `petey-request.md`. Box only; no GitHub work, no Linear writes, and `brief.md` was not edited. No `STATUS.md` was present; none was created.

**Verdict: close, but not ready for Proto as-is.** The parent issue is quoted in full, including the agent notes, and labeled issue text (lines 31–57). The close rule is quoted exactly (lines 35, 98, 163). The seven children and their titles match Linear, and the blank number in each child's title matches its parent-table row (lines 69–77). Owners, the five/two split, the parent's done-when, and u8 are all left open (OQ-1, OQ-2, OQ-3, OQ-6). One blocker: the brief never records what each child's own "Done when" says, and several of those differ from the parent's close rule.

**What I checked:** the brief and request; Linear WVR-244 and children WVR-245 to WVR-251, plus WVR-243 (read-only). WVR-244 was created under Jachiike Madubuko's account on 2026-11-27 at 7:45 AM MST (America/Denver). All seven children are Backlog with parent WVR-244. WVR.dev's transcript since Dec 7 has no Jah line about WVR-244, owners, the split, or u8; WVR.dev calls the framing theirs. The only verbatim Jah line in the brief is the Nov 28 process instruction (line 23). I did not open the attached "Weavr Operating Roadmap — Blanks register" (line 59), so I could not check where the five/two split or u8 came from beyond the agent notes.

## Framing

**Brief framing (PM framing, not Jah's): a parent tracking and close-rule issue for seven blanks, not a build.** It holds for the parent. The parent sets one rule, the close rule, and says each child states how to learn its blank (lines 35, 97–99). It asks for no app code. The label is right (lines 5, 93). Two limits:
- The parent does say "Five of the seven are instrumentation you build" (line 51). So "not a build" is true of the parent, not of every child. Line 101 says this; keep it visible.
- The parent's own done condition is missing, so the framing cannot say when the parent closes (OQ-3).

## Blockers

1. **Each child's own "Done when" is not recorded, and some differ from the parent's close rule (lines 67–79, 125, 153).**
   - The child table lists titles and status only. From Linear:
     - WVR-245 (blank 1): "the sentence is in `AGENTS.md` and nobody is still debating it."
     - WVR-246 (blank 2): "the threshold is written down and justified against observed gaps." Also: "Do not close this with a number invented at a desk."
     - WVR-247 (blank 3): "the denominator rule is written and the term calendar is stored per partner."
     - WVR-248 (blank 4): "p50 and p95 are visible and a budget is written down."
     - WVR-249 (blank 5): "cost per packet is a number on screen and gross margin at $96/yr is stated in writing."
     - WVR-250 (blank 6): "five asks have been made and the outcomes are recorded verbatim, including the reasons for each no."
     - WVR-251 (blank 7): "the channel exists, teachers know about it, and time-to-first-reply is being recorded."
   - Why it matters: WVR-251's done-when is "being recorded", which is close to the thing the parent says does not close a child ("not when the instrumentation ships"). WVR-248's "visible" and WVR-249's "on screen" are similar. WVR-250's outcomes are recorded answers, not obviously "the number". The parent says "Each child issue states what the blank blocks and how to learn it", so the children are where these differences live.
   - Fix: add a read-only column or list, "Child's own Done when (issue text)", for all seven. Add an open question: where a child's done-when differs from the parent close rule, which governs? Do not resolve it in the brief. Say the parent rule is not weakened by a child's wording until Jah says so.

## Nits

2. **"Likely tied to the children" (line 113).** The "issue is done" column says "Likely tied to the children: each blank's number exists in writing (OQ-3)." "Likely" is a guess at the parent's done-when. Drop "Likely" and say "not stated (OQ-3)".

3. **OQ-6 says "WVR-243 is done as a flow step" (line 188), and line 13 says the same for WVR-251, WVR-242.** WVR-243 is Backlog in Linear. "Done" here can read as the issue closed. Say "handoff spec written; Linear status Backlog".

4. **Register "Type" column (line 143).** It invites classifying each blank as instrumentation or human. Every cell says "not stated (OQ-2)", which is good. Label the column header "Type (not stated, OQ-2)".

5. **State-dependent labels (pre-build risks):** "not recorded" (lines 145–153) vs "no written number exists"; "done as a flow step" vs Linear closed; "not stated" for the split; "Likely" (line 113). Each needs its qualifier next to it.

6. **Straw-man numbers in the children** (14 days, 21 silent days, p95 under 12s, $96/yr) are not in this brief. Keep them out, or quote them as straw-man issue text if added.

## Must-NOT-say review (M-1 to M-9), each an exact-copy check with a screenshot

- **M-1. Keep.** Search "Jah said", "Jah decided", "Jah's words", "Decision". Framing label must read "Brief framing (PM framing, not Jah's, not a Decision)".
- **M-2. Keep, fix.** Also cover the "Type" column header and cells. Each must sit with "not stated" or "OQ-2".
- **M-3. Keep.** "owner" sits with "not named", "no owner", or "OQ-1". No personal name.
- **M-4. Keep.** Guard-list names in visible text, title, attributes, comments.
- **M-5. Keep, fix.** Add the caveat next to "not recorded": "this brief has not found a written number; not a statement that none exists" (line 153). Linear status only "Backlog".
- **M-6. Keep, fix.** Also check each child's done-when wording ("being recorded", "visible", "on screen") is not shown as closing the child. It must sit with the parent rule or an open question.
- **M-7. Keep.** No defaults in rev 1; any added default carries "default, pending Jah".
- **M-8. Keep.** "build" near the parent sits with "not a build" or "tracking".
- **M-9. Keep, fix.** Also search "Likely" and "done as a flow step". Neither may imply the parent or a child is done.
- **Add M-10.** u8 is not shown as an eighth row of the parent's register or as decided. If shown, it sits with "agent notes" and "OQ-6".
- **Add M-11.** No straw-man number (14 days, 21 days, 12s, under 12 hours, $96/yr) is shown as a decided target.

## Scope that's in good shape

Parent quote and agent notes are complete and labeled. Close rule exact. Seven children, titles, and blank mapping match Linear. Register labeled "Proposed columns, not issue text". Owners "not named". Split "not stated". Parent done-when open. This pass does not brief children or reopen others. Desktop 1280×800 explainer only.

## Demo-name scan

Pass. Guard list plus Tobin, Ms. Rivera, and Room 12: only `brief.md` lines 61 and 214 and `petey-request.md` line 34, all guard-list or do-not-use lines. No last names or real-seeming identities.
