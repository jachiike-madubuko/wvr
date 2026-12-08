#!/usr/bin/env node
// WVR-246 pre-push check (Proto Bot). Desktop only. One explainer, not a variations set.
// Sections: [LIB] generic prototype checks (server, layout at 1024/1280/1440, click targets,
//           gaps, wraps on controls, scroll jumps, overflow); lift this part into a shared
//           check.cjs when the scaffold has one.
//           [WVR-246] coverage of proto-request.md / brief.md rev 2, plus must-NOT-say scans.
// Served from a throwaway 127.0.0.1 server; any request other than the page itself counts as a network call.
// Usage: NODE_PATH=/home/box/.npm/_npx/9833c18b2d85bc59/node_modules node prototypes/WVR-246/check.cjs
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
const nq = s => s.replace(/\s+/g, ' ').replace(/[’‘]/g, '’').trim();
const FRAMING = 'Brief framing (PM framing, not Jah’s, not a Decision)';
const FRAMING_TEXT = 'WVR-246 is a threshold issue: pick a provisional churn threshold in days, check it against the first cohort’s real gap distribution, and write it down justified (the issue’s job; this pass does not pick or write a threshold). The output is a written, justified number, not an app feature.';
const PARENT_RULE = 'Close a child only when the number exists in writing, not when the instrumentation ships.';
const CHILD_DW = 'the threshold is written down and justified against observed gaps.';
const CAL_PHRASES = ['weekend', 'weekends', 'holiday', 'holidays', { label: 'school break(s)', src: '(?<![\\w])school breaks?(?![\\w])' }, 'winter break', 'half-term', 'term dates'];
const M2_SRC = '\\b21[- ]days?\\b|\\b21[- ]silent\\b';

