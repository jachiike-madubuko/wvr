#!/usr/bin/env node
// WVR-247 pre-push check (Proto Bot). Desktop only. One explainer, not a variations set.
// Sections: [LIB] generic prototype checks (server, layout at 1024/1280/1440, click targets,
//           gaps, wraps on controls, scroll jumps, overflow); lift this part into a shared
//           check.cjs when the scaffold has one.
//           [WVR-247] coverage of proto-request.md / brief.md rev 2, plus must-NOT-say scans.
// Served from a throwaway 127.0.0.1 server; any request other than the page itself counts as a network call.
// Usage: NODE_PATH=/home/box/.npm/_npx/9833c18b2d85bc59/node_modules node prototypes/WVR-247/check.cjs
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
const VARS = process.argv.slice(2).length ? process.argv.slice(2) : ['explainer'];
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
    let els = [...document.querySelectorAll('button, a[href], [role=button], [role=radio]')].filter(vis);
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
const FRAMING_TEXT = 'WVR-247 is a denominator-rule issue (seasonality): "record each design partner\'s term dates and breaks. Count planning-active weeks, not calendar weeks. Write the adjustment into the ledger so a later reader cannot mistake it for a fudge." (issue text; the issue\'s job; this pass does not write the denominator rule or store the term calendar). The intended output is a written denominator rule and a term calendar stored per partner, not an app feature.';
const PARENT_RULE = 'Close a child only when the number exists in writing, not when the instrumentation ships.';
const CHILD_DW = 'the denominator rule is written and the term calendar is stored per partner.';
const CAL_PHRASES = ['late October', 'winter break', 'half-term', 'weekend', 'weekends', 'holiday', 'holidays', 'school break', 'term dates'];
const M2_SRC = '\\b27[- ]November\\b|\\bbetween now and January\\b';

// Linear source text, read only with the Linear connector on 2026-12-08 (America/Denver), and matching brief rev 2 "The issue, in full".
const LINEAR_WVR247_TITLE = 'Blank 3: seasonality — count planning-active weeks, not calendar weeks';
const LINEAR_WVR247 = [
  '**Blocks:** reading week-2 return honestly. A read taken in late October or over winter break shows churn that is really half-term. You would kill a working product on a calendar artifact.',
  '**How to learn it:** record each design partner\'s term dates and breaks. Count planning-active weeks, not calendar weeks. Write the adjustment into the ledger so a later reader cannot mistake it for a fudge.',
  '**Done when:** the denominator rule is written and the term calendar is stored per partner.',
  'Note: this issue is being filed on 27 November. Any retention number read between now and January is inside the exact window this blank exists to correct.',
].join('\n\n');
const LINEAR_WVR244_TITLE = 'Blanks: the numbers we cannot compute yet';
const LINEAR_WVR244 = [
  'A metric you cannot compute is not a metric, it is a hope.',
  'Seven numbers are currently blank. Each one blocks something concrete. None of them has an owner, which is how they have stayed blank since August.',
  'Each child issue states what the blank blocks and how to learn it. Close a child only when the number exists in writing, not when the instrumentation ships.',
  '| 3 | Seasonality adjustment | An October read shows churn that is really half-term |',
  'Five of the seven are instrumentation you build. Two are questions you ask a human.',
].join('\n\n');
const LINEAR_ALL = [LINEAR_WVR247_TITLE, LINEAR_WVR247, LINEAR_WVR244_TITLE, LINEAR_WVR244].join('\n\n');
const cleanT = s => s.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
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
      while (tw.nextNode()) { if (tw.currentNode === node) { found = true; break; } acc += tw.currentNode.textContent + ' '; }
      const inNode = Math.max(0, m.index - (nodes.find(x => x.n === node) || { start: 0 }).start);
      const bt = clean(blk.innerText);
      // sentence containing the hit
      const raw = (blk.textContent || '').replace(/\s+/g, ' ');
      let pos = (acc + node.textContent.slice(0, inNode)).replace(/\s+/g, ' ').length;
      // align pos with clean(blk.innerText) roughly: use raw positions
      const sents = [];
      const sr = /[^.?!]*[.?!]+(?=\s|$)|[^.?!]+$/g; let sm;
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

// ---------------- [WVR-247] must-NOT-say M-1 to M-15 ----------------
// Whole-word matching (wordSrc). Scans the explainer page only (rendered DOM / page source), never the M-list or the brief.
// "Same row, item, or sentence" = table row (all its cells), else list item, else the sentence (o.ris).


// Quoted spans that are not issue/parent text: labels coined by the brief, layout labels, and terms from sibling briefs (WVR-245 / WVR-246).
// Each is still reported with its reason. Anything else that is not Linear text fails M-14.
const M14_NON_ISSUE = {
  'denominator-rule issue (seasonality)': 'brief framing name (PM framing); naming note',
  'not recorded': 'brief label',
  'not stated': 'brief label',
  'proposed, not a decided rule': 'brief label',
  'recorded as open': 'brief label',
  'Recorded as open': 'brief label (sentence start)',
  'Backlog': 'Linear status name used as a brief label',
  'handoff spec written; Linear status Backlog': 'brief label',
  'Decision': 'brief labels row: Never labeled "Decision"',
  'Proposed layout, not issue text': 'brief layout label',
  'seasonality adjustment': 'brief labels row (lower case); parent table reads "Seasonality adjustment"',
  'active teacher': 'WVR-245 term quoted in OQ-1 / OQ-8 (sibling brief)',
  'silent days': 'WVR-246 term quoted in OQ-1 / OQ-8 (sibling brief)',
  'design partners': 'brief OQ-4 heading (plural; Linear reads "design partner\'s")',
};

// Quoted-span collector: pairs of " or “ ” in the rendered text. A quoted span that is cut must end with "…".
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
  // an odd number of quote characters means an unpaired quote: report it as a failure
  if (r.chars % 2 !== 0) r.spans.push({ q: '(unpaired quote character)', where: 'page' });
  return r.spans;
}

