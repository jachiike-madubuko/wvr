#!/usr/bin/env node
// WVR-242 pre-push check (Proto Bot). Desktop only. One explainer, not a variations set.
// Sections: [LIB] generic prototype checks (server, layout at 1024/1280/1440, click targets,
//           gaps, wraps on controls, scroll jumps, overflow); lift this part into a shared
//           check.cjs when the scaffold has one.
//           [WVR-242] coverage of proto-request.md / brief.md rev 2, plus must-NOT-say scans.
// Served from a throwaway 127.0.0.1 server; any request other than the page itself counts as a network call.
// Usage: NODE_PATH=/workspace/proto-bot/wvr231-test/node_modules node prototypes/WVR-242/check.cjs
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
    const boxes = [...document.querySelectorAll('.stage,.accept,.feedback,.oqs,.banner')].filter(vis).map(e => [e, e.getBoundingClientRect()]);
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

// ---------------- [WVR-242] ----------------
const GUARD = ['Tobin', 'Rivera', 'Room 12', 'Maya', 'Jordan', 'Avery', 'Riley', 'Casey', 'Quinn', 'Morgan', 'Jamie', 'Taylor', 'Drew', 'Skyler', 'Parker', 'Cameron', 'Rowan', 'Nico', 'Andre', 'Lila'];
const BANNER = 'Defaults below are marked default, pending Jah — not his decisions. Visit rules and acceptance are from the Linear issue, not his spoken words. This file is a protocol explainer, not the app. Teacher, school, and date are not invented here.';

