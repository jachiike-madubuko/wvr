#!/usr/bin/env node
// WVR-251 pre-push check (Proto Bot). Desktop only. One explainer, not a variations set.
// Sections: [LIB] generic prototype checks (server, layout at 1024/1280/1440, click targets,
//           gaps, wraps on controls, scroll jumps, overflow); lift this part into a shared
//           check.cjs when the scaffold has one.
//           [WVR-251] coverage of proto-request.md / brief.md rev 2, plus must-NOT-say scans.
// Served from a throwaway 127.0.0.1 server; any request other than the page itself counts as a network call.
// Usage: NODE_PATH=/workspace/proto-bot/wvr231-test/node_modules node prototypes/WVR-251/check.cjs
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
// ---------------- [WVR-251] ----------------
const GUARD = ['Tobin', 'Rivera', 'Room 12', 'Maya', 'Jordan', 'Avery', 'Riley', 'Casey', 'Quinn', 'Morgan', 'Jamie', 'Taylor', 'Drew', 'Skyler', 'Parker', 'Cameron', 'Rowan', 'Nico', 'Andre', 'Lila'];
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// whole-word: phrase bounded by non-word chars (works for "24/7", "Jah's words", "9pm")
const wordSrc = s => '(?<![\\w])' + esc(s) + '(?![\\w])';
const word = (s, flags = 'i') => new RegExp(wordSrc(s), flags);
const FRAMING = 'Brief framing (PM framing, not Jah’s, not a Decision)';

