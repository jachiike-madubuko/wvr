#!/usr/bin/env node
// WVR-243 pre-push check (Proto Bot). Desktop only. One explainer, not a variations set.
// Sections: [LIB] generic prototype checks (server, layout at 1024/1280/1440, click targets,
//           gaps, wraps on controls, scroll jumps, overflow); lift this part into a shared
//           check.cjs when the scaffold has one.
//           [WVR-243] coverage of proto-request.md / brief.md rev 2, plus must-NOT-say scans.
// Served from a throwaway 127.0.0.1 server; any request other than the page itself counts as a network call.
// Usage: NODE_PATH=/workspace/proto-bot/wvr231-test/node_modules node prototypes/WVR-243/check.cjs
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
    const boxes = [...document.querySelectorAll('.stage,.lower>section,.midrow>section,.banner')].filter(vis).map(e => [e, e.getBoundingClientRect()]);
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
// ---------------- [WVR-243] ----------------
const GUARD = ['Tobin', 'Rivera', 'Room 12', 'Maya', 'Jordan', 'Avery', 'Riley', 'Casey', 'Quinn', 'Morgan', 'Jamie', 'Taylor', 'Drew', 'Skyler', 'Parker', 'Cameron', 'Rowan', 'Nico', 'Andre', 'Lila'];
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const word = s => new RegExp('\\b' + esc(s) + '\\b', 'i');

