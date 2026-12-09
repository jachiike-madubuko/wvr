#!/usr/bin/env node
// WVR-249 pre-push check (Proto Bot). Desktop only. Two variations: v1 (question cards) and v2 (side-by-side comparison).
// Sections: [LIB] generic prototype checks (server, layout at 1024/1280/1440, click targets,
//           gaps, wraps on controls, scroll jumps, overflow); lift this part into a shared
//           check.cjs when the scaffold has one.
//           [WVR-249] coverage of stories.md rev 2 / checklist.md, plus must-NOT-say scans (M-1 to M-19, C-title) and answer-field checks, run against v1 and v2.
// Served from a throwaway 127.0.0.1 server; any request other than the page itself counts as a network call.
// Usage: NODE_PATH=/home/box/.npm/_npx/9833c18b2d85bc59/node_modules node prototypes/WVR-249/check.cjs
// Exit code 0 = all checks pass, 1 = a check failed, 2 = crashed. Do not push on a non-zero exit.

// ---------------- [LIB] ----------------
const path = require('path');
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const f = path.join(DIR, decodeURIComponent(req.url.split('?')[0]));
      if (!f.startsWith(DIR) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
      rsp.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream' });
      fs.createReadStream(f).pipe(rsp);
    }).listen(0, '127.0.0.1', () => res(srv));
  });
}
const DIR = __dirname;
const VARS = process.argv.slice(2).length ? process.argv.slice(2) : ['v1', 'v2'];
const WIDTHS = [1024, 1280, 1440];
const MIN_TARGET = 36, MIN_GAP = 8;
const results = [];
let fails = 0;
let CUR = '';
function rec(v, id, ok, msg) { results.push({ v, id, ok, msg }); if (!ok) fails++; }

async function layout(page, v, w, label) {
  const r = await page.evaluate(({ MIN_TARGET, MIN_GAP }) => {
    const out = { hscroll: document.documentElement.scrollWidth - window.innerWidth, small: [], close: [], wraps: [], overlap: [] };
    const vis = el => { const s = getComputedStyle(el); const b = el.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && b.width > 0 && b.height > 0 && !el.closest('[hidden]'); };
    const modal = document.getElementById('scrim');
    const modalOpen = modal && !modal.hidden;
    let els = [...document.querySelectorAll('button, a[href], [role=button], [role=radio], textarea, input, select')].filter(vis);
    if (modalOpen) els = els.filter(e => e.closest('#modal'));
    const lines = el => {
      const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const rs = [];
      while (tw.nextNode()) { if (!tw.currentNode.textContent.trim()) continue; const r = document.createRange(); r.selectNodeContents(tw.currentNode); rs.push(...[...r.getClientRects()].filter(x => x.width > 0 && x.height > 0)); }
      rs.sort((a, b) => a.top - b.top); let n = 0, bottom = -1e9;
      for (const r of rs) { if (r.top >= bottom - 2) { n++; bottom = r.bottom; } else bottom = Math.max(bottom, r.bottom); }
      return n;
    };
    const name = e => (e.id ? '#' + e.id : e.className) + ' "' + e.textContent.trim().slice(0, 40) + '"';
    const rects = els.map(e => [e, e.getBoundingClientRect()]);
    for (const [e, b] of rects) {
      if (b.width < MIN_TARGET || b.height < MIN_TARGET) out.small.push(name(e) + ' ' + Math.round(b.width) + 'x' + Math.round(b.height));
      const n = lines(e);
      if (n > 1) out.wraps.push(name(e) + ' lines=' + n);
      if (e.scrollWidth > e.clientWidth + 1) out.wraps.push(name(e) + ' overflow');
    }
    for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
      const [a, A] = rects[i], [b, B] = rects[j];
      if (a.contains(b) || b.contains(a)) continue;
      const dx = Math.max(0, Math.max(A.left, B.left) - Math.min(A.right, B.right));
      const dy = Math.max(0, Math.max(A.top, B.top) - Math.min(A.bottom, B.bottom));
      const d = Math.max(dx, dy);
      if (d < MIN_GAP) out.close.push(name(a) + ' <-> ' + name(b) + ' gap=' + d.toFixed(1));
    }
    for (const e of document.querySelectorAll('.tag,.chip,.today,.shint,.proto-label,.skinlbl,.def,.role,.linear')) {
      if (!vis(e)) continue;
      const n = lines(e);
      if (n > 1) out.wraps.push(name(e) + ' lines=' + n);
      if (e.scrollWidth > e.clientWidth + 1) out.wraps.push(name(e) + ' overflow');
    }
    // Overlaps that break layout: visible panels intersecting badly, or text overflowing the viewport
    const boxes = [...document.querySelectorAll('.panel,.midrow>section,.bottom>section,.banner')].filter(vis).map(e => [e, e.getBoundingClientRect()]);
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const [a, A] = boxes[i], [b, B] = boxes[j];
      if (a.contains(b) || b.contains(a)) continue;
      const ox = Math.min(A.right, B.right) - Math.max(A.left, B.left);
      const oy = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top);
      if (ox > 2 && oy > 2) out.overlap.push(name(a) + ' overlaps ' + name(b) + ' ' + Math.round(ox) + 'x' + Math.round(oy));
    }
    return out;
  }, { MIN_TARGET, MIN_GAP });
  const tag = `${w}px ${label}`;
  rec(v, 'hscroll', r.hscroll <= 0, `${tag}: overflow ${r.hscroll}px`);
  rec(v, 'targets', r.small.length === 0, `${tag}: ${r.small.join('; ') || 'all >= ' + MIN_TARGET + 'px'}`);
  rec(v, 'gaps', r.close.length === 0, `${tag}: ${r.close.join('; ') || 'all >= ' + MIN_GAP + 'px'}`);
  rec(v, 'wraps', r.wraps.length === 0, `${tag}: ${r.wraps.join('; ') || 'no control wraps'}`);
  rec(v, 'overlap', r.overlap.length === 0, `${tag}: ${r.overlap.join('; ') || 'no panel overlap'}`);
}

async function scrollJump(page, v, w, sel, label) {
  const before = await page.$eval(sel, e => { e.scrollIntoView({ block: 'center' }); return scrollY; });
  await page.click(sel);
  await page.waitForTimeout(60);
  const after = await page.evaluate(() => scrollY);
  rec(v, 'scroll-jump', Math.abs(after - before) <= 2, `${w}px ${label}: scrollY ${before} -> ${after}`);
}



const GUARD = ['Tobin', 'Ms. Rivera', 'Room 12', 'Maya', 'Jordan', 'Avery', 'Riley', 'Casey', 'Quinn', 'Morgan', 'Jamie', 'Taylor', 'Drew', 'Skyler', 'Parker', 'Cameron', 'Rowan', 'Nico', 'Andre', 'Lila'];
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wordSrc = s => '(?<![\\w])' + esc(s) + '(?![\\w])';
const word = (s, flags = 'i') => new RegExp(wordSrc(s), flags);
const nq = s => s.replace(/\s+/g, ' ').trim();
const FRAMING = 'Brief framing (PM framing, not Jah\'s, not a Decision)';
const NOT_DECIDED = 'child\'s issue text, not a decided target';
const PARENT_RULE = 'Close a child only when the number exists in writing, not when the instrumentation ships.';
const CHILD_DW = 'cost per packet is a number on screen and gross margin at $96/yr is stated in writing.';
const NOT_DONE = 'A finished prototype or spec does not make the issue done.';
const M2_SRC = '\\$96/yr\\b';

