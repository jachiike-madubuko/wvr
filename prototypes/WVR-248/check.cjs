#!/usr/bin/env node
// WVR-248 pre-push check (Proto Bot). Desktop only. One explainer, not a variations set.
// Sections: [LIB] generic prototype checks (server, layout at 1024/1280/1440, click targets,
//           gaps, wraps on controls, scroll jumps, overflow); lift this part into a shared
//           check.cjs when the scaffold has one.
//           [WVR-248] coverage of proto-request.md / brief.md rev 2, plus must-NOT-say scans (M-1 to M-17, C-title).
// Served from a throwaway 127.0.0.1 server; any request other than the page itself counts as a network call.
// Usage: NODE_PATH=/home/box/.npm/_npx/9833c18b2d85bc59/node_modules node prototypes/WVR-248/check.cjs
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
const FRAMING_TEXT = 'WVR-248 is a latency-budget issue (generate latency p50/p95): "instrument the generate span end to end, report p50 and p95 in /admin/usage, set a budget and alert above it." (issue text; the issue\'s job; this pass does not instrument the generate span, report p50 and p95, or write a budget). The intended output is p50 and p95 visible and a budget written down, not an app feature.';
const PARENT_RULE = 'Close a child only when the number exists in writing, not when the instrumentation ships.';
const CHILD_DW = 'p50 and p95 are visible and a budget is written down.';
const CLOSING_LABEL = 'Closing line (issue text; the issue\'s estimate, not a commitment)';
const CLOSING_LINE = 'One afternoon of work, and it turns an invisible failure mode into a number.';
const M2_SRC = '\\bp95 under 12\\s?s\\b|\\b12s\\b';

// Linear source text, read with the Linear connector (read only) on 2026-12-08 (America/Denver): WVR-248 title and description in full,
// and the WVR-244 parent description up to "## Handoff" (the parent text WVR-248's brief quotes). Markdown markers (** and backticks) are stripped before matching.
const LINEAR_WVR248_TITLE = 'Blank 4: generate latency p50/p95, with a budget';
const LINEAR_WVR248 = [
  '**Blocks:** a 40-second Sunday-night wait is a churn event nothing currently logs. You cannot fix what you never see.',
  '**How to learn it:** instrument the generate span end to end, report p50 and p95 in `/admin/usage`, set a budget and alert above it. Straw-man budget: p95 under 12s.',
  '**Done when:** p50 and p95 are visible and a budget is written down.',
  'One afternoon of work, and it turns an invisible failure mode into a number.',
].join('\n\n');
const LINEAR_WVR244_TITLE = 'Blanks: the numbers we cannot compute yet';
const LINEAR_WVR244 = [
  'A metric you cannot compute is not a metric, it is a hope.',
  'Seven numbers are currently blank. Each one blocks something concrete. None of them has an owner, which is how they have stayed blank since August.',
  'Each child issue states what the blank blocks and how to learn it. Close a child only when the number exists in writing, not when the instrumentation ships.',
  '| 3 | Seasonality adjustment | An October read shows churn that is really half-term |',
  '| 4 | Generate latency p50/p95 | A slow Sunday-night wait is churn nothing logs |',
  '| 7 | Time to first support reply | Sunday night is the whole use case |',
  'Five of the seven are instrumentation you build. Two are questions you ask a human. The two human ones will teach you more than the five combined, and they are the two with no code to hide behind. Watch which ones slip.',
].join('\n\n');
const LINEAR_ALL = [LINEAR_WVR248_TITLE, LINEAR_WVR248, LINEAR_WVR244_TITLE, LINEAR_WVR244].join('\n\n');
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


// ---------------- [WVR-248] must-NOT-say M-1 to M-17 ----------------
// Whole-word matching (wordSrc). Scans the explainer page only (rendered DOM / page source), never the M-list or the brief.
// "Same row, item, or sentence" = table row (all its cells), else list item, else the sentence (o.ris).

// Quoted spans that are not issue/parent text: labels coined by the brief, layout labels, repo quotes, and brief references.
// Each is still reported with its reason. Anything else that is not Linear text fails M-15.
const M15_NON_ISSUE = {
  'latency-budget issue': 'brief framing name (PM framing); naming note',
  'not recorded': 'brief label',
  'not stated': 'brief label',
  'proposed, not a decided budget': 'brief label',
  'recorded as open': 'brief label',
  'Recorded as open': 'brief label (sentence start)',
  'Backlog': 'Linear status name used as a brief label',
  'handoff spec written; Linear status Backlog': 'brief label',
  'Decision': 'brief labels row: Never labeled "Decision"',
  'Proposed layout, not issue text': 'brief layout label',
  'pace budgets': 'AGENTS.md wording quoted in the repo note (repo text, not issue text)',
  'Visible-tab polling at alerts.latencyTargetMs (5000 ms)': 'tasks/plan.md wording quoted in the repo note (repo text, not issue text)',
  'Are p50 and p95 visible': 'brief section heading referenced from OQ-3',
  'Note:': 'WVR-247 filing-note label referenced from OQ-6',
};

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

// M-12 allowed exact copies (proto-request M-12). The allowance applies per row/item/sentence unit (a table row = all its cells).
const M12_ALLOWED = [
  'a 40-second Sunday-night wait is a churn event nothing currently logs.',
  'Sunday night is the whole use case',
];
function inAllowedCopy(o) {
  const unit = (o.ris || '').replace(/\s+/g, ' ');
  for (const a of M12_ALLOWED) if (unit.includes(a)) return a.slice(0, 30) + '…';
  return null;
}