(async () => {
  const srv = await serve();
  const BASE = `http://127.0.0.1:${srv.address().port}/`;
  let browser;
  try { browser = await chromium.launch(); } catch (e) { browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }); }
  const SH = process.env.SHOTS;

  for (const v of VARS) {
    const url = BASE + v + '/index.html';
    const src = fs.readFileSync(path.join(DIR, v, 'index.html'), 'utf8');
    rec(v, 'self-contained', !/<script[^>]+src=|<link[^>]+href=|@import|https?:\/\//i.test(src.replace(/https?:\/\/www\.w3\.org/gi, '')), 'inline only, no external URLs or imports');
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
        const body = await page.innerText('body');
        const full = src; // includes title, attributes, comments
        const norm = s => s.replace(/\s+/g, ' ').trim();

        // ---------- coverage of proto-request "What to show" ----------
        rec(v, 'C-flow', (await page.$$('.stage')).length === 3 && /before the test/i.test(body) && /after the test/i.test(body), 'before / during / after columns present');
        const tops = await page.evaluate(() => ['before','during','after','exposure','sheet','stimuli','acceptance','oqs'].map(id => { const e = document.getElementById(id); return [id, e ? Math.round(e.getBoundingClientRect().top) : 'missing']; }));
        rec(v, 'C-fold-flow', tops.slice(0, 3).every(([, t]) => typeof t === 'number' && t < 800), `column tops at 1280x800: ${tops.map(x => x.join('=')).join(', ')}`);
        rec(v, 'C-gate1', /Gate 1 — consent, and storage and retention/i.test(body) && /agrees to take part and to have their answers written down verbatim/i.test(body) && /Storage and retention are acknowledged/i.test(body) && /defers it in writing on WVR-243/i.test(body), 'Gate 1: consent to take part and verbatim note-taking, storage and retention; or Jah deferral in writing');
        rec(v, 'C-rules', /dated before the first teacher/i.test(body) && /coding rule/i.test(body) && /winner rule and tie rule/i.test(body) && /sets no threshold/i.test(body) && !/most hits wins/i.test(body), 'dated coding rule and winner/tie rule before first teacher; no threshold; no "most hits wins"');
        rec(v, 'C-cand5', /Version \/ commit of image: ____ · Date of image: ____/.test(await page.textContent('#cand5')), 'candidate 5 has a blank version/commit and date slot');
        const steps = await page.$$eval('#expoSteps .estep .t', e => e.map(x => x.textContent.replace(/^\s*Step \d+ ·\s*/, '').replace(/\s+/g, ' ').trim()));
        rec(v, 'C-exposure', steps.join('|') === 'Blank start|Show|Remove at 5 s|Ask|Write down' && /One named timer removes or covers it at five seconds/i.test(body) && /Only after it is gone/i.test(body), 'exposure: ' + steps.join(' → '));
        const cols = await page.$$eval('#sheet th', e => e.map(x => x.textContent.trim()));
        rec(v, 'C-sheet', cols.includes('Verbatim answer') && cols.includes('Coding (scorer)') && /scorer’s reason \(labeled interpretation\)/i.test(body), 'answer sheet columns: ' + cols.join(' | '));
        rec(v, 'C-winner', /Name the winner in writing, with the score, using the dated winner\/tie rule/i.test(body), 'winner named in writing with its score');
        rec(v, 'C-accept', (await page.$$('#acceptance .alist li')).length === 6, 'acceptance list: 6 tightened items');
        const oq = Array.from({ length: 11 }, (_, i) => 'OQ-' + (i + 1)).filter(k => !body.includes(k));
        rec(v, 'C-oq', oq.length === 0 && /Same trip as WVR-242\?/.test(body), 'OQ-1..OQ-11 present' + (oq.length ? '; missing ' + oq.join(',') : '') + '; OQ-1 same-trip shown');
        const frames = await page.$$eval('[data-fixture]', e => e.length);
        const surf = await page.$$eval('#surfaces .schip', e => e.length);
        rec(v, 'C-lists', frames === 5 && surf === 4 && /not the four surfaces/i.test(await page.textContent('#hStim')), `stimulus fixtures ${frames} (expect 5); downstream surfaces ${surf} (expect 4), separate lists`);
        const mq = await page.evaluate(() => [...document.styleSheets].flatMap(s => [...s.cssRules]).filter(r => r.type === 4).length);
        rec(v, 'C-no-phone', mq === 0 && !/phone/i.test(body), `no media queries (${mq}); no phone copy`);

        // ---------- M-1..M-8 exact-copy checks (Petey) ----------
        // leaf-block text for each occurrence
        const occ = async (phrase) => page.evaluate((ph) => {
          const re = new RegExp('\\b' + ph.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi');
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          const out = [];
          while (walker.nextNode()) {
            const t = walker.currentNode.textContent; let m;
            while ((m = re.exec(t))) {
              let el = walker.currentNode.parentElement;
              let blk = el.closest('li,p,td,th,h1,h2,h3,.cand,.estep,.role,.schip') || el;
              const agent = el.closest('[data-agent-note]');
              const fix = el.closest('[data-fixture]');
              out.push({ block: blk.innerText.replace(/\s+/g, ' ').trim(), inAgent: !!agent, agentText: agent ? agent.innerText.replace(/\s+/g, ' ') : '', inFixture: !!fix, fixText: fix ? fix.innerText.replace(/\s+/g, ' ') : '' });
            }
          }
          return out;
        }, phrase);

        // M-1
        const m1 = [];
        for (const ph of ["Jah said", "Jah decided", "Jah's words", "Jah’s words"]) m1.push(...(await occ(ph)).map(o => ({ ph, ...o })));
        const m1bad = m1.filter(o => !/issue text|not Jah verbatim/i.test(o.block));
        rec(v, 'M-1', m1bad.length === 0, `"Jah said/decided/Jah's words": ${m1.length} occurrence(s); ${m1bad.length} without "issue text"/"not Jah verbatim" beside it`);

        // M-2
        const m2 = [];
        for (const ph of ['one problem, three ways', 'printed worksheet', 'first glance', 'working hypothesis']) m2.push(...(await occ(ph)).map(o => ({ ph, ...o })));
        const m2bad = m2.filter(o => {
          const inAgentOk = o.inAgent && /agent note/i.test(o.agentText) && /do not let this hypothesis steer the test/i.test(o.agentText);
          const fixtureOk = (o.ph === 'printed worksheet') && o.inFixture && /fixture, not a decided stimulus/i.test(o.fixText);
          return !(inAgentOk || fixtureOk);
        });
        rec(v, 'M-2', m2.length > 0 && m2bad.length === 0, `${m2.length} hit(s) [${m2.map(o => o.ph).join('; ')}]; ${m2bad.length} outside the "agent note" box (or a labeled fixture frame for candidate names)`);

        // M-3
        const dateRe = /\b(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}|\d{4}-\d{2}-\d{2}|(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? \d{1,2})\b/i;
        const schoolRe = /\b(school|academy|elementary|high school|district)\b/i;
        const nameRe = /\b(Mr|Mrs|Ms|Miss|Dr)\.?\s+[A-Z][a-z]+|\bTeacher [A-Z]\b/;
        const disclaimers = [/No teacher, school, or test date is named\.?/gi];
        let scan = body; for (const d of disclaimers) scan = scan.replace(d, '');
        const schoolHits = (scan.match(new RegExp(schoolRe.source, 'gi')) || []);
        rec(v, 'M-3', !dateRe.test(scan) && !nameRe.test(scan) && schoolHits.length === 0 && /No teacher, school, or test date is named/i.test(body), `no test date, title+name, or school name in visible text, ignoring the disclaimer "No teacher, school, or test date is named" (school hits: ${schoolHits.join(',') || 'none'})`);

        // M-4 (visible text, title, attributes, comments)
        const g = GUARD.filter(n => word(n).test(full));
        rec(v, 'M-4', g.length === 0, 'guard-list names in source (text, title, attributes, comments): ' + (g.join(',') || 'none'));

        // M-5 (whole-word)
        const rec5 = [];
        for (const ph of ['camera', 'cameras', 'video', 'audio', 'photo', 'photos', 'face', 'faces']) rec5.push(...(await occ(ph)).map(o => ({ ph, ...o })));
        const rv = await occ('recorded verbatim');
        const rvBad = rv.filter(o => !/written notes|default, pending Jah/i.test(o.block));
        const surfacesTrips = rec5.some(o => /surfaces/i.test(o.ph));
        rec(v, 'M-5', rec5.length === 0 && rvBad.length === 0, `whole-word camera/video/audio/photo/face hits: ${rec5.length ? rec5.map(o => o.ph).join(',') : 'none'}; "recorded verbatim" occurrences ${rv.length}, without "written notes"/"default, pending Jah": ${rvBad.length}`);

        // M-6
        const fx = await page.$$eval('[data-fixture]', e => e.map(x => /fixture, not a decided stimulus/i.test(x.innerText)));
        rec(v, 'M-6', fx.length === 5 && fx.every(Boolean), `${fx.filter(Boolean).length}/${fx.length} placeholder frames carry "fixture, not a decided stimulus"`);

        // M-7: every element whose own text says "default" must itself be, or contain, a "default, pending Jah" label
        const m7 = await page.evaluate(() => {
          const bad = [], all = [];
          for (const el of document.querySelectorAll('body *')) {
            const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ');
            if (!/\bdefault/i.test(own)) continue;
            const txt = el.innerText.replace(/\s+/g, ' ');
            // labels are spans inside the kicker/box; look at the nearest box/li
            const scope = el.classList.contains('def') ? el : (el.closest('.box,li,.panel') || el);
            const ok = /default, pending Jah/i.test(scope.innerText);
            all.push(own.trim().slice(0, 40));
            if (!ok) bad.push(own.trim().slice(0, 60));
          }
          const badges = [...document.querySelectorAll('.def')].map(e => e.innerText.trim());
          const badBadges = badges.filter(b => !/^default, pending Jah$/i.test(b));
          return { all: all.length, bad, badges: badges.length, badBadges };
        });
        rec(v, 'M-7', m7.bad.length === 0 && m7.badBadges.length === 0, `"default" text occurrences ${m7.all}; unlabeled ${m7.bad.length}; default badges ${m7.badges}, not exactly "default, pending Jah": ${m7.badBadges.length}`);

        // M-8
        const m8 = [];
        for (const ph of ['landing-page hero', 'onboarding']) m8.push(...(await occ(ph)).map(o => ({ ph, ...o })));
        const m8bad = m8.filter(o => !/downstream|needs no build/i.test(o.block));
        rec(v, 'M-8', m8.length > 0 && m8bad.length === 0, `"landing-page hero"/"onboarding": ${m8.length} occurrence(s); ${m8bad.length} without "downstream"/"needs no build" in the same block`);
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
