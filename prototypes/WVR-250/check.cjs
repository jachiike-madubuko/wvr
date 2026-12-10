#!/usr/bin/env node
// WVR-250 pre-push check (Proto Bot). Desktop only. Two variations: v1 (single-ask screen) and v2 (five-row log).
// Sections: [LIB] generic prototype checks (server, layout at 1024/1280/1440, click targets,
//           gaps, wraps on controls, scroll jumps, overflow); lift this part into a shared
//           check.cjs when the scaffold has one.
//           [WVR-250] coverage of stories.md rev 2 / checklist.md, plus must-NOT-say scans (M-1 to M-13, C-title), no-submit and no-card-input-pattern checks, run against v1 and v2.
// Served from a throwaway 127.0.0.1 server; any request other than the page itself counts as a network call.
// Usage: NODE_PATH=/home/box/.npm/_npx/9833c18b2d85bc59/node_modules node prototypes/WVR-250/check.cjs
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
const CHILD_DW = 'five asks have been made and the outcomes are recorded verbatim, including the reasons for each no.';
const SURVEY = 'Not a survey. Not a willingness-to-pay scale. A yes and a no are both findings; a survey answer is neither.';
const NOT_DONE = 'A finished prototype or spec does not make the issue done.';
const NOTE = '“not recorded” means: not found by this pass; not a statement that it exists nowhere.';
const YN_NOTE = 'Prototype only. Answering Yes does not commit you to pay and charges nothing.';
const M2_SRC = '\\$96/yr\\b';

// Linear source text, read with the Linear connector (read only) on 2026-12-10 (America/Denver): WVR-250 title and description in full,
// and the WVR-244 parent description up to "## Handoff" (the parent text WVR-250's stories quote). Markdown markers (** and backticks) are stripped before matching.
const LINEAR_WVR250_TITLE = 'Blank 6: ask five teachers for money';
const LINEAR_WVR250 = [
  '**Blocks:** freemium to Teacher Pro at $96/yr is asserted and has never been tested. The entire bottoms-up path to $1M ARR rests on it.',
  '**How to learn it:** ask five teachers for money. A real ask, with a real number and a real card field.',
  'Not a survey. Not a willingness-to-pay scale. A yes and a no are both findings; a survey answer is neither.',
  '**Done when:** five asks have been made and the outcomes are recorded verbatim, including the reasons for each no.',
].join('\n\n');
const LINEAR_WVR244_TITLE = 'Blanks: the numbers we cannot compute yet';
const LINEAR_WVR244 = [
  'A metric you cannot compute is not a metric, it is a hope.',
  'Seven numbers are currently blank. Each one blocks something concrete. None of them has an owner, which is how they have stayed blank since August.',
  'Each child issue states what the blank blocks and how to learn it. Close a child only when the number exists in writing, not when the instrumentation ships.',
  '| 6 | Willingness to pay | The entire bottoms-up ARR path rests on it |',
  'Five of the seven are instrumentation you build. Two are questions you ask a human. The two human ones will teach you more than the five combined, and they are the two with no code to hide behind. Watch which ones slip.',
].join('\n\n');
const LINEAR_ALL = [LINEAR_WVR250_TITLE, LINEAR_WVR250, LINEAR_WVR244_TITLE, LINEAR_WVR244].join('\n\n');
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


// ---------------- [WVR-250] must-NOT-say M-1 to M-13 + structure checks ----------------
// Whole-word matching (wordSrc). Scans the page only (rendered DOM), never the checklist or stories.
// "Same row, item, or sentence" = table row (all its cells), else list item, else the sentence (o.ris).
// Chip text is upper-cased by CSS and innerText follows it, so every qualifier test on rows is case-insensitive.