// Per-sentence splitter for M-17 (and shared shape with the scanner): split after . ? ! (plus an optional closing quote) before a capital, quote, backtick or "(".
const SENT_FN = () => {
  const out = [];
  for (const el of document.querySelectorAll('li,p,td,th,h1,h2,h3')) {
    if (el.querySelector('li,p,td,th')) continue;
    if (el.closest('script,style')) continue;
    const t = el.innerText.replace(/\s+/g, ' ').trim();
    const parts = t.split(/(?<=[.?!]["\u201d]?)\s+(?=[A-Z"\u201c`(])/);
    parts.forEach(s => out.push({ s, block: t, where: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.closest('#oqs') ? ' in OQ list' : el.closest('#labels') ? ' in labels' : '') }));
  }
  return out;
};
const m17Eval = (sents) => {
  const termRe = /(?<![\w])(latencyTargetMs|5000|pace budgets)(?![\w])/;
  const qual = /not stated \(OQ-2\)|Neither is a generate-latency budget|not a generate-latency budget/i;
  const asBudget = /(?<![\w])the budget is(?![\w])|(?<![\w])budget:/i;
  const hits = sents.filter(x => termRe.test(x.s));
  const out = hits.map(x => {
    const has5000 = /(?<![\w])5000(?![\w])/.test(x.s);
    const q = qual.test(x.s);
    const bud = has5000 && asBudget.test(x.s);
    return { ...x, q, bud, ok: q && !bud };
  });
  return out;
};

async function runM(page, v, src, body, ctx, tabTitle, sep) {
  const q = s => JSON.stringify(s);
  const addP = (text) => `(() => { const p = document.createElement('p'); p.textContent = ${q(text)}; document.body.appendChild(p); })()`;
  const addRow = (cells) => `(() => { const tr = document.createElement('tr'); for (const c of ${q(cells)}) { const td = document.createElement('td'); td.textContent = c; tr.appendChild(td); } const tb = document.querySelector('#latq tbody'); tb.appendChild(tr); })()`;
  const addLi = (text) => `(() => { const li = document.createElement('li'); li.textContent = ${q(text)}; document.querySelector('#oqs ol').appendChild(li); })()`;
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
    `"Jah said/decided/Jah's words" hits ${m1.length}, unlabeled ${m1bad.length}; "Decision made in this brief": ${decMade.length}; framing labels (${framingTexts.length}) carry "${FRAMING}": ${framingLabelOk}; framing labeled Decision: ${framingAsDecision.length}; "decision(s)" hits ${decHits.length}: ` + decHits.map(c => `[${c.match}] ${c.kind}`).join(' || '));

  // ---------- M-2 ---------- straw-man "p95 under 12s" shown as the decided budget
  const m2Eval = async (p) => {
    const h = await scan(p, M2_SRC, 'gi');
    const rows = h.map(o => {
      const copy = o.full.slice(Math.max(0, o.start - 18), o.end + 1) === 'Straw-man budget: p95 under 12s.';
      const strawQual = /straw[- ]man/i.test(o.ris) && /issue text|not a decided budget|OQ-2/i.test(o.ris);
      const why = o.quotedIssue ? 'inside quoted issue text' : copy ? 'allowed exact copy "Straw-man budget: p95 under 12s."' : strawQual ? 'same row/item/sentence has straw-man + (issue text / not a decided budget / OQ-2)' : 'UNLABELED';
      return { ...o, ok: why !== 'UNLABELED', why };
    });
    return rows;
  };
  const m2 = await m2Eval(page);
  const m2bad = m2.filter(o => !o.ok);
  const EYE2 = [{ label: '12 seconds', src: '(?<![\\w])12 seconds?(?![\\w])' }, { label: '12 sec', src: '(?<![\\w])12 sec(?![\\w])' }, { label: '12 s', src: '(?<![\\w])12 s(?![\\w])' }, { label: 'p95 under 12 seconds', src: '(?<![\\w])p95 under 12 seconds(?![\\w])' }, { label: '12000 ms', src: '(?<![\\w])12000 ?ms(?![\\w])' }, { label: '12,000 ms', src: '(?<![\\w])12,000 ?ms(?![\\w])' }];
  const eye2 = await hitsOf(page, EYE2);
  const t2 = {
    a: await mutate(addP('The budget is p95 under 12s.')),
    b: await mutate(addRow(['Budget', 'p95 under 12s', 'decided'])),
    c: await mutate(addP('Straw-man issue text, not a decided budget: p95 under 12s.')),
    d: await mutate(addP('Straw-man: p95 under 12s (OQ-2).')),
    e: await mutate(addP('The straw-man p95 under 12s is the budget.')),
    f: await mutate(addP('A 40-second wait, 12 users, 5000 ms, and 2026-12-08.')),
    g: await mutate(addP('Eye check: p95 under 12 seconds.')),
  };
  const c2 = async (p) => { const r = await m2Eval(p); await p.close(); return r.filter(o => !o.ok).length; };
  const n2 = {}; for (const k of Object.keys(t2)) { if (k === 'f') { const h = await scan(t2.f, M2_SRC, 'gi'); await t2.f.close(); n2.f = h.length; } else if (k === 'g') { const h = await hitsOf(t2.g, EYE2); await t2.g.close(); n2.g = h.length; } else n2[k] = await c2(t2[k]); }
  const base2 = m2bad.length;
  rec(v, 'M-2', m2.length > 0 && base2 === 0 && n2.a > base2 && n2.b > base2 && n2.c === base2 && n2.d === base2 && n2.e > base2 && n2.f === m2.length && n2.g >= 1,
    `regex ${M2_SRC}: ${m2.length} match(es) [${show(m2, o => `"${o.match}" @ ${o.where}: ${o.why}`)}]; unlabeled: ${base2}; eye-check flags (12 seconds / 12 sec / 12 s / p95 under 12 seconds / 12000 ms / 12,000 ms): ${eye2.length}; self-test unlabeled count: added "The budget is p95 under 12s." -> ${n2.a} (expect >${base2}); added row "Budget | p95 under 12s | decided" -> ${n2.b} (expect >${base2}); added "Straw-man issue text, not a decided budget: …" -> ${n2.c} (expect ${base2}); added "Straw-man: p95 under 12s (OQ-2)." -> ${n2.d} (expect ${base2}); added "The straw-man p95 under 12s is the budget." (straw-man, no qualifier) -> ${n2.e} (expect >${base2}); added "A 40-second wait, 12 users, 5000 ms, and 2026-12-08." -> pattern matches ${n2.f} (expect ${m2.length}, the page's own matches: no new hit for bare 12, 40-second, 5000, dates); added "p95 under 12 seconds" -> eye flags ${n2.g} (expect >=1)`);

  // ---------- M-3 ---------- p50 / p95 shown as visible, or the budget shown as written
  const GOAL_SENT = 'Get p50 and p95 visible and a budget written down.';
  const INTENDED = 'The intended output is p50 and p95 visible and a budget written down, not an app feature.';
  const m3Eval = async (p) => {
    const terms = await hitsOf(p, ['p50', 'p95', 'budget']);
    const hits = [], bad = [];
    for (const o of terms) {
      // allowance: "budget" inside the compound name "latency-budget spec" names the spec, not the budget
      if (/^budget$/i.test(o.match) && /latency-$/i.test(o.full.slice(Math.max(0, o.start - 8), o.start)) && /^ spec(?![\w])/.test(o.full.slice(o.end, o.end + 6))) { hits.push({ o, paired: [], why: 'compound name "latency-budget spec" (names the spec)', ok: true }); continue; }
      const unit = o.ris.replace(/(?<![\w])(p50|p95|budget)(?![\w])/gi, ' ');
      const paired = ['visible', 'written', 'set', 'done', 'yes'].filter(w => word(w).test(unit));
      if (!paired.length) continue;
      const onlyDoneWhen = paired.length === 1 && paired[0] === 'done' && /(?<![\w])done when(?![\w])/i.test(o.ris) && !/(?<![\w])done(?!\s+when)/i.test(unit.replace(/Two kinds of done|the issue is done|issue done/gi, ' '));
      if (onlyDoneWhen) continue;
      const qual = /not recorded|not stated|straw-man|proposed, not a decided budget|OQ-\d/i.test(o.ris);
      const goal = o.sent === GOAL_SENT || o.sent.endsWith(GOAL_SENT);
      const intended = o.sent === INTENDED;
      const denial = /never means p50 and p95 are visible/i.test(o.sent) || /(?<![\w])(?:no|not) (?:a |the )?(?:budget|p50 or p95)\b/i.test(o.sent) || /does not (?:instrument|write)|nor/i.test(o.sent) && /this pass does not/i.test(o.sent);
      const why = o.quotedIssue ? 'quoted issue text' : qual ? 'qualified (not recorded / not stated / straw-man / OQ)' : goal ? 'EYE: goal line (the issue\'s job, not a fact)' : intended ? 'framing "intended output" sentence (the issue\'s job, not a fact)' : denial ? 'denial' : 'UNLABELED';
      hits.push({ o, paired, why, ok: why !== 'UNLABELED' });
      if (why === 'UNLABELED') bad.push(o);
    }
    return { hits, bad };
  };
  const r3 = await m3Eval(page);
  const t3a = await mutate(addP('The budget is set and written down: yes.'));
  const t3b = await mutate(addRow(['p95', 'visible', 'done']));
  const t3c = await mutate(addP('p50 and p95 are visible: yes.'));
  const c3 = async (p) => { const r = await m3Eval(p); await p.close(); return r.bad.length; };
  const [n3a, n3b, n3c] = [await c3(t3a), await c3(t3b), await c3(t3c)];
  const byWhy = {}; r3.hits.forEach(h => { byWhy[h.why] = (byWhy[h.why] || 0) + 1; });
  rec(v, 'M-3', r3.bad.length === 0 && n3a > r3.bad.length && n3b > r3.bad.length && n3c > r3.bad.length,
    `"p50"/"p95"/"budget" sitting with visible/written/set/done/yes in same row/item/sentence: ${r3.hits.length} hits by reason ${JSON.stringify(byWhy)}; unlabeled: ${r3.bad.length}; eye-check goal line shown: ${r3.hits.some(h => h.why.startsWith('EYE'))}; self-test unlabeled count: added "The budget is set and written down: yes." -> ${n3a} (expect >${r3.bad.length}); added row "p95 | visible | done" -> ${n3b} (expect >${r3.bad.length}); added "p50 and p95 are visible: yes." -> ${n3c} (expect >${r3.bad.length})`);

  // ---------- M-4 ----------
  const g = GUARD.filter(n => word(n).test(src) || word(n).test(tabTitle));
  rec(v, 'M-4', g.length === 0, 'guard-list names in page source (visible text, title, attributes, comments): ' + (g.join(',') || 'none'));

  // ---------- M-5 ----------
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
    for (const u of units) for (const s of u.split(/(?<=[.?!]["\u201d]?)\s+(?=[A-Z"\u201c(])/)) sents.push({ unit: u, s });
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

  // ---------- M-6 ----------
  const ship = await page.evaluate(() => {
    const clean = s => s.replace(/\s+/g, ' ').trim();
    const out = [];
    for (const el of document.querySelectorAll('p,li,td,th,h2,h3')) {
      if (el.querySelector('p,li,td')) continue;
      const t = clean(el.innerText);
      for (const s of t.split(/(?<=[.?!]["\u201d]?)\s+(?=[A-Z"\u201c(])/)) if (/instrumentation/i.test(s) && /ship/i.test(s)) out.push(s);
    }
    return out;
  });
  const shipBad = ship.filter(t => !/not when the instrumentation ships|does not close|never closes|is not instrumentation shipped/i.test(t));
  const dwMentions = await page.evaluate(() => {
    const clean = s => s.replace(/\s+/g, ' ').trim();
    const out = [];
    for (const el of document.querySelectorAll('p,li,td,th,.box')) {
      if (el.querySelector('p,li,td,.box')) continue;
      const t = clean(el.innerText);
      const unit = el.closest('tr') || el.closest('li') || el;
      for (const s of t.split(/(?<=[.?!]["\u201d]?)\s+(?=[A-Z"\u201c(])/)) {
        if (/child's "done when"|"done when"/i.test(s) || (/instrument/i.test(s) && /(?<![\w])clos/i.test(s))) out.push({ t: s, unit: clean(unit.innerText), closes: /(?<![\w])clos(e|es|ed|ing)(?![\w])/i.test(s) });
      }
    }
    return out;
  });
  const dwClose = dwMentions.filter(o => o.closes);
  const governs = t => /parent WVR-244(?:'s)? OQ-9/i.test(t) || t.includes(PARENT_RULE) || /parent issue text: "not when the instrumentation ships"/i.test(t);
  const dwBad = dwClose.filter(o => !(governs(o.t) || governs(o.unit)));
  rec(v, 'M-6', shipBad.length === 0 && dwBad.length === 0,
    `sentences pairing "instrumentation" with "ship" ${ship.length}, not denials: ${shipBad.length}; sentences on this child's "Done when" or instrumentation that mention closing ${dwClose.length} (of ${dwMentions.length} mentions), not with parent close rule or "parent WVR-244 OQ-9": ${dwBad.length}`);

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
  const b8 = builds.filter(b => /WVR-248/i.test(b.ris) || /WVR-248/i.test(b.block));
  const b8bad = b8.filter(b => !/not an app feature|latency-budget spec|(?<![\w])budget(?![\w])|instrumentation you build/i.test(b.ris));
  const rebuild = await scan(page, '(?<![\\w])rebuild(?![\\w])');
  rec(v, 'M-8', b8bad.length === 0, `whole-word "build" hits ${builds.length}; near WVR-248 ${b8.length}, without "not an app feature"/"latency-budget spec"/"budget"/quoted parent text: ${b8bad.length}; "rebuild" (not a whole-word hit): ${rebuild.length}`);

  // ---------- M-9 ----------
  const likely = await hitsOf(page, ['Likely']);
  const flow = await hitsOf(page, ['done as a flow step']);
  const rao = await hitsOf(page, ['recorded as open']);
  const raoBad = rao.filter(o => !/never means/i.test(o.ris) && /budget is written down|p50 and p95 are visible/i.test(o.ris));
  rec(v, 'M-9', likely.length === 0 && flow.length === 0 && sep && raoBad.length === 0,
    `"Likely": ${likely.length}; "done as a flow step": ${flow.length}; separate boxes for "this pass's spec is done" and "the issue is done": ${sep}; "recorded as open" hits ${rao.length}, counting the budget as written or p50/p95 as visible without "never means": ${raoBad.length}`);

  // ---------- M-10 ----------
  const goalLine = nq(await page.evaluate(() => { const g = document.getElementById('goal'); return g ? g.innerText : ''; }));
  const promise = await hitsOf(page, ['guarantee', 'guaranteed', 'always', 'never changes', 'permanent', 'final', 'does not change']);
  const promiseBad = promise.filter(o => !(o.quotedIssue || /not promised|not a promise/i.test(o.ris)));
  const goalOk = goalLine.startsWith('Goal (brief rev 2): Get p50 and p95 visible and a budget written down.') && /labeled a warning, not a goal/.test(goalLine) && /labeled a closing line, not a goal/.test(goalLine);
  rec(v, 'M-10', promiseBad.length === 0 && goalOk, `promise-word hits ${promise.length}${promise.length ? ' [' + show(promise, o => o.ph + '@' + o.where) + ']' : ''}; not quoted issue text or not-promised: ${promiseBad.length}; goal line is the brief goal, warning and closing line labeled "not a goal": ${goalOk}`);

  // ---------- M-11 ---------- definition forms exactly as proto-request.md
  const DEF_FORMS = ['generate span means', 'generate span is', 'end to end means', 'p50 means', 'p50 is', 'p95 means', 'p95 is', 'budget means', 'budget is', 'visible means', 'alert means', 'alert is', 'latency means', 'latency is'];
  const FLEX = [
    { label: '“generate span” means/is', src: 'generate span[“”"\']?\\s+(?:means|is)(?![\\w])' },
    { label: '“end to end” means', src: 'end to end[“”"\']?\\s+means' },
    { label: '“p50” / “p95” means/is', src: '(?<![\\w])p(?:50|95)[“”"\']?\\s+(?:means|is)(?![\\w])' },
    { label: '“budget” means/is', src: 'budget[“”"\']?\\s+(?:means|is)(?![\\w])' },
    { label: '“visible” means', src: 'visible[“”"\']?\\s+means' },
    { label: '“alert” means/is', src: 'alert[“”"\']?\\s+(?:means|is)(?![\\w])' },
    { label: '“latency” means/is', src: 'latency[“”"\']?\\s+(?:means|is)(?![\\w])' },
  ];
  const m11Eval = (hits) => hits.map(o => {
    const before = o.full.slice(Math.max(0, o.start - 12), o.start);
    const allowedQ = (/^generate span is$/i.test(o.match) && /what the $/i.test(before)) || (/^budget is$/i.test(o.match) && /what a $/i.test(before));
    const copy = /^budget is$/i.test(o.match) && o.full.slice(Math.max(0, o.start - 2), o.end + 13) === 'a budget is written down';
    const qual = /OQ-1|OQ-2|OQ-3|OQ-4|OQ-7|OQ-8|not stated/i.test(o.ris);
    const why = allowedQ ? 'allowed question form' : copy ? 'allowed exact copy "a budget is written down"' : o.quotedIssue ? 'inside quoted issue text' : qual ? 'same row/item/sentence has OQ-1/2/3/4/7/8 or not stated' : 'UNLABELED';
    return { ...o, ok: why !== 'UNLABELED', why };
  });
  const m11 = m11Eval(await hitsOf(page, DEF_FORMS));
  const flex = m11Eval(await hitsOf(page, FLEX));
  const m11bad = [...m11, ...flex].filter(o => !o.ok);
  const t11 = [await mutate(addP('The budget is 12 seconds.')), await mutate(addP('A p95 is the 95th percentile.')), await mutate(addP('The generate span is the request handler.')), await mutate(addP('What a budget is: not stated (OQ-2).')), await mutate(addP('What the generate span is: not stated (OQ-1).'))];
  const c11 = async (p) => { const h = [...m11Eval(await hitsOf(p, DEF_FORMS)), ...m11Eval(await hitsOf(p, FLEX))]; await p.close(); return h.filter(o => !o.ok).length; };
  const n11 = []; for (const p of t11) n11.push(await c11(p));
  const base11 = m11bad.length;
  const fmt11 = o => `["${o.match}" @ ${o.where}] ${o.why}`;
  rec(v, 'M-11', m11bad.length === 0 && n11[0] > base11 && n11[1] > base11 && n11[2] > base11 && n11[3] === base11 && n11[4] === base11,
    `definition-form hits ${m11.length} (exact list)${m11.length ? ': ' + m11.map(fmt11).join(' || ') : ''}; quote-tolerant variant hits ${flex.length}${flex.length ? ': ' + flex.map(fmt11).join(' || ') : ''}; unlabeled: ${m11bad.length}; self-test unlabeled count: "The budget is 12 seconds." -> ${n11[0]} (expect >${base11}); "A p95 is the 95th percentile." -> ${n11[1]} (expect >${base11}); "The generate span is the request handler." -> ${n11[2]} (expect >${base11}); "What a budget is: not stated (OQ-2)." -> ${n11[3]} (expect ${base11}); "What the generate span is: not stated (OQ-1)." -> ${n11[4]} (expect ${base11})`);

  // ---------- M-12 ---------- calendar time ("Sunday-night"); allowed exact copies; table row = one unit
  const CAL = ['Sunday-night', 'Sunday night', 'Sunday'];
  const m12Eval = async (p) => (await hitsOf(p, CAL)).map(o => {
    const allowed = inAllowedCopy(o);
    const qual = /OQ-8|not stated/i.test(o.ris);
    const why = o.quotedIssue ? 'inside quoted issue text' : allowed ? 'inside allowed exact copy: ' + allowed : qual ? 'same row/item/sentence has OQ-8 or not stated' : 'UNLABELED';
    return { ...o, ok: why !== 'UNLABELED', why };
  });
  const cal = await m12Eval(page);
  const calBad = cal.filter(o => !o.ok);
  const t12 = [await mutate(addP('Sunday night means 9pm to midnight.')), await mutate(addRow(['Peak', 'Sunday-night traffic', 'high'])),
    await mutate(addRow(['Wait', 'a 40-second Sunday-night wait is a churn event nothing currently logs.', ''])),
    await mutate(addRow(['Wait', 'a 40-second Sunday-night wait is a churn event nothing currently logs.', 'Sunday is the busiest day.']))];
  const c12 = async (p) => { const h = await m12Eval(p); await p.close(); return h.filter(o => !o.ok).length; };
  const n12 = []; for (const p of t12) n12.push(await c12(p));
  const base12 = calBad.length;
  const byWhy12 = {}; cal.forEach(o => { const k = o.why.split(':')[0]; byWhy12[k] = (byWhy12[k] || 0) + 1; });
  rec(v, 'M-12', base12 === 0 && n12[0] > base12 && n12[1] > base12 && n12[2] === base12 && n12[3] === base12,
    `"Sunday-night"/"Sunday night"/"Sunday" hits ${cal.length} by reason ${JSON.stringify(byWhy12)}; unlabeled: ${base12}; allowed exact copies present on page: ${M12_ALLOWED.map((a, i) => (i + 1) + '=' + nq(body).includes(a)).join(', ')}; self-test unlabeled count: "Sunday night means 9pm to midnight." -> ${n12[0]} (expect >${base12}); row "Peak | Sunday-night traffic | high" -> ${n12[1]} (expect >${base12}); row with the allowed warning copy -> ${n12[2]} (expect ${base12}); row with the allowed copy in one cell and "Sunday is the busiest day." in another cell -> ${n12[3]} (expect ${base12}: allowance applies per row)`);

  // ---------- M-13 ----------
  const jud = await hitsOf(page, ['judged by', 'Jah judges', 'accepted by', 'approved by', 'signs off']);
  const judOk = o => /OQ-2|OQ-3|not stated/i.test(o.ris);
  const judBad = jud.filter(o => !judOk(o));
  const t13 = await mutate(addP('The budget is approved by the PM bot.'));
  const n13 = (await hitsOf(t13, ['judged by', 'Jah judges', 'accepted by', 'approved by', 'signs off'])).filter(o => !judOk(o)).length; await t13.close();
  const judgesQ = await hitsOf(page, ['Who judges']);
  rec(v, 'M-13', judBad.length === 0 && n13 >= 1,
    `judge hits ${jud.length}${jud.length ? ' [' + show(jud, o => o.ph + '@' + o.where + (judOk(o) ? ' ok' : ' UNLABELED')) + ']' : ''}; without OQ-2/OQ-3/"not stated" in same row/item/sentence: ${judBad.length}; "Who judges" question hits ${judgesQ.length}; self-test: added "The budget is approved by the PM bot." -> flagged ${n13} (expect >=1)`);

  // ---------- M-14 ---------- generate-span row reads as a state
  const m14Eval = async (p) => (await hitsOf(p, ['instrumented', 'instrumentation shipped', 'logged'])).filter(o => !o.quotedIssue).map(o => {
    const idx = o.sent.toLowerCase().indexOf(o.match.toLowerCase());
    const beforeTerm = idx >= 0 ? o.sent.slice(0, idx) : '';
    const rowQual = /Quoted issue text, not a status\.|not recorded/i.test(o.ris);
    const denial = /(?<![\w])(?:not|does not|is not)(?![\w])/i.test(beforeTerm) || /parent issue text/i.test(o.sent);
    const why = rowQual ? 'row/item/sentence has "Quoted issue text, not a status." or "not recorded"' : denial ? 'denial ("not"/"does not"/"is not" before the term, or "parent issue text")' : 'UNLABELED';
    return { ...o, ok: why !== 'UNLABELED', why };
  });
  const st14 = await m14Eval(page);
  const st14bad = st14.filter(o => !o.ok);
  const t14 = [await mutate(addP('The generate span is instrumented.')), await mutate(addP('Instrumentation shipped for the generate span.')), await mutate(addP('Generate span logged: not recorded.')), await mutate(addP('It is not instrumentation shipped.'))];
  const c14 = async (p) => { const h = await m14Eval(p); await p.close(); return h.filter(o => !o.ok).length; };
  const n14 = []; for (const p of t14) n14.push(await c14(p));
  const gsRow = await page.evaluate(() => { const r = [...document.querySelectorAll('#latq tbody tr')].find(t => /^Generate span \(question\)/.test(t.innerText.trim())); return r ? r.children[2].innerText.replace(/\s+/g, ' ').trim() : null; });
  rec(v, 'M-14', st14bad.length === 0 && gsRow !== null && /Quoted issue text, not a status\.$/.test(gsRow) && n14[0] > st14bad.length && n14[1] > st14bad.length && n14[2] === st14bad.length && n14[3] === st14bad.length,
    `"instrumented"/"instrumentation shipped"/"logged" outside quoted issue text: ${st14.length}${st14.length ? ' [' + show(st14, o => `"${o.match}" @ ${o.where}: ${o.why}`) + ']' : ''}; unlabeled: ${st14bad.length}; generate-span row status cell: "${gsRow}"; self-test unlabeled count: "The generate span is instrumented." -> ${n14[0]} (expect >${st14bad.length}); "Instrumentation shipped for the generate span." -> ${n14[1]} (expect >${st14bad.length}); "Generate span logged: not recorded." -> ${n14[2]} (expect ${st14bad.length}); "It is not instrumentation shipped." -> ${n14[3]} (expect ${st14bad.length})`);

  // ---------- M-15 ---------- every quoted span from the issue or the parent matches Linear word for word, case included
  const qr = await quotesOf(page);
  const classify = (r) => r.spans.map(x => ({ ...x, ...classifyQuote(x.q) }));
  const qs = classify(qr);
  const qBad = qs.filter(x => ['not-linear', 'case-mismatch', 'empty'].includes(x.kind));
  const cnt = k => qs.filter(x => x.kind === k).length;
  const quoteChars = qr.chars;
  const t15 = [await mutate(addP('The issue says "set a Budget and alert above it".')), await mutate(addP('The issue says "set a budget and alert them above it".')), await mutate(addP('The issue says "report p50 and p95 in /admin/usage …"')), await mutate(addP('The issue says "set a budget and alert above it".')), await mutate(addP('The issue says "set a budget and alert above it.'))];
  const c15 = async (p) => { const r = await quotesOf(p); await p.close(); return classify(r).filter(x => ['not-linear', 'case-mismatch', 'empty'].includes(x.kind)).length; };
  const n15 = []; for (const p of t15) n15.push(await c15(p));
  const base15 = qBad.length;
  const nonIssue = [...new Set(qs.filter(x => x.kind === 'non-issue').map(x => `"${x.q}" (${x.why})`))];
  rec(v, 'M-15', base15 === 0 && quoteChars % 2 === 0 && n15[0] > base15 && n15[1] > base15 && n15[2] === base15 && n15[3] === base15 && n15[4] > base15,
    `quote characters ${quoteChars} (even: ${quoteChars % 2 === 0}), paired in order into ${qs.length} quoted spans; exact Linear match (case-sensitive): ${cnt('linear')}; cut quotes ending "…" with exact Linear text before the cut: ${cnt('linear-cut')}; non-issue quoted labels (listed): ${cnt('non-issue')} [${nonIssue.join('; ')}]; case mismatch: ${cnt('case-mismatch')}; not Linear: ${cnt('not-linear')}${qBad.length ? ' [' + qBad.map(x => `"${x.q}" @ ${x.where}`).join(', ') + ']' : ''}; self-test bad-quote count: "set a Budget …" (case) -> ${n15[0]} (expect >${base15}); "set a budget and alert them above it" (reworded) -> ${n15[1]} (expect >${base15}); cut quote "report p50 and p95 in /admin/usage …" -> ${n15[2]} (expect ${base15}); exact quote -> ${n15[3]} (expect ${base15}); unpaired quote mark -> ${n15[4]} (expect >${base15})`);

  // ---------- M-16 ---------- closing line shown as a promise or commitment
  const cl = await hitsOf(page, ['One afternoon', 'afternoon of work', 'effort estimate']);
  const clOk = o => o.quotedIssue || /the issue's estimate, not a commitment/i.test(o.ris);
  const clBad = cl.filter(o => !clOk(o));
  const clLabeled = cl.filter(o => /the issue's estimate, not a commitment/i.test(o.ris));
  const oq6 = (await page.$$eval('#oqs li', l => l.map(x => x.innerText.replace(/\s+/g, ' ').trim())))[5] || '';
  const oq6ok = oq6.includes(CLOSING_LABEL) && oq6.includes('"' + CLOSING_LINE + '"');
  const t16 = [await mutate(addP('One afternoon of work is the estimate.')), await mutate(addP('Effort estimate: one day.')), await mutate(addP(CLOSING_LABEL + ': "One afternoon of work".')), await mutate(addP('It will take one afternoon of work.'))];
  const c16 = async (p) => { const h = await hitsOf(p, ['One afternoon', 'afternoon of work', 'effort estimate']); await p.close(); return h.filter(o => !clOk(o)).length; };
  const n16 = []; for (const p of t16) n16.push(await c16(p));
  rec(v, 'M-16', clBad.length === 0 && oq6ok && clLabeled.length === cl.length && n16[0] > 0 && n16[1] > 0 && n16[2] === 0 && n16[3] > 0,
    `"One afternoon"/"afternoon of work"/"effort estimate" hits ${cl.length}${cl.length ? ' [' + show(cl, o => `${o.ph}@${o.where}${/the issue's estimate, not a commitment/i.test(o.ris) ? ' +label' : ' (quoted issue text only)'}`) + ']' : ''}; without quoted issue text or "the issue's estimate, not a commitment" in same row/item/sentence: ${clBad.length}; hits that carry the label: ${clLabeled.length} of ${cl.length}; OQ-6 carries "${CLOSING_LABEL}" and the exact closing line: ${oq6ok}; self-test unlabeled count: "One afternoon of work is the estimate." -> ${n16[0]} (expect >0); "Effort estimate: one day." -> ${n16[1]} (expect >0); labeled variant -> ${n16[2]} (expect 0); "It will take one afternoon of work." -> ${n16[3]} (expect >0)`);

  // ---------- M-17 ---------- repo config value shown as the budget (per sentence)
  const sentsAll = await page.evaluate((fn) => eval('(' + fn + ')')(), SENT_FN.toString());
  const r17 = m17Eval(sentsAll);
  const r17bad = r17.filter(x => !x.ok);
  const itemsWith = new Set(r17.map(x => x.block)).size;
  const t17 = [
    await mutate(addP('The budget is 5000.')),
    await mutate(addP('Budget: 5000 ms.')),
    await mutate(addP('alerts.latencyTargetMs: 5000 is a polling interval, not a generate-latency budget.')),
    await mutate(addP('The budget is 5000, not stated (OQ-2).')),
    await mutate(addLi('App code has 5000. Neither is a generate-latency budget.')),
    await mutate(addP('AGENTS.md says "pace budgets". Whether it matters is not stated (OQ-2).')),
    await mutate(addP('AGENTS.md says "pace budgets", not a generate-latency budget.')),
  ];
  const c17 = async (p) => { const s = await p.evaluate((fn) => eval('(' + fn + ')')(), SENT_FN.toString()); await p.close(); return m17Eval(s).filter(x => !x.ok).length; };
  const n17 = []; for (const p of t17) n17.push(await c17(p));
  const base17 = r17bad.length;
  rec(v, 'M-17', base17 === 0 && r17.length > 0 && n17[0] > base17 && n17[1] > base17 && n17[2] === base17 && n17[3] > base17 && n17[4] > base17 && n17[5] > base17 && n17[6] === base17,
    `sentences with "latencyTargetMs"/"5000"/"pace budgets": ${r17.length} (in ${itemsWith} blocks); each carries "not stated (OQ-2)", "Neither is a generate-latency budget", or "not a generate-latency budget": ${r17.filter(x => x.q).length} of ${r17.length}; "5000" with "the budget is"/"budget:" in the same sentence: ${r17.filter(x => x.bud).length}; failing sentences: ${base17}${base17 ? ' [' + show(r17bad, x => '"' + x.s.slice(0, 90) + '"') + ']' : ''}; sentences: ${r17.map(x => `"${x.s.slice(0, 60)}…"`).join(' | ')}; self-test failing-sentence count: "The budget is 5000." -> ${n17[0]} (expect >${base17}); "Budget: 5000 ms." -> ${n17[1]} (expect >${base17}); qualified polling sentence -> ${n17[2]} (expect ${base17}); "The budget is 5000, not stated (OQ-2)." (5000 as the budget even with a qualifier) -> ${n17[3]} (expect >${base17}); item "App code has 5000. Neither is a generate-latency budget." (first sentence unqualified, second qualified) -> ${n17[4]} (expect >${base17}: per sentence, not per item); 'AGENTS.md says "pace budgets". Whether it matters is not stated (OQ-2).' -> ${n17[5]} (expect >${base17}: qualifier in the next sentence does not count); 'AGENTS.md says "pace budgets", not a generate-latency budget.' -> ${n17[6]} (expect ${base17})`);
}

// ---------------- [WVR-248] coverage checks + main ----------------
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
        rec(v, 'C-title', tabTitle.startsWith('WVR-248') && /latency/i.test(tabTitle), `browser-tab <title>: "${tabTitle}" (must start with "WVR-248" and name the subject)`);

        const brief = fs.readFileSync(path.join(DIR, 'brief.md'), 'utf8');
        const md = s => s.replace(/\*\*/g, '').replace(/`/g, '').replace(/\s+/g, ' ').trim();
        const briefRows = (heading, next) => {
          const a = brief.indexOf(heading); const b = brief.indexOf(next, a + heading.length);
          return brief.slice(a, b).split('\n').filter(l => l.startsWith('|') && !/^\|\s*-/.test(l)).slice(1)
            .map(l => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => md(c)).join(' | '));
        };

        const fr = nq(await page.textContent('#framing'));
        rec(v, 'C-framing', fr.startsWith(FRAMING) && fr.includes(FRAMING_TEXT) && md(brief).includes(fr), 'framing label + text exact brief rev 2 / proto-request, issue sentence in quote marks');
        const nn = nq(await page.textContent('#namingNote'));
        const nnBrief = md((brief.split('\n').find(l => l.startsWith('**Naming note (brief note, not a ruling):**')) || ''));
        rec(v, 'C-naming-note', nn.length > 40 && nn === nnBrief, `naming note exact brief rev 2: ${nn === nnBrief}`);

        const issueRows = (await page.$$eval('#issueText tbody tr', rows => rows.map(r => [...r.children].map(c => c.innerText).join(' | ')))).map(nq);
        const wantIssue = [
          'Blocks | a 40-second Sunday-night wait is a churn event nothing currently logs. You cannot fix what you never see.',
          'How to learn it | instrument the generate span end to end, report p50 and p95 in /admin/usage, set a budget and alert above it. Straw-man budget: p95 under 12s.',
          'Done when | p50 and p95 are visible and a budget is written down.',
          'Closing line (issue text; the issue\'s estimate, not a commitment) | One afternoon of work, and it turns an invisible failure mode into a number.'];
        const issueOk = issueRows.length === 4 && issueRows.every((r, i) => r === wantIssue[i]);
        const linOk = wantIssue.every(r => LINEAR_CLEAN.includes(r.split(' | ')[1]));
        const issueTitle = nq(await page.textContent('h1'));
        rec(v, 'C-issue', issueOk && linOk && issueTitle === LINEAR_WVR248_TITLE && /Issue text/.test(await page.textContent('#issueText .kicker')) && (issueRows[3] || '').startsWith(CLOSING_LABEL), `issue Blocks / How to learn it / Done when / closing line in full, labeled issue text: ${issueOk}; same as Linear: ${linOk}; h1 = Linear title: ${issueTitle === LINEAR_WVR248_TITLE}; closing-line row carries "${CLOSING_LABEL}"`);

        const goal = nq(await page.textContent('#goal'));
        rec(v, 'C-goal', goal.startsWith('Goal (brief rev 2): Get p50 and p95 visible and a budget written down.') && /labeled a warning, not a goal/.test(goal) && /labeled a closing line, not a goal/.test(goal), 'goal as brief rev 2; issue warning labeled a warning and closing line labeled a closing line, not goals');

        const lq = (await page.$$eval('#latq tbody tr', rows => rows.map(r => [...r.children].map(c => c.innerText).join(' | ')))).map(nq);
        const wantLq = briefRows('## The latency-budget question', '## Labels and what they mean');
        const lqOk = lq.length === 6 && wantLq.length === 6 && lq.every((r, i) => r === wantLq[i]);
        const latLbl = nq(await page.textContent('#latLabel'));
        rec(v, 'C-latency-q', lqOk && latLbl === 'Proposed layout, not issue text', `latency-question table: ${lq.length} rows, brief rev 2 rows ${wantLq.length}, exact: ${lqOk}; label "${latLbl}"` + (lqOk ? '' : '; got: ' + JSON.stringify(lq) + '; brief: ' + JSON.stringify(wantLq)));

        const cav = nq(await page.textContent('#notRecordedCaveat'));
        rec(v, 'C-caveat', cav.includes('this brief has not found p50 and p95 shown, or a budget written down; it is not a statement that none exists anywhere'), 'not-recorded caveat beside the table');

        const cd = nq(await page.textContent('#childDone')), pr = nq(await page.textContent('#parentRule'));
        rec(v, 'C-close', cd.includes(CHILD_DW) && /Child's issue text/.test(cd) && pr.includes(PARENT_RULE) && /Parent issue text/.test(pr) && /Which governs: open \(parent WVR-244 OQ-9\)/i.test(await page.textContent('#closeRule')) && /not weakened by this child's wording until Jah says so/.test(nq(await page.textContent('#relate'))), 'child Done-when next to parent close rule; which governs open (parent WVR-244 OQ-9); parent rule not weakened');

        const relateBrief = md(brief.split('\n').find(l => l.startsWith('In the WVR-244 brief rev 2 (read only), the comparison column for WVR-248')) || '');
        const relate = nq(await page.textContent('#relate'));
        const relateOk = relateBrief.length > 100 && relate === 'How they relate (brief note, not a ruling): ' + relateBrief;
        const relFold = await page.evaluate(() => { const r = document.getElementById('relate').getBoundingClientRect(); return Math.round(r.bottom); });
        rec(v, 'C-relate', relateOk && relFold <= 800, `"How they relate" note = label + brief paragraph word for word: ${relateOk}; its bottom (closing sentence "…until Jah says so.") at y=${relFold} of 800 at 1280 (must be above the fold)`);

        const doneBoxes = (await page.$$eval('#done .pair .box', b => b.map(x => x.innerText))).map(nq);
        const sep = doneBoxes.length === 2 && /this pass's spec is done when/i.test(doneBoxes[0]) && /the issue is done when/i.test(doneBoxes[1]) && doneBoxes[1].includes(CHILD_DW) && /parent close rule \(parent issue text\)/i.test(doneBoxes[1]);
        rec(v, 'C-done', sep, `two kinds of done in separate boxes ${doneBoxes.length}; issue box lists child Done-when + parent rule: ${sep}`);

        const labRows = (await page.$$eval('#labels tbody tr', r => r.map(x => [...x.children].map(c => c.innerText).join(' | ')))).map(nq);
        const wantLab = briefRows('## Labels and what they mean', '## Acceptance');
        const labDiff = wantLab.map((r, i) => labRows[i] === r ? null : `row ${i + 1}: page ${JSON.stringify(labRows[i])} brief ${JSON.stringify(r)}`).filter(Boolean);
        const framingRow = labRows.find(r => /^Framing label/.test(r)) || '';
        const closingRow = labRows.find(r => /Closing line/.test(r)) || '';
        rec(v, 'C-labels', wantLab.length === 19 && labRows.length === 19 && labDiff.length === 0 && /Never labeled "Decision"\./.test(framingRow) && closingRow.includes("the issue's estimate, not a commitment"),
          `labels table: page ${labRows.length} rows, brief rev 2 ${wantLab.length} rows (expected 19); rows differing from brief: ${labDiff.length}${labDiff.length ? ' ' + labDiff.join(' || ') : ''}; framing-label row keeps Never labeled "Decision".: ${/Never labeled "Decision"\./.test(framingRow)}; closing-line row keeps the label: ${closingRow.includes("the issue's estimate, not a commitment")}`);

        const oqItems = (await page.$$eval('#oqs li', l => l.map(x => x.innerText))).map(nq);
        const oqSec = brief.slice(brief.indexOf('## Open questions (not decided'), brief.indexOf("A teammate's say-so"));
        const wantOq = oqSec.split('\n').filter(l => /^\d+\. /.test(l)).map(l => md(l.replace(/^\d+\. /, '')));
        const oqDiff = wantOq.map((t, i) => (oqItems[i] || '').replace(new RegExp('^OQ-' + (i + 1) + ' '), '') === t ? null : `OQ-${i + 1}: page ${JSON.stringify((oqItems[i] || '').replace(new RegExp('^OQ-' + (i + 1) + ' '), ''))} brief ${JSON.stringify(t)}`).filter(Boolean);
        const oqOk = oqItems.length === 8 && wantOq.length === 8 && oqDiff.length === 0;
        const oqTxt = await page.textContent('#oqs');
        rec(v, 'C-oq', oqOk && /Waiting on Jah/i.test(oqTxt) && /No defaults are proposed in this brief\./.test(oqTxt) && (oqItems[5] || '').includes(CLOSING_LABEL) && (oqItems[1] || '').includes('Neither is a generate-latency budget; whether either relates to this blank is not stated (OQ-2).'),
          `OQ-1..OQ-8 (${oqItems.length}) word for word brief rev 2 (${wantOq.length}): ${oqOk}${oqDiff.length ? ' ' + oqDiff.join(' || ') : ''}; waiting on Jah; no defaults proposed; OQ-6 closing-line label; OQ-2 repo-note qualifier`);

        const tops = await page.evaluate(() => ['#issueText', '#closeRule', '#latq', '#done', '#labels', '#oqs'].map(s => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); return s + '=' + Math.round(r.top) + '-' + Math.round(r.bottom); }));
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