function has(text, re) { return re.test(text); }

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
    rec(v, 'no-variations', !fs.existsSync(path.join(DIR, 'v1')) && !fs.existsSync(path.join(DIR, 'v2')), 'no v1/v2 product-UI variations folder');

    for (const w of WIDTHS) {
      CUR = `${v} @ ${w}px`;
      const ctx = await browser.newContext({ viewport: { width: w, height: w === 1280 ? 800 : 720 } });
      const page = await ctx.newPage();
      const net = [], errs = [];
      page.on('request', r => { const u = r.url(); if (!u.startsWith(url) && !u.startsWith('data:') && !u.startsWith(BASE)) net.push(u); });
      page.on('pageerror', e => errs.push(e.message));
      await page.goto(url);
      await layout(page, v, w, 'explainer');
      await scrollJump(page, v, w, '#bannerTog', 'banner toggle');
      await layout(page, v, w, 'banner collapsed');
      await page.click('#bannerTog'); // expand again
      rec(v, 'network', net.length === 0, `${w}px: ${net.join(',') || 'no requests beyond the page'}`);
      rec(v, 'js-errors', errs.length === 0, `${w}px: ${errs.join(' | ') || 'none'}`);

      if (w === 1280) {
        if (SH) {
          await page.screenshot({ path: path.join(SH, 'explainer-1280x800.png') });
          await page.screenshot({ path: path.join(SH, 'explainer-1280x800-full.png'), fullPage: true });
        }
        const body = await page.innerText('body');
        const fold = await page.evaluate(() => {
          const ids = ['before','during','after','gate1','beliefs','rules','notes','fallback','writeup','beliefRecord','acceptance','feedback','oqs','privacy','storage'];
          const out = {};
          for (const id of ids) {
            const e = document.getElementById(id);
            if (!e) { out[id] = 'missing'; continue; }
            const r = e.getBoundingClientRect();
            out[id] = { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left) };
          }
          out.scrollH = document.documentElement.scrollHeight;
          out.hscroll = document.documentElement.scrollWidth - window.innerWidth;
          const mq = [...document.styleSheets].flatMap(s => [...s.cssRules]).filter(r => r.type === 4).length;
          out.mq = mq;
          return out;
        });

        rec(v, 'C-fold-flow', fold.before !== 'missing' && fold.during !== 'missing' && fold.after !== 'missing' && fold.before.top < 800 && fold.during.top < 800 && fold.after.top < 800, `before/during/after tops: ${JSON.stringify({b:fold.before,d:fold.during,a:fold.after})} page ${fold.scrollH}px`);
        rec(v, 'C-no-phone', fold.mq === 0 && !/test this on a phone|phone-only|iphone/i.test(body), `media queries ${fold.mq}; no phone-layout copy`);

        // Banner
        rec(v, 'C-banner', (await page.textContent('#bannerText')).replace(/\s+/g, ' ').trim() === BANNER, 'banner text exact');
        const visW = () => page.evaluate(() => { const e = document.getElementById('bannerText'); return Math.round([...e.querySelectorAll('span')].reduce((n, s) => n + (getComputedStyle(s).display === 'none' ? 0 : s.getBoundingClientRect().width), 0)); });
        const w0 = await visW(); await page.click('#bannerTog'); const w1 = await visW();
        rec(v, 'C-banner-collapse', w1 < w0 - 40 && (await page.textContent('#bannerText')).replace(/\s+/g, ' ').trim() === BANNER && await page.isVisible('#banner'), `collapses ${w0} -> ${w1}px, full text kept`);
        await page.click('#bannerTog');

        // Required coverage
        rec(v, 'C-gate1', /teacher has agreed to be observed/i.test(body) && /school or district has approved a visitor/i.test(body) && /student-minor protections or parent notice/i.test(body) && /Storage and retention/i.test(body) && /not scheduled/i.test(body) && /defers an item in writing/i.test(body), 'Gate 1: consent, permission, minor protections, storage; not scheduled until confirmed or deferred in writing');
        rec(v, 'C-beliefs', /nothing pre-registered/i.test(body) && /before entering the room/i.test(body) && /Do not invent the list afterward/i.test(body), 'pre-visit beliefs list or dated nothing pre-registered note, before entering the room');
        rec(v, 'C-rules', /Say nothing\. Fix nothing\. Help with nothing/i.test(body) && /Do not demo/i.test(body) && /write the question down/i.test(body) && /From the Linear issue/i.test(body) && /not Jah verbatim/i.test(body), 'Linear visit rules present and labeled not Jah verbatim');
        rec(v, 'C-notes', /Fact line/i.test(body) && /Comment line/i.test(body) && /timestamp or elapsed/i.test(body) && /Never mixed into the fact line/i.test(body), 'notes structure: fact (time, event, quotes) separate from interpretation');
        rec(v, 'C-fallback', /Default, pending Jah/i.test(body) && /observer stays silent/i.test(body) && /continuity plan/i.test(body) && /Log the failure/i.test(body) && /OQ-13/i.test(body), 'mid-class fallback default, pending Jah: stay silent, teacher continuity, log what happened');
        rec(v, 'C-after', /Write up the same day|same-day write-up/i.test(body) && /Redact real names/i.test(body) && /pre-visit/i.test(body) && /at least three beliefs/i.test(body) && /nothing pre-registered/i.test(body), 'after: same-day write-up, redaction, belief-change record vs pre-visit list');
        rec(v, 'C-acceptance', /process-done/i.test(body) && /not a product decision/i.test(body) && /OQ-9/i.test(body), 'acceptance is process-done, not a product decision');
        rec(v, 'C-feedback', /How findings feed back/i.test(body) && /not decided/i.test(body) && /OQ-9/i.test(body), 'findings feedback is shown as not decided');
        rec(v, 'C-privacy', /teacher consent/i.test(body) && /first-name-only and pseudonymous/i.test(body) && /no recording/i.test(body) && /handwritten or laptop notes only/i.test(body), 'consent and privacy, plus no-recording default');
        rec(v, 'C-landing', /not settled/i.test(body) && /repo or the project docs/i.test(body) && /A repo path is not required until Jah picks one/i.test(body), 'write-up landing path is not treated as settled');
        rec(v, 'C-oq', Array.from({length:13}, (_,i) => 'OQ-' + (i+1)).every(k => body.includes(k)) && /Open questions still waiting on Jah/i.test(body) && /Not decided/i.test(body), 'OQ-1 through OQ-13 listed and labeled open');
        rec(v, 'C-sunday', /cannot (directly observe Sunday-night planning and )?cannot accept that question|cannot accept that question/i.test(body) && /Sunday-night/i.test(body), 'Sunday-night use is shown as something this class period cannot accept');
        rec(v, 'C-243', /does not start that issue|not started here/i.test(body) && /WVR-243/.test(body), 'WVR-243 is noted and not started');
        rec(v, 'C-example', /Example of the split, not a real observation/i.test(body), 'notes example is labeled as not a real observation');

        // Must-NOT-say
        const hit = GUARD.filter(n => new RegExp('\\b' + n.replace(/ /g, '\\s+') + '\\b').test(body));
        rec(v, 'X-guard', hit.length === 0, 'guard / banned demo names: ' + (hit.join(',') || 'none'));
        rec(v, 'X-invented', !/\b(Ms\.|Mr\.|Mrs\.|High School|Lincoln|Rivera|Tobin|Room\s+\d+)\b/i.test(body) && /not named/i.test(body) && /date are not invented/i.test(body), 'no invented teacher, school, or date; roles are unnamed');
        rec(v, 'X-jah-words', !/Jah (said|decided|chose|confirmed|requires|spoke)|Jah's (words|rules|decision|visit rules)|Jah’s (words|rules|decision)/i.test(body), 'Linear rules / acceptance are not presented as Jah\'s words');
        rec(v, 'X-defaults', (body.match(/Default, pending Jah/gi) || []).length >= 4, 'defaults are labeled pending Jah (count ' + ((body.match(/Default, pending Jah/gi) || []).length) + ')');
        rec(v, 'X-record-imply', !/\b(camera|cameras|microphone|video the class|photo of|student faces)\b/i.test(body), 'does not imply cameras or student faces');
        rec(v, 'X-repo-settled', !/commit(ted)? (the )?notes to the repo(?! or)/i.test(body) || /not settled/i.test(body), 'does not treat commit-to-the-repo as settled');
        rec(v, 'X-source-names', !new RegExp('\\b(' + GUARD.join('|') + ')\\b').test(src), 'source HTML has no guard-list names');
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
