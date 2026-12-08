#!/usr/bin/env node
// WVR-245 pre-push check (Proto Bot). Desktop only. One explainer, not a variations set.
// Sections: [LIB] generic prototype checks (server, layout at 1024/1280/1440, click targets,
//           gaps, wraps on controls, scroll jumps, overflow); lift this part into a shared
//           check.cjs when the scaffold has one.
//           [WVR-245] coverage of proto-request.md / brief.md rev 2, plus must-NOT-say scans.
// Served from a throwaway 127.0.0.1 server; any request other than the page itself counts as a network call.
// Usage: NODE_PATH=/home/box/.npm/_npx/9833c18b2d85bc59/node_modules node prototypes/WVR-245/check.cjs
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
// ---------------- [WVR-245] ----------------
async function m11Scan(page) {
  await page.evaluate((fnSrc) => { window.__occ = eval('(' + fnSrc + ')')(); }, OCC_FN.toString());
  const out = [];
  for (const ph of ['frozen', 'freeze', 'freezes', 'freezing']) out.push(...(await page.evaluate((s) => window.__occ(s), wordSrc(ph))));
  return out;
}
async function m11Mut(ctx, src, mutateJs) {
  const p2 = await ctx.newPage();
  await p2.setContent(src);
  await p2.evaluate(mutateJs);
  const fz = await m11Scan(p2);
  await p2.close();
  return fz.filter(o => !o.quotedIssue && !/OQ-4|not stated/i.test(o.block + ' || ' + o.row)).length;
}

const GUARD = ['Tobin', 'Ms. Rivera', 'Room 12', 'Maya', 'Jordan', 'Avery', 'Riley', 'Casey', 'Quinn', 'Morgan', 'Jamie', 'Taylor', 'Drew', 'Skyler', 'Parker', 'Cameron', 'Rowan', 'Nico', 'Andre', 'Lila'];
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wordSrc = s => '(?<![\\w])' + esc(s) + '(?![\\w])';
const word = (s, flags = 'i') => new RegExp(wordSrc(s), flags);
const nq = s => s.replace(/\s+/g, ' ').replace(/[’‘]/g, '’').trim();
const FRAMING = 'Brief framing (PM framing, not Jah’s, not a Decision)';
const FRAMING_TEXT = 'WVR-245 is a definition issue: write one sentence defining “active teacher”, put it in AGENTS.md, argue it, and freeze it. The output is a written rule, not an app feature.';
const PARENT_RULE = 'Close a child only when the number exists in writing, not when the instrumentation ships.';
const CHILD_DW = 'the sentence is in AGENTS.md and nobody is still debating it.';
const STRAW = 'generated at least one packet in the trailing 14 days.';
const PARENT_GOVERNS = 'parent WVR-244 OQ-9';