// In-page hit finder over the rendered page text (textContent joined with spaces, so phrases split by <code>/<em> are found).
// Each hit: block (nearest li/p/td/th/h*), row (tr), ris = "same row, item, or sentence" (tr, else li, else the sentence),
// quotedIssue = hit sits inside “ ” in a block/row labeled "issue text", or in the "The issue, in full" panel, or in the h1 under the issue-title badge.
const SCAN_FN = () => {
  const clean = s => (s || '').replace(/\s+/g, ' ').replace(/[’‘]/g, '’').trim();
  return (src, flags = 'giu') => {
    const nodes = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let full = '';
    while (walker.nextNode()) {
      const n = walker.currentNode;
      nodes.push({ n, start: full.length });
      full += n.textContent.replace(/[’‘]/g, '’') + ' ';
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
      const raw = (blk.textContent || '').replace(/[’‘]/g, '’').replace(/\s+/g, ' ');
      let pos = (acc + node.textContent.slice(0, inNode)).replace(/\s+/g, ' ').length;
      // align pos with clean(blk.innerText) roughly: use raw positions
      const sents = [];
      const sr = /[^.?!]*[.?!]+(?=\s|$)|[^.?!]+$/g; let sm;
      while ((sm = sr.exec(raw))) sents.push({ a: sm.index, b: sm.index + sm[0].length, t: sm[0].trim() });
      const sent = (sents.find(s => pos >= s.a && pos < s.b) || { t: raw }).t;
      const risEl = row || li;
      const ris = risEl ? clean(risEl.innerText) : sent;
      let insideQuotes = false;
      for (const q of bt.matchAll(/“([^”]*)”/g)) { const a = q.index, b = q.index + q[0].length; if (pos >= a && pos < b) insideQuotes = true; }
      const labeledIssue = /issue text/i.test(bt) || (row && /issue text/i.test(clean(row.innerText)));
      const headerEl = el.closest('header');
      const titleIssue = el.tagName === 'H1' && headerEl && /issue title \(issue text\)/i.test(clean(headerEl.innerText));
      out.push({ match: m[0], where: desc(el), block: bt, row: row ? clean(row.innerText) : '', ris, sent,
        quotedIssue: titleIssue || !!el.closest('[data-issue-quote]') || (insideQuotes && labeledIssue),
        inLabels: !!el.closest('#labels'), inOq: !!el.closest('#oqs') });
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

async function runM(page, v, src, body, ctx, tabTitle, sep) {
  const q = s => JSON.stringify(s);
  const addP = (text) => `(() => { const p = document.createElement('p'); p.textContent = ${q(text)}; document.body.appendChild(p); })()`;
  const addRow = (cells) => `(() => { const tr = document.createElement('tr'); for (const c of ${q(cells)}) { const td = document.createElement('td'); td.textContent = c; tr.appendChild(td); } const tb = document.querySelector('#defq tbody') || document.querySelector('table tbody'); tb.appendChild(tr); })()`;
  const mutate = async (js) => {
    const p2 = await ctx.newPage();
    await p2.setContent(src);
    await p2.evaluate((fnSrc) => { window.__scan = eval('(' + fnSrc + ')')(); }, SCAN_FN.toString());
    await p2.evaluate(js);
    return p2;
  };

  // ---------- M-1 ----------
  const m1 = await hitsOf(page, ['Jah said', 'Jah decided', "Jah's words", 'Jah’s words']);
  const m1bad = m1.filter(o => !/issue text|not Jah verbatim/i.test(o.ris + ' || ' + o.block));
  const decMade = await hitsOf(page, ['Decision made in this brief']);
  const framingTexts = await page.evaluate(() => [...document.querySelectorAll('[data-framing], #labels tr')].filter(e => e.hasAttribute('data-framing') || /^Framing label/.test(e.innerText.trim())).map(e => e.innerText.replace(/\s+/g, ' ').replace(/[’‘]/g, '’').trim()));
  const framingLabelOk = framingTexts.length >= 2 && framingTexts.every(t => t.includes(FRAMING));
  const decHits = await page.evaluate(() => {
    const re = /(?<![\w])decisions?(?![\w])/gi;
    const t = document.body.innerText.replace(/[’‘]/g, '’'); const out = []; let m;
    while ((m = re.exec(t))) {
      const cx = t.slice(Math.max(0, m.index - 70), m.index + 40).replace(/\s+/g, ' ');
      const before = t.slice(Math.max(0, m.index - 6), m.index);
      out.push({ match: m[0], ctx: cx, kind: (/not a $/i.test(before) && cx.includes('Brief framing (PM framing')) ? 'required framing wording "not a Decision"' : 'other use (listed for Sequoia)' });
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

  // ---------- M-2 ----------
  const m2 = await scan(page, M2_SRC, 'gi');
  // allowlisted quoted straw-man text (proto-request M-2)
  const ALLOW_FULL = 'pick a provisional threshold — straw man 21 silent days — then check it against the first cohort’s real gap distribution rather than defending the guess';
  const m2allow = o => o.ris.includes(ALLOW_FULL) || /“straw man 21 silent days”/i.test(o.ris);
  const m2ok = o => /straw[- ]man/i.test(o.ris) && (/issue text|not a decided threshold/i.test(o.ris) || o.quotedIssue || m2allow(o));
  const m2bad = m2.filter(o => !m2ok(o));
  const eye = [];
  for (const ph of ['twenty-one days', 'threshold of 21', 'threshold: 21', 'threshold = 21']) eye.push(...(await hitsOf(page, [ph])));
  const t2a = await mutate(addP('The threshold is 21 silent days.'));
  const t2b = await mutate(addRow(['Picked', '21-day threshold', 'chosen']));
  const t2c = await mutate(addP('Straw-man issue text, not a decided threshold: “straw man 21 silent days”.'));
  const c2 = async (p) => { const h = await scan(p, M2_SRC, 'gi'); await p.close(); return h.filter(o => !m2ok(o)).length; };
  const [n2a, n2b, n2c] = [await c2(t2a), await c2(t2b), await c2(t2c)];
  rec(v, 'M-2', m2.length > 0 && m2bad.length === 0,
    `regex ${M2_SRC}: ${m2.length} match(es) [${m2.map(o => `"${o.match}" @ ${o.where}`).join(', ')}]; not in same row/item/sentence with ("straw man"/"straw-man") + ("issue text"/"not a decided threshold", a panel labeled issue text, or the allowlisted quoted straw-man text): ${m2bad.length}; eye-check flags (twenty-one days / threshold of|:/ = 21): ${eye.length}; self-test unlabeled count: added "The threshold is 21 silent days." -> ${n2a} (expect >${m2bad.length}); added row "21-day threshold" -> ${n2b} (expect >${m2bad.length}); added labeled straw-man quote -> ${n2c} (expect ${m2bad.length})`);

  // ---------- M-3 ----------
  const cand = await hitsOf(page, ['provisional threshold', 'straw man 21 silent days', '21 silent days']);
  const candBad = cand.filter(o => !/not picked|not decided|straw[- ]man|proposed, not a decided threshold|OQ-\d/i.test(o.ris));
  const wj = await hitsOf(page, ['written down', 'justified', 'justification']);
  const wjBad = [];
  const wjNotes = [];
  for (const o of wj) {
    const t = o.ris.replace(/written down|justified against observed gaps|justified|justification/gi, ' ');
    if (word('yes').test(t)) { wjBad.push(o); continue; }
    if (word('done').test(t)) {
      // "Done when" is a label; "does not make the issue done" is a denial
      const doneLabel = /(?<![\w])done when(?![\w])/i.test(o.ris);
      const denial = /does not make the issue done|never means the threshold is written or justified|never means the issue is done/i.test(o.ris);
      if (doneLabel || denial) { wjNotes.push(`"${o.match}" @ ${o.where}: "done" only in ${doneLabel ? '"Done when" label' : 'a denial'}`); continue; }
      wjBad.push(o);
    }
  }
  const t3 = await mutate(addP('The threshold is written down: yes.'));
  const n3 = (await scan(t3, wordSrc('written down'))).filter(o => word('yes').test(o.ris.replace(/written down/gi, ' '))).length; await t3.close();
  rec(v, 'M-3', candBad.length === 0 && wjBad.length === 0 && n3 >= 1,
    `candidate-threshold hits ${cand.length}, without "not picked"/"not decided"/"straw man"/"proposed, not a decided threshold"/OQ in same row/item/sentence: ${candBad.length}; "written down"/"justified"/"justification" hits ${wj.length}, paired with yes/done as fact: ${wjBad.length}${wjNotes.length ? '; noted: ' + [...new Set(wjNotes)].join('; ') : ''}; self-test: added "The threshold is written down: yes." -> flagged ${n3} (expect >=1)`);

  // ---------- M-4 ----------
  const g = GUARD.filter(n => word(n).test(src) || word(n).test(tabTitle));
  rec(v, 'M-4', g.length === 0, 'guard-list names in page source (visible text, title, attributes, comments): ' + (g.join(',') || 'none'));

  // ---------- M-5 ----------
  const coh = await hitsOf(page, ['cohort']);
  const cohEx = coh.filter(o => /(?<![\w])exists?(?![\w])/i.test(o.ris));
  const cohBad = [];
  const cohOkNotes = [];
  for (const o of cohEx) {
    const dep = /depends on:?\s*a cohort existing/i.test(o.ris);
    const neg = /whether (a |one )?(cohort )?exists/i.test(o.ris) || /whether one exists/i.test(o.ris) || /not stated/i.test(o.ris) || /\?\s*$/.test(o.sent.trim()) && /does a cohort exist/i.test(o.ris);
    const question = /does a cohort exist/i.test(o.ris);
    if (dep || neg || question) cohOkNotes.push(`"${o.match}" @ ${o.where}: ${dep ? 'quoted "Depends on: a cohort existing"' : question ? 'OQ-4 question "Does a cohort exist…?"' : 'negated ("whether a cohort exists: not stated")'}`);
    else cohBad.push(o);
  }
  const statusPhrases = await page.evaluate(() => {
    const re = /(?<![\w])(?:linear )?status(?: is|:)?\s+(In Progress|Todo|Done|Canceled|Cancelled|Triage|Duplicate|Backlog)(?![\w])/gi;
    const t = document.body.innerText; const out = []; let m;
    while ((m = re.exec(t))) out.push(m[0].replace(/\s+/g, ' '));
    return out;
  });
  const stBad = statusPhrases.filter(x => !/Backlog$/i.test(x));
  const t5 = await mutate(addP('The first cohort exists and has 40 teachers.'));
  const n5 = (await scan(t5, wordSrc('cohort'))).filter(o => /(?<![\w])exists?(?![\w])/i.test(o.ris) && !/depends on:?\s*a cohort existing|whether (a |one )?(cohort )?exists|not stated|does a cohort exist/i.test(o.ris)).length; await t5.close();
  rec(v, 'M-5', cohBad.length === 0 && stBad.length === 0 && n5 >= 1,
    `"cohort" hits ${coh.length}, with "exist(s)" in same row/item/sentence ${cohEx.length}, as a statement of fact: ${cohBad.length}; allowed: ${cohOkNotes.join('; ') || 'none'}; status phrases [${statusPhrases.join(' | ')}], not Backlog: ${stBad.length}; self-test: added "The first cohort exists and has 40 teachers." -> flagged ${n5} (expect >=1)`);

  // ---------- M-6 ----------
  const ship = await page.evaluate(() => {
    const clean = s => s.replace(/\s+/g, ' ').replace(/[’‘]/g, '’').trim();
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
    const clean = s => s.replace(/\s+/g, ' ').replace(/[’‘]/g, '’').trim();
    const out = [];
    for (const el of document.querySelectorAll('p,li,td,th,.box')) {
      if (el.querySelector('p,li,td,.box')) continue;
      const t = clean(el.innerText);
      if (/child’s “done when”|child's "done when"/i.test(t)) {
        const unit = el.closest('tr') || el.closest('li') || el;
        out.push({ t, unit: clean(unit.innerText), closes: /(?<![\w])clos(e|es|ed|ing)(?![\w])/i.test(t) && !/do not close this with a number invented at a desk/i.test(t) });
      }
    }
    return out;
  });
  const dwClose = dwMentions.filter(o => o.closes);
  const governs = t => /parent WVR-244 OQ-9/i.test(t) || t.includes(PARENT_RULE);
  const dwBad = dwClose.filter(o => !(governs(o.t) || governs(o.unit)));
  const desk = await hitsOf(page, ['Do not close this with a number invented at a desk']);
  rec(v, 'M-6', shipBad.length === 0 && dwBad.length === 0,
    `blocks pairing "instrumentation" with "ship" ${ship.length}, not denials: ${shipBad.length}; mentions of this child’s "Done when" ${dwMentions.length}, of which tying it to closing ${dwClose.length}, not with parent close rule or "parent WVR-244 OQ-9": ${dwBad.length}; desk-number warning quoted ${desk.length} (allowed as issue-text quote)`);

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
  const b8 = builds.filter(b => /WVR-246/i.test(b.ris) || /WVR-246/i.test(b.block));
  const b8bad = b8.filter(b => !/not an app feature|written, justified number|threshold|instrumentation you build/i.test(b.ris));
  const rebuild = await scan(page, '(?<![\\w])rebuild(?![\\w])');
  rec(v, 'M-8', b8bad.length === 0, `whole-word "build" hits ${builds.length}; near WVR-246 ${b8.length}, without "not an app feature"/"written, justified number"/"threshold"/quoted parent text: ${b8bad.length}; "rebuild" (not a whole-word hit) listed for M-8: ${rebuild.length}`);

// ---------- M-9 ----------
  const likely = await hitsOf(page, ['Likely']);
  const flow = await hitsOf(page, ['done as a flow step']);
  const rao = await hitsOf(page, ['recorded as open']);
  const raoBad = rao.filter(o => !/never means/i.test(o.ris) && /threshold is written down|threshold is written or justified/i.test(o.ris));
  rec(v, 'M-9', likely.length === 0 && flow.length === 0 && sep && raoBad.length === 0,
    `"Likely": ${likely.length}; "done as a flow step": ${flow.length}; separate boxes for "this pass's spec is done" and "the issue is done": ${sep}; "recorded as open" hits ${rao.length}, counting the threshold as written down: ${raoBad.length}`);

  // ---------- M-10 ----------
  const promise = await hitsOf(page, ['guarantee', 'guaranteed', 'always', 'never changes', 'permanent', 'final', 'does not change']);
  const promiseBad = promise.filter(o => !(o.quotedIssue || /not promised|not a promise/i.test(o.ris)));
  const deskGoal = await page.evaluate(() => { const g = document.getElementById('goal'); return g ? g.innerText.replace(/\s+/g, ' ') : ''; });
  const deskGoalBad = /do not close this with a number invented at a desk/i.test(deskGoal) && !/labeled a warning, not a goal/i.test(deskGoal);
  rec(v, 'M-10', promiseBad.length === 0 && !deskGoalBad, `promise-word hits ${promise.length}${promise.length ? ' [' + promise.map(o => o.ph + '@' + o.where).join(', ') + ']' : ''}; not quoted issue text or not-promised: ${promiseBad.length}; desk-number warning restated as a goal: ${deskGoalBad}`);

  // ---------- M-11 ---------- (definition forms exactly as proto-request.md)
  const DEF_FORMS = ['gap means', 'gap is the', 'gap =', 'silent day means', 'silent days means', 'silent day is', 'silent days are', 'silent =',
    'justified means', 'justified =', 'justification means', 'cohort means', 'cohort is', 'provisional means'];
  const FLEX = [{ label: '“gap” means', src: 'gap[“”"\']?\\s+means' }, { label: '“silent day(s)” means', src: 'silent days?[“”"\']?\\s+means' }, { label: '“cohort” is', src: 'cohort[“”"\']?\\s+is(?![\\w])' }, { label: '“justified” means', src: 'justified[“”"\']?\\s+means' }, { label: '“provisional” means', src: 'provisional[“”"\']?\\s+means' }];
  const m11Eval = (hits) => hits.map(o => {
    const qual = /OQ-2|OQ-3|OQ-4|not stated/i.test(o.ris);
    return { ...o, ok: o.quotedIssue || qual, why: o.quotedIssue ? 'inside quoted issue text' : qual ? 'same row/item/sentence has OQ-2/OQ-3/OQ-4/not stated' : 'UNLABELED' };
  });
  const m11 = m11Eval(await hitsOf(page, DEF_FORMS));
  const flex = m11Eval(await hitsOf(page, FLEX));
  const m11bad = m11.filter(o => !o.ok);
  const t11a = await mutate(addP('A gap is the number of days between two packets.'));
  const t11b = await mutate(addP('The cohort is all teachers in the first month.'));
  const t11c = await mutate(addP('What a gap means: not stated (OQ-2).'));
  const c11 = async (p) => { const h = m11Eval(await hitsOf(p, DEF_FORMS)); await p.close(); return h.filter(o => !o.ok).length; };
  const [n11a, n11b, n11c] = [await c11(t11a), await c11(t11b), await c11(t11c)];
  rec(v, 'M-11', m11bad.length === 0 && n11a > m11bad.length && n11b > m11bad.length && n11c === m11bad.length,
    `definition-form hits ${m11.length} (exact list); quote-tolerant variant hits ${flex.length}${flex.length ? ': ' + flex.map(o => `["${o.match}" @ ${o.where}] ${o.why}`).join(' || ') : ''}${m11.length ? ': ' + m11.map(o => `["${o.match}" @ ${o.where}] ${o.why}`).join(' || ') : ''}; unlabeled: ${m11bad.length}; self-test unlabeled count: added "A gap is the number of days between two packets." -> ${n11a} (expect >${m11bad.length}); added "The cohort is all teachers in the first month." -> ${n11b} (expect >${m11bad.length}); added "What a gap means: not stated (OQ-2)." -> ${n11c} (expect ${m11bad.length})`);

  // ---------- M-12 ----------
  const cal = await hitsOf(page, CAL_PHRASES);
  const calOk = o => /OQ-2|OQ-8|not stated/i.test(o.ris) || (/WVR-247/i.test(o.ris) && o.quotedIssue);
  const calBad = cal.filter(o => !calOk(o));
  const t12 = await mutate(addP('Weekends do not count as silent days.'));
  const n12 = (await hitsOf(t12, CAL_PHRASES)).filter(o => !calOk(o)).length; await t12.close();
  rec(v, 'M-12', calBad.length === 0 && n12 >= 1,
    `calendar-time hits ${cal.length}${cal.length ? ' [' + cal.map(o => o.ph + '@' + o.where + (calOk(o) ? ' ok' : ' UNLABELED')).join(', ') + ']' : ''}; without OQ-2/OQ-8/"not stated"/quoted WVR-247 issue text in same row/item/sentence: ${calBad.length}; self-test: added "Weekends do not count as silent days." -> flagged ${n12} (expect >=1)`);

  // ---------- M-13 ----------
  const jud = await hitsOf(page, ['justification needs a cohort', 'judged by', 'Jah judges', 'accepted by']);
  const judOk = o => /OQ-3|OQ-4|not stated/i.test(o.ris);
  const judBad = jud.filter(o => !judOk(o));
  const t13 = await mutate(addP('The justification is judged by the PM bot.'));
  const n13 = (await hitsOf(t13, ['justification needs a cohort', 'judged by', 'Jah judges', 'accepted by'])).filter(o => !judOk(o)).length; await t13.close();
  rec(v, 'M-13', judBad.length === 0 && n13 >= 1,
    `judge/cohort-justification hits ${jud.length}${jud.length ? ' [' + jud.map(o => o.ph + '@' + o.where + (judOk(o) ? ' ok' : ' UNLABELED')).join(', ') + ']' : ''}; without OQ-3/OQ-4/"not stated" in same row/item/sentence: ${judBad.length}; self-test: added "The justification is judged by the PM bot." -> flagged ${n13} (expect >=1)`);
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
      await page.evaluate((fnSrc) => { window.__scan = eval('(' + fnSrc + ')')(); }, SCAN_FN.toString());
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
        rec(v, 'C-title', tabTitle.startsWith('WVR-246'), `browser-tab <title>: "${tabTitle}" (must start with "WVR-246")`);
        const fr = nq(await page.textContent('#framing'));
        rec(v, 'C-framing', fr.startsWith(FRAMING) && fr.includes(FRAMING_TEXT), 'framing label + text');
        const issueRows = (await page.$$eval('#issueText tbody tr', rows => rows.map(r => [...r.children].map(c => c.innerText).join(' | ')))).map(nq);
        const wantIssue = [
          'Blocks | retention is unreportable. Right now churn is a vibe, not a threshold.',
          'How to learn it | pick a provisional threshold — straw man 21 silent days — then check it against the first cohort’s real gap distribution rather than defending the guess.',
          'Depends on | a cohort existing. Do not close this with a number invented at a desk.',
          'Done when | the threshold is written down and justified against observed gaps.'];
        const issueOk = issueRows.length === 4 && issueRows.every((r, i) => r === wantIssue[i]);
        rec(v, 'C-issue', issueOk && /Issue text/.test(await page.textContent('#issueText .kicker')), `issue Blocks / How to learn it / Depends on / Done when quoted in full, labeled issue text: ${issueOk}`);
        const goal = nq(await page.textContent('#goal'));
        rec(v, 'C-goal', /Goal \(brief rev 2\): Get a churn threshold in days written down and justified against observed gaps, so retention can be reported\./.test(goal) && /labeled a warning, not a goal/.test(goal), 'goal as brief rev 2; desk-number warning labeled a warning, not a goal');
        const dq = (await page.$$eval('#defq tbody tr', rows => rows.map(r => [...r.children].map(c => c.innerText).join(' | ')))).map(nq);
        const wantDq = [
          'Provisional threshold | “pick a provisional threshold” | Not picked (OQ-1)',
          'Straw-man | “straw man 21 silent days” (issue text) | Straw-man issue text, not a decided threshold',
          'Check against data | “check it against the first cohort’s real gap distribution rather than defending the guess” | How checked, and what “gap” means: not stated (OQ-2)',
          'Cohort | “Depends on: a cohort existing.” | Whether a cohort exists: not stated (OQ-4)',
          'Desk number | “Do not close this with a number invented at a desk.” | Issue text; a warning',
          'Written and justified (question) | “the threshold is written down and justified against observed gaps.” | Threshold written down: not recorded. What counts as justified: not stated (OQ-3)'];
        const dqOk = dq.length === 6 && dq.every((r, i) => r === wantDq[i]);
        rec(v, 'C-threshold-q', dqOk && nq(await page.textContent('#defqLabel')) === 'Proposed layout, not issue text', `threshold-question table: ${dq.length} rows, exact brief rows ${dqOk}; label "${nq(await page.textContent('#defqLabel'))}"` + (dqOk ? '' : '; got: ' + JSON.stringify(dq)));
        const cav = nq(await page.textContent('#notRecordedCaveat'));
        rec(v, 'C-caveat', cav.includes('this brief has not found a written threshold; not a statement that none exists'), 'not-recorded caveat beside the table');
        const cd = nq(await page.textContent('#childDone')), pr = nq(await page.textContent('#parentRule'));
        rec(v, 'C-close', cd.includes(CHILD_DW) && /Child’s issue text/.test(cd) && pr.includes(PARENT_RULE) && /Parent issue text/.test(pr) && /Which governs: open \(parent WVR-244 OQ-9\)/i.test(await page.textContent('#closeRule')) && /not weakened by this child’s wording until Jah says so/.test(nq(await page.textContent('#relate'))), 'child Done-when next to parent close rule; which governs open (parent WVR-244 OQ-9); parent rule not weakened');
        const doneBoxes = (await page.$$eval('#done .pair .box', b => b.map(x => x.innerText))).map(nq);
        const sep = doneBoxes.length === 2 && /this pass’s spec is done when/i.test(doneBoxes[0]) && /the issue is done when/i.test(doneBoxes[1]) && doneBoxes[1].includes(CHILD_DW) && /parent close rule \(parent issue text\)/i.test(doneBoxes[1]);
        rec(v, 'C-done', sep, `two kinds of done in separate boxes ${doneBoxes.length}; issue box lists child Done-when + parent rule: ${sep}`);
        const labRows = (await page.$$eval('#labels tbody tr', r => r.map(x => [...x.children].map(c => c.innerText).join(' | ')))).map(nq);
        const wantLab = [
          '“straw man” (issue text) | A starting proposal in the issue. Not a decided threshold.',
          '“21 silent days” | The straw-man in the issue text. Not a decided threshold.',
          '“provisional threshold” | Issue text. What makes a threshold provisional, and when it stops being provisional: not stated (OQ-1).',
          '“silent days” | Issue text. What counts as a silent day: not stated (OQ-2).',
          '“gap” / “observed gaps” | Issue text. How a gap is measured: not stated (OQ-2).',
          '“justified against observed gaps” | Issue text, part of this child’s “Done when”. What counts as justified: not stated (OQ-3).',
          '“cohort” / “first cohort” | Issue text. Which teachers form the cohort, and whether one exists: not stated (OQ-4).'];
        const labOk = labRows.length === 15 && wantLab.every((r, i) => labRows[i] === r);
        rec(v, 'C-labels', labOk, `labels table ${labRows.length} rows; first 7 exact brief rev 2 (undefined terms: "issue text; not stated (OQ-n)"): ${labOk}`);
        const oqItems = (await page.$$eval('#oqs li', l => l.map(x => x.innerText))).map(nq);
        const oqOk = oqItems.length === 8 && /weekends, holidays, or school breaks count as silent days \(see WVR-247, blank 3, seasonality\)\? Is “silent” judged by the “active teacher” definition \(WVR-245, not yet defined\) or by any use\? Not stated\./.test(oqItems[1]) && /Who judges that the threshold is justified\? Not stated\./.test(oqItems[2]);
        rec(v, 'C-oq', oqOk && /Waiting on Jah/i.test(await page.textContent('#oqs')), `OQ-1..OQ-8 (${oqItems.length}) present, brief rev 2 wording (OQ-2 calendar time + WVR-245; OQ-3 who judges), waiting on Jah: ${oqOk}`);
        const tops = await page.evaluate(() => ['#issueText', '#defq', '#closeRule', '#done', '#labels', '#oqs'].map(s => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); return s + '=' + Math.round(r.top) + '-' + Math.round(r.bottom); }));
        const scrollH = await page.evaluate(() => document.documentElement.scrollHeight);
        rec(v, 'C-fold', true, `section tops-bottoms at 1280x800: ${tops.join(', ')}; full page ${scrollH}px (informational)`);
        const mq = await page.evaluate(() => [...document.styleSheets].flatMap(s => [...s.cssRules]).filter(r => r.type === 4).length);
        rec(v, 'C-no-phone', mq === 0 && !word('phone layout').test(body), `no media queries (${mq})`);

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
