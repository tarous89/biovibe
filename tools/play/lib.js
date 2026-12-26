// Shared by the browser tests: a file server, a clock that can run faster, and a robot that plays through the real buttons.
const { weak } = require('./contrast.js');
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '../../app');
const type = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.webp': 'image/webp', '.woff2': 'font/woff2' }, OUT = process.env.OUT || '/tmp/biovibe-shots';
const E = require('../../app/engine.js');
fs.mkdirSync(OUT, { recursive: true });
const files = () => new Promise(ok => { const srv = http.createServer((q, r) => { let u = q.url.split('?')[0]; if (u === '/') u = '/index.html'; fs.readFile(path.join(root, u), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': type[path.extname(u)] || 'text/plain' }); r.end(b || ''); }); }).listen(0, () => ok({ url: `http://127.0.0.1:${srv.address().port}/`, close: () => srv.close() })); });

// The clock in the page runs `rate` times faster and can jump ahead.
const warp = ([rate, real]) => {
  let k = rate, d0 = Date.now(), p0 = performance.now(), dv = d0, pv = p0; const D = Date, now = D.now.bind(D), pn = performance.now.bind(performance), raf = requestAnimationFrame.bind(window), st = setTimeout.bind(window), si = setInterval.bind(window);
  const T = () => dv + (now() - d0) * k, P = () => pv + (pn() - p0) * k, set = r => { dv = T(); d0 = now(); pv = P(); p0 = pn(); k = r; };
  if (!real) window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(T()); } static now() { return Math.round(T()); } };
  performance.now = P; window.requestAnimationFrame = f => raf(() => f(P())); window.setTimeout = (f, ms = 0, ...a) => st(f, ms / k, ...a); window.setInterval = (f, ms = 0, ...a) => si(f, ms / Math.min(k, 3), ...a);
  window.__warp = { rate: set, jump: ms => { dv += ms; }, real: st };
};
const spy = () => { // remembers which game runs and what is true in it
  const wrap = () => { if (typeof Games === 'undefined') return; for (const k of Object.keys(Games)) { const f = Games[k]; if (typeof f !== 'function' || ['starRow', 'pips', 'board', 'sound', 'busy', 'leave', 'asked'].includes(k)) continue; Games[k] = o => { window.__game = { name: k, o }; return f(o); }; } };
  addEventListener('DOMContentLoaded', wrap); };

async function open(url, o = {}) {
  if (process.env.LOOK) url += (url.includes('?') ? '&' : '?') + process.env.LOOK; // LOOK='theme=dark' runs a whole suite in another look
  const b = o.browser || await chromium.launch(), ctx = await b.newContext({ viewport: { width: o.w || 390, height: o.h || 800 }, hasTouch: true, ...(o.context || {}) }), p = await ctx.newPage(), problems = []; p.setDefaultTimeout(8000);
  p.on('pageerror', e => problems.push('ERROR ' + e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => m.type() === 'error' && !/404|Failed to load/.test(m.text()) && problems.push('CONSOLE ' + m.text()));
  await p.addInitScript(warp, [o.rate || 1, !!o.realDate]); await p.addInitScript(spy); if (o.save) await p.addInitScript(d => { if (!sessionStorage.put) { sessionStorage.put = 1; localStorage['biovibe.v4'] = d; } }, JSON.stringify({ S: o.save, opts: o.opts, at: Date.now(), page: 'hq', net: { local: true } })); await p.goto(url); if (!o.plain) await p.waitForSelector('body[data-ready]');
  const R = { b, ctx, p, problems, tag: o.tag || 'x', n: 0, seen: {}, o, url }; R.close = () => ctx.close().then(() => o.browser ? 0 : b.close()); return R;
}
const state = R => R.p.evaluate(() => { const d = JSON.parse(localStorage['biovibe.v4'] || '{}'); return d.S || null; }), wait = (R, ms) => R.p.waitForTimeout(ms);
async function shot(R, name, always) { if (!always && (R.o.noshot || R.seen[name])) return; R.seen[name] = 1; await R.p.screenshot({ path: `${OUT}/${R.tag}_${String(R.n++).padStart(3, '0')}_${name}.png` }); }
// Text that is cut off, buttons outside the screen, cards that hide their picture
async function fits(R, name) {
  const bad = await R.p.evaluate(() => {
    const out = [], a = document.querySelector('#app').getBoundingClientRect(), vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const top = ['#card', '#game', '#page', '#root'].map(q => document.querySelector(q)).find(e => e && !e.hidden && vis(e)); if (!top) return ['nothing on screen'];
    for (const e of top.querySelectorAll('*')) { if (!vis(e) || e.closest('.hand,.scene,.hero,.cv,.reply,.art,.photo,.strip,.play,.pict,svg')) continue; const r = e.getBoundingClientRect(); if (r.right > a.right + 2 || r.left < a.left - 2) out.push('wide ' + (e.className || e.tagName) + ' ' + e.textContent.trim().slice(0, 30)); }
    for (const e of top.querySelectorAll('.btn,.tile2,.colh,.spot b,.stat,.pbar h1')) if (vis(e) && e.scrollWidth > e.clientWidth + 2 && e.tagName !== 'H1') out.push('cut ' + e.textContent.trim().slice(0, 40));
    if (top.id === 'card') { const t = top.querySelector('.tell'), q = top.querySelector('.pop').getBoundingClientRect(), share = (q.bottom - t.getBoundingClientRect().top) / q.height, hid = t.scrollHeight - t.clientHeight; if (share > .56) out.push(`card text ${Math.round(share * 100)}%`); if (hid > (innerHeight < 640 ? 135 : 24)) out.push(`card text hidden ${hid}px`); }
    if (/undefined|NaN|\{[a-z]+\}|\[object/.test(top.innerText)) out.push('broken text ' + top.innerText.match(/.{0,30}(undefined|NaN|\{[a-z]+\}|\[object).{0,20}/)[0]); return [...new Set(out)].slice(0, 4);
  }); bad.push(...(await R.p.evaluate(weak)).slice(0, 6)); for (const m of bad) { const t = `${name}: ${m}`; if (!R.problems.includes(t)) { R.problems.push(t); await shot(R, 'BAD_' + name, true); } }
}
const look = async (R, name, ms = 0) => { if (R.o.noshot) { R.checked ||= {}; if (!R.checked[name]) { R.checked[name] = 1; await fits(R, name); } return; } if (R.seen[name]) return; if (ms) await wait(R, ms); await fits(R, name); await shot(R, name); };

/* ---------- mini-games ---------- */
// Runs inside the page, a few times a second. The twelve older games are played through their own controls, the others have a bot.
const step = good => {
  const g = window.__game, q = s => document.querySelector('#game ' + s), qa = s => [...document.querySelectorAll('#game ' + s)], M = window.__m ||= {}; if (M.g !== g) window.__m = { g, i: 0 };
  const m = window.__m, ptr = (e, t, x, y) => e.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: x, clientY: y, pointerId: 1 })); m.i++;
  if (q('.howto .btn')) { q('.howto .btn').click(); return; } if (q('.count')) { q('.count').click(); return; } if (q('[data-g=ok]')) { if (!m.end) { m.end = 1; return 'end'; } q('[data-g=ok]').click(); return; } if (q('[data-g=next]')) { q('[data-g=next]').click(); return; } { const o = qa('.qa .opt:not(:disabled)'); if (o.length) { const r = g.o.inv.right; o.find(b => (+b.dataset.k === r) === !!good)?.click(); return; } } if (Games.bot) { try { Games.bot(); } catch (e) { return 'BOT ' + e.message; } return; }
  switch (g.name) {
    case 'torch': { const r = q('.room'); if (!r) return; const b = r.getBoundingClientRect(), t = qa('.hid:not(.got)')[0]; if (!t) return; const tb = t.getBoundingClientRect(); ptr(r, 'pointermove', tb.left + tb.width / 2, tb.top + tb.height / 2); return; }
    case 'dates': { if (m.i < 9) { qa('.tile:not(:disabled)')[(m.i * 5) % 12]?.click(); return; } q('#enough')?.click(); return; }
    case 'listen': qa('.talk[data-ok="1"]:not(.yes)').forEach(b => { if (b.getBoundingClientRect().top < innerHeight - 160) b.click(); }); return;
    case 'claims': { const c = q('canvas.field'); if (!c) return; const b = c.getBoundingClientRect(); ptr(c, 'pointermove', b.left + b.width * (.5 + .3 * Math.sin(m.i / 4)), b.top + b.height / 2); return; }
    case 'pipette': { const h = q('#hold'), mark = parseFloat(q('#mark')?.style.bottom), l = parseFloat(q('#liq')?.style.height) || 0; if (!h) return; const b = h.getBoundingClientRect(); if (!m.down && l < 1) { m.down = 1; ptr(h, 'pointerdown', b.left + 9, b.top + 9); } else if (m.down && l >= mark - 2) { m.down = 0; ptr(h, 'pointerup', b.left + 9, b.top + 9); } return; }
    case 'twins': qa('.crowd [data-ok="1"]').forEach(b => b.click()); return;
    case 'stamp': { if (m.done) return; m.done = 1; const s = {}; for (const b of qa('.paper')) { b.click(); const t = b.lastChild.textContent; if (s[t]) b.click(); s[t] = 1; } setTimeout(() => q('#sub')?.click(), 300); return; }
    case 'mark': { if (m.done) return; m.done = 1; qa('.claim[data-ok="1"]').forEach(b => b.click()); setTimeout(() => q('#sub')?.click(), 300); return; }
    case 'badges': if (q('#nx')) q('#nx').click(); else q('.guest[data-ok="1"]:not(:disabled)')?.click(); return;
    case 'swipe': { const c = qa('.cv.on:not(.hired):not(.fired)').pop(); if (c && m.c !== c) { m.c = c; q(`[data-s="${c.dataset.ok}"]`)?.click(); } return; }
    case 'legal': { if (q('#pub')) { const D = g.o.draft.filter(Array.isArray), w = qa('.word'), i = w.findIndex((b, i) => b.textContent !== D[i][D[i].length - 1]); if (i >= 0 && good !== 0) w[i].click(); else q('#pub').click(); return; } qa('.reply[data-ok="1"]:not(.yes)').forEach(b => b.click()); return; }
  }
};
async function game(R, good = 1) {
  if (R.o.noshot) R.seen = new Proxy({}, { get: () => 1, set: () => true });
  const p = R.p, name = await p.evaluate(() => window.__game?.name); await wait(R, 120); if (!R.seen['game_' + name + '_ready']) { await p.evaluate(() => __warp.rate(1)); await look(R, `game_${name}_ready`, 250); }
  const t0 = Date.now(), first = !R.seen['game_' + name]; let k = 0;
  while (await p.evaluate(() => Games.busy())) {
    if (Date.now() - t0 > 90000) throw Error('game hangs: ' + name); const m = await p.evaluate(step, good); if (m && m !== 'end') throw Error(name + ' ' + m); k++;
    if (first && k === 3) await p.evaluate(() => __warp.rate(1)); if (first && k === (name === 'legal' ? 22 : 12)) { await shot(R, 'game_' + name); await p.evaluate(r => __warp.rate(r), R.o.rate || 1); } if (m === 'end') { await wait(R, 150); if (!R.seen['end_' + name]) { await look(R, 'end_' + name, 500); } }
    await wait(R, first && k < 14 ? 70 : ['sort', 'climb', 'words', 'memory', 'door'].includes(name) ? 60 : ['torch', 'pipette', 'dips', 'hodl', 'bells', 'sling', 'eats', 'papers', 'bake'].includes(name) ? 8 : 25);
  }
  R.seen['game_' + name] = 1; await p.evaluate(r => __warp.rate(r), R.o.rate || 1); R.games = (R.games || 0) + 1;
}

/* ---------- the robot ---------- */
const where = R => R.p.evaluate(() => { const v = s => { const e = document.querySelector(s); return e && !e.hidden; }; return Games.busy() ? 'game' : v('#card') ? 'card' : v('#page') ? (document.querySelector('#page').className.match(/v-(\S+)/) || [])[1] : 'root'; });
const click = (R, s) => R.p.evaluate(s => { const b = [...document.querySelectorAll(s)].find(e => !e.disabled && e.offsetWidth && !e.closest('[inert]')); if (!b) return false; b.click(); return true; }, s);
// No surprise costs: the button that starts a step names the sum of everything picked on the page, and everybody has a price or is included.
// only: exactly these have the contract. tooled: hires who is missing, through the button on the team card
const only = async (R, ids) => { for (const id of await R.p.$$eval('[data-act=assign][aria-pressed=true]:not([disabled])', L => L.map(b => b.dataset.id))) if (!ids.includes(id)) { await click(R, `[data-act=assign][data-id="${id}"]`); await wait(R, 100); } for (const id of ids) if (await R.p.$(`[data-act=assign][data-id="${id}"][aria-pressed=false]`)) { await click(R, `[data-act=assign][data-id="${id}"]`); await wait(R, 100); } };
// has: the company owns the equipment and has the people for these stages before the test begins
const has = (s, ...N) => { s.tools = Object.fromEntries(require('../../app/content.js').instruments.map(t => [t.id, 1])); for (const n of N) for (const m of E.pool(s).slice(0, E.missing(s, n))) s.crew[m.id] = { wage: E.wage(s, m.id), at: Date.now() }; return s; };
// After the CVs nobody is picked in advance: pick everybody who is still there, unless the page picks
const pickAll = async R => { if (await click(R, '#page [data-act=want10]')) return true; let any = false; for (let i = 0; i < 6 && await click(R, '#page [data-act=want][aria-pressed=false]'); i++) { any = true; await wait(R, 50); } return any; };
const tooled = async R => { for (let k = 0; k < 12 && ['staff', 'answers'].includes(await where(R)); k++) { if (await where(R) === 'answers') { await click(R, '#page .foot .btn'); await wait(R, 350); continue; } if (!await click(R, '#page .crew1 [data-act=hiring]')) return !!await R.p.$('#page [data-act=book]:not([disabled])'); await wait(R, 300); if (await where(R) === 'game') { await game(R); await wait(R, 400); } await pickAll(R); await wait(R, 150); await click(R, '#page [data-act=hire]'); await wait(R, 400); for (let q = 0; q < 8 && await where(R) !== 'staff'; q++) { await click(R, await where(R) === 'card' ? '[data-act=uncard]' : '#page .foot [data-act=close], #page .foot .btn, #page .x'); await wait(R, 250); } } return !!await R.p.$('#page [data-act=book]:not([disabled])'); };
const priced = async (R, n) => { const bad = await R.p.evaluate(() => { const b = document.querySelector('[data-act=book]'), num = x => { const m = /^\$([\d.,]+)([KMB]?)$/.exec(x); return m ? +m[1].replace(/,/g, '') * ({ K: 1e3, M: 1e6, B: 1e9 }[m[2]] || 1) : 0; }, L = [...document.querySelectorAll('#page .item.sel .end b, #page .item[aria-pressed=true] .end b')], total = [...new Set(L)].reduce((a, x) => a + num(x.textContent.trim()), 0), said = num((/\$\S+/.exec(b?.textContent || '') || [''])[0]), rows = [...document.querySelectorAll('[data-act=assign]:not([disabled]) .end b')].filter(x => !/^(Free|Included|\$[\d.,]+[KM]?)$/.test(x.textContent)); return rows.length ? 'a price nobody understands: ' + rows[0].textContent : b && Math.abs(total - said) > Math.max(1000, total * .02) ? `button “${b.textContent}”, the rows add up to ${total}` : ''; }); if (bad) throw Error('surprise cost in stage ' + n + ': ' + bad); };
const need = async (R, s) => { for (let i = 0; i < 12; i++) { if (await click(R, s)) return; await wait(R, 60); if (R.at && await where(R) !== R.at) return; } await shot(R, 'STUCK', true); throw Error('no button ' + s + ' on ' + await where(R)); };
async function found(R, o = {}) {
  const p = R.p; await look(R, 'land', 500); await need(R, '[data-act=start]'); for (let s = 0; s < 5; s++) { await wait(R, 80); if (s === 0) await click(R, `[data-act=face][data-i="${o.face ?? 2}"]`); if (s === 1 && o.name) { await p.fill('#f_name', o.name); } if (s > 1) await click(R, `[data-act=picked][data-i="${s === 4 ? o.asset || 0 : o.other || 0}"]`); await look(R, 'found' + s, 300); await need(R, s < 4 ? '[data-act=fnext]' : '[data-act=found]'); }
  for (let i = 0; i < 60 && !await state(R); i++) await wait(R, 100); await wait(R, 200);
}
const POLICY = { careful: { good: 1, extras: 1 }, cheat: { good: 1, cut: 1, extras: 0 }, fool: { good: 0, extras: 0, poor: 1 }, plain: { good: 1, extras: 0 } };
// Plays until `until(state)` is true. In the page the clock jumps over waiting times. With a server the playtest tool finishes jobs.
async function play(R, kind, until, o = {}) {
  const P = POLICY[kind], p = R.p, did = R.did ||= {}, once = k => did[k] ? false : did[k] = true; let last = '', same = 0, dry = 0;
  for (let turn = 0; turn < 4000; turn++) {
    if (Date.now() > (R.o.deadline || Infinity)) return state(R);
    const w = R.at = await where(R), s = await state(R), n = E.focus(s), st = s.st[n]; if (until(s, w)) return s; const key = [w, s.n, s.cash, n, st?.i, turn % 1].join(); same = key === last ? same + 1 : 0; last = key; if (same > 60) { await shot(R, 'STUCK', true); fs.writeFileSync(`${OUT}/stuck_${R.tag}.json`, JSON.stringify({ s, now: await p.evaluate(() => Date.now()) })); throw Error(`stuck on ${w} in stage ${n} step ${st?.i}`); }
    if (w === 'game') { await game(R, P.good); continue; }
    if (w === 'card' && await p.$('#card [data-act=sign]')) { await look(R, 'offer', 420); await click(R, '#card [data-act=sign]'); await wait(R, 250); continue; }
    if (w === 'card' && await p.$('#card [data-act=boardrisk]')) { await look(R, 'card_board', 420); await click(R, '#card [data-act=boardrisk]'); await wait(R, 200); continue; }
    if (w === 'card') { const c = await p.evaluate(() => { const k = document.querySelector('#card').className.trim().split(' ')[0], id = +document.querySelector('#card [data-act=share]').dataset.id; return [k, id]; }), f = s.feed.find(x => x.id === c[1]); await look(R, `card_${f ? f.kind + '_' + String(f.key).replace(/\W/g, '-') : c[0]}`, 420); if (f?.kind === 'mishap' && !f.fixed && await p.$('.trouble')) { for (let i = 0; i < 8; i++) { await click(R, '[data-act=whack]'); if (i === 4) await look(R, 'whack', 60); } await wait(R, 80); if (await where(R) === 'card') await click(R, '[data-act=uncard]'); } else await click(R, '[data-act=uncard]'); await wait(R, 90); continue; }
    if (w === 'finale') { await look(R, 'finale' + (turn && Object.keys(s.st).join('')), 200); await click(R, '#page .foot [data-act=close]'); await wait(R, 120); continue; }
    if (w === 'landscape') { did.landscape = (did.landscape || 0) + 1; await p.waitForSelector('.chart li.you', { timeout: 9000 }); await look(R, 'landscape', 200); await click(R, '#page .foot .btn'); await wait(R, 120); continue; }
    if (w === 'away') { await look(R, 'away', 200); await click(R, '#page .x'); continue; }
    if (w === 'ending') { await look(R, 'ending_' + s.end.kind, 300); return s; }
    if (w === 'envelope') { await look(R, 'envelope' + n, 200); if (o.fix) await o.fix(R, s); await need(R, '[data-act=open]'); for (let i = 0; i < 100 && await where(R) === 'envelope'; i++) await wait(R, 100); await wait(R, 150); continue; }
    if (w === 'nextdrug') { await look(R, 'nextdrug0', 200); const I = E.ideas(s), k = (P.good ? I.find(i => E.sound(i.style)) : I[0]) || I[0]; await need(R, `[data-act=idea2][data-k="${k.key}"]`); await look(R, 'nextdrug1', 300); await need(R, '[data-act=restartdrug]'); await wait(R, 500); continue; }
    if (w === 'runway') { await look(R, 'runway', 300); await need(R, '[data-act=fold]'); await wait(R, 60); await need(R, '[data-act=fold]'); await wait(R, 200); continue; }
    if (w === 'decide') {
      const i = st.i, name = `decide${n}.${i + 1}`; await look(R, name, 150); if (P.extras && n % 2 === 0) { let k = 0; for (const x of E.shown(s, n, i).slice(0, 2)) { await click(R, `[data-act=choose][data-k=${x[0]}]`); k += !!await click(R, '[data-act=note]'); } if (k) await look(R, name + 'asked', 60); }
      if (P.extras && await click(R, '#page .clue.ask')) { await wait(R, 150); continue; }
      { const mute = await R.p.evaluate(() => [...document.querySelectorAll('#page .opt')].filter(o => !/^(Free|\$)/.test(o.querySelector('.price')?.textContent || '')).length + (document.querySelector('#page .dates') && !/Each (costs|one is free)/.test(document.querySelector('#page').textContent) ? 1 : 0)); if (mute) throw Error(`an option without its price in ${n}.${i + 1}`); }
      const O = E.options(s, n, i), cross = st.cross?.i === i ? st.cross.k : null, ok = O.filter(x => x[0] !== cross && E.quote(s, n, x[0]).study <= s.cash); let c = P.cut && ok.find(x => x[4] === 'short') || (P.good ? ok.find(x => E.sound(x[4])) : ok.find(x => !E.sound(x[4]) && x[4] !== 'short')) || ok[0], low = did.cheap === n + '.' + i && [...ok].sort((a, b) => E.quote(s, n, a[0]).study - E.quote(s, n, b[0]).study)[0]; if (low) c = low;
      if (!c) { await click(R, '#page .x'); await wait(R, 80); if (!await raise(R) && !['card', 'finale', 'fund', 'game'].includes(await where(R)) && !E.broke(await state(R)) && ++dry > 5) throw Error('cannot pay any option'); await wait(R, 200); continue; }
      await need(R, `[data-act=choose][data-k=${c[0]}]`); await look(R, name + 'on', 350); if (!await click(R, '#page [data-act=go]')) { if (await click(R, '#page .foot [data-act=fund]')) { did.cheap = n + '.' + i; await wait(R, 120); continue; } /* salaries ran on since the last save */ await need(R, '#page [data-act=go]'); } await wait(R, 60); continue;
    }
    if (w === 'staff') {
      if (P.extras && n < 9 && once('hire' + n) && n % 2 === 1 && await click(R, '#page [data-act=hiring]')) { await wait(R, 150); continue; }
      if (P.extras) { const x = E.offers(s, n, st.i).find(id => E.price(s, n, st.i, id) && E.price(s, n, st.i, id) < (E.free(s) - E.least(s, n, st.i)) * .1); if (x && !await p.$('[data-act=assign][aria-pressed=true]')) await click(R, `[data-act=assign][data-id=${x}]`); } await look(R, 'staff' + n, 250);
      await priced(R, n);
      // The people who are missing are hired first, on the team card
      if (await p.$('#page .crew1 [data-act=hiring]')) { await look(R, 'missing' + n, 60); await click(R, '#page .crew1 [data-act=hiring]'); await wait(R, 200); continue; }
      if (!await click(R, '[data-act=book]')) { await click(R, '[data-act=assign][aria-pressed=true]'); await wait(R, 50); if (!await click(R, '[data-act=book]')) { await look(R, 'staffpoor', 50); await click(R, '#page .x'); await wait(R, 50); await click(R, '#page .x'); await wait(R, 80); if (!await raise(R, true)) { const S2 = await state(R); const k = n + '.' + st.i; if (!E.broke(S2)) { if (did.cheap === k) throw Error('cannot book'); did.cheap = k; } } } } else { await wait(R, 200); if (once('pop' + n)) await shot(R, 'booked' + n); await wait(R, 2300 / (R.o.rate || 1)); } continue;
    }
    if (w === 'place') { await look(R, 'place' + n, 60); if (!await click(R, '#page [data-act=equip]') && !await click(R, '#page .foot [data-act=fund]')) await click(R, '#page .x'); await wait(R, 150); continue; }
    if (w === 'refs') { await look(R, 'refs', 200); if (!await click(R, '#page [data-act=hire]')) { if (once('pick' + n + s.n) && await pickAll(R)) { await wait(R, 80); continue; } await click(R, '#page .foot [data-act=close]') || await click(R, '#page .x'); } await wait(R, 150); continue; }
    if (w === 'fund') { if (P.good === 0 && s.cash > 1e9 || !await click(R, '[data-act=pitch]')) { await click(R, '#page .x'); } await wait(R, 120); continue; }
    if (w === 'run') { await look(R, `run${n}.${(st?.i ?? 0) + 1}`, 200); if (await click(R, '[data-act=playjob]')) { await wait(R, 150); continue; } await click(R, '#page .x'); await wait(R, 60); continue; }
    if (w !== 'root') { await click(R, '#page .x'); await wait(R, 60); continue; }
    // On the main screens
    if (s.end) { if (await click(R, '[data-act=ending]')) { await wait(R, 200); continue; } await wait(R, 100); continue; }
    if (await p.evaluate(() => document.querySelector('.pane').className) !== 'pane hq') { await click(R, 'nav [data-k=hq]'); await wait(R, 60); }
    if (s.limbo) { await click(R, '[data-act=nextdrug]'); await wait(R, 200); continue; } if (E.broke(s)) { await click(R, '[data-act=runway]'); await wait(R, 200); continue; }
    const A = E.active(s); if (once('hq' + A.join())) await look(R, 'hq' + A.join('-'), 400);
    if (P.extras && once('tour' + n)) await tour(R, n); if (P.extras && once('talk' + n)) { await click(R, 'nav [data-k=action]'); await wait(R, 60); await click(R, '[data-act=market]:not(:disabled)'); await wait(R, 200); continue; } if (P.extras && n % 3 === 1 && once('net' + n)) { await click(R, 'nav [data-k=action]'); await wait(R, 60); await click(R, '.tile2[data-act=network]'); await wait(R, 200); continue; }
    if (P.good && once('raise' + n)) { if (await raise(R)) { delete did['raise' + n]; continue; } }
    const ready = A.find(a => s.st[a].ready); if (ready) { await need(R, `[data-act=envelope][data-n="${ready}"]`); await wait(R, 120); continue; }
    const idle = A.find(a => !s.jobs[a]); if (idle) { await need(R, `[data-act=decide][data-n="${idle}"]`); await wait(R, 150); continue; }
    if (o.finish) { await o.finish(R, s); continue; } await p.evaluate(() => { const S = JSON.parse(localStorage['biovibe.v4']).S, j = Object.values(S.jobs).sort((a, b) => a.due - b.due)[0]; if (j) { const r = j.due - Date.now(); __warp.jump(r > 100000 ? r - 90000 : Math.max(0, r) + 500); } }); await wait(R, 200);
  }
  throw Error('did not end');
}
// Opens the investors and pitches the first one who picks up.
async function raise(R) { const s = await state(R), n = E.focus(s); if (!n || !E.seatLeft(s, n)) return false; await click(R, 'nav [data-k=action]'); await wait(R, 60); if (!await click(R, '.tile2[data-act=fund]')) return false; await wait(R, 120); await look(R, 'fund' + E.roundAt(n), 100); const ok = await click(R, '[data-act=pitch]'); await wait(R, 150); return ok; }
async function tour(R, n) {
  for (const t of ['action', 'resources', 'roadmap']) { await click(R, `nav [data-k=${t}]`); await look(R, t + n, 250); }
  await click(R, `.spot[data-n="${n}"]`); await look(R, 'stage' + n, 120); await click(R, '#page .x'); await wait(R, 60);
  for (const a of ['risk', 'hype', 'books', 'feed', 'settings', 'profile']) if (n % 3 === 1 || a === 'risk') { await click(R, `${a === 'feed' ? 'nav' : 'header'} [data-act=${a}]`); await look(R, a + n, 120); await click(R, '#page .x'); await wait(R, 60); }
  await click(R, 'nav [data-k=action]'); await wait(R, 40); await click(R, '.tile2[data-act=research]'); await look(R, 'research' + n, 80); await click(R, '#page .x'); await wait(R, 60); await click(R, 'nav [data-k=hq]'); await wait(R, 60);
}
// A company that has just arrived in stage n, played there by the bot without a screen
// Owns the instruments of its stages. bare: it still needs the one for the next step
const geared = s => { for (const t of E.toolAt ? require('../../app/content.js').instruments : []) if (t.n <= s.peak) (s.tools ||= {})[t.id] ||= 1; return s; };
function savedAt(n, kind = 'careful', o = {}) {
  const bot = require('../../app/bot.js');
  for (let k = 0; k < 4000; k++) { let got = null; try { bot.play(kind, 'shot' + (o.salt || '') + k, { start: { background: 0, city: 0, asset: o.asset ?? (n + 2) % 7, name: o.name || 'Placebo & Sons', face: o.face ?? n % 6 }, stars: 2, step: s => { if (s.st[n] && !s.st[n].i && !Object.keys(s.jobs).length && (!o.pick || o.pick(s))) { got = structuredClone(s); throw Error('enough'); } } }); } catch (e) { if (e.message !== 'enough') throw e; } if (!got) continue;
    const d = Date.now() - got.clock, move = x => { for (const q in x) if (typeof x[q] === 'number' && x[q] > 9e11) x[q] += d; else if (x[q] && typeof x[q] === 'object') move(x[q]); }; move(got); got.feed.forEach(f => { f.seen = true; }); return o.bare ? got : geared(got); }
  throw Error('no such company');
}
// Moves every time in a finished or prepared company so that it happened just now
function fresh(s, ago = 0) { const d = Date.now() - ago - s.clock, move = x => { for (const q in x) if (typeof x[q] === 'number' && x[q] > 9e11) x[q] += d; else if (x[q] && typeof x[q] === 'object') move(x[q]); }; s = structuredClone(s); move(s); s.feed.forEach(f => { f.seen = true; }); return s; }
// Plays companies without a screen until one ends, or stands, the way you want
function wanted(kind, pick, during, more = {}) {
  const bot = require('../../app/bot.js');
  for (let k = 0; k < 4000; k++) { let got = null; const o = { start: { background: 0, city: 0, asset: k % 7, name: 'Placebo & Sons', face: k % 6 }, stars: 2, ...more }; if (during) o.step = s => { if (pick(s)) { got = structuredClone(s); throw Error('enough'); } }; try { const r = bot.play(kind, 'want' + k, o); if (!during && pick(r.s)) got = r.s; } catch (e) { if (e.message !== 'enough') throw e; } if (got) return fresh(more.bare ? got : geared(got)); }
  throw Error('no such company');
}
module.exports = { pickAll, has, tooled, only, savedAt, wanted, fresh, E, OUT, files, open, state, wait, shot, look, fits, game, where, click, need, found, play, raise, warp, chromium };