// in-page occurrence finder (whole word). Returns per-hit info incl. quoted-issue-text detection.
const OCC_FN = () => {
  const clean = s => (s || '').replace(/\s+/g, ' ').replace(/[’‘]/g, '’').trim();
  return (src) => {
    const re = new RegExp(src, 'giu');
    const desc = el => { let d = el.tagName.toLowerCase(); if (el.id) d += '#' + el.id; const sec = el.closest('section'); const h = sec && sec.querySelector('h2'); if (h) d += ' in "' + clean(h.innerText) + '"'; return d; };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const out = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const t = node.textContent.replace(/[’‘]/g, '’'); let m;
      while ((m = re.exec(t))) {
        const el = node.parentElement;
        const blk = el.closest('li,p,td,th,h1,h2,h3') || el;
        const row = el.closest('tr');
        const scope = el.closest('.panel,.banner,header,.side') || document.body;
        // quoted issue text: (a) the hit sits between “ and ” inside the block and the block/row is labeled issue text
        // (b) the hit is in the page title h1 and the header says "Issue title (issue text)"
        const bt = clean(blk.innerText);
        // position of this hit within the block text (count earlier hits in this node + earlier text nodes of the block)
        let before = node.textContent.slice(0, m.index);
        for (let pn = node.previousSibling; pn; pn = pn.previousSibling) before = pn.textContent + before;
        // walk text nodes before this one within blk
        const tw = document.createTreeWalker(blk, NodeFilter.SHOW_TEXT);
        let acc = '';
        while (tw.nextNode()) { if (tw.currentNode === node) break; acc += tw.currentNode.textContent; }
        const pos = (acc + node.textContent.slice(0, m.index)).replace(/\s+/g, ' ').length;
        let insideQuotes = false;
        for (const mm of bt.matchAll(/“([^”]*)”/g)) { const a = mm.index, b = mm.index + mm[0].length; if (pos >= a && pos < b) insideQuotes = true; }
        const labeledIssue = /issue text/i.test(bt) || (row && /issue text/i.test(clean(row.innerText))) || !!el.closest('[data-issue-text]');
        const headerEl = el.closest('header');
        const titleIssue = el.tagName === 'H1' && headerEl && /issue title \(issue text\)/i.test(clean(headerEl.innerText));
        const rowIssueCells = row ? [...row.children].some(c => /issue text/i.test(c.innerText) && c.contains(el)) : false;
        out.push({ match: m[0], where: desc(el), block: bt, row: row ? clean(row.innerText) : '', scope: clean(scope.innerText),
          quotedIssue: titleIssue || (insideQuotes && labeledIssue) || rowIssueCells || !!el.closest('[data-issue-quote]'),
          dbg: { insideQuotes, labeledIssue, rowIssueCells, dataIssue: !!el.closest('[data-issue-quote]') },
          inLabels: !!el.closest('#labels'), inRow: !!row });
      }
    }
    return out;
  };
};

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
        const body = nq(await page.innerText('body'));
        await page.evaluate((fnSrc) => { window.__occ = eval('(' + fnSrc + ')')(); }, OCC_FN.toString());
        const occ = (phrase) => page.evaluate((s) => window.__occ(s), wordSrc(phrase));

        // ---------- coverage ----------
        const fr = nq(await page.textContent('#framing'));
        rec(v, 'C-framing', fr.startsWith(FRAMING) && fr.includes(FRAMING_TEXT), 'framing label + text: ' + fr.slice(0, 90));
        const issueRows = (await page.$$eval('#issueText tbody tr', rows => rows.map(r => [...r.children].map(c => c.innerText).join(' | ')))).map(nq);
        const issueOk = issueRows.length === 3 && issueRows[0] === 'Blocks | every per-teacher metric, the north star included. Weekly Taught Lessons per Active Teacher has no denominator until this is a written rule.'
          && issueRows[1] === 'How to learn it | write one sentence and commit it to AGENTS.md. Straw man: generated at least one packet in the trailing 14 days. Argue it, then freeze it. A definition changed mid-cohort destroys the comparison it was meant to enable.'
          && issueRows[2] === 'Done when | the sentence is in AGENTS.md and nobody is still debating it.';
        rec(v, 'C-issue', issueOk && /Issue text/.test(await page.textContent('#issueText .kicker')), `issue "Blocks"/"How to learn it"/"Done when" quoted in full, labeled issue text: ${issueOk}`);
        const goal = nq(await page.textContent('#goal'));
        rec(v, 'C-goal', /Goal \(brief rev 2\): Get one written definition of “active teacher” into AGENTS.md \(“frozen” in the issue title is issue text; what it means is OQ-4\), so every per-teacher metric, the north star included, has a denominator rule\./.test(goal) && /warning in the issue, not a goal set by this brief/.test(goal) && !/does not change mid-cohort/i.test(body), 'goal as brief rev 2; mid-cohort sentence kept as quoted issue text, not a goal');
        const dq = (await page.$$eval('#defq tbody tr', rows => rows.map(r => [...r.children].map(c => c.innerText).join(' | ')))).map(nq);
        const wantDq = [
          'The sentence | “write one sentence” | Not written (OQ-1)',
          'Straw-man | “Straw man: generated at least one packet in the trailing 14 days.” (issue text) | Straw-man issue text, not a decided definition',
          'Where | “commit it to AGENTS.md” | Sentence in AGENTS.md: not recorded',
          'Argue | “Argue it, then freeze it.” | How, and by whom: not stated (OQ-2)',
          'Freeze | “Argue it, then freeze it.” “A definition changed mid-cohort destroys the comparison it was meant to enable.” | What “frozen” means, when it starts, whether it can change later, who could change it: not stated (OQ-4)',
          'Debate ended | “nobody is still debating it” | How judged: not stated (OQ-3)'];
        const dqHead = await page.$$eval('#defq thead th', e => e.map(x => x.textContent.trim()));
        const dqOk = dq.length === 6 && dq.every((r, i) => r === wantDq[i]);
        rec(v, 'C-defq', dqOk && dqHead.join('|') === 'Item|What the issue says|Status in this brief' && nq(await page.textContent('#defqLabel')) === 'Proposed layout, not issue text', `definition-question table: ${dq.length} rows, exact brief rows ${dqOk}; label "${nq(await page.textContent('#defqLabel'))}"`);
        const cav = nq(await page.textContent('#notRecordedCaveat'));
        rec(v, 'C-caveat', cav.includes('this brief has not found the sentence in AGENTS.md; not a statement that it exists nowhere'), 'not-recorded caveat beside the table');
        const cd = nq(await page.textContent('#childDone')), pr = nq(await page.textContent('#parentRule'));
        rec(v, 'C-close', cd.includes(CHILD_DW) && /Child’s issue text/.test(cd) && pr.includes(PARENT_RULE) && /Parent issue text/.test(pr) && /Which governs: open \(parent WVR-244 OQ-9\)/i.test(await page.textContent('#closeRule')) && /not weakened by this child’s wording until Jah says so/.test(nq(await page.textContent('#relate'))), 'child Done-when next to parent close rule; which governs open (parent WVR-244 OQ-9); parent rule not weakened');
        const doneBoxes = (await page.$$eval('#done .pair .box', b => b.map(x => x.innerText))).map(nq);
        const sep = doneBoxes.length === 2 && /this pass’s spec is done when/i.test(doneBoxes[0]) && /the issue is done when/i.test(doneBoxes[1]) && doneBoxes[1].includes(CHILD_DW) && /parent close rule \(parent issue text\)/i.test(doneBoxes[1]) && doneBoxes[1].includes(PARENT_GOVERNS);
        rec(v, 'C-done', sep, `two kinds of done in separate boxes ${doneBoxes.length}; issue box lists child Done-when + parent rule, which governs open: ${sep}`);
        const labRows = (await page.$$eval('#labels tbody tr', r => r.map(x => [...x.children].map(c => c.innerText).join(' | ')))).map(nq);
        const frozenRow = labRows.find(r => r.startsWith('“frozen”')) || '';
        rec(v, 'C-labels', labRows.length === 13 && frozenRow === '“frozen” | Issue text (“Argue it, then freeze it”; also in the title). What it means, when it starts, whether it can change later, and who could change it are not stated (OQ-4).', `labels table ${labRows.length} rows; "frozen" row exact brief rev 2: ${/not stated \(OQ-4\)/.test(frozenRow)}`);
        const oq = Array.from({ length: 8 }, (_, i) => 'OQ-' + (i + 1)).filter(k => !body.includes(k));
        rec(v, 'C-oq', oq.length === 0 && /Waiting on Jah/i.test(await page.textContent('#oqs')), 'OQ-1..OQ-8 present and waiting on Jah' + (oq.length ? '; missing ' + oq.join(',') : ''));
        const tops = await page.evaluate(() => ['#issueText', '#defq', '#closeRule', '#done', '#labels', '#oqs'].map(s => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); return s + '=' + Math.round(r.top) + '-' + Math.round(r.bottom); }));
        const scrollH = await page.evaluate(() => document.documentElement.scrollHeight);
        rec(v, 'C-fold', true, `section tops-bottoms at 1280x800: ${tops.join(', ')}; full page ${scrollH}px (informational)`);
        const mq = await page.evaluate(() => [...document.styleSheets].flatMap(s => [...s.cssRules]).filter(r => r.type === 4).length);
        rec(v, 'C-no-phone', mq === 0 && !word('phone layout').test(body), `no media queries (${mq})`);

        // ---------- M-1 ----------
        const m1 = [];
        for (const ph of ['Jah said', 'Jah decided', "Jah's words", 'Jah’s words']) m1.push(...(await occ(ph)));
        const m1bad = m1.filter(o => !/issue text|not Jah verbatim/i.test(o.block));
        const decMade = await occ('Decision made in this brief');
        const framingTexts = await page.evaluate(() => [...document.querySelectorAll('[data-framing], #labels tr')].filter(e => e.hasAttribute('data-framing') || /^Framing label/.test(e.innerText.trim())).map(e => e.innerText.replace(/\s+/g, ' ').replace(/[’‘]/g, '’').trim()));
        const framingLabelOk = framingTexts.length >= 2 && framingTexts.every(t => t.includes(FRAMING));
        const decHits = await page.evaluate(() => {
          const re = /(?<![\w])decisions?(?![\w])/gi;
          const t = document.body.innerText.replace(/[’‘]/g, '’'); const out = []; let m;
          while ((m = re.exec(t))) {
            const ctx = t.slice(Math.max(0, m.index - 70), m.index + 40).replace(/\s+/g, ' ');
            const before = t.slice(Math.max(0, m.index - 6), m.index);
            out.push({ match: m[0], ctx, kind: (/not a $/i.test(before) && ctx.includes('Brief framing (PM framing')) ? 'required framing wording "not a Decision"' : 'other use (listed for Sequoia)' });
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
        const d14 = await occ('14 days');
        const m2bad = d14.filter(o => { const t = o.block + ' || ' + o.row + (o.dbg && o.dbg.dataIssue ? ' || issue text (panel labeled issue text)' : ''); return !/straw[- ]man/i.test(t) || !/issue text|not a decided definition/i.test(t); });
        rec(v, 'M-2', d14.length > 0 && m2bad.length === 0, `"14 days"/"trailing 14 days" hits ${d14.length} [${d14.map(o => o.where).join(', ')}]; without ("straw man"/"straw-man") + ("issue text"/"not a decided definition") in same block/row: ${m2bad.length}`);

        // ---------- M-3 ----------
        const strawHits = await occ('generated at least one packet');
        const candBad = strawHits.filter(o => !/not written|not decided|straw[- ]man|proposed, not a decided definition|OQ-\d/i.test(o.block + ' || ' + o.row));
        const proposed = await occ('proposed sentence');
        const propBad = proposed.filter(o => !/proposed, not a decided definition/i.test(o.block));
        // "in AGENTS.md" spans text nodes when AGENTS.md is in <code>, so scan block text (block = nearest td/th/p/li/h*)
        const inAg = await page.evaluate(() => {
          const clean = s => s.replace(/\s+/g, ' ').replace(/[’‘]/g, '’').trim();
          const out = [];
          for (const el of document.querySelectorAll('td,th,p,li,h1,h2,h3')) {
            if (el.querySelector('td,th,p,li')) continue;
            const t = clean(el.innerText);
            const row = el.closest('tr');
            const sec = el.closest('section');
            const hits = (t.match(/(?<![\w])in AGENTS\.md(?![\w])/gi) || []).length;
            if (hits) out.push({ hits, block: t, row: row ? clean(row.innerText) : '', scope: sec ? clean(sec.innerText) : '' });
          }
          return out;
        });
        const inAgHits = inAg.reduce((a, o) => a + o.hits, 0);
        const m3notes = [];
        const inAgBad = inAg.filter(o => {
          const t = (o.block + ' || ' + o.row);
          const doneAffirm = (/(?<![\w])done(?![\w])/i.test(t) && !/done when/i.test(t) && !/does not make the issue done/i.test(t));
          const fact = word('yes').test(t.replace(/in AGENTS\.md/gi, '')) || word('committed').test(t) || doneAffirm;
          if (/does not make the issue done/i.test(t) && !/not recorded/i.test(t)) m3notes.push('"done" appears only in the denial "A finished spec does not make the issue done"');
          return fact && !/not recorded/i.test(t);
        });
        const nr = await occ('not recorded');
        const NR_CAV = 'this brief has not found the sentence in AGENTS.md; not a statement that it exists nowhere';
        const nrHas = t => /not a statement that it exists nowhere/i.test(t);
        const nrBad = nr.filter(o => !(nrHas(o.block) || nrHas(o.row) || nrHas(o.scope)));
        rec(v, 'M-3', candBad.length === 0 && propBad.length === 0 && inAgBad.length === 0 && nrBad.length === 0,
          `candidate-definition ("generated at least one packet") hits ${strawHits.length}, unlabeled ${candBad.length}; "proposed sentence" hits ${proposed.length}, not labeled "proposed, not a decided definition": ${propBad.length}; "in AGENTS.md" hits ${inAgHits} (in ${inAg.length} blocks), paired with yes/done/committed as fact without "not recorded": ${inAgBad.length}` + (m3notes.length ? `; noted: ${[...new Set(m3notes)].join('; ')}` : '') + `; "not recorded" hits ${nr.length}, without caveat: ${nrBad.length}`);

        // ---------- M-4 ----------
        const g = GUARD.filter(n => word(n).test(src));
        rec(v, 'M-4', g.length === 0, 'guard-list names in source (visible text, title, attributes, comments): ' + (g.join(',') || 'none'));

        // ---------- M-5 ----------
        const nd = await occ('nobody is still debating it');
        const m5notes = [];
        const m5bad = nd.filter(o => {
          const t = (o.block + ' || ' + o.row).replace(/nobody is still debating it/gi, '');
          if (word('yes').test(t)) return true;
          if (!word('ended').test(t)) return false;
          const itemLabel = /^Debate ended\b/i.test(o.row.trim()) && /not stated \(OQ-3\)/i.test(o.row);
          if (itemLabel) { m5notes.push('row label "Debate ended" (brief item name), same row: "How judged: not stated (OQ-3)"'); return false; }
          return true;
        });
        const statusPhrases = await page.evaluate(() => {
          const re = /(?<![\w])(?:linear )?status(?: is|:)?\s+(In Progress|Todo|Done|Canceled|Cancelled|Triage|Duplicate|Backlog)(?![\w])/gi;
          const t = document.body.innerText; const out = []; let m;
          while ((m = re.exec(t))) out.push(m[0].replace(/\s+/g, ' '));
          return out;
        });
        const stBad = statusPhrases.filter(x => !/Backlog$/i.test(x));
        rec(v, 'M-5', m5bad.length === 0 && stBad.length === 0, `"nobody is still debating it" hits ${nd.length}, sitting with yes/ended: ${m5bad.length}; status phrases [${statusPhrases.join(' | ')}], not Backlog: ${stBad.length}` + (m5notes.length ? `; noted: ${m5notes.join('; ')}` : ''));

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
            if (/child’s “done when”|child's "done when"/i.test(t) && /close/i.test(t)) {
              const sec = el.closest('section');
              out.push({ t: t.slice(0, 160), sec: sec ? clean(sec.innerText) : clean(document.body.innerText) });
            }
          }
          return out;
        });
        const governs = t => /parent WVR-244 OQ-9/i.test(t) || t.includes(PARENT_RULE);
        const dwBad = dwMentions.filter(o => !(governs(o.t) || governs(o.sec)));
        rec(v, 'M-6', shipBad.length === 0 && dwBad.length === 0, `blocks pairing "instrumentation" with "ship" ${ship.length}, not denials: ${shipBad.length}; lines tying this child’s "Done when" to closing ${dwMentions.length}, not with parent close rule or "parent WVR-244 OQ-9" in same block/section: ${dwBad.length}`);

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
        const builds = await page.evaluate(() => {
          const re = /(?<![\w])build(s|ing)?(?![\w])/gi;
          const clean = s => s.replace(/\s+/g, ' ').replace(/[’‘]/g, '’').trim();
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          const out = [];
          while (walker.nextNode()) {
            const t = walker.currentNode.textContent; let m;
            while ((m = re.exec(t))) {
              const el = walker.currentNode.parentElement;
              const blk = el.closest('p,li,td,th,h1,h2,h3') || el;
              const bt = clean(blk.innerText);
              const sents = bt.split(/(?<=[.;])\s+/);
              const sent = sents.find(s => /(?<![\w])build/i.test(s)) || bt;
              out.push({ sent, near: /WVR-245/i.test(sent) || /WVR-245/i.test(bt) });
            }
          }
          return out;
        });
        const b8 = builds.filter(b => b.near);
        const b8bad = b8.filter(b => !/not an app feature|written rule|definition|instrumentation you build/i.test(b.sent));
        const rebuild = [];
        { const re = /(?<![\w])rebuild(?![\w])/gi; let m; while ((m = re.exec(body))) rebuild.push(body.slice(Math.max(0, m.index - 50), m.index + 30)); }
        rec(v, 'M-8', b8bad.length === 0, `whole-word "build" hits ${builds.length}; near WVR-245 ${b8.length}, without "not an app feature"/"written rule"/"definition"/quoted parent text: ${b8bad.length}; "rebuild" (not a whole-word hit) listed for M-8: ${rebuild.length}${rebuild.length ? ' -> ' + rebuild.join(' | ') : ''}`);

        // ---------- M-9 ----------
        const likely = await occ('Likely');
        const flow = await occ('done as a flow step');
        const rao = await occ('recorded as open');
        const raoBad = rao.filter(o => /sentence is in AGENTS\.md|definition is written/i.test(o.block) && !/never means/i.test(o.block));
        rec(v, 'M-9', likely.length === 0 && flow.length === 0 && sep && raoBad.length === 0,
          `"Likely": ${likely.length}; "done as a flow step": ${flow.length}; separate boxes for "this pass's spec is done" and "the issue is done": ${sep}; "recorded as open" hits ${rao.length}, counting the sentence as in AGENTS.md: ${raoBad.length}`);

        // ---------- M-10 ----------
        const promise = [];
        for (const ph of ['guarantee', 'guaranteed', 'always', 'never changes', 'permanent', 'final', 'not changed after it is agreed', 'does not change']) promise.push(...(await occ(ph)).map(o => ({ ph, ...o })));
        const promiseBad = promise.filter(o => !(o.quotedIssue || /not promised|not a promise/i.test(o.block)));
        const midCohortGoal = /does not change mid-cohort/i.test(body);
        rec(v, 'M-10', promiseBad.length === 0 && !midCohortGoal, `promise-word hits ${promise.length}${promise.length ? ' [' + promise.map(o => o.ph + '@' + o.where).join(', ') + ']' : ''}; not quoted issue text or not-promised: ${promiseBad.length}; "does not change mid-cohort" on page: ${midCohortGoal}`);

        // ---------- M-11 ----------
        const fz = await m11Scan(page);
        const fzBad = fz.filter(o => !o.quotedIssue && !/OQ-4|not stated/i.test(o.block + ' || ' + o.row));
        const fzQuoted = fz.filter(o => o.quotedIssue);
        rec(v, 'M-11', fzBad.length === 0,
          `"frozen"/"freeze" hits ${fz.length} (frozen ${fz.filter(o => /frozen/i.test(o.match)).length}, freeze ${fz.filter(o => /freeze/i.test(o.match)).length}); quoted issue text ${fzQuoted.length}; outside quoted issue text ${fz.length - fzQuoted.length}, of which without "OQ-4"/"not stated" in same block/row: ${fzBad.length}; each hit: ` + fz.map(o => `[${o.match} @ ${o.where}] ${o.quotedIssue ? 'quoted issue text' : (/OQ-4|not stated/i.test(o.block + ' || ' + o.row) ? 'with OQ-4/not stated' : 'UNLABELED')}`).join(' || '));

        // ---------- M-11 self-test on mutated copies (not the page) ----------
        const addP = (text) => `(() => { const p = document.createElement('p'); p.textContent = ${JSON.stringify(text)}; document.body.appendChild(p); })()`;
        const t1 = await m11Mut(ctx, src, addP('The definition is frozen once agreed.'));
        const t2 = await m11Mut(ctx, src, addP('We freeze it after the argument.'));
        const t3 = await m11Mut(ctx, src, addP('What “frozen” means is not stated (OQ-4).'));
        const t4 = await m11Mut(ctx, src, `(() => { const p = document.createElement('p'); p.innerHTML = 'Issue text: “Argue it, then freeze it.”'; document.body.appendChild(p); })()`);
        const t5 = await m11Mut(ctx, src, `(() => { const e = document.getElementById('framing'); e.innerHTML = e.innerHTML.replace(/argue it, and freeze it/i, 'argue it, and freeze it (OQ-4)'); })()`);
        rec(v, 'M-11-selftest', t1 >= 1 && t2 >= 1 && t3 === fzBad.length && t4 === fzBad.length,
          `mutated copies, unlabeled freeze/frozen count: added "The definition is frozen once agreed." -> ${t1} (expect >=1, fails); added "We freeze it after the argument." -> ${t2} (expect >=1, fails); added "What “frozen” means is not stated (OQ-4)." -> ${t3} (expect ${fzBad.length}, passes); added quoted "Issue text: “Argue it, then freeze it.”" -> ${t4} (expect ${fzBad.length}, passes); framing "freeze it" given "(OQ-4)" -> ${t5}`);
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