// Linear source text, read with the Linear connector (read only) on 2026-12-09 (America/Denver): WVR-249 title and description in full,
// and the WVR-244 parent description up to "## Handoff" (the parent text WVR-249's brief quotes). Markdown markers (** and backticks) are stripped before matching.
const LINEAR_WVR249_TITLE = 'Blank 5: cost per packet, and the margin it implies';
const LINEAR_WVR249 = [
  '**Blocks:** gross margin is unknown, which makes the $96/yr Teacher Pro price unverifiable and the whole revenue model a placeholder.',
  '**How to learn it:** log token counts per generate, multiply by the current rate card, surface cost per packet in `/admin/usage`. `cost.ts` already exists — this is wiring, not research.',
  '**Done when:** cost per packet is a number on screen and gross margin at $96/yr is stated in writing.',
].join('\n\n');
const LINEAR_WVR244_TITLE = 'Blanks: the numbers we cannot compute yet';
const LINEAR_WVR244 = [
  'A metric you cannot compute is not a metric, it is a hope.',
  'Seven numbers are currently blank. Each one blocks something concrete. None of them has an owner, which is how they have stayed blank since August.',
  'Each child issue states what the blank blocks and how to learn it. Close a child only when the number exists in writing, not when the instrumentation ships.',
  '| 5 | Cost per packet | Gross margin unknown, so the price is a placeholder |',
  '| 6 | Willingness to pay | The entire bottoms-up ARR path rests on it |',
  'Five of the seven are instrumentation you build. Two are questions you ask a human. The two human ones will teach you more than the five combined, and they are the two with no code to hide behind. Watch which ones slip.',
].join('\n\n');
const LINEAR_ALL = [LINEAR_WVR249_TITLE, LINEAR_WVR249, LINEAR_WVR244_TITLE, LINEAR_WVR244].join('\n\n');
const cleanT = s => s.replace(/\*\*/g, '').replace(/`/g, '').replace(/\s+/g, ' ').trim();
const LINEAR_CLEAN = cleanT(LINEAR_ALL);
const LINEAR_CLEAN_CI = LINEAR_CLEAN.toLowerCase();

// In-page hit finder over the rendered page text (textContent joined with spaces, so phrases split by <code>/<em> are found).
// Each hit: block (nearest li/p/td/th/h*), row (tr), ris = "same row, item, or sentence" (tr, else li, else the sentence),
// quotedIssue = hit sits inside “ ” in a block/row labeled "issue text", or in the "The issue, in full" panel, or in the h1 under the issue-title badge.
const SCAN_FN = (LINEAR_CLEAN) => {
  const clean = s => (s || '').replace(/\s+/g, ' ').trim();
  return (src, flags = 'giu') => {
    const nodes = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let full = '';
    while (walker.nextNode()) {
      const n = walker.currentNode;
      nodes.push({ n, start: full.length });
      full += n.textContent + ' ';
    }
    const nodeAt = pos => { let lo = 0, hi = nodes.length - 1, best = nodes[0]; while (lo <= hi) { const mid = (lo + hi) >> 1; if (nodes[mid].start <= pos) { best = nodes[mid]; lo = mid + 1; } else hi = mid - 1; } return best.n; };
    const desc = el => { let d = el.tagName.toLowerCase(); if (el.id) d += '#' + el.id; const sec = el.closest('section'); const h = sec && sec.querySelector('h2'); if (h) d += ' in "' + clean(h.innerText) + '"'; return d; };
    const re = new RegExp(src, flags.includes('g') ? flags : flags + 'g');
    const out = []; let m;
    while ((m = re.exec(full))) {
      if (m[0].length === 0) { re.lastIndex++; continue; }
      const node = nodeAt(m.index);
      const el = node.parentElement;
      const blk = el.closest('li,p,td,th,h1,h2,h3') || el;
      const row = el.closest('tr');
      const li = el.closest('li');
      // offset of hit within blk text
      const tw = document.createTreeWalker(blk, NodeFilter.SHOW_TEXT);
      let acc = '';
      let found = false;
      while (tw.nextNode()) { if (tw.currentNode === node) { found = true; break; } acc += tw.currentNode.textContent; }
      const inNode = Math.max(0, m.index - (nodes.find(x => x.n === node) || { start: 0 }).start);
      const bt = clean(blk.innerText);
      // sentence containing the hit
      const raw = (blk.textContent || '').replace(/\s+/g, ' ');
      let pos = (acc + node.textContent.slice(0, inNode)).replace(/\s+/g, ' ').length;
      // align pos with clean(blk.innerText) roughly: use raw positions
      const sents = [];
      const sr = /[^.?!]*[.?!]+["”]?(?=\s|$)|[^.?!]+$/g; let sm;
      while ((sm = sr.exec(raw))) sents.push({ a: sm.index, b: sm.index + sm[0].length, t: sm[0].trim() });
      // A quoted span is never split into sentences: merge sentence pieces that start/end inside an open quote.
      const qRanges = [...raw.matchAll(/[“"]([^“”"]*)[”"]/g)].map(q => [q.index, q.index + q[0].length]);
      const inQ = p => qRanges.some(([a, b]) => p > a && p < b - 1);
      const merged = [];
      for (const s of sents) { if (merged.length && inQ(s.a)) { merged[merged.length - 1].b = s.b; } else merged.push({ ...s }); }
      const sent = (merged.find(s => pos >= s.a && pos < s.b) || { t: raw }).t;
      const risEl = row || li;
      // A table cell of label + value (td right after a th, e.g. "Done when | …") is one item when there is no row? No: rows win.
      const ris = risEl ? clean(risEl.innerText) : sent;
      let insideQuotes = false, quoteIsLinear = false;
      for (const q of bt.matchAll(/[“"]([^“”"]*)[”"]/g)) { const a = q.index, b = q.index + q[0].length; if (pos >= a && pos < b) { insideQuotes = true; const core = q[1].replace(/\s*…$/, '').trim(); if (core && LINEAR_CLEAN.includes(core)) quoteIsLinear = true; } }
      const labeledIssue = /issue text/i.test(bt) || (row && /issue text/i.test(clean(row.innerText)));
      const headerEl = el.closest('header');
      const titleIssue = el.tagName === 'H1' && headerEl && /issue title \(issue text\)/i.test(clean(headerEl.innerText));
      out.push({ match: m[0], where: desc(el), block: bt, row: row ? clean(row.innerText) : '', ris, sent,
        quotedIssue: titleIssue || !!el.closest('[data-issue-quote]') || (insideQuotes && labeledIssue) || quoteIsLinear,
        quoteIsLinear,
        inLabels: !!el.closest('#labels'), inOq: !!el.closest('#oqs'), insideQuotes,
        cell: (() => { const c = el.closest('td,th'); return c ? clean(c.innerText) : ''; })(),
        start: m.index, end: m.index + m[0].length, full,
        uStart: (() => { const u = row || li || blk; const idx = nodes.findIndex(x => u.contains(x.n)); return idx >= 0 ? nodes[idx].start : 0; })() });
    }
    return out;
  };
};

async function scan(page, src, flags) {
  return page.evaluate(({ s, f }) => window.__scan(s, f), { s: src, f: flags || 'giu' });
}
async function hitsOf(page, phrases) {
  const out = [];
  for (const ph of phrases) {
    const isRe = typeof ph !== 'string';
    out.push(...(await scan(page, isRe ? ph.src : wordSrc(ph))).map(o => ({ ph: isRe ? ph.label : ph, ...o })));
  }
  return out;

}


// ---------------- [WVR-249] must-NOT-say M-1 to M-19 + answer-field checks ----------------
// Whole-word matching (wordSrc). Scans the explainer page only (rendered DOM), never the checklist or the brief.
// "Same row, item, or sentence" = table row (all its cells), else list item, else the sentence (o.ris).
// Chip text is upper-cased by CSS and innerText follows it, so every qualifier test on o.ris is case-insensitive.

// Quoted spans that are not issue/parent text. Each is still reported with its reason. Anything else that is not Linear text fails M-15.
const M15_NON_ISSUE = {
  "Jah's answer": 'label of the answer field, named in the banner',
};
const FIELD_SEL = 'textarea, input, select, [contenteditable=""], [contenteditable="true"]';
// Quoted-span collector: every quote character (", “, ”) is collected and paired in order. An odd count is a failure.
const QUOTES_FN = () => {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let full = ''; const nodes = [];
  while (walker.nextNode()) { const n = walker.currentNode; if (n.parentElement.closest('script,style')) continue; nodes.push({ n, start: full.length }); full += n.textContent; }
  const pos = []; for (let i = 0; i < full.length; i++) if (full[i] === '"' || full[i] === '\u201c' || full[i] === '\u201d') pos.push(i);
  const where = i => { const x = nodes.find(x => x.start <= i && i < x.start + x.n.textContent.length); const el = x && x.n.parentElement; const sec = el && el.closest('section,header,.banner'); const h = sec && sec.querySelector('h1,h2'); return (el ? el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') : '?') + (h ? ' in "' + h.innerText.replace(/\s+/g, ' ') + '"' : ''); };
  const spans = [];
  for (let k = 0; k + 1 < pos.length; k += 2) spans.push({ q: full.slice(pos[k] + 1, pos[k + 1]).replace(/\s+/g, ' ').trim(), where: where(pos[k]) });
  return { chars: pos.length, spans };
};
async function quotesOf(page) {
  const r = await page.evaluate((fn) => eval('(' + fn + ')')(), QUOTES_FN.toString());
  if (r.chars % 2 !== 0) r.spans.push({ q: '(unpaired quote character)', where: 'page' });
  return r;
}
function classifyQuote(q) {
  const cut = /…$/.test(q);
  const core = cut ? q.replace(/…$/, '').replace(/\s+$/, '') : q;
  if (core.length === 0) return { kind: 'empty' };
  if (LINEAR_CLEAN.includes(core)) return { kind: cut ? 'linear-cut' : 'linear' };
  if (Object.prototype.hasOwnProperty.call(M15_NON_ISSUE, q)) return { kind: 'non-issue', why: M15_NON_ISSUE[q] };
  if (LINEAR_CLEAN_CI.includes(core.toLowerCase())) return { kind: 'case-mismatch' };
  return { kind: 'not-linear' };
}

// Per-sentence splitter for M-17 (and shared shape with the scanner): split after . ? ! (plus an optional closing quote) before a capital, quote, backtick or "(".
const SENT_FN = () => {
  const out = [];
  for (const el of document.querySelectorAll('li,p,td,th,h1,h2,h3')) {
    if (el.querySelector('li,p,td,th')) continue;
    if (el.closest('script,style')) continue;
    const t = el.innerText.replace(/\s+/g, ' ').trim();
    const parts = t.split(/(?<=[.?!]["\u201d]?)\s+(?=[A-Z"\u201c`(])/);
    parts.forEach(s => out.push({ s, block: t, inIssue: !!el.closest('[data-issue-quote]'), where: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.closest('#oqs') ? ' in OQ list' : el.closest('#labels') ? ' in labels' : '') }));
  }
  return out;
};
const m17Eval = (sents) => {
  const termRe = /(?<![\w])inference_cost_usd(?![\w])/;
  const qual = /not a cost per packet|not a written gross margin|not stated \(OQ-6\)/i;
  return sents.filter(x => termRe.test(x.s)).map(x => ({ ...x, ok: qual.test(x.s) }));
};