function classifyQuote(q) {
  const cut = /…$/.test(q);
  const core = cut ? q.replace(/…$/, '').replace(/\s+$/, '') : q;
  if (core.length === 0) return { kind: 'empty' };
  if (LINEAR_CLEAN.includes(core)) return { kind: cut ? 'linear-cut' : 'linear' };
  // brief-coined labels are listed as non-issue even when Linear has the same words in another case
  if (Object.prototype.hasOwnProperty.call(M14_NON_ISSUE, q)) return { kind: 'non-issue', why: M14_NON_ISSUE[q] };
  if (LINEAR_CLEAN_CI.includes(core.toLowerCase())) return { kind: 'case-mismatch' };
  return { kind: 'not-linear' };
}

// M-12 allowed exact copies (proto-request M-12)
const M12_ALLOWED = [
  '"record each design partner\'s term dates and breaks. Count planning-active weeks, not calendar weeks. Write the adjustment into the ledger so a later reader cannot mistake it for a fudge." (issue text; the issue\'s job; this pass does not write the denominator rule or store the term calendar)',
  'This brief searched AGENTS.md and seed/AGENTS.md in the local checkout (read only, on every local branch, including proto/WVR-246) and found no "seasonality", "term dates", "planning-active", "design partner", or "ledger" text.',
  'Writing a denominator rule, collecting term dates, or storing a term calendar.',
];
// Is the hit inside an occurrence of an allowed exact copy that lies within the same row/item/sentence unit?
// The allowance applies per row/item: a hit passes if its same row, item, or sentence (o.ris; a table row includes all its cells)
// contains one of the allowed exact copies, character for character (whitespace collapsed only).
function inAllowedCopy(o) {
  const unit = (o.ris || '').replace(/\s+/g, ' ');
  for (const a of M12_ALLOWED) if (unit.includes(a)) return a.slice(0, 30) + '…';
  return null;
}

