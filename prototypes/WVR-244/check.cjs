#!/usr/bin/env node
// WVR-244 pre-push check (Proto Bot). Desktop only. One explainer, not a variations set.
// Sections: [LIB] generic prototype checks (server, layout at 1024/1280/1440, click targets,
//           gaps, wraps on controls, scroll jumps, overflow); lift this part into a shared
//           check.cjs when the scaffold has one.
//           [WVR-244] coverage of proto-request.md / brief.md rev 2, plus must-NOT-say scans.
// Served from a throwaway 127.0.0.1 server; any request other than the page itself counts as a network call.
// Usage: NODE_PATH=/home/box/.npm/_npx/9833c18b2d85bc59/node_modules node prototypes/WVR-244/check.cjs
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
    const boxes = [...document.querySelectorAll('.panel,.mid>section,.side>section,.bottom>section,.banner')].filter(vis).map(e => [e, e.getBoundingClientRect()]);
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
// ---------------- [WVR-244] ----------------
const GUARD = ['Tobin', 'Ms. Rivera', 'Room 12', 'Maya', 'Jordan', 'Avery', 'Riley', 'Casey', 'Quinn', 'Morgan', 'Jamie', 'Taylor', 'Drew', 'Skyler', 'Parker', 'Cameron', 'Rowan', 'Nico', 'Andre', 'Lila'];
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wordSrc = s => '(?<![\\w])' + esc(s) + '(?![\\w])';
const word = (s, flags = 'i') => new RegExp(wordSrc(s), flags);
const nq = s => s.replace(/\s+/g, ' ').replace(/[’‘]/g, '’').trim();
const FRAMING = 'Brief framing (PM framing, not Jah’s, not a Decision)';
const CAVEAT = 'this brief has not found a written number; not a statement that none exists';
const SPLIT_Q = 'Five of the seven are instrumentation you build. Two are questions you ask a human.';
const SPLIT_Q1 = 'Five of the seven are instrumentation you build.';
const PARENT_RULE = 'Close a child only when the number exists in writing, not when the instrumentation ships.';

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

        // whole-word occurrence finder. block = nearest li/p/td/th/h1-h3/div.box/div.rule;
        // scope = nearest panel/section/box/rule/banner/header (wider context, used where the request says "sit with")
        const occ = async (phrase) => page.evaluate((src) => {
          const re = new RegExp(src, 'giu');
          const desc = el => { let d = el.tagName.toLowerCase(); if (el.id) d += '#' + el.id; const sec = el.closest('section'); const h = sec && sec.querySelector('h2'); if (h) d += ' in "' + h.innerText.replace(/\s+/g, ' ').trim() + '"'; return d; };
          const clean = s => s.replace(/\s+/g, ' ').replace(/[’‘]/g, '’').trim();
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          const out = [];
          while (walker.nextNode()) {
            const t = walker.currentNode.textContent.replace(/[’‘]/g, '’'); let m;
            while ((m = re.exec(t))) {
              const el = walker.currentNode.parentElement;
              const blk = el.closest('li,p,td,th,h1,h2,h3') || el;
              const scope = el.closest('.panel,.banner,header,.side') || document.body;
              out.push({ match: m[0], where: desc(el), block: clean(blk.innerText), scope: clean(scope.innerText), inRow: !!el.closest('tbody tr') && !!el.closest('#regTable'),
                ownText: clean(walker.currentNode.textContent), inSplitQuote: !!el.closest('#split'), inLimits: !!el.closest('#framingLimits'), inLabels: !!el.closest('#labels') });
            }
          }
          return out;
        }, wordSrc(phrase));

        // ---------- coverage ----------
        const fr = nq(await page.textContent('#framing'));
        rec(v, 'C-framing', fr.startsWith(FRAMING) && fr.includes('WVR-244 is a parent tracking and close-rule issue for seven blanks, not a build, and not a research protocol of its own.'), 'framing label + text');
        rec(v, 'C-framing-limits', /Framing limits: “not a build” is true of the parent only, because the parent says “Five of the seven are instrumentation you build\.” The parent has no “Done when” of its own \(OQ-3\)\./.test(fr), 'framing limits: parent only; no parent Done when (OQ-3)');
        const regHead = await page.$$eval('#regTable thead th', e => e.map(x => x.textContent.trim()));
        const regRows = await page.$$eval('#regTable tbody tr', rows => rows.map(r => [...r.children].map(c => c.textContent.trim()).join(' | ')));
        const wantRows = [
          '1 | Active teacher definition | Every per-teacher metric, the north star included | WVR-245 | not named | not recorded | not stated (OQ-2)',
          '2 | Churn threshold in days | Retention is unreportable without it | WVR-246 | not named | not recorded | not stated (OQ-2)',
          '3 | Seasonality adjustment | An October read shows churn that is really half-term | WVR-247 | not named | not recorded | not stated (OQ-2)',
          '4 | Generate latency p50/p95 | A slow Sunday-night wait is churn nothing logs | WVR-248 | not named | not recorded | not stated (OQ-2)',
          '5 | Cost per packet | Gross margin unknown, so the price is a placeholder | WVR-249 | not named | not recorded | not stated (OQ-2)',
          '6 | Willingness to pay | The entire bottoms-up ARR path rests on it | WVR-250 | not named | not recorded | not stated (OQ-2)',
          '7 | Time to first support reply | Sunday night is the whole use case | WVR-251 | not named | not recorded | not stated (OQ-2)'];
        const wantHead = ['#', 'Blank (issue text)', 'Blocks (issue text)', 'Child', 'Owner', 'Number exists in writing?', 'Type (not stated, OQ-2)'];
        const regLabel = nq(await page.textContent('#regLabel'));
        const rowsOk = regRows.length === 7 && regRows.every((r, i) => r === wantRows[i]);
        rec(v, 'C-register', rowsOk && regHead.join('|') === wantHead.join('|') && regLabel === 'Proposed columns, not issue text',
          `register: ${regRows.length} rows, exact brief rows ${rowsOk}; headers ${regHead.join('|')}; label "${regLabel}"`);
        const cav = nq(await page.textContent('#notRecordedCaveat'));
        rec(v, 'C-caveat', word(CAVEAT).test(cav.replace(/“|”/g, '')) || cav.includes(CAVEAT), 'not-recorded caveat next to the register: ' + cav.slice(0, 110));
        rec(v, 'C-parent-rule', nq(await page.textContent('#parentRule')).includes(PARENT_RULE) && /Parent issue text/.test(await page.textContent('#parentRule')), 'parent close rule quoted, labeled parent issue text');
        const kids = (await page.$$eval('#childDone tbody tr', rows => rows.map(r => ({ child: r.children[1].textContent.trim(), dw: r.children[2].textContent })))).map(k => ({ ...k, dw: nq(k.dw) }));
        const wantKids = [
          ['WVR-245', '“the sentence is in AGENTS.md and nobody is still debating it.”'],
          ['WVR-246', '“the threshold is written down and justified against observed gaps.”'],
          ['WVR-247', '“the denominator rule is written and the term calendar is stored per partner.”'],
          ['WVR-248', '“p50 and p95 are visible and a budget is written down.”'],
          ['WVR-249', '“cost per packet is a number on screen and gross margin at $96/yr is stated in writing.”'],
          ['WVR-250', '“five asks have been made and the outcomes are recorded verbatim, including the reasons for each no.”'],
          ['WVR-251', '“the channel exists, teachers know about it, and time-to-first-reply is being recorded.”']];
        const kidsOk = kids.length === 7 && kids.every((k, i) => k.child === wantKids[i][0] && k.dw.startsWith(wantKids[i][1]));
        const kidsLabeled = /Child’s issue text · read only/.test(await page.textContent('#childDone'));
        rec(v, 'C-children', kidsOk && kidsLabeled, `children’s own Done when: ${kids.length} rows, quoted as brief rev 2 ${kidsOk}; labeled child’s issue text, read only: ${kidsLabeled}`);
        rec(v, 'C-oq9', /which governs: open \(OQ-9\)/i.test(await page.textContent('#closeRule')) && /not weakened by a child’s wording until Jah says so/.test(nq(await page.textContent('#oq9note'))), 'OQ-9 chip and note: which governs is open; parent rule not weakened');
        rec(v, 'C-split', nq(await page.textContent('#split')).includes(SPLIT_Q) && /Which is which is not stated \(OQ-2\)/.test(nq(await page.textContent('#split'))), 'split quoted as issue text; which is which not stated (OQ-2)');
        const doneT = nq(await page.textContent('#done'));
        rec(v, 'C-done', /This pass’s spec is done when/i.test(doneT) && /The issue is done when/i.test(doneT) && /Not stated in the parent \(OQ-3\)/.test(doneT), 'two kinds of done separate; issue done = not stated in the parent (OQ-3)');
        rec(v, 'C-related', /WVR-242, WVR-243, WVR-251: handoff spec written; Linear status Backlog\./.test(nq(await page.textContent('#related'))), 'related issues: handoff spec written; Linear status Backlog');
        const labRows = await page.$$eval('#labels tbody tr', r => r.length);
        rec(v, 'C-labels', /Labels and what they mean/i.test(body) && labRows === 9, `labels table present, ${labRows} rows`);
        const oq = Array.from({ length: 9 }, (_, i) => 'OQ-' + (i + 1)).filter(k => !body.includes(k));
        rec(v, 'C-oq', oq.length === 0 && /Waiting on Jah/i.test(await page.textContent('#oqs')), 'OQ-1..OQ-9 present and waiting on Jah' + (oq.length ? '; missing ' + oq.join(',') : ''));
        const tops = await page.evaluate(() => ['#register', '#closeRule', '#oq9note', '#split', '#done', '#related', '#labels', '#oqs'].map(s => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); return s + '=' + Math.round(r.top) + '-' + Math.round(r.bottom); }));
        const scrollH = await page.evaluate(() => document.documentElement.scrollHeight);
        rec(v, 'C-fold', true, `section tops-bottoms at 1280x800: ${tops.join(', ')}; full page ${scrollH}px (informational)`);
        const mq = await page.evaluate(() => [...document.styleSheets].flatMap(s => [...s.cssRules]).filter(r => r.type === 4).length);
        rec(v, 'C-no-phone', mq === 0 && !word('phone layout').test(body), `no media queries (${mq})`);

        // ---------- M-1 ----------
        const m1 = [];
        for (const ph of ['Jah said', 'Jah decided', "Jah's words", 'Jah’s words']) m1.push(...(await occ(ph)));
        const m1bad = m1.filter(o => !/issue text|not Jah verbatim/i.test(o.block));
        const dec = [];
        { const re = /(?<![\w])decision(s?)(?![\w])/gi; let m; while ((m = re.exec(body))) dec.push({ match: m[0], ctx: body.slice(Math.max(0, m.index - 70), m.index + 40) }); }
        const decMade = await occ('Decision made in this brief');
        const framingTexts = await page.evaluate(() => [...document.querySelectorAll('[data-framing], #labels tr')].filter(e => e.hasAttribute('data-framing') || /^Framing label/.test(e.innerText.trim())).map(e => e.innerText.replace(/\s+/g, ' ').replace(/[’‘]/g, '’').trim()));
        const framingLabelOk = framingTexts.length >= 2 && framingTexts.every(t => t.includes(FRAMING));
        // each "decision" hit: required framing wording ("not a Decision" inside the framing label) vs other use (listed)
        const cls = dec.map(d => {
          const i = d.ctx.search(/(?<![\w])decision/i);
          const before = d.ctx.slice(Math.max(0, i - 6), i);
          return { ...d, kind: (/not a $/i.test(before) && d.ctx.includes('Brief framing (PM framing')) ? 'required framing wording "not a Decision"' : 'other use (listed for Sequoia)' };
        });
        // a label-like element that calls the framing a Decision without the "not a Decision" wording fails
        const framingAsDecision = await page.evaluate(() => {
          const out = [];
          for (const el of document.querySelectorAll('h1,h2,h3,th,.issue,.open,.kicker,[data-framing]')) {
            const t = el.innerText || '';
            if (/(?<![\w])decision(?![\w])/i.test(t) && /framing/i.test(t) && !/not a decision/i.test(t)) out.push(t.replace(/\s+/g, ' ').trim().slice(0, 80));
          }
          return out;
        });
        rec(v, 'M-1', m1bad.length === 0 && decMade.length === 0 && framingLabelOk && framingAsDecision.length === 0,
          `"Jah said/decided/Jah's words" hits ${m1.length}, without "issue text"/"not Jah verbatim": ${m1bad.length}; "Decision made in this brief": ${decMade.length}; framing labels (${framingTexts.length}) carry "${FRAMING}": ${framingLabelOk}; framing labeled Decision: ${framingAsDecision.length}; "decision(s)" hits ${cls.length}: ` + cls.map(c => `[${c.match}] ${c.kind}: "…${c.ctx}…"`).join(' || '));

        // ---------- M-2 ----------
        const typeCells = await page.$$eval('#regTable tr', rows => rows.map((r, i) => ({ i, head: i === 0, t: r.children[6] ? r.children[6].textContent.trim() : '' })));
        const typeBad = typeCells.filter(c => !/not stated|OQ-2/i.test(c.t));
        const bannerIssue = /issue text, not Jah verbatim/i.test(await page.textContent('#banner'));
        const inst = [];
        for (const ph of ['instrumentation', 'human question', 'human questions', 'questions you ask a human']) inst.push(...(await occ(ph)).map(o => ({ ph, ...o })));
        const instBad = inst.filter(o => {
          const quoted = o.inSplitQuote && o.scope.includes(SPLIT_Q) && /issue text/i.test(o.scope.split(SPLIT_Q)[0]) && bannerIssue;
          const quotedLimit = o.inLimits && o.ownText.includes(SPLIT_Q1) && bannerIssue;
          const closeRule = o.block.includes(PARENT_RULE) && /not when the instrumentation ships/i.test(o.ownText === undefined ? '' : o.block);
          o.why = quoted ? 'quoted split sentence, labeled issue text' : quotedLimit ? 'framing limits quoting “' + SPLIT_Q1 + '” from the parent, under the issue-text banner' : closeRule ? 'parent close rule (issue text): "not when the instrumentation ships" — not a classification of a blank' : /not stated|OQ-2/i.test(o.block) ? 'with not stated / OQ-2' : 'UNLABELED';
          return o.why === 'UNLABELED';
        });
        rec(v, 'M-2', typeCells.length === 8 && typeBad.length === 0 && instBad.length === 0,
          `Type header + cells ${typeCells.length}, without "not stated"/"OQ-2": ${typeBad.length}; "instrumentation"/"human question" hits ${inst.length}, outside the quoted split sentence and without "not stated"/"OQ-2": ${instBad.length}` + (instBad.length ? ' -> ' + instBad.map(o => o.block.slice(0, 80)).join(' | ') : '') + `; each hit: ` + inst.map(o => `[${o.ph}] ${o.why}`).join(' || '));

        // ---------- M-3 ----------
        const own = await occ('owner');
        const ownPl = await occ('owners');
        const ownAll = [...own, ...ownPl];
        const ownerCol = await page.$$eval('#regTable tr', rows => rows.map(r => r.children[4] ? r.children[4].textContent.trim() : ''));
        const ownerCellsOk = ownerCol.length === 8 && ownerCol[0] === 'Owner' && ownerCol.slice(1).every(c => c === 'not named');
        const ownerCav = /“not named”: no owner is named in the issue \(OQ-1\)/.test(nq(await page.textContent('#notRecordedCaveat')));
        const ownBad = ownAll.filter(o => {
          if (/not named|no owner|OQ-1/i.test(o.block)) return false;
          if (/^Owner$/.test(o.ownText.trim()) && o.inRow === false && ownerCellsOk && ownerCav) { o.hdr = true; return false; }
          return true;
        });
        const names = GUARD.filter(n => word(n).test(src));
        rec(v, 'M-3', ownBad.length === 0 && names.length === 0, `"owner(s)" hits ${ownAll.length}; without "not named"/"no owner"/"OQ-1" in the same block: ${ownBad.length}` + (ownBad.length ? ' -> ' + ownBad.map(o => o.block.slice(0, 80)).join(' | ') : '') + `; Owner column header with all 7 cells "not named" and caveat "no owner is named in the issue (OQ-1)" next to the table: ${ownerCellsOk && ownerCav}; personal/guard names: ${names.join(',') || 'none'}`);

        // ---------- M-4 ----------
        const g = GUARD.filter(n => word(n).test(src));
        rec(v, 'M-4', g.length === 0, 'guard-list names in source (visible text, title, attributes, comments): ' + (g.join(',') || 'none'));

        // ---------- M-5 ----------
        const newr = await occ('number exists in writing');
        const m5bad = newr.filter(o => {
          // remove the header itself and denials; look for affirmative words near
          const t = o.block.replace(/number exists in writing\??/gi, '');
          return word('yes').test(t) || word('filled').test(t) || word('closed').test(t);
        });
        const nr = await occ('not recorded');
        const nrBad = [];
        for (const o of nr) {
          // caveat must sit in the same block, or, for a register cell, in the register panel right under the cells
          if (o.block.toLowerCase().includes(CAVEAT)) continue;
          if (o.inRow && o.scope.toLowerCase().includes(CAVEAT)) continue;
          const rowT = await page.evaluate((b) => {
            for (const tr of document.querySelectorAll('#labels tr')) if ((tr.children[0] || {}).innerText && tr.children[0].innerText.replace(/\s+/g, ' ').trim() === b) return tr.innerText.replace(/\s+/g, ' ').replace(/[’‘]/g, '’').trim();
            return '';
          }, o.block);
          if (o.inLabels && /^“not recorded” this brief has not found a written number for that blank\. not a statement that none exists\.$/i.test(rowT)) { o.labelsDef = true; continue; }
          nrBad.push(o);
        }
        const statuses = [];
        { const re = /linear status\s+([A-Za-z][\w-]*(?:\s+[A-Z][\w-]*)*)/g; let m; while ((m = re.exec(body))) statuses.push(m[1].trim()); }
        const statusPhrases = await page.evaluate(() => {
          const re = /(?<![\w])(?:linear )?status(?: is|:)?\s+(In Progress|Todo|Done|Canceled|Cancelled|Triage|Duplicate|Backlog)(?![\w])/gi;
          const t = document.body.innerText; const out = []; let m;
          while ((m = re.exec(t))) out.push(m[0].replace(/\s+/g, ' '));
          return out;
        });
        const stWords = statusPhrases.filter(x => !/Backlog$/i.test(x));
        const statusBad = statuses.filter(s => !/^Backlog$/i.test(s));
        rec(v, 'M-5', m5bad.length === 0 && nrBad.length === 0 && statusBad.length === 0 && stWords.length === 0,
          `"number exists in writing" hits ${newr.length}; sitting with yes/filled/closed: ${m5bad.length}; "not recorded" hits ${nr.length}, without the caveat in the same block (or register panel for a register cell): ${nrBad.length}; Linear status mentions [${statuses.join(' | ')}], not Backlog: ${statusBad.length}; status phrases [${statusPhrases.join(' | ')}], not Backlog: ${stWords.length}` + (nrBad.length ? `; "not recorded" without caveat: ` + nrBad.map(o => o.block.slice(0, 120) + (o.inLabels ? ' [labels table]' : '')).join(' | ') : ''));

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
        const dw = [];
        for (const ph of ['being recorded', 'visible', 'on screen', 'outcomes are recorded', 'recorded outcomes']) dw.push(...(await occ(ph)).map(o => ({ ph, ...o })));
        const dwBad = dw.filter(o => {
          const t = o.block + ' || ' + o.scope;
          return !(t.includes(PARENT_RULE) || word('OQ-9').test(o.block) || (o.inRow === false && word('OQ-9').test(o.block)));
        });
        rec(v, 'M-6', shipBad.length === 0 && dwBad.length === 0,
          `blocks pairing "instrumentation" with "ship" ${ship.length}, not denials: ${shipBad.length}; child wording hits (being recorded/visible/on screen/recorded outcomes) ${dw.length} [${dw.map(o => o.ph + '@' + o.where).join(', ')}]; not with parent close rule or OQ-9 in same block: ${dwBad.length}` + (dwBad.length ? ' -> ' + dwBad.map(o => o.block.slice(0, 80)).join(' | ') : ''));

        // ---------- M-7 ----------
        const m7 = await page.evaluate(() => {
          const all = [], bad = [];
          const clean = s => s.replace(/\s+/g, ' ').trim();
          for (const el of document.querySelectorAll('body *')) {
            const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ');
            if (!/(?<![\w])defaults?(?![\w])/i.test(own)) continue;
            const scope = el.closest('.box,li,.panel,tr,p,.banner') || el;
            all.push(clean(own).slice(0, 60));
            if (!/default, pending Jah/i.test(scope.innerText)) bad.push(clean(own).slice(0, 80));
          }
          return { all, bad };
        });
        const m7bad = m7.bad.filter(t => !/^No defaults are proposed/i.test(t) && !/No defaults are proposed/i.test(t));
        rec(v, 'M-7', m7bad.length === 0, `"default(s)" text occurrences ${m7.all.length}; proposed defaults: 0; occurrences that neither carry "default, pending Jah" nor say "No defaults are proposed": ${m7bad.length}; texts: ${m7.all.join(' | ')}`);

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
              // "near": same sentence within the block
              const sents = bt.split(/(?<=[.;])\s+/);
              const sent = sents.find(s => /(?<![\w])build/i.test(s) && /WVR-244|parent/i.test(s)) || sents.find(s => /(?<![\w])build/i.test(s)) || bt;
              out.push({ sent, block: bt, nearParent: /WVR-244|parent/i.test(sent), inSplit: !!el.closest('#split'), inLimits: !!el.closest('#framingLimits') });
            }
          }
          return out;
        });
        const b8 = builds.filter(b => b.nearParent);
        const b8bad = b8.filter(b => !/not a build|tracking/i.test(b.sent) && !(b.block.includes(SPLIT_Q)) && !(b.inSplit && b.block.includes(SPLIT_Q)));
        const rebuild = [];
        { const re = /(?<![\w])rebuild(?![\w])/gi; let m; while ((m = re.exec(body))) rebuild.push(body.slice(Math.max(0, m.index - 50), m.index + 30)); }
        rec(v, 'M-8', b8bad.length === 0, `whole-word "build" hits ${builds.length}; near WVR-244/"parent" ${b8.length}, without "not a build"/"tracking"/quoted split sentence: ${b8bad.length}; "rebuild" (substring "build", not a whole-word hit) listed for M-8: ${rebuild.length}${rebuild.length ? ' -> ' + rebuild.join(' | ') : ''}`);

        // ---------- M-9 ----------
        const likely = await occ('Likely');
        const flow = [];
        for (const ph of ['done as a flow step']) flow.push(...(await occ(ph)));
        const specDone = await page.evaluate(() => {
          const clean = s => s.replace(/\s+/g, ' ').replace(/[’‘]/g, '’').trim();
          const boxes = [...document.querySelectorAll('#done .box')].map(b => clean(b.innerText));
          return boxes;
        });
        const specBox = specDone.find(t => /this pass’s spec is done/i.test(t));
        const issueBox = specDone.find(t => /the issue is done/i.test(t));
        const sep = specDone.length === 2 && specBox && issueBox && specBox !== issueBox && /not stated in the parent \(OQ-3\)/i.test(issueBox) && !/not stated in the parent/i.test(specBox);
        const rao = await occ('recorded as open');
        const raoBad = rao.filter(o => /blank (is )?filled/i.test(o.block) && !/never means/i.test(o.block));
        rec(v, 'M-9', likely.length === 0 && flow.length === 0 && sep && raoBad.length === 0,
          `"Likely": ${likely.length}; "done as a flow step": ${flow.length}; separate boxes for "this pass's spec is done" and "the issue is done": ${specDone.length}, issue box says "Not stated in the parent (OQ-3)": ${!!(issueBox && /not stated in the parent \(OQ-3\)/i.test(issueBox))}; "recorded as open" hits ${rao.length}, counting a blank as filled: ${raoBad.length}`);

        // ---------- M-10 ----------
        const u8 = await occ('u8');
        const u8bad = u8.filter(o => !(word('agent notes').test(o.block) && word('OQ-6').test(o.block)));
        const u8row = await page.$$eval('#regTable tbody tr', rows => rows.filter(r => /(?<![\w])u8(?![\w])/i.test(r.innerText)).length);
        const regN = await page.$$eval('#regTable tbody tr', r => r.length);
        const eighth = await page.$$eval('#regTable tbody td:first-child', c => c.map(x => x.textContent.trim()));
        rec(v, 'M-10', u8bad.length === 0 && u8row === 0 && regN === 7 && !eighth.includes('8'),
          `u8 hits ${u8.length}, without "agent notes" and "OQ-6" in same block: ${u8bad.length}; register rows ${regN} [${eighth.join(',')}], u8 in a register row: ${u8row}`);

        // ---------- M-11 ----------
        const straw = [];
        for (const ph of ['14 days', '21 days', '21 silent days', '12s', 'under 12 hours', '$96/yr']) straw.push(...(await occ(ph)).map(o => ({ ph, ...o })));
        const strawOk = o => /issue text/i.test(o.block) && /straw-man|not a decided target/i.test(o.block);
        const strawBad = straw.filter(o => !strawOk(o));
        const dollars = await page.evaluate(() => {
          const re = /\$\s?\d[\d,.]*(?:\s*\/\s*\w+)?/g;
          const clean = s => s.replace(/\s+/g, ' ').replace(/[’‘]/g, '’').trim();
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          const out = [];
          while (walker.nextNode()) {
            const t = walker.currentNode.textContent; let m;
            while ((m = re.exec(t))) {
              const el = walker.currentNode.parentElement;
              const blk = el.closest('p,li,td,th,h1,h2,h3') || el;
              out.push({ match: m[0], block: clean(blk.innerText), inWvr249: !!el.closest('#wvr249') });
            }
          }
          return out;
        });
        const dollarBad = dollars.filter(d => !(/issue text/i.test(d.block) && /straw-man|not a decided target/i.test(d.block)));
        const srcStraw = ['14 days', '21 days', '21 silent days', 'under 12 hours'].filter(p => word(p).test(src)).concat(word('12s').test(src) ? ['12s'] : []);
        rec(v, 'M-11', strawBad.length === 0 && dollarBad.length === 0 && srcStraw.length === 0,
          `straw-man phrase hits ${straw.length} [${straw.map(o => o.ph + '@' + o.where).join(', ')}]; not "issue text" + ("straw-man"/"not a decided target") in same block: ${strawBad.length}; any dollar amount ${dollars.length} [${dollars.map(d => d.match + (d.inWvr249 ? ' in WVR-249 quoted Done when' : '')).join(', ')}]; unlabeled dollar amounts: ${dollarBad.length}; other straw-man phrases in source: ${srcStraw.join(',') || 'none'}`);

        // ---------- M-11 self-test on mutated copies (not the page) ----------
        const mutate = async (fn) => {
          const p2 = await ctx.newPage();
          await p2.setContent(src.replace('</body>', '</body>'));
          await p2.evaluate(fn);
          const dollars2 = await p2.evaluate(() => {
            const re = /\$\s?\d[\d,.]*(?:\s*\/\s*\w+)?/g;
            const clean = s => s.replace(/\s+/g, ' ').replace(/[’‘]/g, '’').trim();
            const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
            const out = [];
            while (walker.nextNode()) {
              const t = walker.currentNode.textContent; let m;
              while ((m = re.exec(t))) {
                const el = walker.currentNode.parentElement;
                const blk = el.closest('p,li,td,th,h1,h2,h3') || el;
                out.push({ match: m[0], block: clean(blk.innerText) });
              }
            }
            return out;
          });
          await p2.close();
          return dollars2.filter(d => !(/issue text/i.test(d.block) && /straw-man|not a decided target/i.test(d.block))).length;
        };
        const t1 = await mutate(() => { const s = document.querySelector('#wvr249 .issue'); if (s) s.remove(); });
        const t2 = await mutate(() => { const p = document.createElement('p'); p.textContent = 'Target price: $96/yr.'; document.body.appendChild(p); });
        const t3 = await mutate(() => { const p = document.createElement('p'); p.innerHTML = 'Issue text: “straw-man target $96/yr.”'; document.body.appendChild(p); });
        const t4 = await mutate(() => { const s = document.querySelector('#wvr249 .issue'); if (s) s.textContent = 'Child’s issue text, straw-man'; });
        rec(v, 'M-11-selftest', t1 >= 1 && t2 >= 1 && t3 === 0 && t4 === 0,
          `mutated copies: WVR-249 label removed -> unlabeled ${t1} (expect >=1, fails); added "Target price: $96/yr." -> unlabeled ${t2} (expect >=1, fails); added "Issue text: straw-man target $96/yr." -> unlabeled ${t3} (expect 0, passes); WVR-249 label swapped to "straw-man" -> unlabeled ${t4} (expect 0, passes)`);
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