(async () => {
  const srv = await serve();
  const BASE = `http://127.0.0.1:${srv.address().port}/`;
  let browser;
  try { browser = await chromium.launch(); } catch (e) { browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }); }
  const SH = process.env.SHOTS;
  const norm = s => s.replace(/\s+/g, ' ').replace(/[’‘]/g, '’').trim();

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
        const body = norm(await page.innerText('body'));

        // whole-word occurrence finder: returns block text + element descriptors
        const occ = async (phrase) => page.evaluate((src) => {
          const re = new RegExp(src, 'giu');
          const desc = el => {
            let d = el.tagName.toLowerCase();
            if (el.id) d += '#' + el.id;
            const cls = [...el.classList].filter(c => !/^s-/.test(c)).slice(0, 2).join('.');
            if (cls) d += '.' + cls;
            // nearest section heading
            const sec = el.closest('section');
            const h = sec && sec.querySelector('h2');
            if (h) d += ' in section "' + h.innerText.replace(/\s+/g, ' ').trim() + '"';
            return d;
          };
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          const out = [];
          while (walker.nextNode()) {
            const t = walker.currentNode.textContent.replace(/[’‘]/g, '’'); let m;
            while ((m = re.exec(t))) {
              const el = walker.currentNode.parentElement;
              const blk = el.closest('li,p,td,th,h1,h2,h3') || el;
              out.push({ match: m[0], where: desc(el), block: blk.innerText.replace(/\s+/g, ' ').replace(/[’‘]/g, '’').trim() });
            }
          }
          return out;
        }, wordSrc(phrase));
        const visible = (el) => el.checkVisibility ? el.checkVisibility() : true;
        const hasAny = (txt, arr) => arr.some(a => word(a).test(txt));

        // ---------- coverage ----------
        rec(v, 'C-title', /can a stuck teacher reach anyone at 9pm Sunday\?/i.test(body) && /written result must say whether Sunday-night requests were counted separately/i.test(body), 'title question shown and tied to the written result (OQ-7)');
        const steps = await page.$$eval('.step h2', e => e.map(x => x.textContent.replace(/\s+/g, ' ').replace(/^\s*\d\s*/, '').replace(/before anything.*$/, '').trim()));
        rec(v, 'C-steps', steps.join('|') === 'Decide|Publish and let teachers know|Measure time to first reply|Write the number down', 'four steps: ' + steps.join(' → '));
        const fr = norm(await page.textContent('#framing'));
        rec(v, 'C-framing', fr.startsWith(FRAMING) && /support-channel decision plus a measurement protocol, not a buildable help entry point/.test(fr), 'framing label: ' + fr.slice(0, 120));
        rec(v, 'C-open', /Open decisions/i.test(body) && (await page.$$eval('#openDecisions li', e => e.length)) === 4 && /Waiting on Jah/i.test(await page.textContent('#openDecisions')), 'open decisions listed, labeled waiting on Jah');
        const cols = await page.$$eval('#logTable th', e => e.map(x => x.textContent.trim()));
        rec(v, 'C-log', cols.join('|') === 'Request code|Request received (time)|First reply (time)|Time to first reply|Day and time of request|Notes' && /Proposed columns, not issue text/.test(await page.textContent('#logLabel')), 'log columns: ' + cols.join(' | ') + '; labeled proposed');
        rec(v, 'C-done', /This pass’s spec is done when/i.test(body) && /The issue is done when/i.test(body), 'two kinds of done shown separately');
        rec(v, 'C-labels', /Labels and what they mean/i.test(body), 'labels table present');
        const oq = Array.from({ length: 11 }, (_, i) => 'OQ-' + (i + 1)).filter(k => !body.includes(k));
        rec(v, 'C-oq', oq.length === 0, 'OQ-1..OQ-11 present' + (oq.length ? '; missing ' + oq.join(',') : ''));
        const tops = await page.evaluate(() => ['.steps', '#doneSection', '#labels', '#guardrail', '#oqs'].map(s => { const e = document.querySelector(s); return s + '=' + Math.round(e.getBoundingClientRect().top); }));
        const scrollH = await page.evaluate(() => document.documentElement.scrollHeight);
        rec(v, 'C-fold', true, `section tops at 1280x800: ${tops.join(', ')}; full page ${scrollH}px (informational)`);
        const mq = await page.evaluate(() => [...document.styleSheets].flatMap(s => [...s.cssRules]).filter(r => r.type === 4).length);
        rec(v, 'C-no-phone', mq === 0 && !word('phone layout').test(body), `no media queries (${mq})`);

        // ---------- M-1 ----------
        const m1 = [];
        for (const ph of ['Jah said', 'Jah decided', "Jah's words", 'Jah’s words']) m1.push(...(await occ(ph)));
        const m1bad = m1.filter(o => !/issue text|not Jah verbatim/i.test(o.block));
        const dec = await occ('decision');
        const decisions = [];
        for (const o of dec) {
          // framing label? the required text
          const framingOk = o.block.includes(FRAMING) && new RegExp('not a ' + esc(o.match), 'i').test(o.block);
          // heading/label/chip?
          const isLabelEl = await page.evaluate((where) => false);
          decisions.push({ ...o, framingOk });
        }
        // determine element kind for each "decision" hit
        const decKinds = await page.evaluate((src) => {
          const re = new RegExp(src, 'giu');
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          const out = [];
          while (walker.nextNode()) {
            const t = walker.currentNode.textContent; let m;
            while ((m = re.exec(t))) {
              const el = walker.currentNode.parentElement;
              const tag = el.tagName.toLowerCase();
              const labelish = /^h[1-6]$/.test(tag) || el.classList.contains('issue') || el.classList.contains('def') || el.classList.contains('open') || (tag === 'th');
              const framing = !!el.closest('[data-framing]') || /Framing label/.test((el.closest('tr') || el).innerText);
              out.push({ text: t.replace(/\s+/g, ' ').trim().slice(0, 140), tag, labelish, framing });
            }
          }
          return out;
        }, wordSrc('decision'));
        // fail if a label-like element says "Decision" AND refers to framing without the required "not a Decision" wording
        const decFail = decKinds.filter(k => k.labelish && !k.framing && !/not a decision/i.test(k.text) && /framing/i.test(k.text));
        const decPlural = await page.evaluate(() => {
          const re = /(?<![\w])decisions(?![\w])/gi;
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          const out = [];
          while (walker.nextNode()) {
            const t = walker.currentNode.textContent; let m;
            while ((m = re.exec(t))) {
              const el = walker.currentNode.parentElement;
              const blk = el.closest('li,p,td,th,h1,h2,h3') || el;
              out.push({ tag: el.tagName.toLowerCase(), text: blk.innerText.replace(/\s+/g, ' ').trim().slice(0, 110) });
            }
          }
          return out;
        });
        const decMade = await occ('Decision made in this brief');
        const otherDec = decKinds.filter(k => !(k.framing && /not a Decision/i.test(k.text)));
        const framingTexts = await page.evaluate(() => [...document.querySelectorAll('[data-framing], tr')].filter(e => e.hasAttribute('data-framing') || /^Framing label/.test(e.innerText.trim())).map(e => e.innerText.replace(/\s+/g, ' ').replace(/[’‘]/g, '’').trim()));
        const framingLabelOk = framingTexts.length >= 2 && framingTexts.every(t => t.includes(FRAMING));
        // classify each "decision" hit: part of the required framing label vs other use
        const classified = [];
        for (let i = 0; i < decKinds.length; i++) {
          const k = decKinds[i];
          const t = k.text.replace(/[’‘]/g, '’');
          const idx = t.search(/(?<![\w])decision(?![\w])/i);
          const before = t.slice(Math.max(0, idx - 6), idx);
          const isFramingDenial = /not a $/i.test(before) && t.includes(FRAMING.slice(0, 14));
          classified.push({ ...k, kind: isFramingDenial ? 'framing label (required "not a Decision")' : (k.labelish ? 'label-like' : 'body text') });
        }
        rec(v, 'M-1', m1bad.length === 0 && decFail.length === 0 && decMade.length === 0 && framingLabelOk,
          `"Jah said/decided/Jah's words": ${m1.length} hit(s), ${m1bad.length} unlabeled; "Decision made in this brief": ${decMade.length}; framing labels carry "${FRAMING}": ${framingLabelOk}; "Decision" hits total ${decKinds.length}, of which inside the required framing-label wording ${classified.filter(c => c.kind.startsWith('framing label')).length}, each listed for eye check: ` + classified.map(c => `[${c.tag}; ${c.kind}] "${c.text.slice(0, 100)}"`).join(' || ') + `; plural "decisions" hits ${decPlural.length}: ` + (decPlural.map(c => `[${c.tag}] "${c.text}"`).join(' || ') || 'none'));

        // ---------- M-2 ----------
        const m2 = await occ('12 hours');
        const m2bad = m2.filter(o => !word('straw-man').test(o.block) || !/issue text|not a decision/i.test(o.block));
        rec(v, 'M-2', m2.length > 0 && m2bad.length === 0, `"12 hours" hits ${m2.length}; without "straw-man" + ("issue text"/"not a decision"): ${m2bad.length}`);

        // ---------- M-3 ----------
        const optLists = await page.evaluate(() => {
          const opts = ['email address', 'form', 'chat', 'phone'];
          const out = [];
          for (const el of document.querySelectorAll('li,p,td')) {
            if (el.querySelector('li,p,td')) continue;
            const t = el.innerText.replace(/\s+/g, ' ');
            const n = opts.filter(o => new RegExp('(?<![\\w])' + o + '(?![\\w])', 'i').test(t)).length;
            if (n >= 2) out.push({ t: t.slice(0, 120), labeled: /not decided/i.test(t) });
          }
          return out;
        });
        const responder = /answered by [A-Z][a-z]+|responder: [A-Z]/i.test(body);
        const pubDate = /(?<![\w])(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}|\d{4}-\d{2}-\d{2}|(Jan(uary)?|Feb(ruary)?|Mar(ch)?|Apr(il)?|May|June?|July?|Aug(ust)?|Sep(t(ember)?)?|Oct(ober)?|Nov(ember)?|Dec(ember)?)\.? \d{1,2}(, \d{4})?)(?![\w])/i.test(body);
        rec(v, 'M-3', optLists.length > 0 && optLists.every(o => o.labeled) && !responder && !pubDate, `channel option lists ${optLists.length}, unlabeled ${optLists.filter(o => !o.labeled).length}; named responder ${responder}; publish date ${pubDate}`);

        // ---------- M-4 ----------
        const g = GUARD.filter(n => word(n).test(src));
        rec(v, 'M-4', g.length === 0, 'guard-list names in source (text, title, attributes, comments): ' + (g.join(',') || 'none'));

        // ---------- M-5 ----------
        const m5 = [];
        for (const ph of ['help button', 'help entry point', 'help-entry-point', 'widget', 'in-app help', 'in-app entry']) m5.push(...(await occ(ph)).map(o => ({ ph, ...o })));
        const m5bad = m5.filter(o => !/not asked for|not this issue|separate build decision|not a buildable|not product ui|not a help/i.test(o.block));
        rec(v, 'M-5', m5bad.length === 0, `help-entry mentions ${m5.length} [${[...new Set(m5.map(o => o.ph))].join(', ')}]; without a denial in the same block: ${m5bad.length}`);

        // ---------- M-6 ----------
        const cells = await page.$$eval('#logTable tbody td', e => e.map(x => x.textContent.trim()));
        const noteCol = await page.$$eval('#logTable tr', rows => rows.map(r => (r.children[5] ? r.children[5].textContent.trim() : null)));
        const pii = /@|\b(Mr|Mrs|Ms|Miss|Dr)\.?\s+[A-Z][a-z]+|\b(school|student name)\b/i.test(cells.join(' '));
        rec(v, 'M-6', cells.every(c => c === '') && !pii && /request codes only in every column, including Notes/i.test(body), `log body cells ${cells.length}, non-empty ${cells.filter(Boolean).length}; Notes column empty: ${noteCol.slice(1).every(c => c === '')}; PII pattern ${pii}`);

        // ---------- M-7 ----------
        const m7 = await page.evaluate(() => {
          const all = [], bad = [];
          for (const el of document.querySelectorAll('body *')) {
            const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ');
            if (!/(?<![\w])default(?![\w])/i.test(own)) continue;
            const scope = el.classList.contains('def') ? el : (el.closest('.box,li,.panel,tr') || el);
            all.push(own.trim().slice(0, 40));
            if (!/default, pending Jah/i.test(scope.innerText)) bad.push(own.trim().slice(0, 60));
          }
          const badges = [...document.querySelectorAll('.def')].map(e => e.innerText.trim());
          return { all: all.length, bad, badges: badges.length, badBadges: badges.filter(b => !/^default, pending Jah$/i.test(b)) };
        });
        rec(v, 'M-7', m7.bad.length === 0 && m7.badBadges.length === 0, `"default" text occurrences ${m7.all}; unlabeled ${m7.bad.length}; default badges ${m7.badges}, not exactly "default, pending Jah": ${m7.badBadges.length}`);

        // ---------- M-8 ----------
        const m8 = await occ('support minutes');
        const m8bad = m8.filter(o => !/guardrail|separate measure/i.test(o.block));
        rec(v, 'M-8', m8.length > 0 && m8bad.length === 0, `"support minutes" hits ${m8.length}; without "guardrail"/"separate measure" in the same block: ${m8bad.length}`);

        // ---------- M-9 ----------
        const m9 = [];
        for (const ph of ['24/7', 'instant', 'immediately', 'always available', 'live human', 'right away']) m9.push(...(await occ(ph)).map(o => ({ ph, ...o })));
        const m9bad = m9.filter(o => !/not promised|not a promise|does not promise|nobody can keep/i.test(o.block));
        rec(v, 'M-9', m9bad.length === 0, `promise-word hits ${m9.length}${m9.length ? ' [' + m9.map(o => o.ph).join(', ') + ']' : ''}; not quoted as unpromised: ${m9bad.length}`);

        // ---------- M-10 ----------
        const m10 = await page.evaluate(() => {
          const out = [];
          for (const id of ['doneSection', 'labels']) {
            const sec = document.getElementById(id);
            for (const el of sec.querySelectorAll('p,li,td,h3')) {
              const t = el.innerText.replace(/\s+/g, ' ').replace(/[’‘]/g, '’').trim();
              if (/recorded as open/i.test(t) || /recording a question as open/i.test(t)) out.push({ id, t });
            }
          }
          return out;
        });
        const stated = m10.some(o => /Recording a question as open does not satisfy “the channel exists”/i.test(o.t) || /Recording a question as open does not satisfy ["“]the channel exists["”]/i.test(o.t));
        const bad10 = m10.filter(o => /\bexists\b/i.test(o.t) && !/does not satisfy|never means|not progress/i.test(o.t));
        rec(v, 'M-10', stated && bad10.length === 0, `acceptance/labels blocks mentioning "recorded as open": ${m10.length}; explicit "Recording a question as open does not satisfy “the channel exists”": ${stated}; blocks pairing it with "exists" as satisfied: ${bad10.length}`);

        // ---------- M-11 ----------
        const m11 = [];
        for (const ph of ['automatic acknowledgement', 'help article', 'we reply Monday', 'fallback']) m11.push(...(await occ(ph)).map(o => ({ ph, ...o })));
        const m11bad = m11.filter(o => {
          const oq11 = word('OQ-11').test(o.block);
          const clockDefault = o.ph !== 'help article' && o.ph !== 'we reply Monday' && /default, pending Jah/i.test(o.block) && word('OQ-4').test(o.block);
          return !(oq11 || clockDefault);
        });
        rec(v, 'M-11', m11.length > 0 && m11bad.length === 0, `fallback mentions ${m11.length} [${m11.map(o => o.ph).join(', ')}]; not under OQ-11 (or the OQ-4 clock default): ${m11bad.length}`);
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