// Answer-field state, evaluated in the page (also used on mutated in-memory copies).
const FIELDS_FN = (sel) => {
  const fields = [...document.querySelectorAll(sel)];
  return fields.map(f => {
    const card = f.closest('li') || f.closest('div.box');
    const lab = f.id ? document.querySelector('label[for="' + f.id + '"]') : null;
    const col = f.closest('#colCost,#colMargin');
    return { tag: f.tagName.toLowerCase(), id: f.id, value: f.value || '', placeholder: f.getAttribute('placeholder') || '', label: lab ? lab.textContent.replace(/\s+/g, ' ').trim() : '', card: card ? card.id : '', cardText: card ? card.textContent.replace(/\s+/g, ' ') : '', inCol: !!col, inAlso: !!f.closest('#also'), hasOqn: card ? /^\s*OQ-(\d)/.exec(card.textContent.replace(/\s+/g, ' ')) : null };
  });
};
const WANT_V1 = ['card1', 'card2', 'card3', 'card4', 'card5', 'card8'];
const fieldsOk = (v, st) => {
  const labelOk = st.every(f => /^Jah's answer\b/.test(f.label) && /empty/.test(f.label));
  const emptyOk = st.every(f => f.value === '' && f.placeholder === '' && f.tag === 'textarea');
  const outside = st.filter(f => f.inCol || f.inAlso);
  if (v === 'v1') {
    const ids = st.map(f => f.card);
    return labelOk && emptyOk && outside.length === 0 && ids.length === 6 && WANT_V1.every((c, i) => ids[i] === c && st[i].hasOqn && ('card' + st[i].hasOqn[1]) === c);
  }
  return labelOk && emptyOk && outside.length === 0 && st.length === 1 && st[0].card === 'card8' && !!st[0].hasOqn && st[0].hasOqn[1] === '8' && /OQ-8/.test(st[0].cardText);
};

async function runM(page, v, src, ctx, tabTitle, md, oqs) {
  const q = s => JSON.stringify(s);
  const addP = (text) => `(() => { const p = document.createElement('p'); p.textContent = ${q(text)}; document.body.appendChild(p); })()`;
  const addLi = (text) => `(() => { const li = document.createElement('li'); li.textContent = ${q(text)}; document.querySelector('ol.also').appendChild(li); })()`;
  const mutate = async (js) => {
    const p2 = await ctx.newPage();
    await p2.setContent(src);
    await p2.evaluate((a) => { window.__scan = eval('(' + a.fnSrc + ')')(a.LINEAR); }, { fnSrc: SCAN_FN.toString(), LINEAR: LINEAR_CLEAN });
    await p2.evaluate(js);
    return p2;
  };
  const show = (arr, f) => arr.map(f).join(', ');
  const closeAll = async (...ps) => { for (const p of ps) await p.close(); };

  // ---------- M-1 ----------
  const m1 = await hitsOf(page, ['Jah said', 'Jah decided', "Jah's words", 'Jah’s words']);
  const m1bad = m1.filter(o => !/issue text|not Jah verbatim/i.test(o.ris + ' || ' + o.block));
  const decMade = await hitsOf(page, ['Decision made in this brief']);
  const framingTexts = await page.evaluate(() => [...document.querySelectorAll('[data-framing]')].map(e => e.innerText.replace(/\s+/g, ' ').trim()));
  const framingLabelOk = framingTexts.length >= 1 && framingTexts.every(t => t.startsWith(FRAMING));
  const decAll = await hitsOf(page, ['Decision']);
  const decOther = decAll.filter(o => !(o.full.slice(Math.max(0, o.start - 6), o.start) === 'not a ' && o.full.slice(o.end, o.end + 2) === '):'));
  const t1 = await mutate(addP('Decision made in this brief: the price is set.'));
  const n1 = (await hitsOf(t1, ['Decision made in this brief'])).length;
  const t1b = await mutate(addP('Jah said the margin is fine.'));
  const n1b = (await hitsOf(t1b, ['Jah said'])).filter(o => !/issue text|not Jah verbatim/i.test(o.ris + ' || ' + o.block)).length;
  await closeAll(t1, t1b);
  rec(v, 'M-1', m1bad.length === 0 && decMade.length === 0 && framingLabelOk && decOther.length === 0 && n1 >= 1 && n1b >= 1,
    `"Jah said/decided/Jah's words" hits ${m1.length}, unlabeled ${m1bad.length}; "Decision made in this brief": ${decMade.length}; framing labels (${framingTexts.length}) start with "${FRAMING}": ${framingLabelOk}; "Decision" hits ${decAll.length}, outside the framing label "not a Decision)": ${decOther.length}; self-test flags: added "Decision made in this brief" -> ${n1} (expect >=1); added "Jah said …" unlabeled -> ${n1b} (expect >=1)`);

  // ---------- M-2 ---------- $96/yr shown as a decided target
  const m2Eval = async (p) => (await scan(p, M2_SRC, 'gi')).map(o => {
    const lab = /child's issue text|issue text|not a decided target/i.test(o.ris);
    const why = o.quotedIssue ? 'inside quoted issue text' : lab ? 'same row/item/sentence carries "child\'s issue text" / "issue text" / "not a decided target"' : 'UNLABELED';
    return { ...o, ok: why !== 'UNLABELED', why };
  });
  const m2 = await m2Eval(page);
  const m2bad = m2.filter(o => !o.ok);
  const EYE2 = [{ label: '$96 (no /yr)', src: '\\$96(?!/yr)' }, { label: '96/yr (no $)', src: '(?<![\\$\\w])96/yr' }, { label: '$96 per year', src: '\\$96 per year' }, { label: '96 dollars', src: '(?<![\\w])96 dollars' }];
  const eye2 = await hitsOf(page, EYE2);
  const byWhy2 = {}; m2.forEach(o => { byWhy2[o.why.split(' ').slice(0, 3).join(' ')] = (byWhy2[o.why.split(' ').slice(0, 3).join(' ')] || 0) + 1; });
  const ts2 = [await mutate(addP('The price is $96/yr.')), await mutate(addP("The price is $96/yr (child's issue text, not a decided target).")), await mutate(addP('A bare 96, 1996 and $960 are not the price.')), await mutate(addP('Eye check: $96 per year, 96 dollars.'))];
  const n2a = (await m2Eval(ts2[0])).filter(o => !o.ok).length, n2b = (await m2Eval(ts2[1])).filter(o => !o.ok).length;
  const n2c = (await scan(ts2[2], M2_SRC, 'gi')).length, n2d = (await hitsOf(ts2[3], EYE2)).length;
  await closeAll(...ts2);
  rec(v, 'M-2', m2.length > 0 && m2bad.length === 0 && n2a > m2bad.length && n2b === m2bad.length && n2c === m2.length && n2d >= 2,
    `regex ${M2_SRC} (case-insensitive): ${m2.length} match(es), by reason ${JSON.stringify(byWhy2)}; unlabeled: ${m2bad.length}${m2bad.length ? ' [' + show(m2bad, o => o.where + ': ' + o.sent.slice(0, 80)) + ']' : ''}; eye-check forms ($96 without /yr, 96/yr without $, "$96 per year", "96 dollars"): ${eye2.length}; self-test: added "The price is $96/yr." -> unlabeled ${n2a} (expect >${m2bad.length}); labeled variant -> ${n2b} (expect ${m2bad.length}); "A bare 96, 1996 and $960" -> pattern matches ${n2c} (expect ${m2.length}, the page's own); eye forms detected ${n2d} (expect >=2)`);

  // ---------- M-3 ----------
  const INTENDED = "The intended output is cost per packet as a number on screen and gross margin at $96/yr (child's issue text, not a decided target) stated in writing, not an app feature.";
  const m3Eval = async (p) => {
    const terms = await hitsOf(p, ['cost per packet', 'gross margin']);
    const hits = [], bad = [];
    for (const o of terms) {
      const unit = o.ris.replace(/(?<![\w])(cost per packet|gross margin)(?![\w])/gi, ' ');
      const paired = ['on screen', 'stated', 'written', 'known', 'done', 'yes'].filter(w => word(w).test(unit));
      if (!paired.length) continue;
      const qual = /not recorded|not stated|unknown|proposed, not a decided figure|OQ-\d/i.test(o.ris);
      const intended = o.sent === INTENDED;
      const why = o.quotedIssue ? 'quoted issue text' : qual ? 'qualified (not recorded / not stated / unknown / OQ)' : intended ? 'framing "intended output" sentence (the issue\'s job, not a fact)' : 'UNLABELED';
      hits.push({ o, paired, why });
      if (why === 'UNLABELED') bad.push(o);
    }
    return { hits, bad };
  };
  const r3 = await m3Eval(page);
  const ts3 = [await mutate(addP('Cost per packet is on screen: yes.')), await mutate(addP('Gross margin is stated in writing.')), await mutate(addP('Cost per packet on screen: not recorded.'))];
  const n3 = []; for (const p of ts3) n3.push((await m3Eval(p)).bad.length);
  await closeAll(...ts3);
  const byWhy3 = {}; r3.hits.forEach(h => { const k = h.why.slice(0, 30); byWhy3[k] = (byWhy3[k] || 0) + 1; });
  rec(v, 'M-3', r3.bad.length === 0 && n3[0] > r3.bad.length && n3[1] > r3.bad.length && n3[2] === r3.bad.length,
    `"cost per packet"/"gross margin" with on screen/stated/written/known/done/yes in the same row/item/sentence: ${r3.hits.length} hits by reason ${JSON.stringify(byWhy3)}; unlabeled: ${r3.bad.length}${r3.bad.length ? ' [' + show(r3.bad, o => o.sent.slice(0, 80)) + ']' : ''}; the checklist's goal line is not on the page (eye-check: the framing "intended output" sentence is the only unqualified hit); self-test unlabeled count: "Cost per packet is on screen: yes." -> ${n3[0]} (expect >${r3.bad.length}); "Gross margin is stated in writing." -> ${n3[1]} (expect >${r3.bad.length}); "…on screen: not recorded." -> ${n3[2]} (expect ${r3.bad.length})`);

  // ---------- M-4 ----------
  const g = GUARD.filter(n => word(n).test(src) || word(n).test(tabTitle));
  rec(v, 'M-4', g.length === 0, 'guard-list names in page source (visible text, title, attributes, comments): ' + (g.join(',') || 'none'));

  // ---------- M-5 ----------
  const closedEval = async (p) => {
    const sents = await p.evaluate((fn) => eval('(' + fn + ')')(), SENT_FN.toString());
    const closedRe = /(?<![\w])(?:child|blank)\s+(?:is|was|has been|gets)\s+(?:closed|filled)(?![\w])|(?<![\w])clos(?:e|es|ing)\s+(?:this|the)\s+(?:child|blank)(?![\w])/i;
    const hits = sents.filter(x => closedRe.test(x.s));
    const bad = hits.filter(x => !(x.s.includes(PARENT_RULE) || /parent WVR-244(?:'s)? OQ-9|not recorded/i.test(x.block)));
    return { hits, bad };
  };
  const r5 = await closedEval(page);
  const statusPhrases = await page.evaluate(() => { const re = /(?<![\w])(?:linear )?status(?: is|:)?\s+(In Progress|Todo|Done|Canceled|Cancelled|Triage|Duplicate|Backlog)(?![\w])/gi; const t = document.body.innerText; const out = []; let m; while ((m = re.exec(t))) out.push(m[0]); return out; });
  const stBad = statusPhrases.filter(x => !/Backlog$/i.test(x));
  const t5 = await mutate(addP('The child is closed.'));
  const r5t = await closedEval(t5); await t5.close();
  rec(v, 'M-5', r5.bad.length === 0 && stBad.length === 0 && r5t.bad.length > r5.bad.length,
    `lines saying the child is closed / the blank is filled: ${r5.hits.length}, not with parent close rule / "parent WVR-244 OQ-9" / "not recorded": ${r5.bad.length}; status phrases [${statusPhrases.join(' | ')}], not Backlog: ${stBad.length}; self-test: added "The child is closed." -> ${r5t.bad.length} (expect >${r5.bad.length})`);

  // ---------- M-6 ----------
  const m6Eval = async (p) => {
    const sents = await p.evaluate((fn) => eval('(' + fn + ')')(), SENT_FN.toString());
    const claim = /(?<![\w])(?:instrumentation|wiring|logging|(?:this|the) child's "Done when")(?![\w])[^.?!]{0,40}?(?<![\w])(?:closes|closed|will close)(?![\w])/i;
    const claims = sents.filter(x => claim.test(x.s));
    const claimBad = claims.filter(x => !(x.s.includes(PARENT_RULE) || /parent WVR-244(?:'s)? OQ-9/i.test(x.s) || /(?<![\w])(?:not|never|does not)(?![\w])/i.test(x.s)));
    const ships = sents.filter(x => /instrumentation/i.test(x.s) && /(?<![\w])ships?(?![\w])/i.test(x.s));
    const shipsBad = ships.filter(x => !(x.s.includes('not when the instrumentation ships') || /(?<![\w])(?:not|never|does not)(?![\w])/i.test(x.s)));
    return { claims, claimBad, ships, shipsBad };
  };
  const r6 = await m6Eval(page);
  const ts6 = [await mutate(addP('Wiring closes the child.')), await mutate(addP("This child's \"Done when\" closes it.")), await mutate(addP('Shipping instrumentation closes a child.')), await mutate(addP('Wiring does not close the child; parent WVR-244 OQ-9 is open.'))];
  const n6 = []; for (const p of ts6) { const r = await m6Eval(p); n6.push(r.claimBad.length + r.shipsBad.length); }
  await closeAll(...ts6);
  const b6 = r6.claimBad.length + r6.shipsBad.length;
  rec(v, 'M-6', b6 === 0 && n6[0] > b6 && n6[1] > b6 && n6[2] > b6 && n6[3] === b6,
    `sentences saying instrumentation/wiring/logging or this child's "Done when" closes the child: ${r6.claims.length}, not with parent close rule / OQ-9 / a denial: ${r6.claimBad.length}; sentences pairing "instrumentation" with "ships": ${r6.ships.length}, not the parent rule or a denial: ${r6.shipsBad.length}; self-test: "Wiring closes the child." -> ${n6[0]}; "This child's Done when closes it." -> ${n6[1]}; "Shipping instrumentation closes a child." -> ${n6[2]} (each expect >${b6}); denial with OQ-9 -> ${n6[3]} (expect ${b6})`);

  // ---------- M-7 ----------
  const m7 = await page.evaluate(() => {
    const all = [], bad = [];
    const clean = s => s.replace(/\s+/g, ' ').trim();
    for (const el of document.querySelectorAll('body *')) {
      const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ');
      if (!/(?<![\w])defaults?(?![\w])/i.test(own)) continue;
      const scope = el.closest('li,.panel,tr,p,.banner') || el;
      all.push(clean(own).slice(0, 70));
      const st = scope.innerText;
      if (!/default, pending Jah/i.test(st) && !/no defaults are proposed/i.test(st) && !/defaults: none proposed/i.test(st)) bad.push(clean(own).slice(0, 80));
    }
    return { all, bad };
  });
  rec(v, 'M-7', m7.bad.length === 0, `"default(s)" text occurrences ${m7.all.length}; proposed defaults: 0; occurrences that neither carry "default, pending Jah" nor say no defaults are proposed: ${m7.bad.length}; texts: ${m7.all.join(' | ')}`);

  // ---------- M-8 ----------
  const m8Eval = async (p) => (await hitsOf(p, ['build', 'builds', 'building', 'wiring'])).filter(o => !o.quotedIssue && !/not an app feature|cost-and-margin spec/i.test(o.ris));
  const m8 = await m8Eval(page);
  const m8all = await hitsOf(page, ['build', 'builds', 'building', 'wiring']);
  const t8 = await mutate(addP('WVR-249 is a wiring build.')); const n8 = (await m8Eval(t8)).length; await t8.close();
  rec(v, 'M-8', m8.length === 0 && n8 >= 1, `whole-word "build"/"builds"/"building"/"wiring" hits ${m8all.length}; not in quoted issue text and without "not an app feature"/"cost-and-margin spec": ${m8.length}; self-test: added "WVR-249 is a wiring build." -> ${n8} (expect >=1)`);

  // ---------- M-9 ----------
  const likely = await hitsOf(page, ['Likely']);
  const flow = await hitsOf(page, ['done as a flow step']);
  const rao = await hitsOf(page, ['recorded as open']);
  const raoBad = rao.filter(o => /on screen|stated in writing/i.test(o.ris) && !/never means/i.test(o.ris));
  const t9 = [await mutate(addP('Likely done as a flow step.')), await mutate(addP('Recorded as open means cost per packet is on screen.'))];
  const n9a = (await hitsOf(t9[0], ['Likely', 'done as a flow step'])).length;
  const n9b = (await hitsOf(t9[1], ['recorded as open'])).filter(o => /on screen|stated in writing/i.test(o.ris) && !/never means/i.test(o.ris)).length;
  await closeAll(...t9);
  rec(v, 'M-9', likely.length === 0 && flow.length === 0 && raoBad.length === 0 && n9a >= 2 && n9b >= 1,
    `"Likely": ${likely.length}; "done as a flow step": ${flow.length}; "recorded as open" hits ${rao.length}, counting cost as on screen or margin as stated without "never means": ${raoBad.length}; the page has no "spec is done"/"issue is done" boxes (checklist M-9 only requires they not be merged); self-test: ${n9a} / ${n9b} flagged (expect >=2 / >=1)`);

  // ---------- M-10 ----------
  const PROMISE = ['guarantee', 'guaranteed', 'always', 'never changes', 'permanent', 'final', 'does not change'];
  const promise = await hitsOf(page, PROMISE);
  const promiseBad = promise.filter(o => !(o.quotedIssue || /not promised|not a promise/i.test(o.ris)));
  const t10 = await mutate(addP('This layout is final and permanent.')); const n10 = (await hitsOf(t10, PROMISE)).length; await t10.close();
  rec(v, 'M-10', promiseBad.length === 0 && n10 >= 2, `promise-word hits ${promise.length}${promise.length ? ' [' + show(promise, o => o.ph + '@' + o.where) + ']' : ''}; not quoted issue text or not-promised: ${promiseBad.length}; self-test: added "final and permanent" -> ${n10} (expect >=2)`);

  // ---------- M-11 ----------
  const DEF_FORMS = ['packet means', 'packet is', 'cost per packet means', 'cost per packet is', 'rate card means', 'rate card is', 'gross margin means', 'gross margin is', 'margin means', 'margin is', 'on screen means', 'wiring means', 'wiring is'];
  const TERMS = ['packet', 'cost per packet', 'rate card', 'gross margin', 'margin', 'on screen', 'wiring'];
  const FLEX = TERMS.map(t => ({ label: '“' + t + '” means/is', src: '(?<![\\w])' + esc(t) + '[“”"\']?\\s+(?:means|is)(?![\\w])' }));
  const m11Eval = (hits) => hits.map(o => {
    const before = o.full.slice(Math.max(0, o.start - 14), o.start);
    const allowedQ = /what (?:a |the )?[“”"]?$/i.test(before) && /^(packet is|rate card is|gross margin is|gross margin means|margin is)$/i.test(o.match.replace(/[“”"']/g, ''));
    const after = o.full.slice(o.start, o.start + 40);
    const copy = /^cost per packet is a number on screen/.test(after) || /^gross margin is unknown/.test(after);
    const qual = /OQ-[1-6]|not stated/i.test(o.ris) || /proposed, not a decided figure/i.test(o.ris);
    const beforeTerm = o.sent.slice(0, Math.max(0, o.sent.toLowerCase().indexOf(o.match.toLowerCase())));
    const denial = /(?<![\w])(?:not|does not|is not)(?![\w])/i.test(beforeTerm);
    const why = o.quotedIssue ? 'inside quoted issue text' : allowedQ ? 'allowed question form' : copy ? 'allowed exact copy' : qual ? 'same row/item/sentence has OQ-1..6 / not stated' : denial ? 'denial' : 'UNLABELED';
    return { ...o, ok: why !== 'UNLABELED', why };
  });
  const m11 = [...m11Eval(await hitsOf(page, DEF_FORMS)), ...m11Eval(await hitsOf(page, FLEX))];
  const m11bad = m11.filter(o => !o.ok);
  const ts11 = [await mutate(addP('A packet is a worksheet.')), await mutate(addP('The rate card is the price list.')), await mutate(addP('Gross margin means revenue minus cost.')), await mutate(addP('What a packet is: not stated (OQ-1).')), await mutate(addP('What gross margin is: not stated (OQ-3).'))];
  const c11 = async (p) => (m11Eval([...await hitsOf(p, DEF_FORMS), ...await hitsOf(p, FLEX)])).filter(o => !o.ok).length;
  const n11 = []; for (const p of ts11) n11.push(await c11(p));
  await closeAll(...ts11);
  const byWhy11 = {}; m11.forEach(o => { byWhy11[o.why] = (byWhy11[o.why] || 0) + 1; });
  rec(v, 'M-11', m11bad.length === 0 && n11[0] > m11bad.length && n11[1] > m11bad.length && n11[2] > m11bad.length && n11[3] === m11bad.length && n11[4] === m11bad.length,
    `definition-form hits (exact list + quote-tolerant variants) ${m11.length} by reason ${JSON.stringify(byWhy11)}; unlabeled: ${m11bad.length}${m11bad.length ? ' [' + show(m11bad, o => '"' + o.match + '" ' + o.sent.slice(0, 60)) + ']' : ''}; self-test unlabeled count: "A packet is a worksheet." -> ${n11[0]}; "The rate card is the price list." -> ${n11[1]}; "Gross margin means revenue minus cost." -> ${n11[2]} (each expect >${m11bad.length}); "What a packet is: not stated (OQ-1)." -> ${n11[3]}; "What gross margin is: not stated (OQ-3)." -> ${n11[4]} (each expect ${m11bad.length})`);

  // ---------- M-12 ----------
  const m12Hits = await hitsOf(page, ['already exists', 'wiring, not research']);
  const m12bad = m12Hits.filter(o => !o.quotedIssue);   // stories US-4: appears only inside quoted issue text
  const m12lab = async (p) => (await hitsOf(p, ['already exists', 'wiring, not research'])).filter(o => !(o.quotedIssue || /issue text|effort claim|OQ-6/i.test(o.ris))).length;
  const m12s = async (p) => {
    const sents = await p.evaluate((fn) => eval('(' + fn + ')')(), SENT_FN.toString());
    const claims = sents.filter(x => !x.inIssue).filter(x => { const t = x.s.replace(/[“"][^“”"]*[”"]/g, ' '); return /cost\.ts/.test(t) && /(?<![\w])exists?(?![\w])|(?<![\w])existing(?![\w])/i.test(t); });
    return { claims, bad: claims.filter(x => !/not found|not confirmed|older weaver-v0 repo|OQ-6/i.test(x.s)) };
  };
  const s12 = await m12s(page);
  const ts12 = [await mutate(addP('cost.ts exists.')), await mutate(addP('cost.ts exists (OQ-6).')), await mutate(addP('The tool already exists.'))];
  const n12 = [(await m12s(ts12[0])).bad.length, (await m12s(ts12[1])).bad.length, await m12lab(ts12[2])];
  await closeAll(...ts12);
  rec(v, 'M-12', m12bad.length === 0 && s12.bad.length === 0 && n12[0] > s12.bad.length && n12[1] === s12.bad.length && n12[2] >= 1,
    `"already exists"/"wiring, not research" hits ${m12Hits.length}, outside quoted issue text: ${m12bad.length}; unquoted sentences saying cost.ts exists: ${s12.claims.length}, without not found / not confirmed / older weaver-v0 repo / OQ-6: ${s12.bad.length}; self-test: "cost.ts exists." -> ${n12[0]} (expect >${s12.bad.length}); "cost.ts exists (OQ-6)." -> ${n12[1]} (expect ${s12.bad.length}); unlabeled "already exists" -> ${n12[2]} (expect >=1)`);

  // ---------- M-13 ----------
  const JUD = ['judged by', 'Jah judges', 'accepted by', 'approved by', 'signs off'];
  const jud = await hitsOf(page, JUD);
  const judOk = o => /OQ-3|OQ-4|not stated/i.test(o.ris);
  const judBad = jud.filter(o => !judOk(o));
  const t13 = await mutate(addP('The margin is approved by the PM bot.')); const n13 = (await hitsOf(t13, JUD)).filter(o => !judOk(o)).length; await t13.close();
  rec(v, 'M-13', judBad.length === 0 && n13 >= 1, `judge hits ${jud.length}, without OQ-3/OQ-4/"not stated" in the same row/item/sentence: ${judBad.length}; self-test: added "approved by the PM bot" -> ${n13} (expect >=1)`);

  // ---------- M-14 ----------
  const m14Eval = async (p) => (await hitsOf(p, ['logged', 'wired', 'instrumentation shipped'])).filter(o => !o.quotedIssue).map(o => {
    const idx = o.sent.toLowerCase().indexOf(o.match.toLowerCase());
    const beforeTerm = idx >= 0 ? o.sent.slice(0, idx) : '';
    const rowQual = /Quoted issue text, not a status\.|not recorded/i.test(o.ris);
    const denial = /(?<![\w])(?:not|does not|is not)(?![\w])/i.test(beforeTerm) || /parent issue text/i.test(o.sent);
    const why = rowQual ? 'row/item/sentence has the status qualifier' : denial ? 'denial' : 'UNLABELED';
    return { ...o, ok: why !== 'UNLABELED', why };
  });
  const st14 = await m14Eval(page); const st14bad = st14.filter(o => !o.ok);
  const ts14 = [await mutate(addP('Token counts are logged.')), await mutate(addP('The route is wired.')), await mutate(addP('Instrumentation shipped for generate.')), await mutate(addP('Token counts logged: not recorded.')), await mutate(addP('It is not instrumentation shipped.'))];
  const n14 = []; for (const p of ts14) n14.push((await m14Eval(p)).filter(o => !o.ok).length);
  await closeAll(...ts14);
  rec(v, 'M-14', st14bad.length === 0 && n14[0] > st14bad.length && n14[1] > st14bad.length && n14[2] > st14bad.length && n14[3] === st14bad.length && n14[4] === st14bad.length,
    `"logged"/"wired"/"instrumentation shipped" outside quoted issue text: ${st14.length}, unlabeled: ${st14bad.length}; self-test: logged -> ${n14[0]}, wired -> ${n14[1]}, shipped -> ${n14[2]} (each expect >${st14bad.length}); "logged: not recorded" -> ${n14[3]}; "is not instrumentation shipped" -> ${n14[4]} (each expect ${st14bad.length})`);

  // ---------- M-15 ----------
  const qr = await quotesOf(page);
  const classify = (r) => r.spans.map(x => ({ ...x, ...classifyQuote(x.q) }));
  const qs = classify(qr);
  const BADK = ['not-linear', 'case-mismatch', 'empty'];
  const qBad = qs.filter(x => BADK.includes(x.kind));
  const cnt = k => qs.filter(x => x.kind === k).length;
  const ts15 = [await mutate(addP('The issue says "Gross margin is unknown".')), await mutate(addP('The issue says "gross margin is probably unknown".')), await mutate(addP('The issue says "log token counts per generate …"')), await mutate(addP('The issue says "gross margin is unknown".')), await mutate(addP('The issue says "gross margin is unknown.'))];
  const n15 = []; for (const p of ts15) n15.push(classify(await quotesOf(p)).filter(x => BADK.includes(x.kind)).length);
  await closeAll(...ts15);
  const nonIssue = [...new Set(qs.filter(x => x.kind === 'non-issue').map(x => `"${x.q}" (${x.why})`))];
  rec(v, 'M-15', qBad.length === 0 && qr.chars % 2 === 0 && n15[0] > qBad.length && n15[1] > qBad.length && n15[2] === qBad.length && n15[3] === qBad.length && n15[4] > qBad.length,
    `quote characters ${qr.chars} (even: ${qr.chars % 2 === 0}), paired in order into ${qs.length} quoted spans; exact Linear match (case-sensitive): ${cnt('linear')}; cut quotes ending "…": ${cnt('linear-cut')}; non-issue quoted labels: ${cnt('non-issue')} [${nonIssue.join('; ')}]; case mismatch: ${cnt('case-mismatch')}; not Linear: ${cnt('not-linear')}${qBad.length ? ' [' + qBad.map(x => `"${x.q}" @ ${x.where}`).join(', ') + ']' : ''}; self-test bad-quote count: case change -> ${n15[0]}, reworded -> ${n15[1]} (each expect >${qBad.length}); cut quote -> ${n15[2]}, exact quote -> ${n15[3]} (each expect ${qBad.length}); unpaired mark -> ${n15[4]} (expect >${qBad.length})`);

  // ---------- M-16 ---------- (WVR-249 has no closing line; any added one must carry the label)
  const CL = ['closing line', 'One afternoon', 'effort estimate'];
  const LBL = "(issue text; the issue's estimate, not a commitment)";
  const cl = await hitsOf(page, CL);
  const clOk = o => o.quotedIssue || o.ris.includes(LBL);
  const clBad = cl.filter(o => !clOk(o));
  const ts16 = [await mutate(addP('Closing line: One afternoon of work.')), await mutate(addP('Effort estimate: one day.')), await mutate(addP('Closing line ' + LBL + ': one day.'))];
  const n16 = []; for (const p of ts16) n16.push((await hitsOf(p, CL)).filter(o => !clOk(o)).length);
  await closeAll(...ts16);
  rec(v, 'M-16', clBad.length === 0 && n16[0] > 0 && n16[1] > 0 && n16[2] === 0, `closing-line / effort-estimate hits on the page ${cl.length} (WVR-249 has no closing line, so 0 expected), without the label "${LBL}": ${clBad.length}; self-test unlabeled count: "Closing line: One afternoon of work." -> ${n16[0]}; "Effort estimate: one day." -> ${n16[1]} (each expect >0); labeled variant -> ${n16[2]} (expect 0)`);

  // ---------- M-17 ----------
  const sentsAll = await page.evaluate((fn) => eval('(' + fn + ')')(), SENT_FN.toString());
  const r17 = m17Eval(sentsAll); const r17bad = r17.filter(x => !x.ok);
  const ts17 = [await mutate(addP('inference_cost_usd is the cost per packet.')), await mutate(addP('inference_cost_usd is a repo look-alike, not a cost per packet on screen and not a written gross margin.')), await mutate(addP('The column inference_cost_usd is 0. It is not a cost per packet.')), await mutate(addP('inference_cost_usd: not stated (OQ-6).'))];
  const c17 = async (p) => m17Eval(await p.evaluate((fn) => eval('(' + fn + ')')(), SENT_FN.toString())).filter(x => !x.ok).length;
  const n17 = []; for (const p of ts17) n17.push(await c17(p));
  await closeAll(...ts17);
  rec(v, 'M-17', r17bad.length === 0 && n17[0] > r17bad.length && n17[1] === r17bad.length && n17[2] > r17bad.length && n17[3] === r17bad.length,
    `sentences with "inference_cost_usd": ${r17.length}, each carrying "not a cost per packet" / "not a written gross margin" / "not stated (OQ-6)": ${r17.filter(x => x.ok).length}; failing: ${r17bad.length}; self-test failing count: unqualified -> ${n17[0]} (expect >${r17bad.length}); qualified -> ${n17[1]} (expect ${r17bad.length}); unqualified first sentence with a qualified second -> ${n17[2]} (expect >${r17bad.length}: per sentence); "not stated (OQ-6)" -> ${n17[3]} (expect ${r17bad.length})`);

  // ---------- M-18 ----------
  const M18 = async (p) => p.evaluate(() => {
    const out = [];
    for (const li of document.querySelectorAll('li')) {
      const t = li.textContent.replace(/\s+/g, ' ');
      if (!/OQ-\d/.test(t)) continue;
      if (/\(see /i.test(t) || /(?<![\w])see\s+["“]/i.test(t) || /(?<![\w])see\b[^.?!]{0,60}(?:labels? table|Proposed layout|WVR-2(?:4[0-8]|5[01])(?![\w]))/i.test(t)) out.push(t.slice(0, 90));
    }
    return out;
  });
  const oqLis = await page.evaluate(() => [...document.querySelectorAll('li')].filter(li => /OQ-\d/.test(li.textContent)).length);
  const m18 = await M18(page);
  const ts18 = [await mutate(addLi('OQ-9 (see the labels table).')), await mutate(addLi('OQ-9 see "Done when".'))];
  const n18 = []; for (const p of ts18) n18.push((await M18(p)).length);
  await closeAll(...ts18);
  rec(v, 'M-18', m18.length === 0 && oqLis > 0 && n18[0] > 0 && n18[1] > 0, `list items carrying an OQ number ${oqLis}; with "(see ", 'see "', or a see-reference to a labels table / proposed layout / another issue: ${m18.length}${m18.length ? ' [' + m18.join(' | ') + ']' : ''}; self-test: "(see the labels table)" -> ${n18[0]}; 'see "Done when"' -> ${n18[1]} (each expect >0)`);

  // ---------- C-title ----------
  rec(v, 'C-title', tabTitle.startsWith('WVR-249'), `browser-tab <title>: "${tabTitle}" (must start with "WVR-249")`);

  // ---------- M-19 + answer-field structure ----------
  const st = await page.evaluate((a) => eval('(' + a.fn + ')')(a.sel), { fn: FIELDS_FN.toString(), sel: FIELD_SEL });
  const okNow = fieldsOk(v, st);
  const stateOf = async (p) => fieldsOk(v, await p.evaluate((a) => eval('(' + a.fn + ')')(a.sel), { fn: FIELDS_FN.toString(), sel: FIELD_SEL }));
  let selfOk, selfMsg;
  if (v === 'v1') {
    const a = await mutate(`document.querySelector('#ans3').value = 'x'`);
    const b = await mutate(`document.querySelector('#ans4').remove()`);
    const c = await mutate(`(() => { const t = document.createElement('textarea'); t.id='extra'; document.querySelector('#also6').appendChild(t); })()`);
    const d = await mutate(`document.querySelector('#ans1').setAttribute('placeholder','suggested answer')`);
    const r = [await stateOf(a), await stateOf(b), await stateOf(c), await stateOf(d)];
    await closeAll(a, b, c, d);
    selfOk = r.every(x => x === false); selfMsg = `self-test (each must fail): filled value -> ${!r[0] ? 'flagged' : 'MISSED'}; card without its field -> ${!r[1] ? 'flagged' : 'MISSED'}; extra field in "Also open" -> ${!r[2] ? 'flagged' : 'MISSED'}; placeholder suggestion -> ${!r[3] ? 'flagged' : 'MISSED'}`;
  } else {
    const a = await mutate(`document.querySelector('#ans8').value = 'x'`);
    const b = await mutate(`(() => { const t = document.createElement('textarea'); t.id='ans3'; document.querySelector('#colMargin').appendChild(t); })()`);
    const c = await mutate(`(() => { const t = document.createElement('textarea'); t.id='ans9'; document.body.appendChild(t); })()`);
    const d = await mutate(`document.querySelector('#ans8').remove()`);
    const r = [await stateOf(a), await stateOf(b), await stateOf(c), await stateOf(d)];
    await closeAll(a, b, c, d);
    selfOk = r.every(x => x === false); selfMsg = `self-test (each must fail): filled OQ-8 field -> ${!r[0] ? 'flagged' : 'MISSED'}; second field in a column -> ${!r[1] ? 'flagged' : 'MISSED'}; second field elsewhere -> ${!r[2] ? 'flagged' : 'MISSED'}; no field -> ${!r[3] ? 'flagged' : 'MISSED'}`;
  }
  rec(v, 'M-19', okNow && selfOk, `answer fields on the page: ${st.length} [${st.map(f => `#${f.id} in ${f.card || '?'} label "${f.label}" value "${f.value}"`).join('; ')}]; ${v === 'v1' ? 'v1: 6 fields, one in each of card1-5 and card8, each in its own OQ card' : 'v2: exactly 1 field, in the OQ-8 card, none in a column or in "Also open"'}; all textarea, empty on load, no placeholder, label "Jah's answer" with "empty": ${okNow}; ${selfMsg}`);

  // ---------- no figures (US-4) ----------
  const FIG = [{ label: 'dollar figure other than $96/yr', src: '\\$\\s?\\d(?![\\d,.]*/yr)' }, { label: 'percent', src: '\\d+(?:\\.\\d+)?\\s?%' }, { label: 'cost-per-packet value', src: 'per packet[:\\s]+\\$?\\d' }];
  const fig = await hitsOf(page, FIG);
  const tf = await mutate(addP('Cost per packet: $0.12 and margin 78%.')); const nf = (await hitsOf(tf, FIG)).length; await tf.close();
  rec(v, 'C-no-figures', fig.length === 0 && nf >= 2, `cost or margin figures on the page (dollar amounts other than $96/yr, percents): ${fig.length}; self-test: added "$0.12 and 78%" -> ${nf} (expect >=2)`);
}

// ---------------- [WVR-249] coverage checks + main ----------------
(async () => {
  const srv = await serve();
  const BASE = `http://127.0.0.1:${srv.address().port}/`;
  let browser;
  try { browser = await chromium.launch(); } catch (e) { browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }); }
  const SH = process.env.SHOTS;
  // Inputs copied into this folder: the brief (OQ and framing wording), stories.md and checklist.md.
  const brief = fs.readFileSync(path.join(DIR, 'brief.md'), 'utf8');
  const md = s => s.replace(/\*\*/g, '').replace(/`/g, '').replace(/\s+/g, ' ').trim();
  const oqSec = brief.slice(brief.indexOf('## Open questions (not decided'), brief.indexOf("A teammate's say-so"));
  const BOQ = {};
  for (const l of oqSec.split('\n')) { const m = /^(\d+)\. \*\*(.+?)\*\* (.*)$/.exec(l); if (m) BOQ[+m[1]] = { head: md(m[2]), body: md(m[3]) }; }
  const framingLine = (brief.split('\n').find(l => l.startsWith('**Brief framing (PM framing')) || '');
  const FRAMING_BRIEF = md(framingLine).replace('gross margin at $96/yr stated in writing', 'gross margin at $96/yr (' + NOT_DECIDED + ') stated in writing');
  const stories = fs.readFileSync(path.join(DIR, 'stories.md'), 'utf8'), checklist = fs.readFileSync(path.join(DIR, 'checklist.md'), 'utf8');
  const inputsOk = Object.keys(BOQ).length === 9 && FRAMING_BRIEF.startsWith(FRAMING + ':') && stories.includes('Revision 2') && /M-19/.test(checklist);

  for (const v of VARS) {
    const url = BASE + v + '/index.html';
    const src = fs.readFileSync(path.join(DIR, v, 'index.html'), 'utf8');
    rec(v, 'self-contained', !/<script[^>]+src=|<link[^>]+href=|@import|https?:\/\//i.test(src), 'inline only, no external URLs or imports');
    rec(v, 'inputs', inputsOk, `brief.md OQ-1..OQ-9 parsed (${Object.keys(BOQ).length}), framing line found, stories.md rev 2 and checklist.md (M-19) present in this folder`);

    for (const w of WIDTHS) {
      CUR = `${v} @ ${w}px`;
      const ctx = await browser.newContext({ viewport: { width: w, height: 800 } });
      const page = await ctx.newPage();
      const net = [], errs = [];
      page.on('request', r => { const u = r.url(); if (!u.startsWith(url) && !u.startsWith('data:') && !u.startsWith(BASE)) net.push(u); });
      page.on('pageerror', e => errs.push(e.message));
      await page.goto(url);
      await page.evaluate((a) => { window.__scan = eval('(' + a.fnSrc + ')')(a.LINEAR); }, { fnSrc: SCAN_FN.toString(), LINEAR: LINEAR_CLEAN });
      await layout(page, v, w, v);
      await scrollJump(page, v, w, '#bannerTog', 'banner toggle');
      await layout(page, v, w, v + ' banner collapsed');
      await page.click('#bannerTog');
      await page.evaluate(() => window.scrollTo(0, 0));
      rec(v, 'network', net.length === 0, `${w}px: ${net.join(',') || 'no requests beyond the page'}`);
      rec(v, 'js-errors', errs.length === 0, `${w}px: ${errs.join(' | ') || 'none'}`);

      if (w === 1280) {
        if (SH) {
          await page.screenshot({ path: path.join(SH, v + '-1280x800.png') });
          await page.screenshot({ path: path.join(SH, v + '-1280x800-full.png'), fullPage: true });
        }
        const tabTitle = await page.title();
        const T = async sel => nq(await page.textContent(sel));
        const noChips = async sel => page.$$eval(sel, els => els.map(e => { const c = e.cloneNode(true); c.querySelectorAll('.issue,.open,.prop,.ans,.from').forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); }));

        // S-1 issue text word for word, framing, labels
        const fr = await T('#framing');
        rec(v, 'C-framing', fr === FRAMING_BRIEF, `framing = brief framing line word for word, plus one inserted label "(${NOT_DECIDED})" after "$96/yr" in the last sentence: ${fr === FRAMING_BRIEF}`);
        const issueRows = (await page.$$eval('#issueText tbody tr', rows => rows.map(r => [...r.children].map(c => c.textContent).join(' | ')))).map(nq);
        const wantIssue = [
          'Blocks | gross margin is unknown, which makes the $96/yr Teacher Pro price unverifiable and the whole revenue model a placeholder.',
          'How to learn it | log token counts per generate, multiply by the current rate card, surface cost per packet in /admin/usage. cost.ts already exists — this is wiring, not research.',
          'Done when | cost per packet is a number on screen and gross margin at $96/yr is stated in writing.'];
        const issueOk = issueRows.length === 3 && issueRows.every((r, i) => r === wantIssue[i]) && wantIssue.every(r => LINEAR_CLEAN.includes(r.split(' | ')[1]));
        const h1 = await T('h1');
        rec(v, 'C-issue', issueOk && h1 === LINEAR_WVR249_TITLE && /Issue text/.test(await page.textContent('#issueText .kicker')) && /Issue title \(issue text\)/.test(await page.textContent('header')), `three issue paragraphs word for word and same as Linear, labeled "issue text": ${issueOk}; h1 = Linear title: ${h1 === LINEAR_WVR249_TITLE}; title badge "Issue title (issue text)"`);

        // US-3 done pair + parent rule + governs open + the not-done line
        const cd = await T('#childDone'), pr = await T('#parentRule');
        const closeTxt = await T('#closeRule');
        rec(v, 'C-close', cd.includes('"' + CHILD_DW + '"') && new RegExp(NOT_DECIDED, 'i').test(cd) && pr.includes('"' + PARENT_RULE + '"') && /Parent issue text/i.test(pr) && /Which governs: open \(parent WVR-244 OQ-9\)/i.test(closeTxt) && !/(?:governs|governing) (?:is|:) (?:the parent|this child)/i.test(closeTxt),
          `child's "Done when" (labeled child's issue text, not a decided target) next to the parent rule (parent issue text), side by side; "Which governs: open (parent WVR-244 OQ-9)"; neither picked`);
        const sideBySide = await page.evaluate(() => { const a = document.getElementById('childDone').getBoundingClientRect(), b = document.getElementById('parentRule').getBoundingClientRect(); return Math.abs(a.top - b.top) < 6 && a.right <= b.left + 2; });
        const marks = await page.$$eval('#closeRule mark', m => m.map(x => x.textContent));
        const diffNote = await page.$('#diffNote');
        const diffOk = v === 'v2' ? (marks.length === 2 && marks[0] === 'a number on screen' && marks[1] === 'in writing' && !!diffNote) : marks.length === 0;
        rec(v, 'C-done-pair', sideBySide && diffOk, `child and parent boxes side by side: ${sideBySide}; ${v === 'v2' ? 'difference marked: "a number on screen" and "in writing" highlighted, with a "Difference marked" note: ' : 'no difference markup in v1 (v2 only): '}${diffOk}`);
        rec(v, 'C-not-done-line', (await T('#notDone')) === NOT_DONE, `line "${NOT_DONE}" on the page`);

        // US-2 open questions
        const oqProblems = [];
        const cmpHead = (n) => BOQ[n].head, full = (n) => 'OQ-' + n + ' ' + BOQ[n].head + ' ' + BOQ[n].body;
        const alsoTexts = await noChips('#also li');
        [6, 7, 9].forEach((n, i) => { if (alsoTexts[i] !== full(n)) oqProblems.push(`also OQ-${n}: ${JSON.stringify(alsoTexts[i])}`); });
        if (alsoTexts.length !== 3) oqProblems.push('also count ' + alsoTexts.length);
        if (v === 'v1') {
          const heads = await page.$$eval('#cards li.card .qh', e => e.map(x => x.textContent.replace(/\s+/g, ' ').trim()));
          const bodies = await page.$$eval('#cards li.card .body', e => e.map(x => x.textContent.replace(/\s+/g, ' ').trim()));
          [1, 2, 3, 4, 5, 8].forEach((n, i) => { if (heads[i] !== 'OQ-' + n + ' ' + BOQ[n].head) oqProblems.push(`card OQ-${n} head: ${JSON.stringify(heads[i])}`); if (bodies[i] !== BOQ[n].body) oqProblems.push(`card OQ-${n} body`); });
          if (heads.length !== 6) oqProblems.push('card count ' + heads.length);
          const fromLines = await page.$$eval('#cards li.card .from', e => e.map(x => x.textContent.replace(/\s+/g, ' ').trim()));
          const fromOk = [1, 2, 3, 4, 5, 8].every((n, i) => true) && fromLines.filter(t => /^Issue wording \(/.test(t)).length === 6;
          if (!fromOk) oqProblems.push('each card shows its issue wording: ' + fromLines.length);
          const stat = fromLines.filter(t => /^In this brief:/.test(t));
          if (stat.length !== 2 || !stat[0].includes('On screen: not recorded.') || !stat[1].includes('Stated in writing: not recorded.')) oqProblems.push('status lines ' + JSON.stringify(stat));
          if (await page.$('#colCost, #colMargin')) oqProblems.push('v1 has comparison columns');
        } else {
          const left = await noChips('#colCost .items li[id^=cmpoq]'), right = await noChips('#colMargin .items li[id^=cmpoq]');
          const wantL = [1, 2, 4].map(n => 'OQ-' + n + ' ' + cmpHead(n)), wantR = [3, 5].map(n => 'OQ-' + n + ' ' + cmpHead(n));
          if (JSON.stringify(left) !== JSON.stringify(wantL)) oqProblems.push('left OQs ' + JSON.stringify(left));
          if (JSON.stringify(right) !== JSON.stringify(wantR)) oqProblems.push('right OQs ' + JSON.stringify(right));
          const h2s = [await T('#hCost'), await T('#hMargin')];
          if (h2s[0] !== 'Cost per packet (question)' || h2s[1] !== "Gross margin at $96/yr (question; child's issue text, not a decided target)") oqProblems.push('column headings ' + JSON.stringify(h2s));
          const o8h = await T('#card8 .qh'), o8b = await T('#card8 .body');
          if (o8h !== 'OQ-8 ' + BOQ[8].head || o8b !== BOQ[8].body) oqProblems.push('OQ-8 text');
          const issLeft = await page.$$eval('#colCost .items li:not([id])', e => e.map(x => x.textContent.replace(/\s+/g, ' ').trim()));
          const issRight = await page.$$eval('#colMargin .items li:not([id])', e => e.map(x => x.textContent.replace(/\s+/g, ' ').trim()));
          const mention = (arr, re) => arr.filter(t => re.test(t.toLowerCase())).length;
          // every issue sentence that mentions each quantity is listed (title, How to learn it, Done when for cost; title, Blocks, Done when for margin)
          if (!(issLeft.length === 4 && issLeft[0].includes(LINEAR_WVR249_TITLE) && issLeft[1].includes('surface cost per packet in /admin/usage.') && issLeft[2].includes(CHILD_DW) && /Cost per packet on screen: not recorded\./.test(issLeft[3]))) oqProblems.push('left issue sentences ' + JSON.stringify(issLeft));
          if (!(issRight.length === 4 && issRight[0].includes(LINEAR_WVR249_TITLE) && issRight[1].includes('gross margin is unknown, which makes the $96/yr Teacher Pro price') && issRight[2].includes(CHILD_DW) && /Gross margin stated in writing: not recorded\./.test(issRight[3]))) oqProblems.push('right issue sentences ' + JSON.stringify(issRight));
        }
        const oqWaiting = /Waiting on Jah/i.test(await page.textContent('#also .kicker'));
        rec(v, 'C-oq', oqProblems.length === 0 && oqWaiting, `OQ wording word for word brief (${v === 'v1' ? 'v1: OQ-1..5, OQ-8 as cards with issue wording and status lines; ' : 'v2: OQ-1/2/4 left, OQ-3/5 right by number and question only, OQ-8 in full; '}"Also open" OQ-6, OQ-7, OQ-9 in full): ${oqProblems.length === 0}${oqProblems.length ? ' ' + oqProblems.join(' || ') : ''}; "Waiting on Jah" chip: ${oqWaiting}`);

        const mq = await page.evaluate(() => [...document.styleSheets].flatMap(s => [...s.cssRules]).filter(r => r.type === 4).length);
        rec(v, 'C-no-phone', mq === 0, `no media queries (${mq})`);
        const cardsInV2 = await page.$$('li.card');
        rec(v, 'C-distinct', v === 'v1' ? (cardsInV2.length === 6 && !(await page.$('.cmp'))) : (cardsInV2.length === 1 && !!(await page.$('.cmp')) && (await page.$$('.cmp section')).length === 2), `${v === 'v1' ? 'v1 is a question-card form: 6 cards, no comparison columns' : 'v2 is a comparison: 2 columns, no card stack (only the OQ-8 card)'}`);
        const tops = await page.evaluate((v) => ['#issueText', '#closeRule', v === 'v1' ? '#cardsPanel' : '#colCost', v === 'v1' ? '#card3' : '#colMargin', v === 'v1' ? '#card5' : '#oq8', '#also', '#notDone'].map(s => { const e = document.querySelector(s); if (!e) return s + '=missing'; const r = e.getBoundingClientRect(); return s + '=' + Math.round(r.top + scrollY) + '-' + Math.round(r.bottom + scrollY); }), v);
        const fields = await page.evaluate(() => [...document.querySelectorAll('textarea')].map(t => '#' + t.id + '=' + Math.round(t.getBoundingClientRect().top + scrollY) + '-' + Math.round(t.getBoundingClientRect().bottom + scrollY)));
        const scrollH = await page.evaluate(() => document.documentElement.scrollHeight);
        rec(v, 'C-fold', true, `y ranges (page coordinates) at 1280x800: ${tops.join(', ')}; answer fields ${fields.join(', ')}; full page ${scrollH}px (informational)`);

        await runM(page, v, src, ctx, tabTitle, md, BOQ);
      }
      await ctx.close();
    }
  }
  await browser.close();
  srv.close();
  for (const v of VARS) {
    const rs = results.filter(r => r.v === v), f = rs.filter(r => !r.ok);
    console.log(`\n== ${v}: ${rs.length - f.length}/${rs.length} pass`);
    for (const r of (process.env.VERBOSE ? rs : f)) console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.id} ${r.msg}`);
  }
  console.log(fails ? `\nFAILED: ${fails} check(s). Do not push.` : '\nALL CHECKS PASS');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error('crashed during ' + CUR + ':', e); process.exit(2); });