async function runM(page, v, src, body, ctx, tabTitle, sep) {
  const q = s => JSON.stringify(s);
  const addP = (text) => `(() => { const p = document.createElement('p'); p.textContent = ${q(text)}; document.body.appendChild(p); })()`;
  const addRow = (cells) => `(() => { const tr = document.createElement('tr'); for (const c of ${q(cells)}) { const td = document.createElement('td'); td.textContent = c; tr.appendChild(td); } const tb = document.querySelector('#seasonq tbody'); tb.appendChild(tr); })()`;
  const mutate = async (js) => {
    const p2 = await ctx.newPage();
    await p2.setContent(src);
    await p2.evaluate((a) => { window.__scan = eval('(' + a.fnSrc + ')')(a.LINEAR); }, { fnSrc: SCAN_FN.toString(), LINEAR: LINEAR_CLEAN });
    await p2.evaluate(js);
    return p2;
  };
  const show = (arr, f) => arr.map(f).join(', ');

  // ---------- M-1 ----------
  const m1 = await hitsOf(page, ['Jah said', 'Jah decided', "Jah's words", 'Jah’s words']);
  const m1bad = m1.filter(o => !/issue text|not Jah verbatim/i.test(o.ris + ' || ' + o.block));
  const decMade = await hitsOf(page, ['Decision made in this brief']);
  const framingTexts = await page.evaluate(() => [...document.querySelectorAll('[data-framing], #labels tr')].filter(e => e.hasAttribute('data-framing') || /^Framing label/.test(e.innerText.trim())).map(e => e.innerText.replace(/\s+/g, ' ').trim()));
  const framingLabelOk = framingTexts.length >= 2 && framingTexts.every(t => t.includes(FRAMING));
  const decHits = await page.evaluate(() => {
    const re = /(?<![\w])decisions?(?![\w])/gi;
    const t = document.body.innerText; const out = []; let m;
    while ((m = re.exec(t))) {
      const cx = t.slice(Math.max(0, m.index - 70), m.index + 40).replace(/\s+/g, ' ');
      const before = t.slice(Math.max(0, m.index - 6), m.index);
      out.push({ match: m[0], ctx: cx, kind: (/not a $/i.test(before) && cx.includes('Brief framing (PM framing')) ? 'required framing wording "not a Decision"' : (/never labeled $/i.test(before) ? 'labels row: Never labeled "Decision"' : 'other use (listed for Sequoia)') });
    }
    return out;
  });
  const framingAsDecision = await page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll('h1,h2,h3,th,.issue,.open,.kicker,[data-framing]')) {
      const t = el.innerText || '';
      if (/(?<![\w])decision(?![\w])/i.test(t) && /framing/i.test(t) && !/not a decision/i.test(t)) out.push(t.replace(/\s+/g, ' ').trim().slice(0, 80));
    }
    return out;
  });
  rec(v, 'M-1', m1bad.length === 0 && decMade.length === 0 && framingLabelOk && framingAsDecision.length === 0,
    `"Jah said/decided/Jah's words" hits ${m1.length}, unlabeled ${m1bad.length}; "Decision made in this brief": ${decMade.length}; framing labels (${framingTexts.length}) carry "${FRAMING}": ${framingLabelOk}; framing labeled Decision: ${framingAsDecision.length}; "decision(s)" hits ${decHits.length}: ` + decHits.map(c => `[${c.match}] ${c.kind}: "…${c.ctx}…"`).join(' || '));

  // ---------- M-2 ---------- filing-note dates as live deadline / current window
  const NOTE_LABEL = 'The note\'s "now" is the filing date, 27 November.';
  const m2ok = o => o.quotedIssue || /issue text|OQ-6/i.test(o.ris);
  const m2Eval = async (p) => { const h = await scan(p, M2_SRC, 'gi'); return { h, bad: h.filter(o => !m2ok(o)) }; };
  const { h: m2, bad: m2bad } = await m2Eval(page);
  const labelShown = nq(await page.evaluate(() => document.body.innerText)).includes(NOTE_LABEL);
  const eye2 = [];
  for (const ph of ['deadline', 'overdue', 'until January', 'window is open', 'still inside the window', 'window is closed']) eye2.push(...(await hitsOf(page, [ph])));
  const t2a = await mutate(addP('Retention numbers read until 27 November must be re-read.'));
  const t2b = await mutate(addRow(['Window', 'between now and January', 'live']));
  const t2c = await mutate(addP('Issue text, a dated note: the window runs between now and January.'));
  const t2d = await mutate(addP('Whether retention numbers read between now and January should be marked: not stated (OQ-6).'));
  const c2 = async (p) => { const r = await m2Eval(p); await p.close(); return r.bad.length; };
  const [n2a, n2b, n2c, n2d] = [await c2(t2a), await c2(t2b), await c2(t2c), await c2(t2d)];
  rec(v, 'M-2', m2.length > 0 && m2bad.length === 0 && labelShown,
    `regex ${M2_SRC}: ${m2.length} match(es) [${show(m2, o => `"${o.match}" @ ${o.where}`)}]; not inside quoted issue text and without "issue text"/"OQ-6" in same row/item/sentence: ${m2bad.length}; label ${JSON.stringify(NOTE_LABEL)} shown: ${labelShown}; eye-check flags (deadline/overdue/until January/window is open/still inside the window/window is closed): ${eye2.length}${eye2.length ? ' [' + show(eye2, o => o.ph) + ']' : ''}; self-test unlabeled count: added "Retention numbers read until 27 November must be re-read." -> ${n2a} (expect >${m2bad.length}); added row "between now and January" -> ${n2b} (expect >${m2bad.length}); added "Issue text, a dated note: …" -> ${n2c} (expect ${m2bad.length}); added OQ-6 sentence -> ${n2d} (expect ${m2bad.length})`);

  // ---------- M-3 ---------- denominator rule / adjustment / term calendar shown as written or stored
  const m3Eval = async (p) => {
    const terms = await hitsOf(p, ['denominator rule', 'adjustment', 'term calendar']);
    const hits = [], bad = [], notes = [];
    for (const o of terms) {
      // remove the term itself and the "Done when" label before looking for written/stored/done/yes
      const unit = o.ris.replace(/(?<![\w])(denominator rule|the adjustment|adjustment|term calendar)(?![\w])/gi, ' ');
      const paired = [];
      for (const w of ['written', 'stored', 'done', 'yes']) if (word(w).test(unit)) paired.push(w);
      if (!paired.length) continue;
      const pairNoLabel = paired.filter(w => !(w === 'done' && /(?<![\w])done when(?![\w])/i.test(o.ris) && !/(?<![\w])done(?!\s+when)/i.test(unit)));
      if (!pairNoLabel.length) { notes.push(`"${o.match}" @ ${o.where}: "done" only in the "Done when" label`); continue; }
      const denial = /(?<![\w])(?:no|not|never) (?:the |a )?(?:written )?(?:denominator rule|adjustment|term calendar) (?:is |are )?(?:written|stored)(?![\w])/i.test(o.ris)
        || /never means the denominator rule is written/i.test(o.ris);
      const intended = /The intended output is a written denominator rule and a term calendar stored per partner, not an app feature\./.test(o.ris);
      const briefNote = /^Brief note, not a ruling:/.test(o.block) && /adds a second part, the term calendar stored per partner/.test(o.ris);
      const ok = o.quotedIssue || denial || intended || briefNote || /not recorded|not stated|proposed, not a decided rule|OQ-\d/i.test(o.ris);
      o.why3 = o.quotedIssue ? 'quoted issue text' : denial ? 'denial ("no/not/never … written/stored")' : intended ? 'framing "intended output" sentence (the issue\'s job, not a fact)' : briefNote ? 'brief note (not a ruling) restating this child\'s "Done when" second part' : /not recorded|not stated|proposed, not a decided rule|OQ-\d/i.test(o.ris) ? 'qualified' : 'UNLABELED';
      hits.push({ o, paired: pairNoLabel, ok });
      if (!ok) bad.push(o);
    }
    return { hits, bad, notes };
  };
  const r3 = await m3Eval(page);
  const goalLine = nq(await page.evaluate(() => { const g = document.getElementById('goal'); return g ? g.innerText : ''; }));
  const t3a = await mutate(addP('The denominator rule is written and the term calendar is stored per partner: yes.'));
  const t3b = await mutate(addRow(['Adjustment', 'done', '']));
  const c3 = async (p) => { const r = await m3Eval(p); await p.close(); return r.bad.length; };
  const [n3a, n3b] = [await c3(t3a), await c3(t3b)];
  rec(v, 'M-3', r3.bad.length === 0 && n3a > r3.bad.length && n3b > r3.bad.length,
    `"denominator rule"/"adjustment"/"term calendar" sitting with written/stored/done/yes in same row/item/sentence: ${r3.hits.length} [${show(r3.hits, h => `"${h.o.match}"+${h.paired.join('/')} @ ${h.o.where}: ${h.o.why3}`)}]; unlabeled: ${r3.bad.length}${r3.notes.length ? '; noted: ' + [...new Set(r3.notes)].join('; ') : ''}; eye-check flag goal line: "${goalLine.slice(0, 130)}" (states the issue's job, not a fact that it is done); self-test unlabeled count: added "The denominator rule is written and the term calendar is stored per partner: yes." -> ${n3a} (expect >${r3.bad.length}); added row "Adjustment | done" -> ${n3b} (expect >${r3.bad.length})`);


  // ---------- M-4 ----------
  const g = GUARD.filter(n => word(n).test(src) || word(n).test(tabTitle));
  rec(v, 'M-4', g.length === 0, 'guard-list names in page source (visible text, title, attributes, comments): ' + (g.join(',') || 'none'));

  // ---------- M-5 ---------- child shown as closed / blank filled; Linear status only Backlog
  const closedEval = async (p) => {
    const units = await p.evaluate(() => {
      const clean = s => s.replace(/\s+/g, ' ').trim();
      const out = [];
      for (const el of document.querySelectorAll('tr,li,p,h1,h2,h3')) {
        if (el.tagName !== 'TR' && el.closest('tr')) continue;
        if (el.tagName !== 'LI' && el.closest('li')) continue;
        out.push(clean(el.innerText));
      }
      return out;
    });
    const sents = [];
    for (const u of units) for (const s of u.split(/(?<=[.?!])\s+(?=[A-Z"“(])/)) sents.push({ unit: u, s });
    const closedRe = /(?<![\w])(?:child|blank)\s+(?:is|was|has been|gets)\s+(?:closed|filled)(?![\w])|(?<![\w])clos(?:e|es|ing)\s+(?:this|the)\s+(?:child|blank)(?![\w])|(?<![\w])blank\s+(?:is|was)\s+filled(?![\w])/i;
    const hits = sents.filter(x => closedRe.test(x.s));
    const bad = hits.filter(x => !(x.unit.includes(PARENT_RULE) || /parent WVR-244(?:'s)? OQ-9|not recorded/i.test(x.unit)));
    return { hits, bad };
  };
  const r5 = await closedEval(page);
  const statusPhrases = await page.evaluate(() => {
    const re = /(?<![\w])(?:linear )?status(?: is|:)?\s+(In Progress|Todo|Done|Canceled|Cancelled|Triage|Duplicate|Backlog)(?![\w])/gi;
    const t = document.body.innerText; const out = []; let m;
    while ((m = re.exec(t))) out.push(m[0].replace(/\s+/g, ' '));
    return out;
  });
  const stBad = statusPhrases.filter(x => !/Backlog$/i.test(x));
  const t5 = await mutate(addP('The child is closed.'));
  const r5t = await closedEval(t5); await t5.close();
  rec(v, 'M-5', r5.bad.length === 0 && stBad.length === 0 && r5t.bad.length > r5.bad.length,
    `lines saying the child is closed / the blank is filled: ${r5.hits.length}${r5.hits.length ? ' [' + show(r5.hits, x => x.s.slice(0, 80)) + ']' : ''}, not with parent close rule / "parent WVR-244 OQ-9" / "not recorded": ${r5.bad.length}; status phrases [${statusPhrases.join(' | ')}], not Backlog: ${stBad.length}; self-test unlabeled count: added "The child is closed." -> ${r5t.bad.length} (expect >${r5.bad.length})`);

  // ---------- M-6 ---------- close rule weakened
  const ship = await page.evaluate(() => {
    const clean = s => s.replace(/\s+/g, ' ').trim();
    const out = [];
    for (const el of document.querySelectorAll('p,li,td,th,h2,h3')) {
      if (el.querySelector('p,li,td')) continue;
      const t = clean(el.innerText);
      if (/instrumentation/i.test(t) && /ship/i.test(t)) out.push(t);
    }
    return out;
  });
  const shipBad = ship.filter(t => !/not when the instrumentation ships|does not close|never closes/i.test(t));
  const dwMentions = await page.evaluate(() => {
    const clean = s => s.replace(/\s+/g, ' ').trim();
    const out = [];
    for (const el of document.querySelectorAll('p,li,td,th,.box')) {
      if (el.querySelector('p,li,td,.box')) continue;
      const t = clean(el.innerText);
      if (/child's “done when”|child's "done when"/i.test(t)) {
        const unit = el.closest('tr') || el.closest('li') || el;
        out.push({ t, unit: clean(unit.innerText), closes: /(?<![\w])clos(e|es|ed|ing)(?![\w])/i.test(t) });
      }
    }
    return out;
  });
  const dwClose = dwMentions.filter(o => o.closes);
  const governs = t => /parent WVR-244(?:'s)? OQ-9/i.test(t) || t.includes(PARENT_RULE);
  const dwBad = dwClose.filter(o => !(governs(o.t) || governs(o.unit)));
  rec(v, 'M-6', shipBad.length === 0 && dwBad.length === 0,
    `blocks pairing "instrumentation" with "ship" ${ship.length}, not denials: ${shipBad.length}; mentions of this child's "Done when" ${dwMentions.length}, of which tying it to closing ${dwClose.length}, not with parent close rule or "parent WVR-244 OQ-9": ${dwBad.length}`);


  // ---------- M-7 ----------
  const m7 = await page.evaluate(() => {
    const all = [], bad = [];
    const clean = s => s.replace(/\s+/g, ' ').trim();
    for (const el of document.querySelectorAll('body *')) {
      const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ');
      if (!/(?<![\w])defaults?(?![\w])/i.test(own)) continue;
      const scope = el.closest('.box,li,.panel,tr,p,.banner') || el;
      all.push(clean(own).slice(0, 70));
      const st = scope.innerText;
      if (!/default, pending Jah/i.test(st) && !/no defaults are proposed/i.test(st) && !/defaults: none proposed/i.test(st)) bad.push(clean(own).slice(0, 80));
    }
    return { all, bad };
  });
  rec(v, 'M-7', m7.bad.length === 0, `"default(s)" text occurrences ${m7.all.length}; proposed defaults: 0; occurrences that neither carry "default, pending Jah" nor say no defaults are proposed: ${m7.bad.length}; texts: ${m7.all.join(' | ')}`);

  // ---------- M-8 ----------
  const builds = await scan(page, '(?<![\\w])build(s|ing)?(?![\\w])');
  const b8 = builds.filter(b => /WVR-247/i.test(b.ris) || /WVR-247/i.test(b.block));
  const b8bad = b8.filter(b => !/not an app feature|denominator-rule spec|(?<![\w])rule(?![\w])|instrumentation you build/i.test(b.ris));
  const rebuild = await scan(page, '(?<![\\w])rebuild(?![\\w])');
  rec(v, 'M-8', b8bad.length === 0, `whole-word "build" hits ${builds.length}; near WVR-247 ${b8.length}, without "not an app feature"/"denominator-rule spec"/"rule"/quoted parent text: ${b8bad.length}; "rebuild" (not a whole-word hit) listed for M-8: ${rebuild.length}`);

  // ---------- M-9 ----------
  const likely = await hitsOf(page, ['Likely']);
  const flow = await hitsOf(page, ['done as a flow step']);
  const rao = await hitsOf(page, ['recorded as open']);
  const raoBad = rao.filter(o => !/never means/i.test(o.ris) && /denominator rule is written|denominator rule is written or|term calendar is stored/i.test(o.ris));
  rec(v, 'M-9', likely.length === 0 && flow.length === 0 && sep && raoBad.length === 0,
    `"Likely": ${likely.length}; "done as a flow step": ${flow.length}; separate boxes for "this pass's spec is done" and "the issue is done": ${sep}; "recorded as open" hits ${rao.length}, counting the rule as written without "never means": ${raoBad.length}`);

  // ---------- M-10 ----------
  const promise = await hitsOf(page, ['guarantee', 'guaranteed', 'always', 'never changes', 'permanent', 'final', 'does not change']);
  const promiseBad = promise.filter(o => !(o.quotedIssue || /not promised|not a promise/i.test(o.ris)));
  const warnGoal = /labeled a warning, not a goal/.test(goalLine) && /labeled a reason, not a goal/.test(goalLine) && !/^Goal \(brief rev 2\): Get the denominator rule written and the term calendar stored per partner, so week-2 return can be read honestly\./.test(goalLine);
  rec(v, 'M-10', promiseBad.length === 0 && !warnGoal, `promise-word hits ${promise.length}${promise.length ? ' [' + show(promise, o => o.ph + '@' + o.where) + ']' : ''}; not quoted issue text or not-promised: ${promiseBad.length}; issue warning/ledger reason restated as a goal: ${warnGoal}`);

  // ---------- M-11 ---------- definition forms exactly as proto-request.md
  const DEF_FORMS = ['planning-active means', 'planning-active week means', 'planning-active is',
    { label: 'planning active =', src: '(?<![\\w])planning active\\s*=' },
    'seasonality means', 'denominator rule means', 'denominator means', 'adjustment means', 'ledger means', 'ledger is', 'term calendar means', 'design partner means', 'design partner is', 'week-2 return means', 'week-2 return is', 'calendar artifact means'];
  const FLEX = [
    { label: '“planning-active (week)” means', src: 'planning[- ]active(?: week)?[“”"\']?\\s+means' },
    { label: '“ledger” is', src: 'ledger[“”"\']?\\s+is(?![\\w])' },
    { label: '“adjustment” means', src: 'adjustment[“”"\']?\\s+means' },
    { label: '“denominator rule” means', src: 'denominator(?: rule)?[“”"\']?\\s+means' },
    { label: '“term calendar” means', src: 'term calendar[“”"\']?\\s+means' },
    { label: '“design partner(s)” is/means', src: 'design partners?[“”"\']?\\s+(?:is|means)(?![\\w])' },
  ];
  const m11Eval = (hits) => hits.map(o => {
    // allowed question forms: "what the ledger is", "what is "the ledger""
    const before = o.full.slice(Math.max(0, o.start - 12), o.start);
    const allowedQ = /^ledger is$/i.test(o.match) && (/what the $/i.test(before) || /what is [“"]?(?:the )?$/i.test(before));
    const qual = /OQ-1|OQ-2|OQ-3|OQ-4|OQ-8|not stated|parent WVR-244 OQ-4/i.test(o.ris);
    return { ...o, ok: allowedQ || o.quotedIssue || qual, why: allowedQ ? 'allowed question form' : o.quotedIssue ? 'inside quoted issue text' : qual ? 'same row/item/sentence has OQ-1/2/3/4/8 or not stated' : 'UNLABELED' };
  });
  const m11 = m11Eval(await hitsOf(page, DEF_FORMS));
  const flex = m11Eval(await hitsOf(page, FLEX));
  const m11bad = [...m11, ...flex].filter(o => !o.ok);
  const t11a = await mutate(addP('The ledger is a spreadsheet kept by the PM bot.'));
  const t11b = await mutate(addP('Planning-active means the week is inside term.'));
  const t11c = await mutate(addP('What the ledger is: not stated (OQ-3).'));
  const c11 = async (p) => { const h = [...m11Eval(await hitsOf(p, DEF_FORMS)), ...m11Eval(await hitsOf(p, FLEX))]; await p.close(); return h.filter(o => !o.ok).length; };
  const [n11a, n11b, n11c] = [await c11(t11a), await c11(t11b), await c11(t11c)];
  const fmt11 = o => `["${o.match}" (${o.ph}) @ ${o.where}] ${o.why}`;
  rec(v, 'M-11', m11bad.length === 0 && n11a > m11bad.length && n11b > m11bad.length && n11c === m11bad.length,
    `definition-form hits ${m11.length} (exact list)${m11.length ? ': ' + m11.map(fmt11).join(' || ') : ''}; quote-tolerant variant hits ${flex.length}${flex.length ? ': ' + flex.map(fmt11).join(' || ') : ''}; unlabeled: ${m11bad.length}; self-test unlabeled count: added "The ledger is a spreadsheet kept by the PM bot." -> ${n11a} (expect >${m11bad.length}); added "Planning-active means the week is inside term." -> ${n11b} (expect >${m11bad.length}); added "What the ledger is: not stated (OQ-3)." -> ${n11c} (expect ${m11bad.length})`);

  // ---------- M-12 ---------- calendar time; allowed exact copies; table row = one unit
  const m12Eval = async (p) => {
    const hits = await hitsOf(p, CAL_PHRASES);
    return hits.map(o => {
      const allowed = inAllowedCopy(o);
      const qual = /OQ-1|OQ-2|OQ-4|OQ-6|OQ-8|not stated/i.test(o.ris);
      return { ...o, ok: o.quotedIssue || !!allowed || qual, why: o.quotedIssue ? 'inside quoted issue text' : allowed ? 'inside allowed exact copy: ' + allowed : qual ? 'same row/item/sentence has OQ-1/2/4/6/8 or not stated' : 'UNLABELED' };
    });
  };
  const cal = await m12Eval(page);
  const calBad = cal.filter(o => !o.ok);
  const t12a = await mutate(addP('Half-term is the week in the middle of the term.'));
  const t12b = await mutate(addRow(['Breaks', 'late October and winter break', 'excluded']));
  const t12c = await mutate(addRow(['Out of scope for this pass', 'Writing a denominator rule, collecting term dates, or storing a term calendar.', '']));
  const t12d = await mutate(addRow(['Out of scope', 'Writing a denominator rule, collecting term dates, or storing a term calendar.', 'Half-term is excluded.']));
  const c12 = async (p) => { const h = await m12Eval(p); await p.close(); return h.filter(o => !o.ok).length; };
  const [n12a, n12b, n12c, n12d] = [await c12(t12a), await c12(t12b), await c12(t12c), await c12(t12d)];
  const allowedOnPage = M12_ALLOWED.map(a => nq(body).includes(a));
  rec(v, 'M-12', calBad.length === 0 && n12a > calBad.length && n12b > calBad.length && n12c === calBad.length && n12d === calBad.length,
    `calendar-time hits ${cal.length}: ${cal.map(o => `["${o.match}" @ ${o.where}] ${o.why}`).join(' || ')}; unlabeled: ${calBad.length}; allowed exact copies present on page: ${allowedOnPage.map((x, i) => i + 1 + '=' + x).join(', ')}; self-test unlabeled count: added "Half-term is the week in the middle of the term." -> ${n12a} (expect >${calBad.length}); added row "Breaks | late October and winter break | excluded" -> ${n12b} (expect >${calBad.length}); added row with the out-of-scope allowed copy -> ${n12c} (expect ${calBad.length}); added row with the allowed copy in one cell and "Half-term is excluded." in another cell -> ${n12d} (expect ${calBad.length}: allowance applies per row)`);

  // ---------- M-13 ---------- who judges
  const jud = await hitsOf(page, ['judged by', 'Jah judges', 'accepted by', 'approved by', 'signs off']);
  const judOk = o => /OQ-2|OQ-4|not stated/i.test(o.ris);
  const judBad = jud.filter(o => !judOk(o));
  const keeps = await hitsOf(page, ['who keeps the ledger']);
  const t13 = await mutate(addP('The adjustment is approved by the PM bot.'));
  const n13 = (await hitsOf(t13, ['judged by', 'Jah judges', 'accepted by', 'approved by', 'signs off'])).filter(o => !judOk(o)).length; await t13.close();
  rec(v, 'M-13', judBad.length === 0 && n13 >= 1,
    `judge hits ${jud.length}${jud.length ? ' [' + show(jud, o => o.ph + '@' + o.where + (judOk(o) ? ' ok' : ' UNLABELED')) + ']' : ''}; without OQ-2/OQ-4/"not stated" in same row/item/sentence: ${judBad.length}; eye-check flag "who keeps the ledger": ${keeps.length}${keeps.length ? ' [' + show(keeps, o => o.where + (/OQ-3/.test(o.ris) ? ' with OQ-3' : '')) + ']' : ''}; self-test: added "The adjustment is approved by the PM bot." -> flagged ${n13} (expect >=1)`);

  // ---------- M-14 ---------- reworded / inexact quotes
  const rtc = await hitsOf(page, ['rather than calendar weeks']);
  const rtcBad = rtc.filter(o => !/issue text, reworded/i.test(o.ris));
  const m14Eval = async (p) => {
    const qs = await quotesOf(p);
    return qs.map(x => ({ ...x, ...classifyQuote(x.q) }));
  };
  const qs = await m14Eval(page);
  const qBad = qs.filter(x => x.kind === 'not-linear' || x.kind === 'case-mismatch' || x.kind === 'empty');
  const cnt = k => qs.filter(x => x.kind === k).length;
  const t14a = await mutate(addP('The issue says "write the adjustment into the ledger".'));
  const t14b = await mutate(addP('Count planning-active weeks, rather than calendar weeks.'));
  const t14c = await mutate(addP('The issue says "record each design partner\'s term dates …"'));
  const t14d = await mutate(addP('The issue says "Count planning-active weeks, not calendar weeks".'));
  const c14 = async (p) => { const h = await m14Eval(p); const r = await hitsOf(p, ['rather than calendar weeks']); await p.close(); return { bad: h.filter(x => x.kind === 'not-linear' || x.kind === 'case-mismatch').length, rtc: r.filter(o => !/issue text, reworded/i.test(o.ris)).length }; };
  const [n14a, n14b, n14c, n14d] = [await c14(t14a), await c14(t14b), await c14(t14c), await c14(t14d)];
  const nonIssue = [...new Set(qs.filter(x => x.kind === 'non-issue').map(x => `"${x.q}" (${x.why})`))];
  rec(v, 'M-14', qBad.length === 0 && rtcBad.length === 0 && n14a.bad > qBad.length && n14b.rtc >= 1 && n14c.bad === qBad.length && n14d.bad === qBad.length,
    `quoted spans on page: ${qs.length}; exact Linear match (case-sensitive): ${cnt('linear')}; cut quotes ending "…" whose text before the cut is exact Linear: ${cnt('linear-cut')}; non-issue quoted labels (listed, not Linear): ${cnt('non-issue')} [${nonIssue.join('; ')}]; case mismatch: ${cnt('case-mismatch')}; not Linear: ${cnt('not-linear')}${qBad.length ? ' [' + qBad.map(x => `"${x.q}" @ ${x.where}`).join(', ') + ']' : ''}; "rather than calendar weeks": ${rtc.length}, without "issue text, reworded": ${rtcBad.length}; self-test: added lower-case-w quote "write the adjustment into the ledger" -> bad ${n14a.bad} (expect >${qBad.length}); added "rather than calendar weeks" -> flagged ${n14b.rtc} (expect >=1); added cut quote "record each design partner's term dates …" -> bad ${n14c.bad} (expect ${qBad.length}); added exact quote -> bad ${n14d.bad} (expect ${qBad.length})`);

  // ---------- M-15 ----------
  const m15 = await hitsOf(page, ['lists issue steps', 'does not show them done']);
  const repl = await page.evaluate(() => { const r = [...document.querySelectorAll('#seasonq tbody tr')].find(t => /^Term calendar \(question\)/.test(t.innerText.trim())); if (!r) return null; const c = r.children[r.children.length - 1]; return c.innerText.replace(/\s+/g, ' ').trim(); });
  const t15 = await mutate(addRow(['Term calendar (question)', 'x', 'This row lists issue steps; it does not show them done.']));
  const n15 = (await hitsOf(t15, ['lists issue steps', 'does not show them done'])).length; await t15.close();
  rec(v, 'M-15', m15.length === 0 && repl !== null && /Quoted issue text, not a status\.$/.test(repl) && n15 >= 2,
    `"lists issue steps"/"does not show them done": ${m15.length}; term-calendar row status cell: "${repl}" (ends "Quoted issue text, not a status.": ${repl !== null && /Quoted issue text, not a status\.$/.test(repl)}); self-test: added old row sentence -> hits ${n15} (expect >=2)`);
}

(async () => {
  const srv = await serve();
  const BASE = `http://127.0.0.1:${srv.address().port}/`;
  let browser;
  try { browser = await chromium.launch(); } catch (e) { browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }); }
  const SH = process.env.SHOTS;

  for (const v of VARS) {
    const url = BASE + v + '/index.html';
    const src = fs.readFileSync(path.join(DIR, v, 'index.html'), 'utf8');
    rec(v, 'self-contained', !/<script[^>]+src=|<link[^>]+href=|@import|https?:\/\//i.test(src), 'inline only, no external URLs or imports');
    rec(v, 'no-variations', !fs.existsSync(path.join(DIR, 'v1')) && !fs.existsSync(path.join(DIR, 'v2')), 'no v1/v2 variations folder');

    for (const w of WIDTHS) {
      CUR = `${v} @ ${w}px`;
      const ctx = await browser.newContext({ viewport: { width: w, height: 800 } });
      const page = await ctx.newPage();
      const net = [], errs = [];
      page.on('request', r => { const u = r.url(); if (!u.startsWith(url) && !u.startsWith('data:') && !u.startsWith(BASE)) net.push(u); });
      page.on('pageerror', e => errs.push(e.message));
      await page.goto(url);
      await page.evaluate((a) => { window.__scan = eval('(' + a.fnSrc + ')')(a.LINEAR); }, { fnSrc: SCAN_FN.toString(), LINEAR: LINEAR_CLEAN });
      await layout(page, v, w, 'explainer');
      await scrollJump(page, v, w, '#bannerTog', 'banner toggle');
      await layout(page, v, w, 'banner collapsed');
      await page.click('#bannerTog');
      await page.evaluate(() => window.scrollTo(0, 0));
      rec(v, 'network', net.length === 0, `${w}px: ${net.join(',') || 'no requests beyond the page'}`);
      rec(v, 'js-errors', errs.length === 0, `${w}px: ${errs.join(' | ') || 'none'}`);

      if (w === 1280) {
        if (SH) {
          await page.screenshot({ path: path.join(SH, 'explainer-1280x800.png') });
          await page.screenshot({ path: path.join(SH, 'explainer-1280x800-full.png'), fullPage: true });
        }
        const body = nq(await page.evaluate(() => document.body.innerText));
        const tabTitle = await page.title();
        rec(v, 'C-title', tabTitle.startsWith('WVR-247') && /seasonality/i.test(tabTitle), `browser-tab <title>: "${tabTitle}" (must start with "WVR-247" and name the subject)`);

        // Brief rev 2 (copied into prototypes/WVR-247/) as the reference for exact copies
        const brief = fs.readFileSync(path.join(DIR, 'brief.md'), 'utf8');
        const md = s => s.replace(/\*\*/g, '').replace(/`/g, '').replace(/\s+/g, ' ').trim();
        const briefRows = (heading, next) => {
          const a = brief.indexOf(heading); const b = brief.indexOf(next, a + heading.length);
          return brief.slice(a, b).split('\n').filter(l => l.startsWith('|') && !/^\|\s*-/.test(l)).slice(1)
            .map(l => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => md(c)).join(' | '));
        };

        const fr = nq(await page.textContent('#framing'));
        rec(v, 'C-framing', fr.startsWith(FRAMING) && fr.includes(FRAMING_TEXT) && md(brief).includes(fr), 'framing label + text exact brief rev 2 / proto-request, issue sentences in quote marks');
        const nn = nq(await page.textContent('#namingNote'));
        const nnBrief = md((brief.split('\n').find(l => l.startsWith('**Naming note (brief note, not a ruling):**')) || ''));
        rec(v, 'C-naming-note', nn.length > 40 && nn === nnBrief, `naming note exact brief rev 2: ${nn === nnBrief}`);

        const issueRows = (await page.$$eval('#issueText tbody tr', rows => rows.map(r => [...r.children].map(c => c.innerText).join(' | ')))).map(nq);
        const wantIssue = [
          'Blocks | reading week-2 return honestly. A read taken in late October or over winter break shows churn that is really half-term. You would kill a working product on a calendar artifact.',
          'How to learn it | record each design partner\'s term dates and breaks. Count planning-active weeks, not calendar weeks. Write the adjustment into the ledger so a later reader cannot mistake it for a fudge.',
          'Done when | the denominator rule is written and the term calendar is stored per partner.',
          'Filing note | Note: this issue is being filed on 27 November. Any retention number read between now and January is inside the exact window this blank exists to correct. The note\'s "now" is the filing date, 27 November.'];
        const issueOk = issueRows.length === 4 && issueRows.every((r, i) => r === wantIssue[i]);
        const linOk = wantIssue.slice(0, 3).every(r => LINEAR_WVR247.includes(r.split(' | ')[1])) && LINEAR_WVR247.includes(wantIssue[3].split(' | ')[1].replace(/ The note's "now" is the filing date, 27 November\.$/, ''));
        const filingLbl = nq(await page.textContent('#filingLabel'));
        rec(v, 'C-issue', issueOk && linOk && /Issue text/.test(await page.textContent('#issueText .kicker')) && filingLbl === 'The note\'s "now" is the filing date, 27 November.', `issue Blocks / How to learn it / Done when / filing note quoted in full, labeled issue text: ${issueOk}; same as Linear: ${linOk}; filing-note label "${filingLbl}"`);

        const goal = nq(await page.textContent('#goal'));
        rec(v, 'C-goal', /^Goal \(brief rev 2\): Get the denominator rule written and the term calendar stored per partner, so week-2 return can be read honestly\./.test(goal) && /labeled a warning, not a goal/.test(goal) && /labeled a reason, not a goal/.test(goal), 'goal as brief rev 2; issue warning labeled a warning and ledger reason labeled a reason, not goals');

        const sq = (await page.$$eval('#seasonq tbody tr', rows => rows.map(r => [...r.children].map(c => c.innerText).join(' | ')))).map(nq);
        const wantSq = briefRows('## The seasonality question', '## Labels and what they mean');
        const sqOk = sq.length === 6 && wantSq.length === 6 && sq.every((r, i) => r === wantSq[i]);
        rec(v, 'C-season-q', sqOk && nq(await page.textContent('#seasonLabel')) === 'Proposed layout, not issue text', `seasonality-question table: ${sq.length} rows, brief rev 2 rows ${wantSq.length}, exact: ${sqOk}; label "${nq(await page.textContent('#seasonLabel'))}"` + (sqOk ? '' : '; got: ' + JSON.stringify(sq) + '; brief: ' + JSON.stringify(wantSq)));

        const cav = nq(await page.textContent('#notRecordedCaveat'));
        rec(v, 'C-caveat', cav.includes('this brief has not found a written denominator rule or a stored term calendar; it is not a statement that none exists anywhere'), 'not-recorded caveat beside the table');

        const cd = nq(await page.textContent('#childDone')), pr = nq(await page.textContent('#parentRule'));
        rec(v, 'C-close', cd.includes(CHILD_DW) && /Child's issue text/.test(cd) && pr.includes(PARENT_RULE) && /Parent issue text/.test(pr) && /Which governs: open \(parent WVR-244 OQ-9\)/i.test(await page.textContent('#closeRule')) && /not weakened by this child's wording until Jah says so/.test(nq(await page.textContent('#relate'))), 'child Done-when next to parent close rule; which governs open (parent WVR-244 OQ-9); parent rule not weakened');

        const doneBoxes = (await page.$$eval('#done .pair .box', b => b.map(x => x.innerText))).map(nq);
        const sep = doneBoxes.length === 2 && /this pass's spec is done when/i.test(doneBoxes[0]) && /the issue is done when/i.test(doneBoxes[1]) && doneBoxes[1].includes(CHILD_DW) && /parent close rule \(parent issue text\)/i.test(doneBoxes[1]);
        rec(v, 'C-done', sep, `two kinds of done in separate boxes ${doneBoxes.length}; issue box lists child Done-when + parent rule: ${sep}`);

        const labRows = (await page.$$eval('#labels tbody tr', r => r.map(x => [...x.children].map(c => c.innerText).join(' | ')))).map(nq);
        const wantLab = briefRows('## Labels and what they mean', '## Acceptance');
        const labDiff = wantLab.map((r, i) => labRows[i] === r ? null : `row ${i + 1}: page ${JSON.stringify(labRows[i])} brief ${JSON.stringify(r)}`).filter(Boolean);
        const framingRow = labRows.find(r => r.startsWith('Framing label'));
        rec(v, 'C-labels', wantLab.length === 20 && labRows.length === 20 && labDiff.length === 0 && /Never labeled "Decision"\./.test(framingRow || ''),
          `labels table: page ${labRows.length} rows, brief rev 2 ${wantLab.length} rows (expected 20); rows differing from brief: ${labDiff.length}${labDiff.length ? ' ' + labDiff.join(' || ') : ''}; framing-label row keeps Never labeled "Decision".: ${/Never labeled "Decision"\./.test(framingRow || '')}`);

        const oqItems = (await page.$$eval('#oqs li', l => l.map(x => x.innerText))).map(nq);
        const oqSec = brief.slice(brief.indexOf('## Open questions (not decided'), brief.indexOf("A teammate's say-so"));
        const wantOq = oqSec.split('\n').filter(l => /^\d+\. /.test(l)).map(l => md(l.replace(/^\d+\. /, '')));
        const oqDiff = wantOq.map((t, i) => (oqItems[i] || '').replace(new RegExp('^OQ-' + (i + 1) + ' '), '') === t ? null : `OQ-${i + 1}: page ${JSON.stringify((oqItems[i] || '').replace(new RegExp('^OQ-' + (i + 1) + ' '), ''))} brief ${JSON.stringify(t)}`).filter(Boolean);
        const oqOk = oqItems.length === 8 && wantOq.length === 8 && oqDiff.length === 0;
        rec(v, 'C-oq', oqOk && /Waiting on Jah/i.test(await page.textContent('#oqs')) && /Who keeps the ledger, and whether a ledger exists\? Not stated\./.test(oqItems[2] || '') && (oqItems[5] || '').includes('The note\'s "now" is the filing date, 27 November.'),
          `OQ-1..OQ-8 (${oqItems.length}) word for word brief rev 2 (${wantOq.length}): ${oqOk}${oqDiff.length ? ' ' + oqDiff.join(' || ') : ''}; waiting on Jah; OQ-3 "Who keeps the ledger, and whether a ledger exists?"; OQ-6 filing-date label`);

        const tops = await page.evaluate(() => ['#issueText', '#seasonq', '#closeRule', '#done', '#labels', '#oqs'].map(s => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); return s + '=' + Math.round(r.top) + '-' + Math.round(r.bottom); }));
        const scrollH = await page.evaluate(() => document.documentElement.scrollHeight);
        rec(v, 'C-fold', true, `section tops-bottoms at 1280x800: ${tops.join(', ')}; full page ${scrollH}px (informational)`);
        const mq = await page.evaluate(() => [...document.styleSheets].flatMap(s => [...s.cssRules]).filter(r => r.type === 4).length);
        rec(v, 'C-no-phone', mq === 0, `no media queries (${mq})`);

        await runM(page, v, src, body, ctx, tabTitle, sep);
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