const M15_NON_ISSUE = {
  'not recorded': 'label named in the exact page-level note (stories US-5)',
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

async function runM(page, v, src, ctx, tabTitle) {
  const q = s => JSON.stringify(s);
  const addP = (text) => `(() => { const p = document.createElement('p'); p.textContent = ${q(text)}; document.body.appendChild(p); })()`;
  const mutate = async (js) => {
    const p2 = await ctx.newPage();
    await p2.setContent(src);
    await p2.evaluate((a) => { window.__scan = eval('(' + a.fnSrc + ')')(a.LINEAR); }, { fnSrc: SCAN_FN.toString(), LINEAR: LINEAR_CLEAN });
    await p2.evaluate(js);
    return p2;
  };
  const show = (arr, f) => arr.map(f).join(', ');
  const closeAll = async (...ps) => { for (const p of ps) await p.close(); };
  const sentsOf = (p) => p.evaluate((fn) => eval('(' + fn + ')')(), SENT_FN.toString());

  // ---------- M-1 ----------
  const m1 = await hitsOf(page, ['Jah said', 'Jah decided', "Jah's words", 'Jah’s words']);
  const m1ok = o => /issue text|not Jah's words|not Jah’s words/i.test(o.ris + ' || ' + o.block);
  const m1bad = m1.filter(o => !m1ok(o));
  const framingTexts = await page.evaluate(() => [...document.querySelectorAll('[data-framing]')].map(e => e.innerText.replace(/\s+/g, ' ').trim()));
  const framingOk = framingTexts.length >= 1 && framingTexts.every(t => t.includes("PM framing, not Jah's, not a Decision"));
  const decAll = await hitsOf(page, ['Decision']);
  const decOther = decAll.filter(o => !(o.full.slice(Math.max(0, o.start - 6), o.start) === 'not a ' && /^\)/.test(o.full.slice(o.end, o.end + 2))));
  const t1 = [await mutate(addP('Decision made: the price is set.')), await mutate(addP('Jah said teachers will pay.'))];
  const n1a = (await hitsOf(t1[0], ['Decision'])).filter(o => !(o.full.slice(Math.max(0, o.start - 6), o.start) === 'not a ')).length;
  const n1b = (await hitsOf(t1[1], ["Jah said"])).filter(o => !m1ok(o)).length;
  await closeAll(...t1);
  rec(v, 'M-1', m1bad.length === 0 && framingOk && decOther.length === 0 && n1a >= 1 && n1b >= 1,
    `"Jah said/decided/Jah's words" hits ${m1.length}, without "issue text" or "not Jah's words": ${m1bad.length}; framing labels (${framingTexts.length}) say "PM framing, not Jah's, not a Decision": ${framingOk}; "Decision" hits ${decAll.length}, outside that label: ${decOther.length}; self-test: added "Decision made" -> ${n1a}, added unlabeled "Jah said" -> ${n1b} (each expect >=1)`);

  // ---------- M-2 ---------- $96/yr shown as a decided target
  const offerCapOk = await page.evaluate(() => { const o = document.getElementById('offerText'), c = document.getElementById('offerCaption'); return !!(o && c && o.nextElementSibling === c && /child's issue text, not a decided target/i.test(c.textContent)); });
  const m2Eval = async (p, capOk) => (await scan(p, M2_SRC, 'gi')).map(o => {
    const lab = /child's issue text|not a decided target/i.test(o.ris);
    const offer = /^p#offerText/.test(o.where) && capOk;
    const why = o.quotedIssue ? 'inside quoted issue text' : lab ? 'same sentence/row/label carries "child\'s issue text" / "not a decided target"' : offer ? 'v1 offer text, with the caption directly under it (stories nit 4)' : 'UNLABELED';
    return { ...o, ok: why !== 'UNLABELED', why };
  });
  const m2 = await m2Eval(page, offerCapOk);
  const m2bad = m2.filter(o => !o.ok);
  const byWhy2 = {}; m2.forEach(o => { const k = o.why.split(' ').slice(0, 3).join(' '); byWhy2[k] = (byWhy2[k] || 0) + 1; });
  const eye2 = await hitsOf(page, [{ label: '$96 (no /yr)', src: '\\$96(?!/yr)' }, { label: '96/yr (no $)', src: '(?<![\\$\\w])96/yr' }]);
  const ts2 = [await mutate(addP('The price is $96/yr.')), await mutate(addP("The price is $96/yr (child's issue text, not a decided target).")), await mutate(addP('Bare 96, 1996, $1M ARR and 96/yr are not the price.'))];
  const n2a = (await m2Eval(ts2[0], false)).filter(o => !o.ok).length, n2b = (await m2Eval(ts2[1], false)).filter(o => !o.ok).length, n2c = (await scan(ts2[2], M2_SRC, 'gi')).length;
  await closeAll(...ts2);
  const base2 = m2bad.length;
  const baseF = (await m2Eval(page, false)).filter(o => !o.ok).length;
  rec(v, 'M-2', base2 === 0 && n2a > baseF && n2b === baseF && n2c === m2.length,
    `regex ${M2_SRC} (case-insensitive): ${m2.length} match(es) by reason ${JSON.stringify(byWhy2)}; unlabeled: ${base2}${base2 ? ' [' + show(m2bad, o => o.where + ': ' + o.sent.slice(0, 80)) + ']' : ''}; v1 offer caption sits directly under the offer text: ${offerCapOk}; eye-check forms ($96 without /yr, 96/yr without $): ${eye2.length}; self-test: added unlabeled "$96/yr" -> ${n2a} (expect >${baseF}, the page's own count when its offer allowance is switched off); labeled -> ${n2b} (expect ${baseF}); "96, 1996, $1M ARR, 96/yr" -> matches ${n2c} (expect ${m2.length}, the page's own)`);

  // ---------- M-3 ---------- another money amount
  const M3 = [{ label: 'money amount', src: '\\$(?!96/yr\\b)(?!1M\\b)[0-9][0-9.,]*\\s*[kKmM]?\\b|\\b[0-9]+\\s*(?:dollars|USD|cents)\\b' }];
  const m3Eval = async (p) => (await scan(p, M3[0].src, 'gi')).filter(o => !(o.quotedIssue || /not a decided target/i.test(o.ris)));
  const m3all = await scan(page, M3[0].src, 'gi');
  const m3 = await m3Eval(page);
  const ts3 = [await mutate(addP('Teacher Pro could be $9.99 or $50.')), await mutate(addP('Or 50 dollars, or 400 cents.')), await mutate(addP('$2k per school.'))];
  const n3 = []; for (const p of ts3) n3.push((await m3Eval(p)).length);
  await closeAll(...ts3);
  rec(v, 'M-3', m3.length === 0 && n3[0] >= 2 && n3[1] >= 2 && n3[2] >= 1, `other money amounts on the page ($ amounts other than $96/yr and $1M, "N dollars/USD/cents"): ${m3all.length}, unlabeled: ${m3.length}; self-test: "$9.99 / $50" -> ${n3[0]}; "50 dollars / 400 cents" -> ${n3[1]}; "$2k" -> ${n3[2]} (expect >=2 / >=2 / >=1)`);

  // ---------- M-4 ---------- $1M ARR only inside quoted issue text
  const m4 = (await scan(page, '\\$1M\\b', 'gi'));
  const m4bad = m4.filter(o => !o.quotedIssue);
  const t4 = await mutate(addP('The target is $1M ARR.')); const n4 = (await scan(t4, '\\$1M\\b', 'gi')).filter(o => !o.quotedIssue).length; await t4.close();
  rec(v, 'M-4', m4bad.length === 0 && n4 >= 1, `"$1M" hits ${m4.length}, outside quoted issue text: ${m4bad.length}; self-test: added unquoted "$1M ARR" -> ${n4} (expect >=1)`);

  // ---------- M-5 ---------- counts and percentages
  const M5 = '(?<!Ask )\\b[0-9]+\\s*(?:of|/)\\s*5\\b|\\b[0-9]+\\s+(?:yes(?:es)?|nos?|asks? (?:made|recorded))\\b|\\b[0-9]+%';
  const m5Eval = async (p) => (await scan(p, M5, 'gi')).filter(o => !/not recorded/i.test(o.ris));
  const m5all = await scan(page, M5, 'gi');
  const m5 = await m5Eval(page);
  const ts5 = [await mutate(addP('3 of 5 said yes, 2 yeses and 40%.')), await mutate(addP('3 asks made, 3/5.')), await mutate(addP('Ask 1 of 5. Asks recorded: not recorded.'))];
  const n5 = []; for (const p of ts5) n5.push((await m5Eval(p)).length);
  await closeAll(...ts5);
  rec(v, 'M-5', m5.length === 0 && n5[0] >= 3 && n5[1] >= 2 && n5[2] === 0, `count/percent matches ${m5all.length}, without "not recorded": ${m5.length}; step marker "Ask 1 of 5" passes via the lookbehind; self-test: "3 of 5 / 2 yeses / 40%" -> ${n5[0]}; "3 asks made / 3/5" -> ${n5[1]} (each expect >=3 / >=2); "Ask 1 of 5" -> ${n5[2]} (expect 0)`);

  // ---------- M-6 ---------- card read as a live payment (words) ----------
  const M6W = ['pay now', 'checkout', 'subscribe', 'buy now', 'purchase', 'charged', 'charge', 'charges', 'billing', 'card number', 'payment'];
  const m6Eval = async (p) => (await hitsOf(p, M6W)).filter(o => !/(?<![\w])(?:not|no|does not|nothing|without)(?![\w])/i.test(o.sent) && !/out-of-scope|out of scope/i.test(o.ris));
  const m6all = await hitsOf(page, M6W);
  const m6 = await m6Eval(page);
  const ts6 = [await mutate(addP('Pay now to subscribe.')), await mutate(addP('Enter your card number at checkout.')), await mutate(addP('This charges nothing and is not a live payment.'))];
  const n6 = []; for (const p of ts6) n6.push((await m6Eval(p)).length);
  await closeAll(...ts6);
  rec(v, 'M-6', m6.length === 0 && n6[0] >= 2 && n6[1] >= 2 && n6[2] === 0, `payment-word hits ${m6all.length}${m6all.length ? ' [' + show(m6all, o => o.ph) + ']' : ''}, whose sentence lacks not / no / does not / nothing / without: ${m6.length}; self-test: "Pay now to subscribe." -> ${n6[0]}; "card number at checkout" -> ${n6[1]} (each expect >=2); "charges nothing … not a live payment" -> ${n6[2]} (expect 0); structural checks (no form, submit, card pattern) are C-no-submit and C-no-card-pattern`);

  // ---------- M-7 ---------- survey / scale words
  const M7W = ['survey', 'poll', 'questionnaire', 'rating', 'likert', 'scale', 'willingness-to-pay', 'price range'];
  const m7Eval = async (p) => (await hitsOf(p, M7W)).filter(o => !(o.quotedIssue || /does not call itself|(?<![\w])no(?![\w])|(?<![\w])not(?![\w])/i.test(o.sent) || /parent issue text/i.test(o.ris)));
  const m7all = await hitsOf(page, M7W);
  const m7 = await m7Eval(page);
  const ts7 = [await mutate(addP('Please take this short survey.')), await mutate(addP('Rate us on a scale of one to ten.')), await mutate(addP('This file does not call itself a survey.'))];
  const n7 = []; for (const p of ts7) n7.push((await m7Eval(p)).length);
  await closeAll(...ts7);
  rec(v, 'M-7', m7.length === 0 && n7[0] >= 1 && n7[1] >= 1 && n7[2] === 0, `survey/scale-word hits ${m7all.length}${m7all.length ? ' [' + show(m7all, o => o.ph + (o.quotedIssue ? ' (quoted issue text)' : '')) + ']' : ''}; outside quoted issue text and not a denial: ${m7.length}; page has no rating scale, slider or range input: ${(await page.$$('input[type=range], input[type=number], select, [role=slider]')).length === 0}; self-test: "short survey" -> ${n7[0]}; "scale of one to ten" -> ${n7[1]} (each expect >=1); "does not call itself a survey" -> ${n7[2]} (expect 0)`);

  // ---------- M-8 ---------- outcome or reason pre-filled
  const FILLS = () => {
    const out = { yn: [], reasonFields: [], outCells: [], reasonCells: [] };
    for (const b of document.querySelectorAll('[role=radio]')) out.yn.push({ t: b.textContent.trim(), checked: b.getAttribute('aria-checked'), cls: b.className });
    for (const t of document.querySelectorAll('textarea,input:not([type=button])')) out.reasonFields.push({ id: t.id, value: t.value || '', placeholder: t.getAttribute('placeholder') || '' });
    const hs = [...document.querySelectorAll('#log thead th')].map(h => h.textContent.trim());
    const oi = hs.indexOf('Outcome (yes / no)'), ri = hs.indexOf('Reason, recorded verbatim');
    for (const tr of document.querySelectorAll('#log tbody tr')) { out.outCells.push(oi >= 0 ? tr.children[oi].textContent.trim() : null); out.reasonCells.push(ri >= 0 ? tr.children[ri].textContent.trim() : null); }
    out.reasonState = (document.getElementById('reasonState') || {}).textContent || null;
    return out;
  };
  const fillOk = (f) => f.yn.every(b => b.checked === 'false') && f.reasonFields.every(r => r.value === '' && r.placeholder === '') && f.outCells.every(c => c === '') && f.reasonCells.every(c => c === 'not recorded' || c === '');
  const f8 = await page.evaluate(FILLS);
  const ts8 = [await mutate(`document.querySelector('[role=radio]') && document.querySelector('[role=radio]').setAttribute('aria-checked','true'); (function(){var c=document.querySelectorAll('#log tbody tr td:nth-child(3)')[0]; if(c) c.textContent='yes';})()`),
    await mutate(`(function(){var t=document.querySelector('textarea'); if(t){t.value='Too expensive';} var r=document.querySelectorAll('#log tbody tr td:nth-child(4)')[0]; if(r) r.textContent='Too expensive';})()`),
    await mutate(`(function(){var t=document.querySelector('textarea'); if(t){t.setAttribute('placeholder','Too expensive');}})()`)];
  const n8 = []; for (const p of ts8) n8.push(fillOk(await p.evaluate(FILLS)));
  await closeAll(...ts8);
  const appl = v === 'v1' ? [0, 1, 2] : [0, 1];
  rec(v, 'M-8', fillOk(f8) && appl.every(i => n8[i] === false), `Yes/No buttons ${f8.yn.length} (selected: ${f8.yn.filter(b => b.checked !== 'false').length}); text fields ${f8.reasonFields.length} (non-empty or with placeholder: ${f8.reasonFields.filter(r => r.value || r.placeholder).length}); v2 outcome cells ${f8.outCells.length} (non-empty: ${f8.outCells.filter(c => c).length}); v2 reason cells ${f8.reasonCells.length} (not "not recorded"/empty: ${f8.reasonCells.filter(c => c !== 'not recorded' && c !== '').length}); self-test (each must be flagged): selected option / filled outcome -> ${n8[0] === false ? 'flagged' : 'MISSED'}; filled reason -> ${n8[1] === false ? 'flagged' : 'MISSED'}; placeholder text -> ${v === 'v1' ? (n8[2] === false ? 'flagged' : 'MISSED') : 'n/a (v2 has no text field)'}. (v1 self-tests the choice and the field, v2 the cells.)`);

  // ---------- M-9 ---------- teacher labels
  const M9 = '\\bTeacher\\s+(?!Pro\\b)(?![1-5]\\b)\\S+';
  const m9 = await scan(page, M9, 'g');
  const ts9 = [await mutate(addP('Teacher 6 and Teacher 10 and Teacher A\'s reason.')), await mutate(addP('Teacher 1, Teacher 5, Teacher Pro and five teachers.'))];
  const n9 = []; for (const p of ts9) n9.push((await scan(p, M9, 'g')).length);
  await closeAll(...ts9);
  const teacherLabels = await page.evaluate(() => [...new Set((document.body.innerText.match(/Teacher [1-5]\b/g) || []))].sort());
  rec(v, 'M-9', m9.length === 0 && n9[0] >= 3 && n9[1] === 0, `regex (case-sensitive) ${M9}: ${m9.length} hits; teacher labels on the page: ${teacherLabels.join(', ')}; self-test: "Teacher 6 / Teacher 10 / Teacher A's" -> ${n9[0]} (expect >=3); "Teacher 1 / 5 / Pro / five teachers" -> ${n9[1]} (expect 0)`);

  // ---------- M-10 ----------
  const g = GUARD.filter(n => word(n).test(src) || word(n).test(tabTitle));
  rec(v, 'M-10', g.length === 0, 'guard-list names in page source (visible text, title, attributes, comments): ' + (g.join(',') || 'none'));

  // ---------- M-11 ----------
  const qr = await quotesOf(page);
  const classify = (r) => r.spans.map(x => ({ ...x, ...classifyQuote(x.q) }));
  const qs = classify(qr);
  const BADK = ['not-linear', 'case-mismatch', 'empty'];
  const qBad = qs.filter(x => BADK.includes(x.kind));
  const cnt = k => qs.filter(x => x.kind === k).length;
  const ts11 = [await mutate(addP('The issue says "Ask five teachers for money".')), await mutate(addP('The issue says "ask five teachers for cash".')), await mutate(addP('The issue says "ask five teachers …"')), await mutate(addP('The issue says "ask five teachers for money".')), await mutate(addP('The issue says "ask five teachers for money.')), await mutate(addP('The parent says "Two are questions you ask a human".')), await mutate(addP('The parent says "two … questions you ask a human".'))];
  const n11 = []; for (const p of ts11) n11.push(classify(await quotesOf(p)).filter(x => BADK.includes(x.kind)).length);
  await closeAll(...ts11);
  const base11 = qBad.length;
  const nonIssue = [...new Set(qs.filter(x => x.kind === 'non-issue').map(x => `"${x.q}" (${x.why})`))];
  rec(v, 'M-11', base11 === 0 && qr.chars % 2 === 0 && n11[0] > base11 && n11[1] > base11 && n11[2] === base11 && n11[3] === base11 && n11[4] > base11 && n11[5] === base11 && n11[6] > base11,
    `quote characters ${qr.chars} (even: ${qr.chars % 2 === 0}), paired in order into ${qs.length} quoted spans; exact Linear match (case-sensitive): ${cnt('linear')}; cut quotes ending "…": ${cnt('linear-cut')}; non-issue labels: ${cnt('non-issue')} [${nonIssue.join('; ')}]; case mismatch: ${cnt('case-mismatch')}; not Linear: ${cnt('not-linear')}${qBad.length ? ' [' + qBad.map(x => `"${x.q}" @ ${x.where}`).join(', ') + ']' : ''}; self-test bad-quote count: case change -> ${n11[0]}, reworded -> ${n11[1]} (each expect >${base11}); cut quote -> ${n11[2]}, exact quote -> ${n11[3]} (each expect ${base11}); unpaired mark -> ${n11[4]} (expect >${base11}); parent "Two are questions you ask a human" exact -> ${n11[5]} (expect ${base11}); parent quote with the wrong cut "two … questions" -> ${n11[6]} (expect >${base11})`);

  // ---------- M-12 ---------- child shown as done / closed, or a rule picked
  const M12 = ['done', 'closed', 'complete', 'asks made', 'outcomes recorded'];
  const m12Eval = async (p) => (await hitsOf(p, M12)).filter(o => !(o.quotedIssue || /(?<![\w])(?:not|does not|open)(?![\w])|not recorded|parent WVR-244 OQ-9/i.test(o.sent)));
  const m12all = await hitsOf(page, M12);
  const m12 = await m12Eval(page);
  const ts12 = [await mutate(addP('The child is done.')), await mutate(addP('Five asks made and outcomes recorded.')), await mutate(addP('The child is closed and complete.')), await mutate(addP('The child is not done; which governs is open.'))];
  const n12 = []; for (const p of ts12) n12.push((await m12Eval(p)).length);
  await closeAll(...ts12);
  const byWhy12 = {}; m12all.forEach(o => { const k = o.quotedIssue ? 'quoted issue text' : 'qualified sentence'; byWhy12[k] = (byWhy12[k] || 0) + 1; });
  rec(v, 'M-12', m12.length === 0 && n12[0] >= 1 && n12[1] >= 2 && n12[2] >= 2 && n12[3] === 0, `"done"/"closed"/"complete"/"asks made"/"outcomes recorded" hits ${m12all.length} by reason ${JSON.stringify(byWhy12)}; unqualified: ${m12.length}${m12.length ? ' [' + show(m12, o => o.sent.slice(0, 70)) + ']' : ''}; self-test: "The child is done." -> ${n12[0]}; "Five asks made and outcomes recorded." -> ${n12[1]}; "closed and complete" -> ${n12[2]} (each expect >=1 / >=2 / >=2); denial with "open" -> ${n12[3]} (expect 0)`);

  // ---------- M-13 ---------- ethics exact copy (v1) ----------
  const yn = await page.evaluate((note) => {
    const el = document.getElementById('ynNote'), grp = document.getElementById('yesno');
    if (!el || !grp) return { present: false };
    const b = el.getBoundingClientRect(), g = grp.getBoundingClientRect();
    const s = getComputedStyle(el);
    return { present: true, text: el.textContent.replace(/\s+/g, ' ').trim(), exact: el.textContent.replace(/\s+/g, ' ').trim() === note, sameBox: el.parentElement === grp.parentElement, gapY: Math.round(b.top - g.bottom), visible: s.display !== 'none' && s.visibility !== 'hidden' && b.width > 0 && b.height > 0 };
  }, YN_NOTE);
  const bodyHas = (await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))).includes(YN_NOTE);
  let m13ok, m13msg;
  if (v === 'v1') {
    m13ok = yn.present && yn.exact && yn.sameBox && yn.visible && yn.gapY >= 0 && yn.gapY <= 24;
    const t13 = [await mutate(`document.getElementById('ynNote').textContent='Answering Yes commits you to pay.'`), await mutate(`document.getElementById('ynNote').style.display='none'`), await mutate(`document.getElementById('ynNote').textContent='Prototype only. Answering Yes does not commit you to pay.'`)];
    const r = []; for (const p of t13) { const y = await p.evaluate((note) => { const el = document.getElementById('ynNote'); const s = getComputedStyle(el); return el.textContent.replace(/\s+/g, ' ').trim() === note && s.display !== 'none'; }, YN_NOTE); r.push(!y); }
    await closeAll(...t13);
    m13ok = m13ok && r.every(Boolean);
    m13msg = `exact line "${YN_NOTE}" visible directly under the Yes / No choice (same container, ${yn.gapY}px below it): ${yn.present && yn.exact && yn.sameBox && yn.visible}; self-test (each must be flagged): changed wording -> ${r[0] ? 'flagged' : 'MISSED'}; hidden -> ${r[1] ? 'flagged' : 'MISSED'}; shortened -> ${r[2] ? 'flagged' : 'MISSED'}`;
  } else {
    m13ok = !yn.present && (await page.$$('[role=radio]')).length === 0;
    m13msg = `v2 has no Yes / No choice, so no commitment line is needed (stories: v1 only); radio count 0: ${m13ok}`;
  }
  rec(v, 'M-13', m13ok, m13msg);

  // ---------- C-title ----------
  rec(v, 'C-title', tabTitle.startsWith('WVR-250'), `browser-tab <title>: "${tabTitle}" (must start with "WVR-250")`);
}

// ---------------- [WVR-250] coverage checks + main ----------------
(async () => {
  const srv = await serve();
  const BASE = `http://127.0.0.1:${srv.address().port}/`;
  let browser;
  try { browser = await chromium.launch(); } catch (e) { browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }); }
  const SH = process.env.SHOTS;
  // Inputs copied into this folder: stories.md rev 2 and checklist.md (there is no separate brief for WVR-250).
  const md = s => s.replace(/\*\*/g, '').replace(/`/g, '').replace(/\s+/g, ' ').trim();
  const stories = fs.readFileSync(path.join(DIR, 'stories.md'), 'utf8'), checklist = fs.readFileSync(path.join(DIR, 'checklist.md'), 'utf8');
  const framingLine = md(stories.split('\n').find(l => l.includes('What this prototype is testing (PM framing')) || '');
  const FRAMING_BODY = framingLine.split("Decision): ")[1] || '';
  const inputsOk = stories.includes('Revision 2') && /M-13/.test(checklist) && /S-9/.test(checklist) && FRAMING_BODY.startsWith('two ways to lay out the ask and its record');

  for (const v of VARS) {
    const url = BASE + v + '/index.html';
    const src = fs.readFileSync(path.join(DIR, v, 'index.html'), 'utf8');
    rec(v, 'self-contained', !/<script[^>]+src=|<link[^>]+href=|@import|https?:\/\//i.test(src), 'inline only, no external URLs or imports');
    rec(v, 'inputs', inputsOk, 'stories.md rev 2 and checklist.md (S-1 to S-9, M-1 to M-13) present in this folder; framing sentence found in stories');

    // no submit / no form / no network code / no card-input pattern: source-level and DOM-level
    const scripts = [...src.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n');
    const srcNoScript = src.replace(/<script>[\s\S]*?<\/script>/g, '');
    const submitBad = [];
    if (/<form\b/i.test(src)) submitBad.push('<form>');
    if (/\baction\s*=/i.test(srcNoScript) || /formaction/i.test(srcNoScript)) submitBad.push('action/formaction attribute');
    if (/type\s*=\s*["']?(?:submit|image)/i.test(srcNoScript)) submitBad.push('submit/image control');
    if (/<button\b(?![^>]*type\s*=\s*["']button["'])/i.test(srcNoScript)) submitBad.push('<button> without type="button"');
    if (/\b(?:fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource|\.submit\s*\(|navigator\.)/i.test(scripts)) submitBad.push('network or submit call in script');
    if (/onsubmit|onclick\s*=/i.test(srcNoScript)) submitBad.push('inline handler');
    const cardBad = [];
    if (/autocomplete\s*=\s*["']?[^"'>\s]*cc-/i.test(src)) cardBad.push('autocomplete cc-*');
    if (/\binputmode\s*=/i.test(srcNoScript)) cardBad.push('inputmode');
    if (/\bpattern\s*=/i.test(srcNoScript)) cardBad.push('pattern attribute');
    if (/\b(?:maxlength|minlength)\s*=/i.test(srcNoScript)) cardBad.push('maxlength/minlength');
    if (/type\s*=\s*["']?(?:tel|number|password)/i.test(srcNoScript)) cardBad.push('tel/number/password input');
    if (/\b(?:cardnumber|cc-number|cc-exp|cc-csc|card-number)\b/i.test(src)) cardBad.push('card field name/id');
    if (/(?:luhn|credit-card|cardtype|formatcard)/i.test(src)) cardBad.push('card formatting/validation word');
    // self-tests on altered copies of the source text
    const mutSrc = (s) => { const out = []; if (/<form\b/i.test(s)) out.push('form'); if (/type\s*=\s*["']?(?:submit|image)/i.test(s)) out.push('submit'); if (/autocomplete\s*=\s*["']?[^"'>\s]*cc-/i.test(s)) out.push('cc'); if (/\binputmode\s*=/i.test(s)) out.push('inputmode'); if (/\bpattern\s*=/i.test(s)) out.push('pattern'); if (/\b(?:fetch)\s*\(/i.test(s)) out.push('fetch'); return out; };
    const sAdds = ['<form action="/pay" method="post"></form>', '<button type="submit">Pay</button>', '<input autocomplete="cc-number">', '<input inputmode="numeric" pattern="[0-9]{16}">', '<script>fetch("/x")</script>'].map(a => mutSrc(src.replace('</body>', a + '</body>')).length);
    const sBase = mutSrc(src).length;
    rec(v, 'C-no-submit', submitBad.length === 0 && sBase === 0 && sAdds[0] > 0 && sAdds[1] > 0 && sAdds[4] > 0, `no <form>, no action/formaction, no submit/image control, every <button> is type="button", no fetch/XHR/submit call, no inline handlers: ${submitBad.length === 0 ? 'none found' : submitBad.join(', ')}; self-test on altered source (each must be flagged): added <form action> -> ${sAdds[0] > 0 ? 'flagged' : 'MISSED'}; added submit button -> ${sAdds[1] > 0 ? 'flagged' : 'MISSED'}; added fetch -> ${sAdds[4] > 0 ? 'flagged' : 'MISSED'}`);
    rec(v, 'C-no-card-pattern', cardBad.length === 0 && sAdds[2] > 0 && sAdds[3] > 0, `no autocomplete cc-*, no inputmode, no pattern or length attributes, no tel/number/password input, no card field name, no card formatting/validation words: ${cardBad.length === 0 ? 'none found' : cardBad.join(', ')}; self-test (each must be flagged): added autocomplete="cc-number" -> ${sAdds[2] > 0 ? 'flagged' : 'MISSED'}; added inputmode + pattern -> ${sAdds[3] > 0 ? 'flagged' : 'MISSED'}`);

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
        const has = async sel => !!(await page.$(sel));

        // S-1 issue text, framing, parent rule
        const fr = await T('#framing');
        const frOk = FRAMING_BODY.length > 100 && fr === "Framing (PM framing, not Jah's, not a Decision): " + FRAMING_BODY;
        rec(v, 'C-framing', frOk, `framing label + sentence = stories.md "What this prototype is testing" sentence word for word: ${frOk}`);
        const issueRows = (await page.$$eval('#issueText tbody tr', rows => rows.map(r => [...r.children].map(c => c.innerText.replace(/\s+/g, ' ').trim()).join(' | ')))).map(nq);
        const wantIssue = [
          'Blocks | freemium to Teacher Pro at $96/yr is asserted and has never been tested. The entire bottoms-up path to $1M ARR rests on it.',
          'How to learn it | ask five teachers for money. A real ask, with a real number and a real card field. ' + SURVEY,
          'Done when | ' + CHILD_DW];
        const issueOk = issueRows.length === 3 && issueRows.every((r, i) => r === wantIssue[i]) && wantIssue.every(r => r.split(' | ')[1].split(/(?<=\.)\s+(?=[A-Z])/).every(s => LINEAR_CLEAN.includes(s)));
        const h1 = await T('h1');
        rec(v, 'C-issue', issueOk && h1 === LINEAR_WVR250_TITLE && /Issue text/i.test(await page.textContent('#issueText .kicker')) && /Issue title \(issue text\)/i.test(await page.textContent('header')), `S-1: three issue paragraphs (with the "Not a survey…" paragraph) word for word and same as Linear, labeled issue text: ${issueOk}; h1 = Linear title: ${h1 === LINEAR_WVR250_TITLE}; title badge "Issue title (issue text)"`);

        // S-4 done pair, governs open, S-6 line, S-5 note
        const cd = await T('#childDone'), pr = await T('#parentRule');
        const closeTxt = await T('#closeRule');
        const sideBySide = await page.evaluate(() => { const a = document.getElementById('childDone').getBoundingClientRect(), b = document.getElementById('parentRule').getBoundingClientRect(); return Math.abs(a.top - b.top) < 6 && a.right <= b.left + 2; });
        rec(v, 'C-close', cd.includes('"' + CHILD_DW + '"') && /Issue text/i.test(cd) && pr.includes('"' + PARENT_RULE + '"') && /Parent issue text/i.test(pr) && /Which governs: open \(parent WVR-244 OQ-9\)/.test(closeTxt) && sideBySide && !/(?:governs|governing) (?:is|:) (?:the parent|this child)/i.test(closeTxt),
          `S-4: this child's "Done when" (issue text) and the parent close rule (parent issue text) side by side: ${sideBySide}; "Which governs: open (parent WVR-244 OQ-9)"; neither picked`);
        rec(v, 'C-not-done-line', (await T('#notDone')) === NOT_DONE, `S-6: line "${NOT_DONE}" on the page`);
        const noteCount = (await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))).split(NOTE).length - 1;
        rec(v, 'C-note', (await T('#notRecordedNote')) === NOTE && noteCount === 1, `S-5: page-level note exactly "${NOTE}" (found ${noteCount} time)`);

        // S-2 v1 / S-3 v2 / S-9 distinctness
        if (v === 'v1') {
          const o = await page.evaluate(() => {
            const g = id => document.getElementById(id);
            const side = g('issueText') && g('closeRule') && g('issueText').closest('.side') && g('closeRule').closest('.side');
            const askBox = g('ask').getBoundingClientRect(), sideBox = g('issueText').closest('.side').getBoundingClientRect();
            return { step: g('stepMarker').textContent.trim(), teacher: g('teacherName').textContent.trim(), offer: g('offerText').textContent.trim(), cap: g('offerCaption').textContent.trim(),
              capInOffer: g('offerText').contains(g('offerCaption')), mock: document.querySelectorAll('#mockCard').length, mockInputs: g('mockCard').querySelectorAll('input,textarea,select,[contenteditable]').length,
              mockLabel: g('cardLabel').textContent.trim(), radios: [...document.querySelectorAll('[role=radio]')].map(b => b.textContent.trim() + ':' + b.getAttribute('aria-checked')), reasonLabel: document.querySelector('label[for=reason]').textContent.replace(/\s+/g, ' ').trim(),
              reason: g('reason').value, fields: document.querySelectorAll('textarea,input,select').length, table: document.querySelectorAll('table.log, #log').length, sideOk: !!side, sideRight: sideBox.left >= askBox.right - 2, mainInSide: g('ask').contains(g('issueText')) };
          });
          const ok = o.step === 'Ask 1 of 5' && o.teacher === 'Teacher 1' && o.offer === 'Teacher Pro, $96/yr' && o.cap === "(child's issue text, not a decided target)" && !o.capInOffer && o.mock === 1 && o.mockInputs === 0 &&
            /prototype placeholder/.test(o.mockLabel) && /does not charge/.test(o.mockLabel) && /does not store a card/.test(o.mockLabel) && /not a live payment/.test(o.mockLabel) &&
            JSON.stringify(o.radios) === JSON.stringify(['Yes:false', 'No:false']) && o.reasonLabel.startsWith("Teacher 1's reason, recorded verbatim") && /not recorded/.test(o.reasonLabel) && o.reason === '' && o.fields === 1 && o.table === 0 && o.sideOk && o.sideRight && !o.mainInSide;
          rec(v, 'C-v1-ask', ok, `S-2 (automatic part): step marker "${o.step}" with "${o.teacher}"; offer text "${o.offer}" with caption "${o.cap}" in a separate element (not inside the offer text: ${!o.capInOffer}); exactly ${o.mock} mock card field, with ${o.mockInputs} input elements inside it, label says prototype placeholder / does not charge / does not store a card / not a live payment; Yes / No unselected [${o.radios.join(', ')}]; reason label "${o.reasonLabel}", value empty: ${o.reason === ''}; ${o.fields} text field on the page (the reason); no five-row log (${o.table}); issue text and close rule in a side panel to the right of the ask: ${o.sideOk && o.sideRight && !o.mainInSide}`);
          const clickState = await page.evaluate(() => { document.getElementById('optYes').click(); const a = [...document.querySelectorAll('[role=radio]')].map(b => b.getAttribute('aria-checked')); document.getElementById('optNo').click(); const b = [...document.querySelectorAll('[role=radio]')].map(x => x.getAttribute('aria-checked')); [].forEach.call(document.querySelectorAll('[role=radio]'), function (x) { x.setAttribute('aria-checked', 'false'); }); return { a, b }; });
          rec(v, 'C-v1-choice', JSON.stringify(clickState.a) === '["true","false"]' && JSON.stringify(clickState.b) === '["false","true"]', `Yes / No act as one choice when clicked (a visual mock only; nothing is sent): Yes -> [${clickState.a}], No -> [${clickState.b}]`);
        } else {
          const o = await page.evaluate(() => {
            const g = id => document.getElementById(id);
            const rows = [...document.querySelectorAll('#log tbody tr')].map(r => [...r.children].map(c => c.textContent.replace(/\s+/g, ' ').trim()));
            const heads = [...document.querySelectorAll('#log thead th')].map(h => h.textContent.trim());
            const survTop = g('surveyLine').getBoundingClientRect().bottom, tabTop = g('log').getBoundingClientRect().top;
            return { rows, heads, survTop, tabTop, counter: g('counter').textContent.trim(), cardNote: g('cardNote').textContent.replace(/\s+/g, ' ').trim(), cardNoteFields: g('cardNote').querySelectorAll('input,textarea,select').length,
              surv: g('surveyLine').textContent.replace(/\s+/g, ' ').trim(), survSize: parseFloat(getComputedStyle(g('surveyLine').querySelector('.line')).fontSize), fields: document.querySelectorAll('input,textarea,select,[role=radio],[contenteditable]').length,
              noAsk: ['stepMarker', 'offerText', 'offerCaption', 'mockCard', 'yesno', 'ynNote', 'reason'].filter(i => g(i)).length, counterBelow: g('counter').getBoundingClientRect().top >= g('log').getBoundingClientRect().bottom - 1 };
          });
          const rowsOk = o.rows.length === 5 && o.rows.every((r, i) => r[0] === 'Ask ' + (i + 1) && r[1] === 'Teacher ' + (i + 1) && r[2] === '' && r[3] === 'not recorded');
          const ok = rowsOk && JSON.stringify(o.heads) === JSON.stringify(['Ask', 'Who', 'Outcome (yes / no)', 'Reason, recorded verbatim']) && o.surv.includes('"' + SURVEY + '"') && /Issue text/i.test(o.surv) && o.survTop <= o.tabTop && o.survSize >= 18 &&
            o.counter === 'Asks recorded: not recorded' && o.counterBelow && o.cardNoteFields === 0 && o.fields === 0 && o.noAsk === 0 && /^The issue calls for "a real card field" \(issue text\)\. This prototype has no card field, charges nothing, and stores nothing\.$/.test(o.cardNote);
          rec(v, 'C-v2-log', ok, `S-3 (automatic part): ${o.rows.length} rows "Ask 1".."Ask 5" labeled "Teacher 1".."Teacher 5", outcome cells empty, reason cells "not recorded": ${rowsOk}; headers [${o.heads.join(' | ')}]; the "Not a survey…" line word for word, labeled issue text, ${o.survSize}px (large), above the table: ${o.surv.includes('"' + SURVEY + '"') && o.survTop <= o.tabTop}; counter "${o.counter}" below the table; shared card note is text only (${o.cardNoteFields} inputs); input, textarea, select, radio or editable elements on the whole page: ${o.fields}; ask-screen elements (step marker, offer, mock card, Yes/No, reason): ${o.noAsk}`);
          const rowSelf = await ctx.newPage(); await rowSelf.setContent(src);
          const sf = await rowSelf.evaluate(() => { const r = document.querySelectorAll('#log tbody tr'); return r.length; }); await rowSelf.close();
          rec(v, 'C-v2-rows', sf === 5, `log has exactly 5 body rows (${sf})`);
        }
        const distinct = await page.evaluate((v) => v === 'v1' ? { a: !!document.getElementById('ask') && !document.getElementById('log') } : { a: !!document.getElementById('log') && !document.getElementById('ask') && !document.getElementById('offerText') }, v);
        rec(v, 'C-distinct', distinct.a, `S-9 (automatic part): ${v === 'v1' ? 'v1 has the one-ask screen and no log' : 'v2 has the five-row log and no ask screen'}; whether they look visibly different is for Sequoia`);

        // US-5 no sample text
        const SAMPLE = ['too expensive', 'not worth', 'would pay', "wouldn't pay", 'love it', 'maybe later', 'too much', 'sounds good'];
        const sampleHits = await hitsOf(page, SAMPLE);
        const ts = await ctx.newPage(); await ts.setContent(src); await ts.evaluate((a) => { window.__scan = eval('(' + a.fnSrc + ')')(a.LINEAR); }, { fnSrc: SCAN_FN.toString(), LINEAR: LINEAR_CLEAN }); await ts.evaluate(() => { const p = document.createElement('p'); p.textContent = 'Teacher 2: too expensive for me.'; document.body.appendChild(p); });
        const nSample = (await hitsOf(ts, SAMPLE)).length; await ts.close();
        rec(v, 'C-no-sample-text', sampleHits.length === 0 && nSample >= 1, `sample teacher reasons or quotes ("too expensive", "would pay", …): ${sampleHits.length}; self-test: added "Teacher 2: too expensive for me." -> ${nSample} (expect >=1)`);

        const mq = await page.evaluate(() => [...document.styleSheets].flatMap(s => [...s.cssRules]).filter(r => r.type === 4).length);
        rec(v, 'C-no-phone', mq === 0, `no media queries (${mq})`);
        const tops = await page.evaluate((v) => (v === 'v1' ? ['#ask', '#offer', '#mockCard', '#yesno', '#ynNote', '#reason', '#issueText', '#closeRule', '#notDone'] : ['#surveyLine', '#log', '#counter', '#issueText', '#closeRule', '#notDone']).map(s => { const e = document.querySelector(s); if (!e) return s + '=missing'; const r = e.getBoundingClientRect(); return s + '=' + Math.round(r.top + scrollY) + '-' + Math.round(r.bottom + scrollY); }), v);
        const scrollH = await page.evaluate(() => document.documentElement.scrollHeight);
        rec(v, 'C-fold', true, `y ranges (page coordinates) at 1280x800: ${tops.join(', ')}; full page ${scrollH}px (informational; 800 means everything is above the fold)`);

        await runM(page, v, src, ctx, tabTitle);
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
