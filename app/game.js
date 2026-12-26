{
const C = CONTENT, B = BALANCE, G = Engine, $ = q => document.querySelector(q), root = $('#root'), pg = $('#page'), card = $('#card');
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const usd = Say.usd, full$ = Say.full, plus = n => `<b class="in">+${usd(n)}</b>`, pay = n => `<b class="out">${n ? usd(n) : 'Free'}</b>`;
const sign = n => (n < 0 ? '−' : '+') + Math.abs(n), span = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return s < 60 ? `${s} s` : s < 3600 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${Math.floor(s / 3600)} h ${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}`; };
const who = i => i < 0 || i === undefined ? (S ? S.face : F.face) : i, face = (i, z = 52, cls = '') => Stage.face(who(i), z, cls), ico = Art.icon, mix = a => [...a].sort(() => Math.random() - 0.5);
const KEY = 'biovibe.v4', ICON = { torch: 'glass', dates: 'star', listen: 'cup', claims: 'check', pipette: 'flask', impostor: 'scope', plates: 'flask', lock: 'lock', repeat: 'papers', balance: 'pill', sliders: 'flask', shells: 'glass', runner: 'check', slides: 'scope', wires: 'bolt', corridor: 'pill', conveyor: 'truck', cold: 'cloud', pallets: 'truck', sort: 'folder', door: 'people', words: 'letter', memory: 'badge', climb: 'pill', monitor: 'bell', tune: 'horn', arms: 'people', noise: 'papers', route: 'map', peek: 'lock', defend: 'book', pages: 'papers', sums: 'folder', price: 'coin' };
let S = null, tab = 'hq', queue = [], draft = null, shownCash = null, page = 'land', fb = {}, ret = null, track = 0;
let F = { step: 0, me: mix(C.titles)[0], name: mix(C.names)[0], face: 4, background: 0, city: 0, asset: 0 };
let opts = { sound: true, calm: false, dark: false };
const now = () => Math.round(Net.now());

/* ---------- records and saving ---------- */
const log = (name, more = {}) => { Net.event(name, { ...(S ? { cash: S.cash, hype: Math.round(S.hype), stage: focus(), drug: S.drug.no } : {}), ...more }); save(); };
let KEEP = true, told = []; // told: the news this phone has shown already, see untold()
function save() { if (KEEP) try { localStorage.setItem(KEY, JSON.stringify({ S, opts, F, page, fb, told, at: Date.now(), net: Net.pack() })); } catch (e) {} }
document.addEventListener('visibilitychange', () => { if (document.hidden) office.out(); log(document.hidden ? 'left' : 'returned'); if (document.hidden) Net.sendEvents(true); else { Net.send(); loop(); office.seen(); } });
addEventListener('pagehide', () => { office.out(); Net.sendEvents(true); });
// Every action goes through here: first the shared rules on a copy, then the queue to the server.
function run(name, args = {}) {
  const t = now(), copy = structuredClone(S), r = G.run(copy, t, name, args, undefined, Net.local); S = copy; Net.push(name, args, t, G.digest(S)); save();
  { const news = untold(r.before); if (news.length) present(news); } if (r.after.length) setTimeout(() => present(r.after)); return r.got;
}
// What a small game earned. If the rules say no, the player hears why and the page is drawn again: a finished game never ends in silence.
const settle = (name, args) => { try { return run(name, args); } catch (e) { log('refused', { action: name, why: e.message }); toast('That did not count', e.message); render(); setTimeout(next, 100); return null; } };
const quiet = (name, args) => { try { return run(name, args); } catch (e) { return null; } };
// Results are drawn by the server. Without a server the company's own seed decides.
async function ask(name, args) { if (Net.local) return run(name, args); const r = await Net.ask(name, args); S = r.state; save(); return r.got; }
Net.on({
  save, state(state, left, why) { S = state; for (const c of left) try { G.run(S, c.at, c.name, c.args); } catch (e) {} if (why) toast('The server counted again', why); if (view === 'run') S.jobs[runN] ? running(runN, true) : close(); else if (pg.hidden && card.hidden && !Games.busy()) render(); },
  reload() { save(); toast('New version', 'Loading it now.'); setTimeout(() => location.reload(), 1200); }, refused(m) { toast('Not saved', m); refresh(); },
  lost() { if (view !== 'lost' && view !== 'merge') { queue = []; show('lost', 'This company lives elsewhere', '<p>This browser is no longer connected to it. If you moved it to another device, it is safe there.</p>', { art: Stage.scene('bus:Moved out', { who: S?.face || 0 }), foot: btn('restart', 'Start a new company', 'go', 'data-sure="1"') }); } }
});
async function refresh() { try { const d = await Net.reboot(); if (d.company) { S = d.company.state; shownCash = null; save(); if (pg.hidden) render(); } } catch (e) {} }

/* ---------- sound ---------- */
// beep(523, 659) plays notes, beep('stamp') plays a sound from sound.js.
const beep = (...notes) => { if (opts.sound) try { Sound.play(notes); } catch (e) {} };
Sound.listen();
Games.sound(beep);
// Which game is open, for the time records
for (const k of [...Object.keys(ICON), 'swipe', 'badges', 'legal', 'again', ...C.investors.map(v => v.game), 'report', 'twins', 'stamp', 'mark']) if (typeof Games[k] === 'function') { const f = Games[k]; Games[k] = (...a) => { Games.now = k; return f(...a); }; }

/* ---------- the open stages ---------- */
const active = () => G.active(S), focus = () => { const a = active(); return a.includes(track) ? track : a[0] || 0; }, st = n => S.st[n], stepOf = n => G.steps(S, n)[st(n).i], fill = (t, m) => G.fill(S, t, m), stName = n => C.stages[n - 1][0];
const jobs = () => Object.values(S.jobs), jobOf = id => id === 'you' || S.crew[id] ? jobs().sort((a, b) => a.due - b.due)[0] : jobs().find(j => j.with.includes(id)), stepIcon = (n, i) => ICON[G.steps(S, n)[i].game] || 'flask', broke = () => G.broke(S);
const up = t => t ? t[0].toUpperCase() + t.slice(1) : t, nameUp = o => o && Object.assign([...o], { 1: up(o[1]) }), optOf = (n, i, k) => nameUp(G.options(S, n, i).find(o => o[0] === k));

/* ---------- screens ---------- */
const btn = (act, label, cls = '', more = '') => `<button class="btn ${cls}" data-act="${act}" ${more}>${label}</button>`;
const line = d => `<svg class="mono" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const TABS = [['hq', 'HQ', line('<path d="M3 11 12 4l9 7M5 10v10h14V10M9 20v-6h6v6"/>')], ['roadmap', 'Roadmap', line('<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>')], ['resources', 'Resources', line('<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2.300.700 3.500 2.700 3.500 5.500"/>')], ['action', 'Action', line('<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>')]];
const BELL = line('<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 22h4"/>'), GEAR = Start.GEAR;
const GEARB = (act, label) => `<button class="gear" data-act="${act}" aria-label="${label}">${GEAR}</button>`;
/* ---------- light and dark: the same game in another light. Nothing here touches rules, texts, saved companies or the records of play ---------- */
// The two 3D styles were retired on 25 December 2026 and live in the branch keep-3d-styles. The records keep the word “pixel”, so old and new days compare.
const lookName = () => `pixel-${opts.dark ? 'dark' : 'light'}`, looks = $('#looks');
const SUN = line('<circle cx="12" cy="12" r="4"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.800 1.800M17.200 17.200 19 19M5 19l1.800-1.800M17.200 6.800 19 5"/>'), MOON = line('<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z"/>');
function applyLook() { document.body.classList.toggle('night', !!opts.dark); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = getComputedStyle(document.body).getPropertyValue('--chrome').trim() || '#dcf4f4'; }
const lookPicker = () => `<div class="seg" role="group" aria-label="Light or dark"><button data-act="theme" data-k="light" aria-pressed="${!opts.dark}">${SUN}Light</button><button data-act="theme" data-k="dark" aria-pressed="${!!opts.dark}">${MOON}Dark</button></div>`;
function setDark(dark) { if (dark === !!opts.dark) return; opts.dark = dark; opts.chose = 1; applyLook(); if (!S && page === 'land' && pg.hidden) render(); beep('paper'); log('style_changed', { look: lookName(), where: S ? 'settings' : page === 'found' ? 'founding' : 'start' }); document.querySelectorAll('.lookpick').forEach(e => e.innerHTML = lookPicker()); }
// Before the company exists the gear opens a small menu over the picture. It never covers the start button, and a tap anywhere else closes it and still counts.
let demo = [];
function openLooks(show) { const g = $('#root .gear'); if (!g || S) return; const r = g.getBoundingClientRect(), a = $('#app').getBoundingClientRect(); looks.style.top = r.bottom - a.top + 8 + 'px'; looks.className = 'lookpick' + (show ? ' demo' : ''); looks.innerHTML = lookPicker(); looks.hidden = false; g.classList.add('on'); }
function closeLooks() { demo.forEach(clearTimeout); demo = []; looks.hidden = true; $('#root .gear')?.classList.remove('on'); }
// On the first founding screen the menu opens once by itself and closes again, so the player knows it is there. Any tap ends the show.
// It never does so on the start page: there it covered the picture in the seconds in which people decide.
function showLooks() { if (S || page !== 'found' || F.demo >= 2 || !pg.hidden) return; F.demo = 2; demo = [setTimeout(() => openLooks(true), 600), setTimeout(closeLooks, 2800)]; }
addEventListener('pointerdown', e => { demo.forEach(clearTimeout); demo = []; looks.classList.remove('demo'); if (!looks.hidden && !e.target.closest('#looks,.gear')) closeLooks(); }, true);
/* ---------- the tour: once, after the first card, the four tabs show themselves in about five seconds. No tap is needed and any tap ends it.
   It only shows pages. It changes nothing in the company, and its page views are not recorded as taps on a tab. ---------- */
const TOUR = [['roadmap', 'Ten stages to approval'], ['resources', 'Your team works here'], ['action', 'Money and hype come from here'], ['hq', 'Start with your first step']];
let tour = null;
function tourStep(i) {
  if (i >= TOUR.length) return tourEnd('done'); if (!card.hidden || !pg.hidden) return tourEnd('skipped');
  tour.i = i; tab = TOUR[i][0]; root.dataset.tab = ''; render();
  const t = $('#tour'), a = $('#app').getBoundingClientRect(), r = $(`nav [data-k=${tab}]`).getBoundingClientRect(), x = r.left + r.width / 2 - a.left; t.textContent = TOUR[i][1]; t.hidden = false;
  const w = t.offsetWidth, l = Math.max(8, Math.min(a.width - w - 8, x - w / 2)); t.style.left = l + 'px'; t.style.bottom = a.bottom - r.top + 10 + 'px'; t.style.setProperty('--ax', x - l + 'px');
  tour.t = setTimeout(() => tourStep(i + 1), 1300);
}
function tourEnd(how, stay) {
  if (!tour) return; clearTimeout(tour.t); const step = tour.i + 1; tour = null; $('#tour').hidden = true; opts.tour = 1; log('tour', { end: how, step });
  if (!stay && S && tab !== 'hq') { tab = 'hq'; root.dataset.tab = ''; render(); } if (how === 'done') { document.body.classList.add('nudge'); setTimeout(() => document.body.classList.remove('nudge'), 4000); } save();
}
function maybeTour() {
  if (tour || opts.tour || !S || S.end || queue.length || !card.hidden || !pg.hidden || Games.busy() || tab !== 'hq' || st(1).i || st(1).done || S.jobs[1]) return;
  if (opts.calm || matchMedia('(prefers-reduced-motion:reduce)').matches) { opts.tour = 1; opts.tabs = {}; return render(); } // no moving tour, the dots on the tabs are enough
  opts.tabs = {}; tour = { i: 0 }; tourStep(0);
}
for (const ev of ['pointerdown', 'click', 'keydown']) addEventListener(ev, e => { if (tour) tourEnd('skipped', !!e.target.closest?.('button,a,input')); }, true);
const cashB = () => `<button class="stat" data-act="books" aria-label="Cash ${full$(S.cash)}, open the books">${ico('coin', 24)}<b>${usd(S.cash)}</b></button>`;
const risk = (n = focus()) => G.risk(S, n);
const meters = (n = focus()) => `<button class="stat m-risk ${risk(n) > 45 ? 'high' : ''}" data-act="risk" aria-label="Risk ${risk(n)} percent">${ico('hazard', 24)}<b>${risk(n)}%</b></button><button class="stat m-hype" data-act="hype" aria-label="Hype ${Math.round(S.hype)}">${ico('flame', 24)}<b>${Math.round(S.hype)}</b></button>`;
const unread = () => S.feed.filter(f => !f.seen).length;
function render() {
  document.body.classList.toggle('calm', opts.calm);
  // The start page is drawn once. Drawing the same page again would only make it flicker.
  if (!S && page === 'land') { const h = landing(); if (h !== Start.drawn) { root.innerHTML = Start.drawn = h; root.dataset.tab = 'land0'; } Stage.live(); Start.roll(); Stage.flush(); return; }
  Start.drawn = null;
  if (!S) { const y = $('.pane')?.scrollTop || 0, same = root.dataset.tab === page + F.step; root.innerHTML = founding(); root.dataset.tab = page + F.step; if (same && $('.pane')) $('.pane').scrollTop = y; Stage.flush(); return; }
  const keep = $('.pane')?.scrollTop || 0, same = root.dataset.tab === tab, n = unread(); root.dataset.tab = tab;
  root.innerHTML = `<header><button class="me f${S.face}" data-act="profile" aria-label="Company and profile">${face(-1, 40)}<span><b>${esc(S.name)}</b><small>Year ${Math.floor(S.month / 12) + 1}</small></span></button>${cashB()}${meters()}${GEARB('settings', 'Settings')}</header>
    <div class="pane ${tab}">${{ hq, roadmap, resources, action }[tab]()}</div>
    <nav aria-label="Main">${TABS.map(([k, t, i]) => `<button data-act="tab" data-k="${k}" ${tab === k ? 'aria-current="page"' : ''}>${i}<span>${t}</span>${opts.tabs && k !== 'hq' && !opts.tabs[k] ? '<i class="dot"></i>' : ''}</button>`).join('')}<button class="news" data-act="feed" aria-label="Notifications, ${n} new">${BELL}<span>Updates</span>${n ? `<u>${n > 99 ? '99' : n}</u>` : ''}</button></nav>`;
  if (shownCash !== null && S.cash > shownCash) fly(S.cash - shownCash); shownCash = S.cash;
  if (same) $('.pane').scrollTop = keep; if (tab === 'hq') parkLive(); clock(); Stage.flush();
}
function fly(n) { const d = document.createElement('b'); d.textContent = '+' + usd(n); $('#fly').append(d); setTimeout(() => d.remove(), 1500); beep('coin'); }
// Hype and risk stay hidden until the choice is made. Then they pop up and fly to their meters.
const chip = (n, what) => n ? `<b class="${what}">${ico(what === 'hype' ? 'flame' : 'hazard', 24)}${sign(n)} ${what}</b>` : '';
function reveal(fx, title = '') { if (!fx || !fx.h && !fx.r && !fx.cash) return; const d = document.createElement('div'); d.className = 'fx'; d.innerHTML = `${title ? `<h2>${title}</h2>` : ''}${fx.cash ? `<b class="got">${ico('coin', 24)}+${usd(fx.cash)}</b>` : ''}${chip(fx.h, 'hype')}${chip(fx.r, 'risk')}`; $('#fxs').append(d); setTimeout(() => d.remove(), 2300); beep(fx.h >= 0 ? 'up' : 'down'); if (fx.r) setTimeout(() => beep(fx.r > 0 ? 'danger' : 'safe'), 420); }

// The start page itself is in start.js: it stands before the rest of the game has arrived, and both draw it with the same words.
const counted = () => Start.ad() && !Start.tried() && F.arm || undefined;
const landing = () => { if (F.arm && !Start.PAGES.includes(F.arm)) { F.arm = undefined; known = true; } return Start.html(F, known, Net.local ? null : Net.flags.ways); };
let known = false;
// A founder who was fired by the board starts over (F.again): the name and the technology are new, the rest stays, and the money comes from the last company.
const left = () => F.again ? F.again.cash - B.start.asset[F.asset][1] : B.openingGrant - B.start.background[F.background][1] - B.start.city[F.city][1] - B.start.asset[F.asset][1], PATH = () => F.again ? [1, 4] : [0, 1, 2, 3, 4], comeback = a => { F.again = a; F.background = a.background; F.city = a.city; F.face = a.face; F.me = a.me || F.me; };
const STEPS = ['Who is behind this?', 'Name your company', 'Where did you learn this?', 'Where is the garage?', 'What do you have?'];
const preview = (t = 0) => ({ who: F.face, city: F.city, tech: F.asset, school: F.background, step: F.step, label: (F.step ? F.name : F.me).trim() || '…', n: t });
function founding() {
  const s = F.step, P = PATH(), k = [0, 0, 'background', 'city', 'asset'][s], x = k && B.start[k][F[k]];
  const tiles = s === 0 ? `<div class="field"><label for="f_me">Your name</label><input id="f_me" type="text" maxlength="18" autocomplete="off" value="${esc(F.me)}"></div><div class="tiles3">${[0, 1, 2, 3, 4, 5].map(i => `<button class="pick" data-act="face" data-i="${i}" aria-pressed="${F.face === i}" aria-label="Founder ${i + 1}">${Stage.face(i, 0)}</button>`).join('')}</div>`
    : s === 1 ? `<div class="field"><label for="f_name">Company name</label><input id="f_name" type="text" maxlength="28" autocomplete="off" value="${esc(F.name)}"></div>${btn('roll', 'Generate randomly')}<p class="s">Type your own or keep this one. Investors have heard worse.</p>`
    : `<div class="tiles3 ${k === 'asset' ? 'four' : ''}">${B.start[k].map((o, i) => `<button class="pick" data-act="picked" data-k="${k}" data-i="${i}" aria-pressed="${F[k] === i}">${Stage.pic({ asset: 'tech', background: 'school', city: 'city' }[k] + i, 58)}<b>${o[0]}</b>${pay(o[1])}</button>`).join('')}</div>
      <div class="blurb">${k === 'asset' ? `${C.assets[F.asset].what}<div class="cans">${C.assets[F.asset].facts.map(f => `<span class="${f[0] ? 'can' : 'cannot'}">${f[1]}</span>`).join('')}</div>` : C.blurbs[k][F[k]]}${x[2] ? ` <b class="hot">+${x[2]} hype</b>` : ''}${k === 'city' && x[3] > 1 ? ` <span class="s">Studies cost ${Math.round((x[3] - 1) * 1000) / 10}% more.</span>` : ''}</div>${k === 'asset' ? '' : `<p class="s">A famous ${k === 'city' ? 'city' : 'school'} costs more. It brings hype at once and bigger checks later.</p>`}`;
  return `<div class="pbar"><button class="x" data-act="fback" aria-label="Back">‹</button><h1>${STEPS[s]}</h1><span class="dots" aria-label="Step ${P.indexOf(s) + 1} of ${P.length}">${P.map(i => `<i class="${i <= s ? 'on' : ''}"></i>`).join('')}</span>${GEARB('looks', 'Light or dark')}</div>
    <div class="pane arty"><div class="art f${F.face}">${Stage.scene('creator', preview())}</div><div class="pbody">${tiles}</div></div>
    <div class="foot"><div class="purse"><span>Left to run the company</span><b class="${left() < 0 ? 'late' : ''}">${usd(left())}</b></div><p class="err" id="ferr" role="alert">${left() < 0 ? 'That backstory costs more than you have.' : ''}</p>${s < 4 ? btn('fnext', 'Next', 'go', left() < 0 ? 'disabled' : '') : btn('found', 'Open the garage', 'go', left() < 0 ? 'disabled' : '')}</div>`;
}


/* HQ */
const SPOTS = [[50, 76, 9], [20, 86, 26], [80, 70, 14], [66, 93, 12], [33, 70, 8], [87, 90, 8], [12, 68, 9], [63, 66, 10], [38, 96, 14], [8, 97, 6], [48, 88, 10], [93, 75, 5], [25, 77, 9], [74, 81, 9]];
const LAWN = [[9, 84], [91, 97], [65, 57], [35, 57], [36, 99], [64, 99], [10, 99], [90, 60], [10, 60], [50, 99]]; // where an instrument stands as long as the company lives in the garage
const short = m => m.id === 'you' && S.me ? esc(S.me) : m.name.replace(/^Dr (\w+).*/, 'Dr $1').split(' ').slice(0, m.name.startsWith('Dr') ? 2 : 1).join(' ');
/* ---------- life at HQ: what somebody does on the lawn tells what just happened to them. A joined colleague cheers, a mishap spills the coffee,
   a failed job runs into a wall, a new job starts with a hop. Look only: nothing here is saved, sent or read by the rules. ---------- */
const moods = {}, jobWho = {}, MOOD = { cheer: 7, spill: 30, wall: 22, go: 2 }, IDLE = ['stroll', 'pace', 'hop', 'stretch', 'rest', 'pace', 'stroll'];
const mood = (id, k) => { if (id && S?.crew[id]) moods[id] = { k, at: Date.now() }; };
const moodOf = id => { const m = moods[id]; return m && Date.now() - m.at < MOOD[m.k] * 1000 ? m : null; };
const FX = { cheer: () => ['a', 'b', 'c'].map(k => `<i class="fx ${k}">${ico('star', 16)}</i>`).join(''), spill: () => `<i class="fx cupx">${ico('cup', 22)}</i><i class="fx puddle"></i>`, wall: () => ['a', 'b', 'c'].map(k => `<i class="fx ${k}">${ico('star', 13)}</i>`).join(''), go: () => '' };
function watchJobs() { // who is on which job, so that the end of a job can be shown on the right people
  for (const n in S.jobs) { const j = S.jobs[n]; if (!jobWho[n] || jobWho[n].start !== j.start) { jobWho[n] = { with: [...j.with], start: j.start }; if (jobWho.live) [...Object.keys(S.crew), ...j.with].forEach(id => mood(id, 'go')); } } jobWho.live = 1;
}
function feel(out) { // the events of the game, turned into what people at HQ do
  const all = Object.keys(S.crew);
  for (const f of out) {
    if (f.kind === 'hire') [f.key, ...(f.also || [])].forEach(id => mood(id, 'cheer')); else if (f.kind === 'mishap') mood(all.find(id => G.member(id).face === f.face) || jobWho[f.stage]?.with[0] || 'you', 'spill');
    else if (f.kind === 'job') all.forEach(id => mood(id, f.ok === false ? 'wall' : 'cheer'));
    else if (f.kind === 'listed' || f.kind === 'windfall' || f.kind === 'find' || f.kind === 'moved' || f.kind === 'pitch' && f.good) all.forEach(id => mood(id, 'cheer')); else if (f.kind === 'bite' || f.kind === 'pitch' || f.kind === 'dry') mood('you', 'wall');
  }
}
// Up to three employees work around the garage. After that the company rents a building: a tap on it shows everybody inside. Whoever has a contract for one step stands outside until the step is done.
const ROW = 99, low = () => innerHeight <= 680, behind = y => (low() ? 58 : 66) + (y - 66) * .28, bigPic = (n, id) => id === 'heavy' ? 'yardh' + n : 'yard_' + id;
const OFFICE = { garage: { name: 'The garage' }, office: { name: 'An office', w: 146 }, house: { name: 'A building', w: 158 }, campus: { name: 'Headquarters', w: 176 } };
const busyIcon = j => `<span class="work">${ico(stepIcon(j.n, j.i), 24)}</span>`;
// Everybody with a contract for a step that runs, and what was bought for good before contracts were for one step
const outside = () => [...jobs().flatMap(j => j.with.map(id => ({ n: j.n, id, j }))), ...Object.keys(S.own || {}).filter(id => !jobs().some(j => j.with.includes(id))).map(id => ({ n: focus() || 1, id }))];
/* ---------- the park: money on the left, the company in the middle, factory, agency and hospital on the right. Only what matters now stands there. Nothing here changes a rule ---------- */
const AT = n => n === 5 ? 'factory' : n === 6 || n === 10 ? 'agency' : n > 6 ? 'hospital' : 'home', hospitalId = () => Object.keys(C.hospitals).find(k => C.hospitals[k][5].includes(G.disease(S)?.id)) || 'mayo', agencyId = () => S.pick[1] > 3 ? 'fda' : 'ema';
const tools = () => C.instruments.filter(t => S.tools?.[t.id]);
// The instrument the next step still needs, and the stage that asks for it
const wants = () => S.end || S.limbo ? [] : active().filter(n => !S.jobs[n] && !st(n).ready).map(n => [G.lacks(S, n), n]).filter(x => x[0]), toolPic = (t, cls = '') => Stage.view('in_' + t.id, 64, 56, undefined, cls);
function zones() {
  const a = active(), n = focus(), money = [], world = []; if (S.end || S.limbo || !n || n < 2) return { money, world };
  const o = C.offices.filter(o => o.from <= G.score(S)).at(-1); money.push([o.id, 26, 66]); if (G.canList(S) || S.ipo) money.push(['nasdaq', 74, 66]);
  if (!extras(n).find(x => x[0] === 'network')[5]) money.push(money[1] ? ['meeting', 50, 99] : ['meeting', 70, 88]);
  if (S.st[5]) world.push(['factory', 27, 68]); if (a.includes(6) || a.includes(10)) world.push(['agency', 73, 92]); if (a.some(n => n > 6 && n < 10)) world.push(['hospital', 73, 92]); return { money, world };
}
const meeting = () => { const sick = G.disease(S)?.cancer; return C.meetings.filter(m => m.from <= focus() && (!m.cancer || sick)).at(-1); };
// Everything the page of a place needs: name, city, picture, what it is for, what you see there, the fact, the stages that happen there
function about(k, id) {
  if (k === 'tool') { const t = C.instruments.find(t => t.id === id); return { ...t, view: 'in_' + id, w: 64, h: 56, stages: [...new Set(t.steps.map(x => +x.split('.')[0]))] }; }
  const O = C.offices.find(o => o.id === k), pl = (view, x, more) => ({ name: x[0], city: x[1], view: 'pl_' + view, w: 104, h: 92, says: x.at(-2), real: x.at(-1), ...more });
  if (O) return { ...O, view: 'pl_' + k, w: 104, h: 92, does: k === 'nasdaq' ? S.ipo ? 'Your company is listed here.' : 'Here you can go public.' : 'Investors of this kind take your call right now.', fund: true };
  if (k === 'meeting') { const m = meeting(); return { ...m, view: 'pl_conf', o: { s: m.s }, w: 104, h: 92, does: 'Meet people who know investors.', net: true }; }
  if (k === 'factory') return pl('factory', C.factory, { does: 'Here your drug is made for people.', stages: [5] }); if (k === 'agency') { const a = agencyId(); return pl(a, C.agencies[a], { does: 'They decide whether you may start a trial, and later whether you may sell the drug.', stages: [6, 10] }); }
  const h = C.hospitals[hospitalId()]; return { name: h[0], city: h[1], view: 'pl_' + hospitalId(), w: 104, h: 92, says: h[3], real: h[4], does: `Your trial runs here${G.disease(S) ? `. They know ${G.disease(S).s} well` : ''}.`, stages: [7, 8, 9] };
}
const jobChip = j => `<button class="chip1" data-act="run" data-n="${j.n}" aria-label="${fill(G.steps(S, j.n)[j.i].task)}"><span class="clock" data-n="${j.n}"><span class="bar"><i class="fillx"></i></span><b class="leftx">…</b></span></button>`;
function spot(k, x, y) {
  const p = about(k), n = (p.stages || []).find(n => active().includes(n)), j = n && S.jobs[n];
  return `<div class="place p-${k}" style="left:${x}%;top:${y}%;z-index:${y}">${j ? jobChip(j) : n ? `<button class="chip1 next" data-act="${st(n).ready ? 'envelope' : 'decide'}" data-n="${n}">${st(n).ready ? 'Result is in' : `Step ${stepOf(n).id}`}</button>` : ''}<button data-act="place" data-k="${k}" aria-label="${esc(p.name)}">${Stage.view(p.view, 104, 92, p.o)}</button></div>`;
}
let placeAt = null;
// The room behind the door. Investors are the ones who would invest now, everybody else is a stranger who does not work for you.
const others = k => { const L = C.crew.filter(m => m.face > 106 && !S.crew[m.id]).map(m => m.face), i = [...k].reduce((a, c) => a + c.charCodeAt(0), 0); return [L[i % L.length], L[(i + 7) % L.length]].filter(f => f !== undefined); };
const room = (k, id, o = {}) => { const tool = k === 'tool' && C.instruments.find(t => t.id === id), money = C.offices.some(x => x.id === k), n = focus(), seats = money && !['home', 'nasdaq'].includes(k) && n ? G.table(S, n).map(i => C.investors[i]).filter(v => v.id !== 'parents' && !v.market).slice(-2).map(v => v.face) : []; return Stage.view('go_' + ({ tool: 'tool', meeting: 'conf', agency: agencyId() }[k] || k), 195, 140, { me: S.face, ...(money ? seats.length > 1 ? { f: seats } : {} : { f: others(id || k) }), ...(tool ? { t: tool.id, r: tool.room } : k === 'meeting' ? { s: meeting().s } : k === 'hospital' ? { h: hospitalId() } : {}), ...o }, 'v-room'); };
// Equipment: what it is for, what it costs once and every hour, and where it is used. Bought here, and sold here when nothing needs it any more.
const gearBook = t => { const h = S.tools?.[t.id] === 1 ? 0 : B.tools[t.id].hour; return `<div class="book"><div><span>Price, paid once</span><b>${full$(G.toolPrice(t))}</b></div><div><span>Running costs</span><b class="${h ? 'late' : ''}">${h ? `${full$(h)} an hour` : 'None'}</b></div><div><span>Comes with</span><b>${t.op}</b></div><div><span>You use it in</span><b>${t.steps.length > 1 ? 'steps' : 'step'} ${and(t.steps)}</b></div></div>`; };
function toolPage(t, n) {
  const i = st(n).i, cost = G.toolPrice(t), poor = cost + G.study(S, n, i) > G.purse(S), J = G.steps(S, n)[i];
  show('place', t.name, `<div class="big"><p class="say">Step ${J.id} needs ${t.a}.</p></div><p>${t.does}</p>${gearBook(t)}<p class="s">The running costs go on day and night, also while you are away. You can sell it for a tenth of the price.</p>
    <p class="real"><b>In real life</b> ${t.real}</p>`,
    { art: room('tool', t.id, { want: 1 }), foot: draft?.n === n && draft.choice && trail.some(t => t.view === 'staff') ? '' : `${poor ? `<p class="err">Not enough for it and the step, which costs ${usd(G.study(S, n, i))}.</p>` : ''}${poor && G.canRaise(S, n) ? btn('fund', 'Raise money', 'go', 'data-from="tool"') : btn('equip', `Buy for ${usd(cost)}`, 'go', `data-id="${t.id}" ${poor ? 'disabled' : ''}`)}${view === 'staff' || draft?.n === n && draft.choice ? '' : btn('decide', 'Look at the step', '', `data-n="${n}"`)}` });
}
// The next step that uses it, as far as anybody can see
const nextUse = t => t.steps.find(x => { const [n, i] = x.split('.').map(Number); return S.st[n] ? !S.st[n].done && !S.st[n].ready && i - 1 >= S.st[n].i : !S.st[n] && n > Math.max(0, ...active()); });
const selling = t => G.inUse(S, t.id) ? '<p class="s mid">A running step needs it right now.</p>' : `<p class="s mid">${nextUse(t) ? `You need it again in step ${nextUse(t)}.` : 'No later step of this drug needs it.'}</p>${btn('scrap', `Sell for ${usd(G.toolValue(t))}`, '', `data-id="${t.id}"`)}`;
function placePage(k, id) {
  const w = k === 'tool' && wants().find(x => x[0].id === id); if (w) { placeAt = [k, id]; return toolPage(...w); }
  placeAt = [k, id]; const p = about(k, id), n = (p.stages || []).find(n => active().includes(n)), j = n && S.jobs[n], a = focus(), net = p.net && extras(a).find(x => x[0] === 'network'), open_ = a ? G.table(S, a) : [];
  const foot = j ? btn('run', 'See the running step', 'go', `data-n="${n}"`) : n ? btn(st(n).ready ? 'envelope' : 'decide', st(n).ready ? 'Open the result' : `Go to step ${stepOf(n).id}`, 'go', `data-n="${n}"`) : p.fund ? btn('fund', k === 'nasdaq' && !G.canList(S) ? 'See the investors' : k === 'nasdaq' ? 'Go public' : 'Raise money', 'go') : net && !net[5] ? btn('side', 'Go there', 'go', `data-k="network" data-n="${a}"`) : '';
  show('place', p.name, `<div class="big"><p class="say">${p.says[Math.floor(now() / 36e5) % p.says.length]}</p></div>${p.city ? `<p class="mid s">${p.city}</p>` : ''}<p>${p.does}</p>${k === 'tool' ? gearBook(p) : ''}${j ? `<div class="stack">${jobCard(n)}</div>` : n ? `<p><b>Next here:</b> ${fill(stepOf(n).task)}.</p>` : ''}${p.fund && k !== 'nasdaq' && open_.length ? `<p>${and(open_.slice(0, 3).map(i => C.investors[i].name))} would invest now.</p>` : ''}<p class="real"><b>In real life</b> ${p.real}</p>`, { art: room(k, id), foot: k === 'tool' && !S.end ? foot + selling(p) : foot });
}
// The park keeps its place when the screen is drawn again
let parkAt = 'home';
const panTo = (k, soft) => { const p = $('.pan'), z = p && [...p.children].findIndex(c => k === 'home' ? !c.classList.contains('side') : c.classList.contains('z-' + k)); if (p && z >= 0) p.scrollTo({ left: z * p.clientWidth, behavior: soft && !document.body.classList.contains('calm') ? 'smooth' : 'instant' }); };
function parkNow() { const p = $('.pan'); if (!p) return; const c = p.children[Math.round(p.scrollLeft / p.clientWidth)]; parkAt = c?.classList.contains('z-money') ? 'money' : c?.classList.contains('z-world') ? 'world' : 'home'; p.parentNode.dataset.at = parkAt; }
function parkLive() { const p = $('.pan'); if (!p) return; panTo(parkAt); parkNow(); p.addEventListener('scroll', parkNow, { passive: true }); let x = null, from = 0, moved = 0;
  p.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { x = e.clientX; from = p.scrollLeft; moved = 0; } }); p.addEventListener('pointermove', e => { if (x === null) return; moved = Math.max(moved, Math.abs(e.clientX - x)); if (moved > 6) { p.classList.add('drag'); p.scrollLeft = from + x - e.clientX; } });
  for (const ev of ['pointerup', 'pointerleave']) p.addEventListener(ev, () => { if (x === null) return; x = null; if (p.classList.contains('drag')) { p.classList.remove('drag'); parkNow(); panTo(parkAt, true); } }); p.addEventListener('click', e => { if (moved > 6) { e.stopPropagation(); e.preventDefault(); moved = 0; } }, true); }
addEventListener('resize', () => panTo(parkAt));
function yard() {
  Stage.sign = G.drugName(S); const ids = Object.keys(S.crew), o = G.office(S), B_ = OFFICE[o.id], home = !B_.w, chatty = ids[Math.floor(now() / 9000) % ids.length], done = n => S.end?.kind === 'approved' || S.st[n]?.done || !!S.badges['stage_' + n], out = outside(), max = innerWidth < 380 ? 4 : 5, row = out.length > max ? out.slice(0, max - 1) : out, burn = G.burn(S), running_ = jobs()[0];
  const look = (id, i, dx) => { const j = running_, md = moodOf(id), idle = IDLE[(i * 3 + Math.floor(Date.now() / 26000)) % IDLE.length], s = md ? (Date.now() - md.at) / 1000 : Date.now() % 60000 / 1000 + i * .37; return { j, md, cls: md ? 'm-' + md.k : j ? 'busy' : 'i-' + idle, css: `--dx:${dx}px;--d:${5 + dx % 5}s;--t:-${s.toFixed(2)}s` }; };
  const lawn = (id, i) => { const m = G.member(id), [x, y_, dx] = SPOTS[i % SPOTS.length], y = out.length ? behind(y_) : low() ? 30 + y_ * .7 : y_, { j, md, cls, css } = look(id, i, dx * 2); return `<button class="mover ${cls}" style="left:${x}%;top:${y}%;--wx:${x > 60 ? -44 : 44}px;${css};z-index:${y_}" data-act="person" data-id="${id}" aria-label="${m.name}${j ? ', working' : ''}">${j ? busyIcon(j) : id === chatty && !md && !(out.length && low()) ? `<span class="bub"${x > 70 ? ' style="right:0"' : x < 30 ? ' style="left:0"' : ''}>${m.idle}</span>` : ''}${md ? FX[md.k]() : ''}${Stage.pawn(who(m.face), !!j && !md, 66)}<span class="tag">${short(m)}</span></button>`; };
  const guest = ({ n, id, j }, i, a) => { const m = G.bigOne(n, id), x = (i + 1) * 100 / (a.length + 1 + (out.length > row.length)), css = `left:clamp(37px,${x}%,100% - 37px);top:${ROW}%;z-index:${ROW}`, info = `data-act="bigone" data-id="${id}" data-n="${n}" aria-label="${m.name}, ${m.type}${j ? ', working' : ''}"`; return `<button class="prop2 bigobj live ${j ? 'on' : ''}" style="${css}" ${info}>${j ? `<span class="work">${ico(stepIcon(j.n, j.i), 18)}</span>` : ''}${m.icon ? Stage.pic(bigPic(n, id), 62) : Stage.pawn(m.face, !!j, 56)}<span class="tag">${m.tag || short(m)}</span></button>`; };
  const sign_ = `${jobs().length ? `${jobs().length} running` : 'Nothing running'}${burn ? `, ${usd(burn * 24)} a day` : ''}`, Z = zones(), here = jobs().filter(j => AT(j.n) === 'home');
  const tool = (t, i) => `<button class="place tool" style="left:${LAWN[i][0]}%;top:${LAWN[i][1]}%;z-index:${LAWN[i][1]}" data-act="place" data-k="tool" data-id="${t.id}" aria-label="${t.name}">${Stage.view('in_' + t.id, 64, 56)}</button>`;
  // An empty plot with the outline of what the next step needs
  const plots = ([x, y]) => wants().slice(0, 1).map(([t]) => `<button class="place tool plot" style="left:clamp(calc(52px + 8vw),${x}%,100% - 52px - 8vw);top:${y}%;z-index:${y + 1}" data-act="place" data-k="tool" data-id="${t.id}" aria-label="You need ${t.a}">${toolPic(t)}<span class="tag">Need: ${t.name}</span></button>`).join('');
  const mid = `<section class="yz ${home ? '' : 'moved'}"><button class="shed" data-act="garage" aria-label="Go inside, see everything that is going on"></button>${home ? tools().slice(0, LAWN.length).map(tool).join('') + plots(LAWN[Math.min(tools().length, LAWN.length - 1)]) : `<button class="bldg b-${o.id}" data-act="inside" style="--w:${B_.w}px" aria-label="Go inside, see your ${many(ids.length - 1, 'employee')}">${Stage.view(o.id, 120, 104, { k: Math.min(1, ids.length / { office: 10, house: 30, campus: 60 }[o.id]) })}<span class="tag">${many(ids.length - 1, 'employee')} ›</span></button>`}${home ? '' : plots([18, out.length ? 82 : 92])}${here.length && !home ? `<div class="jobchips">${here.map(jobChip).join('')}</div>` : ''}${row.map(guest).join('')}${out.length > row.length ? `<button class="plusn out" data-act="garage" aria-label="${out.length - row.length} more">+${out.length - row.length}</button>` : ''}${home ? ids.map(lawn).join('') : ''}</section>`;
  const side = (k, L) => L.length ? `<section class="yz side z-${k} ${L.length > 2 ? 'three' : ''}">${L.map(([id, x, y]) => spot(id, x, y)).join('')}</section>` : '';
  // A sign at the edge leads to the next part of the park and says what runs there
  const edge = (k, L) => { if (!L.length) return ''; const j = k === 'world' && jobs().filter(j => AT(j.n) !== 'home').sort((a, b) => a.due - b.due)[0]; return `<button class="edge e-${k}" data-act="pan" data-k="${k}" aria-label="${k === 'money' ? 'To the investors' : 'To the hospitals and the factory'}">${ico(k === 'money' ? 'coin' : j ? stepIcon(j.n, j.i) : 'truck', 26)}${j ? `<span class="clock" data-n="${j.n}"><b class="leftx">…</b></span>` : ''}</button><button class="edge e-back e-back-${k}" data-act="pan" data-k="home" aria-label="Back to the company">${ico('home', 26)}</button>`; };
  return `<div class="scene f${S.face} ${out.length ? 'full' : ''} ${home ? '' : 'moved'} ${row.length > 3 ? 'packed' : ''}"><div class="pan">${side('money', Z.money)}${mid}${side('world', Z.world)}</div><button class="sign" data-act="garage">${esc(S.name)}<small>${sign_} ›</small></button>${owns() ? `<button class="ownline" data-act="owners">You own ${G.stake(S)}% ›</button>` : ''}${edge('money', Z.money)}${edge('world', Z.world)}</div>`;
}
// Every price on a screen is the full amount of that tap (DESIGN-RULES rule 33). The amounts are the engine’s.
const lane = n => C.stages[n - 1][6], owed = c => c ? pay(c) : '<b>Included</b>', and = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`, many = (k, one, more = one + 's') => `${k} ${k === 1 ? one : more}`, pts = x => many(Math.round(x * 2) / 2, 'point');
// Too expensive right now? 'poor': more than there is. 'tight': it would leave the rest of the stage unpaid.
const short_ = (n, i, cost) => cost > G.purse(S) ? 'poor' : G.tight(S, n, cost, i) ? 'tight' : '';
// Salaries and rent run by the hour, day and night. lasts: how long the money is enough if nothing else happens.
const lasts = (burn, cash = G.purse(S)) => { if (!burn) return 'As long as you like'; const h = cash / burn; return h >= 48 ? h > 24 * 999 ? 'Years' : many(Math.floor(h / 24), 'day') : h >= 1 ? many(Math.floor(h), 'hour') : 'Less than an hour'; };
const runrate = () => { const b = G.burn(S), k = G.staff(S).length, o = G.office(S), g = G.upkeep(S), row = (t, v, c = '') => `<div><span>${t}</span><b class="${c}">${v}</b></div>`; return !b ? `<h2>Run rate</h2><p>Nobody is on the payroll, and the garage is free. Existing costs you nothing.</p>` : `<h2>Run rate</h2><div class="book burn">${k ? row(`Salaries, ${many(k, 'person', 'people')}`, `${full$(G.pay(S) * 24)} a day`) : ''}${g ? row('Equipment', `${full$(g * 24)} a day`) : ''}${row(`Rent, ${OFFICE[o.id].name.toLowerCase()}`, o.lease ? `${full$(o.lease * 24)} a day` : 'Free')}${row('Together', `${full$(b * 24)} a day`, 'late')}${row('Your money lasts', lasts(b))}</div><p class="s">It runs day and night, also while you are away. At zero everybody leaves and the equipment is sold.</p>`; };
const portrait = (n, id, z = 60) => { const m = G.bigOne(n, id); return m.icon ? `<span class="face prop" style="--z:${z}px">${ico(m.icon, Math.round(z * .77))}</span>` : face(m.face, z); };
const staffed = j => { const k = G.staff(S).length, w = j.with.map(id => G.bigOne(j.n, id).name); return `${k ? `You and ${many(k, 'employee')} are` : 'You are'} on it${w.length ? `, with ${and(w)}` : ''}`; };
const meter = n => `<div class="meter5">${G.steps(S, n).map((_, i) => `<i class="${i < st(n).i || st(n).ready || st(n).done ? 'ok' : ''}"></i>`).join('')}</div>`;
const big = (icon, title, text, act, label, more = '') => `<section class="task"><div class="row">${ico(icon, 58, 'fix')}<div><h2>${title}</h2><p>${text}</p></div></div>${btn(act, label, 'go', more)}</section>`;
// Whoever would put in the most right now
const caller = n => G.seatLeft(S, n) ? C.investors[G.table(S, n)[0]].name : G.canList(S) ? 'The stock market' : 'Your in-laws';
function jobCard(n, slim) {
  const j = S.jobs[n], s = st(n), less = j ? Math.max(0, ...G.offers(S, n, j.i).map(id => G.joinQuote(S, now(), n, id)).filter(q => q && q.cost <= G.free(S) && q.cost <= G.purse(S)).map(q => j.due - now() - q.left)) : 0; if (j) return `<button class="task run" data-act="run" data-n="${n}"><span class="row">${ico(stepIcon(n, j.i), 46, 'fix')}<span><b class="h">${fill(G.steps(S, n)[j.i].task)}</b><small>${staffed(j)}</small></span><i class="chev"></i></span><span class="clock" data-n="${n}"><span class="bar"><i class="fillx"></i></span><b class="leftx">…</b></span>${less > 3e4 ? `<span class="saves">${ico('clock', 18)}Help could save ${span(less)}</span>` : ''}</button>`;
  if (s.ready) return big('letter', 'The result is in', `${stName(n)} is finished. Nobody has looked yet.`, 'envelope', 'Go to the envelope', `data-n="${n}"`);
  const J = stepOf(n), i = s.i, least = G.least(S, n, i), need = G.lacks(S, n, i);
  // Not enough for the next step, but somebody would invest or give a grant: that is the way on, so it is the big button.
  const grant = least > G.purse(S) && office.offer(), seat = G.canRaise(S, n);
  if (least > G.purse(S) && (seat || grant)) return `<section class="task poor"><div class="row">${ico('coin', slim ? 44 : 58, 'fix')}<div><small>Step ${J.id} costs ${usd(least)}</small><h2>You have ${usd(G.purse(S))}</h2><p>${grant ? `A foundation has an equity free grant of ${usd(grant.cash)} for you.` : `Somebody out there has more. ${caller(n)} will take your call.`}</p></div></div>${slim ? '' : meter(n)}${btn('fund', 'Raise money', 'go', 'data-from="hq"')}${btn('decide', 'Look at the step first', '', `data-n="${n}"`)}</section>`;
  return `<section class="task"><div class="row">${ico(stepIcon(n, i), slim ? 44 : 58, 'fix')}<div><small>Step ${J.id}${s.redo ? ' · again' : ''}</small><h2>${s.redo ? 'Do it again, properly' : fill(J.task)}</h2><p>${G.study(S, n, i) ? `${s.redo || !G.options(S, n, i).some(o => o[3]) ? 'Costs' : 'Costs from'} ${usd(G.study(S, n, i))}` : 'Costs nothing but your evening'}</p></div></div>${slim ? '' : meter(n)}${need ? `<button class="needs" data-act="place" data-k="tool" data-id="${need.id}">${toolPic(need)}<span><small>The step needs</small><b>${need.name}</b></span><b>${usd(G.toolPrice(need))}</b></button>` : ''}${btn('decide', s.redo ? 'Repeat this step' : 'Start', 'go', `data-n="${n}"`)}</section>`;
}
// Out of money, with an application on somebody’s desk
const grantCard = () => `<button class="task run" data-act="runway"><span class="row">${ico('letter', 46, 'fix')}<span><b class="h">Your grant application is being read</b><small>${usd(S.grant.cash)} if you wait. There are other ways</small></span><i class="chev"></i></span><span class="clock" data-grant="1"><span class="bar"><i class="fillx"></i></span><b class="leftx">…</b></span></button>`;
function todo() {
  if (S.end) return big(S.end.kind === 'approved' ? 'trophy' : 'folder', S.end.kind === 'approved' ? 'Your drug is approved' : 'This company is history', S.end.kind === 'approved' ? 'Somebody you will never meet will take it tomorrow.' : 'It had a good logo.', 'ending', 'See the whole story');
  if (S.limbo) return big('flask', 'Pick the next drug', S.limbo.how === 'sold' ? 'The team is still here. So is the technology.' : 'The drug is gone. The garage is not.', 'nextdrug', 'Look at the ideas');
  if (broke() && S.grant) return grantCard();
  if (broke() && !office.offer()) return big('coin', 'End of the runway', 'The next step costs more than you have, and nobody else will take your call.', 'runway', 'See the options');
  const a = active(); return a.map(n => (a.length > 1 ? `<small class="lane">Stage ${n} · ${stName(n)}</small>` : '') + jobCard(n, a.length > 1)).join('');
}
const hq = () => { const a = active(), idle = !S.end && !S.limbo && a.length && a.every(n => S.jobs[n]); return yard() + `<div class="pad">${todo()}${idle ? pastime(meanwhile(focus())) : hint()}</div>`; };
// While nothing runs, one line under the next step says what else could be done. Always one, always the same height. It changes when something was used.
const HINTS = ['naming', 'study', 'network', 'market', 'fund', 'aside'];
function hint() {
  const n = focus(); if (!n || S.end || S.limbo || broke() || jobs().length || st(n).ready || n === 1 && !st(1).i) return '';
  const x = meanwhile(n, true).filter(m => HINTS.includes(m[0]) && !/disabled/.test(m[4])).sort((a, b) => HINTS.indexOf(a[0]) - HINTS.indexOf(b[0]))[0]; return x ? `<button class="item hint" data-act="${x[0]}" data-hint="${n}" ${x[4]}>${ico(x[1], 34)}<span><b>${x[2]}</b><small>${x[3]}</small></span><i class="chev"></i></button>` : '';
}

/* Roadmap: a board with ten numbered tiles and one dashed route */
const TILE = [[17, 10], [50, 10], [83, 10], [69, 35], [31, 35], [17, 60], [50, 60], [83, 60], [83, 85], [39, 85]], stageState = n => S.end?.kind === 'approved' || S.st[n]?.done || !S.st[n] && active()[0] > n || S.limbo && n < S.limbo.restart ? 'ok' : S.st[n] ? 'on' : '';
// What a drug is for, as far as the player has decided
const aim = v => { const t = G.target(v), d = G.disease(v); return t ? `${esc(t.n)}${d ? ` for ${esc(d.s)}` : ''}` : `${esc(G.asset(S).tech)}, target open`; };
const purpose = () => { const t = G.target(S), d = G.disease(S); return t ? `<span><b>Target:</b> ${esc(t.n)}</span>${d ? `<span><b>Disease:</b> ${esc(d.s)}</span>` : ''}` : `${esc(G.asset(S).tech.replace(/^./, x => x.toUpperCase()))}, target open`; };
function roadmap() {
  const won = S.feed.find(f => f.kind === 'badge'), n = Object.values(S.badges).filter(b => !b.lost).length, all = G.sum(B.stages.map(s => s.months.length)), cleared = G.sum(C.stages.map((_, i) => stageState(i + 1) === 'ok' ? B.stages[i].months.length : S.st[i + 1]?.i || 0));
  return `<div class="pad"><div class="row sec top"><h2>Roadmap</h2><span class="fix tally">${cleared} / ${all} cleared</span></div>${S.limbo ? '' : `<div class="drugline"><h3>${G.drugName(S)}</h3><p>${purpose()}</p></div>${scapeLine()}`}${S.old.length ? `<p class="s">${S.old.map(o => `${G.drugName(S, o.no)} ${o.end === 'sold' ? 'was sold' : 'ended'} in ${stName(o.stage)}`).join('. ')}.</p>` : ''}${todo()}
    <div class="world"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M17 10H83V26.500H31V35H69V26.500M50 35V51.500H17V60H83V85H39"/></svg><span class="both">4 + 5 together</span>
      ${C.stages.map((s, i) => { const q = stageState(i + 1); return `<button class="spot ${q}" style="left:${TILE[i][0]}%;top:${TILE[i][1]}%" data-act="stage" data-n="${i + 1}" aria-label="${i + 1}. ${s[0]}. In real life: ${s[1]}"><i>${q === 'ok' ? '✓' : i === 9 ? '★' : String(i + 1).padStart(2, '0')}</i><b>${s[6]}</b><small>${s[1]}</small></button>`; }).join('')}</div>
    <p class="real"><b>In real life</b> all of this takes 10 to 15 years. The times on the map are what real companies need.</p>
    ${won ? `<div class="row sec"><h2>Achievements</h2><button class="fix link" data-act="won">All ${n}</button></div><div class="stack">${feedItem(won, 'badge')}` : '<div class="stack">'}
    ${Net.local ? '' : `<button class="item" data-act="standings">${ico('trophy', 44)}<span><b>Fastest approvals</b><small>From the garage to the pharmacy, nights included</small></span><i class="chev"></i></button>`}</div></div>`;
}
let stageN = 1;
function stagePage(n) {
  stageN = n;   const s = C.stages[n - 1], cur = S.st[n], odds = G.sum(['bad', 'kill'].map(k => B.stages[n - 1].odds[k] || 0)), steps = G.steps(S, n);
  const list = steps.map((j, i) => { const c = cur?.choices[i], done = cur && (i < cur.i || cur.done || cur.ready), on = cur && !done && i === cur.i; return `<li class="${done ? 'ok' : on ? 'on' : ''}"><i>${done ? '✓' : j.id}</i><span><b>${fill(j.task)}</b>${done && c || on ? `<small>${done ? `You chose ${esc(optOf(n, i, c.choice)[1])}` : S.jobs[n] ? 'Running now' : 'Next'}</small>` : ''}</span></li>`; }).join('');
  show('stage', `${n}. ${s[0]}`, `<div class="facts"><div>${ico('calendar', 30)}<b>${s[1]}</b><small>in real life</small></div><div>${ico('pill', 30)}<b>${B.stages[n - 1].odds.kill ? B.stages[n - 1].odds.kill + '%' : odds ? odds + '%' : 'Low'}</b><small>${B.stages[n - 1].odds.kill ? 'of drugs end here in this game' : odds ? 'have to start the stage again' : 'risk of losing the drug'}</small></div></div><p class="real"><b>In real life</b> ${s[5]}</p><ol class="steps">${list}</ol><p class="blurb">${s[4]}</p>`, { foot: cur && active().includes(n) && !S.jobs[n] ? btn(cur.ready ? 'envelope' : 'decide', cur.ready ? 'Open the result' : 'Start the next step', 'go', `data-n="${n}"`) : '' });
}

/* Resources */
function resources() {
  const J = jobs().sort((a, b) => a.due - b.due)[0], out = outside();
  const row = id => { const m = G.member(id); return `<button class="item res ${J ? 'busy live' : ''}" data-act="person" data-id="${id}">${face(m.face, 60)}<span><b>${m.name}</b><small>${m.type}</small><em>${J ? `${G.steps(S, J.n)[J.i].id} ${fill(G.steps(S, J.n)[J.i].task)}` : m.idle}</em></span><span class="end">${id === 'you' ? '<b>Free</b><small>the founder</small>' : `<b>${full$(S.crew[id].wage)}</b><small>an hour</small>`}</span></button>`; };
  return `<div class="pad"><h2 class="sec top">Your people</h2><div class="stack">${Object.keys(S.crew).map(row).join('')}
    <div class="item res ${S.jobs[1]?.i === 4 ? 'busy live' : ''}">${Stage.pic('scope', 60)}<span><b>Microscope</b><small>Equipment, formerly a school’s</small><em>${S.jobs[1]?.i === 4 ? '1.5 Run the first discovery experiment' : 'Holding down a stack of papers'}</em></span><span class="end"><b class="out">$0</b><small>paid</small></span></div>${recruit()}</div>
    ${out.length ? `<h2 class="sec">Here for one step only</h2><div class="stack">${out.map(({ n, id, j }) => { const m = G.bigOne(n, id); return `<button class="item res ${j ? 'busy live' : ''}" data-act="bigone" data-id="${id}" data-n="${n}">${portrait(n, id)}<span><b>${m.name}</b><small>${m.type}</small><em>${j ? `Until step ${G.steps(S, n)[j.i].id} is done` : 'Resting'}</em></span><span class="end"><b>${j ? 'Paid' : 'Yours'}</b></span></button>`; }).join('')}</div>` : ''}
    ${G.burn(S) ? `<div class="sec">${runrate()}</div>` : ''}
    ${S.closet.length ? `<h2 class="sec">The closet</h2><button class="item" data-act="closet">${ico('folder', 48)}<span><b>${S.closet.length} ${S.closet.length === 1 ? 'thing' : 'things'} nobody asked about</b><small>Yet. You can still tell them first.</small></span><i class="chev"></i></button>` : ''}
    ${G.canHire(S) || S.end || S.limbo ? '' : '<p class="s sec">You can hire people from step 1.3 on.</p>'}</div>`;
}
const bigone = (n, id) => { const H = G.bigOne(n, id), j = jobs().find(x => x.with.includes(id)); show('bigone', H.name, `<div class="big">${H.icon ? Stage.pic(bigPic(n, id), 150) : face(H.face, 170, 'live')}<p class="say">“${H.line}”</p></div><p class="mid s">${H.type}</p>${H.does ? `<p>${H.does}.</p>` : ''}<p>${j ? `The contract is for step ${G.steps(S, j.n)[j.i].id} only. When it is done, they leave.` : 'Yours from the time when things were bought for good. Works on every step it fits.'}</p>${H.real ? `<p class="real"><b>In real life</b> ${H.real}</p>` : ''}`, { foot: j ? btn('run', 'See the running job', 'go', `data-n="${j.n}"`) : '' }); };
const discount = () => { const c = G.cut(S), kin = Math.round(G.kin(S) * 100), next = B.wages.hypeDiscount.find(x => x[0] > S.hype); return `${c ? `They have heard of you, so new people work for <b class="hot">${c}% less</b>.` : 'Nobody has heard of you, so they ask full price.'}${next ? ` At ${next[0]} hype it is ${next[1]}% less.` : ''}${kin >= 1 ? ` Your backstory takes off another ${kin}%.` : ''}`; };
const recruit = (from = '') => G.pool(S).length ? `<button class="item add" data-act="hiring" data-from="${from}"><span class="face plus">+</span><span><b>Hire people</b><small>Paid by the hour. They work on every step</small></span></button>` : '';

/* Action */
const lanes = () => active().length > 1 ? `<div class="rate two lanes">${active().map(n => `<button data-act="track" data-n="${n}" aria-pressed="${focus() === n}">${C.stages[n - 1][6]}</button>`).join('')}</div>` : '';
// What can be done next to the main work, and how it stands: [action, name, icon, status, price, off]
const MEET = ['A conference', 'An investor dinner', 'A patient group meeting', 'A scientific advisory board', 'One more conference'];
function extras(n) {
  const s = n && st(n), off = !n, open_ = n ? G.table(S, n) : [], reps = n ? G.reports(S, n) : [], rep = reps.findIndex((_, i) => s.reports[i]?.ok === undefined), tkt = n && G.ticket(S, n), locked = s && s.ready;
  return [
    ['fund', 'Fundraising', 'coin', off ? 'No drug, no investors' : G.canList(S) ? 'You could go public' : open_.length ? `${open_.length === 1 ? C.investors[open_[0]].name : open_.length + ' investors'} will take your call` : 'Everybody here has invested', open_.length ? plus(G.sum(open_.map(i => G.seatValue(S, n, i)))) : '', 0],
    ['research', 'Research', 'glass', off ? 'Nothing to look up' : rep < 0 ? 'All reports filed' : fill(reps[rep].name), off || rep < 0 ? '' : s.reports[rep] ? '<b class="out">Paid</b>' : pay(G.ST(n).reports[rep][0]), off || locked],
    ['network', 'Networking', 'badge', off ? 'Later' : MEET[Math.min(s.meets || 0, MEET.length - 1)], off ? '' : pay(tkt), off || locked],
    ['hiring', 'Hiring', 'people', G.pool(S).length ? `${many(G.pool(S).length, 'person', 'people')} would talk to you` : G.canHire(S) ? 'Nobody new is looking' : 'From step 1.3 on', '', !!S.end || !G.pool(S).length],
    ['market', 'Marketing', 'horn', off ? 'Better not' : s.posts ? 'Say it again, louder' : 'Say something in public', off ? '' : pay(G.adCost(S, n)), off || locked]];
}
function action() {
  const T = extras(focus());
  return `<div class="pad"><h2 class="sec top">What now?</h2>${lanes()}${G.nameless(S) ? `<button class="item naming" data-act="naming">${ico('letter', 46)}<span><b>Name your drug</b><small>${G.drugName(S)} is hard to say on television</small></span><b>Free</b><i class="chev"></i></button>` : ''}<div class="tiles">${T.map((t, i) => `<button class="tile2 t${i}" data-act="${t[0]}" ${t[5] ? 'disabled' : ''}>${ico(t[2], i ? 48 : 62)}<span><b>${t[1]}</b><small>${t[3]}</small></span><em>${t[4]}</em></button>`).join('')}</div>
    <p class="s sec">Everything here moves your hype and your risk. You find out which way afterwards.</p>
    <h2 class="sec">Wildcards</h2>${S.wilds.length ? `<div class="hand">${S.wilds.map((k, i) => `<button class="wild" style="--i:${i}" data-act="wild" data-k="${k}">${ico(C.wilds[k].icon, 52, 'bob')}<b>${C.wilds[k].name}</b><small>${C.wilds[k].text}</small></button>`).join('')}</div>` : `<div class="hand"><div class="wild none">${ico('lock', 40)}<b>Empty hand</b><small>Win three stars in a step, work the room at a conference, or be lucky over a coffee.</small></div></div>`}</div>`;
}

/* ---------- full-screen pages ---------- */
// Every page has a way back at the bottom, next to its main button or alone (DESIGN-RULES rule 36). show() draws it, so no page has to think of it.
// The trail remembers the pages a player came through, so that ‹ and Back lead there and not always to HQ.
let view = null, backAct = 'close', trail = [], tap = null;
const MUST = ['renew', 'lost', 'merge', 'nextdrug', 'ending'], WAYS = /data-act="(close|tofund|dipno|scaperun|signlater)"|data-act="person"/; // pages that need an answer, and buttons that lead back already
const AGAIN = {
  decide: () => { const n = draft?.n; return () => { if (draft && draft.n === n && active().includes(n) && !S.jobs[n]) choose(); }; }, run: () => { const n = runN; return () => { if (S.jobs[n]) running(n); }; }, stage: () => { const n = stageN; return () => stagePage(n); }, person: () => { const id = personId; return () => { if (S.crew[id]) person(id); }; },
  staff: () => () => { if (draft && active().includes(draft.n) && !S.jobs[draft.n]) staff(true); }, fund: () => () => fund(), research: () => () => research(), inside: () => () => inside(), place: () => { const a = placeAt; return () => placePage(...a); }, books: () => () => books(), hype: () => () => hypePage(), risk: () => () => riskPage(), garage: () => () => garage(), feed: () => () => feedPage(), profile: () => () => profile(), settings: () => () => settings(), runway: () => () => { if (broke()) runway(); }, closet: () => () => closet(), ending: () => () => ending(), standings: () => () => standings()
};
function wayBack(foot, name) {
  if (backAct === 'none' || MUST.includes(name) || WAYS.test(foot)) return foot; const last = /<button class="btn(?:(?!<button)[\s\S])*?<\/button>(?![\s\S]*<button)/, b = t => btn(backAct, t, 'wayback');
  return last.test(foot) ? foot.replace(last, x => `<div class="duo">${b('Back')}${x}</div>`) : foot + b(trail.length || backAct !== 'close' || !S ? 'Back' : 'Back to work');
}
function show(name, title, html, o = {}) {
  if (tap && tap.view !== name) { const k = trail.findIndex(t => t.view === name); if (k >= 0) trail.length = k; else if (!tap.view) trail = []; else if (tap.again) trail.push(tap); tap = null; }
  backAct = name === 'renew' ? 'none' : o.back || (o.back === false ? 'signlater' : 'close'); const foot = wayBack(o.foot || '', name);
  const y = o.keep ? $('.pmain')?.scrollTop || 0 : 0; view = name; root.inert = true; pg.hidden = false; pg.className = `v-${name} ${o.keep ? 'still' : ''}`;
  pg.innerHTML = `<div class="pbar">${o.back === false || o.arrow === false || backAct === 'none' ? '' : `<button class="x" data-act="${backAct}" aria-label="Back">‹</button>`}<h1 id="pageTitle">${title}</h1>${o.info === undefined ? '' : `<button class="info" data-act="intro" aria-label="What this is about" aria-controls="intro" aria-expanded="${o.info}">i</button>`}${o.meters ? meters() : ''}</div><div class="pmain ${o.art ? 'arty' : ''}">${o.art ? `<div class="art">${o.art}</div>` : ''}<div class="pbody">${html}</div></div>${foot ? `<div class="foot">${foot}</div>` : ''}`;
  $('.pmain').scrollTop = y; if (!o.keep) pg.focus({ preventScroll: true }); clock(); Stage.flush();
}
function close() { if (pg.hidden || view === 'renew') return; trail = []; tap = null; pg.hidden = true; pg.innerHTML = ''; view = null; root.inert = false; if (queue[0]?.card) rest(1500); render(); setTimeout(next, 200); }
// The way back a player asks for: to the page they came from if it still makes sense, otherwise to the tab below.
function leave() { while (trail.length) { const t = trail.pop(), was = view; tap = null; t.again(); if (!view) return; if (view !== was) { $('.pmain').scrollTop = t.y; return; } } const r = ret; ret = null; close(); r?.(); }
// Queued news that was read somewhere else in the meantime, or a delay in a job that is over, does not open any more.
const trim = () => { queue = queue.filter(q => !q.f || !live(q.f).seen && !(q.f.kind === 'mishap' && !jobFix(live(q.f).id))); };
const busy = () => !pg.hidden && view !== 'run' || !card.hidden || Games.busy();
// Updates come one at a time. After each card the player is back at HQ for a moment before the next one opens.
const REST = 2800; let restUntil = 0, restTimer = 0;
const rest = ms => { restUntil = Math.max(restUntil, Date.now() + ms); };
function next() {
  if (busy()) return; trim(); if (!queue.length) { soon(); return pop(); } const q = queue[0], wait = restUntil - Date.now();
  if (q.card && wait > 0) { soon(); clearTimeout(restTimer); restTimer = setTimeout(next, wait + 30); return; } queue.shift(); soon(); q();
}
const push = (f, isCard) => { if (isCard) f.card = 1; queue.push(f); setTimeout(next, 60); };
// The small sign that says another update is on its way. Tapping it opens the update at once.
function soon() { trim(); const n = queue.filter(q => q.card).length, e = $('#soon'), on = n && !busy() && restUntil > Date.now(); e.hidden = !on; if (on) e.innerHTML = `${ico('bell', 24)}<b>${n === 1 ? 'One more update' : `${n} more updates`}</b>`; }

/* ---------- decisions ---------- */
function decide(n) {
  if (!active().includes(n) || S.jobs[n]) return; if (st(n).ready) return envelope(n); if (office.needs(n)) return office.signin('gate', '', () => decide(n)); if (broke() && !office.offer()) return runway(); track = n; const i = st(n).i;
  if (n === 1 && i === 0 && !S.tests) { close(); return testing(); } if (n === 1 && i === 1 && !S.seen) { close(); return dating(); }
  const redo = st(n).redo; if (!draft || draft.i !== i || draft.n !== n) draft = { n, i, choice: redo ? st(n).choices[i].choice : null, with: [], redo };
  log('decision_shown', { job: stepOf(n).id }); redo ? staff() : choose();
}
const BASE = { torch: ['pill', 'glass', 'star'], dates: ['star', 'cup', 'people'], listen: ['cup', 'papers', 'coin'], claims: ['check', 'papers', 'coin'], pipette: ['flask', 'scope', 'star'] };
const picture = (n, i, o) => { if (!o) return Stage.scene('think', { who: S.face, job: (n - 1 + i) % 5, icons: BASE[G.steps(S, n)[i].game] || [stepIcon(n, i), ['papers', 'pill', 'coin', 'people', 'flask'][(n + i) % 5], 'star'] });
  const k = 'ABC'.indexOf(o[0]); return Stage.scene(o[5], { who: S.face, face: o[5] === 'cashrain' ? 7 : undefined, tech: S.pick[2], label: o[1], place: i || n > 1 ? undefined : S.tests[k].includes(0) ? G.asset(S).targets[k].place : 'hidden' }); };
const price = (full, no) => `<b class="price ${no ? 'late' : ''}">${full ? usd(full) : 'Free'}</b>`;
const terms1 = (n, i, o, no) => `${no ? ` <b class="late">${no === 'poor' ? `You have ${usd(G.purse(S))}` : 'Your other steps need that money'}.</b>` : ''}${o[4] === 'short' ? ` <b class="in">Pays ${usd(Math.round(G.ST(n).studyCost[i] * B.shortcuts.saves))} back.</b>` : ''}`;
// What stands under a decision that costs more than there is, as long as there is a grant or an investor would pick up
const pitchFirst = why => `<p class="err">${why}</p>${btn('fund', 'Raise money', 'go', 'data-from="decide"')}`;
function choose(keep) {
  const { n, i, choice } = draft, J = G.steps(S, n)[i], s = st(n), O = G.shown(S, n, i).map(nameUp), sel = O.find(x => x[0] === choice), known = n === 1 && [S.tests, S.seen][i], cross = s.cross?.i === i ? s.cross.k : null, c = Say.clue(S, n, i), asked = s.notes[i] || [], dear = c && !c.filed && !c.paid && G.ST(n).reports[c.i][0] > Math.min(G.purse(S), G.free(S)), can = O.some(o => o[7]) && asked.length < C.play.calls;
  const full = o => G.study(S, n, i, G.funded(S, n, i, o[0])), dearO = o => short_(n, i, full(o));
  const cell = (k, q) => known['ABC'.indexOf(k)].includes(q), pressed = k => `data-act="choose" data-k="${k}" aria-pressed="${choice === k}" ${cross === k ? 'disabled' : ''}`;
  const grid = () => { const said = sel && (draft.q !== undefined ? [draft.q] : [0, 1, 2, 3]).find(q => sel[6][q] && cell(choice, q)); return `<div class="dates choosing"><div class="dhead"></div>${O.map(o => `<button class="colh ${cross === o[0] ? 'cut' : ''}" ${pressed(o[0])}>${esc(o[1]).replace(/\w(?=\()/g, '$&<wbr>')}</button>`).join('')}${(i ? C.criteria : C.tests).map((t, q) => `<div class="crit">${t}</div>${O.map(o => `<button class="tile ${cell(o[0], q) ? `v${o[6][q][0]}` : ''} ${choice === o[0] ? 'on' : ''}" ${pressed(o[0])} data-q="${q}">${cell(o[0], q) ? Games.pips(o[6][q][0]) : '?'}</button>`).join('')}`).join('')}</div><p class="say">${sel ? said === undefined ? 'You did not find anything on this one. Brave.' : `“${esc(sel[6][said][1])}”` : 'Tap the one you want.'}</p>`; };
  const short = sel ? dearO(sel) : O.every(o => dearO(o)), grant = short && office.offer();
  show('decide', fill(J.ask), `<p class="blurb intro" id="intro" ${draft.intro ? '' : 'hidden'}>${fill(J.brief)}</p>
    ${!c ? '' : c.filed ? `<p class="clue">${ico(c.icon, 30)}<span>${esc(c.text)}</span></p>` : `<button class="clue ask" data-act="study" data-n="${n}" data-i="${c.i}" ${dear ? 'disabled' : ''}>${ico(c.icon, 30)}<span><b>${esc(c.name)}</b> ${dear ? '<small>The steps in this stage need that money</small>' : 'first?'}</span>${c.paid ? '<b class="out">Paid</b>' : pay(G.ST(n).reports[c.i][0])}</button>`}
    ${known ? `${grid()}<p class="s mid">${G.study(S, n, i) ? `Each costs ${usd(G.study(S, n, i))}.` : 'Each one is free.'}</p>` : `<div class="stack">${O.map(o => { const k = o[0], heard = asked.includes(k); return `<div class="optw"><button class="opt pick ${cross === k ? 'cut' : ''}" ${pressed(k)}><b>${esc(o[1])}</b>${price(full(o), dearO(o))}<small>${esc(o[2])}${terms1(n, i, o, dearO(o))}</small>${ico(o[9], 44)}</button>${heard ? `<p class="heard"><span>${esc(o[7])}</span></p>` : can && o[7] && choice === k ? `<button class="askit" data-act="note" data-k="${k}">Ask someone about this<small>${C.play.calls - asked.length} left</small></button>` : ''}</div>`; }).join('')}</div>`}
    ${S.wilds.includes('second') && !cross ? btn('second', 'Use Second opinion', '') : ''}`, { keep, info: !!draft.intro, art: picture(n, i, sel), foot: short && (grant || G.canRaise(S, n)) ? pitchFirst(!sel || O.every(o => dearO(o)) ? 'You can’t pay for any of these yet.' : grant ? 'You can’t pay for this one yet.' : 'Pick a cheaper option or pitch an investor.') : btn('go', choice ? 'Go with this' : 'Pick one', 'go', choice ? '' : 'disabled') });
}
// The totals above a button: icons instead of words. What it costs stands on the button itself.
const sums = L => `<div class="sums">${L.map(([icon, name, x]) => `<span aria-label="${name}">${ico(icon, 24)}<b>${x}</b></span>`).join('')}</div>`;
// What a step takes. First what it must have, all of it picked from the start: its expenses, equipment and a minimal team. Then two lists of whoever saves time or cuts the risk, each paid once for this step.
function staff(keep) {
  const { n, i, choice, redo } = draft, all = G.offers(S, n, i).sort((a, b) => G.price(S, n, i, a) - G.price(S, n, i, b)), on = draft.with = draft.with.filter(id => all.includes(id)), q = G.quote(S, n, choice, on), base = q.study, closes = G.closes(S, n), J = G.steps(S, n)[i], tool = G.toolAt(n, i), lack = G.lacks(S, n, i), gear = lack ? G.toolPrice(lack) : 0, plan = base - G.study(S, n, i), team = G.crewFor(S, n), miss = G.missing(S, n), k = G.staff(S).length, cost = base + q.fee, first = G.crewCost(S, n);
  const no = short_(n, i, cost) || (cost + gear + first > G.purse(S) ? 'poor' : ''), alone = short_(n, i, base) || (base + gear + first > G.purse(S) ? 'poor' : ''), seat = G.canRaise(S, n), grant = no && alone && office.offer(), money = no ? full$ : usd; // exact when it is close
  const label = (kind, icon, t) => `<span class="saves ${kind}">${icon ? ico(icon, 18) : ''}${t}</span>`, must = '<small class="req">Required</small>', rate = x => `${full$(x)} an hour`, end = (a, b) => `<span class="end"><b>${a}</b><small>${b}</small></span>`;
  const row = id => { const m = G.bigOne(n, id), has = G.own(S, n, i, id), sel = has || on.includes(id), rest = q.on.filter(x => x !== id), calm = G.aim(id) === 'risk', less = calm ? G.calmed(S, n, i, rest) - G.calmed(S, n, i, [...rest, id]) : G.quote(S, n, choice, on.filter(x => x !== id)).seconds - G.quote(S, n, choice, [...on.filter(x => x !== id), id]).seconds; return `<button class="item hand1 ${sel ? 'sel' : ''}" data-act="assign" data-id="${id}" aria-pressed="${sel}" ${has ? 'disabled' : ''}>${portrait(n, id)}<span><b>${m.name}</b><small>${m.type}</small>${has ? '' : calm ? label('calm', 'hazard', less > 0 ? `Risk −${less}%` : 'No risk left to cut') : saves(less)}</span><span class="end">${owed(G.price(S, n, i, id))}<small>this step</small></span></button>${sel && m.real ? `<p class="real"><b>In real life</b> ${m.real}</p>` : ''}`; };
  const spend = `<div class="item hand1 sel">${ico(stepIcon(n, i), 60)}<span><b>${C.items[n - 1][i]}</b><small>${plan ? `${usd(plan)} of it for the plan you picked` : 'Used up in this step'}</small>${must}</span><span class="end">${owed(base)}<small>this step</small></span></div>`;
  const hour = tool && (S.tools?.[tool.id] === 1 ? 0 : B.tools[tool.id].hour), kit = tool ? `<button class="item tool1 hand1 sel" data-act="place" data-k="tool" data-id="${tool.id}">${toolPic(tool)}<span><b>${tool.name}</b><small>With ${tool.op}</small>${must}</span>${lack ? end(usd(gear), `+ ${rate(hour)}`) : end('Yours', hour ? rate(hour) : 'no running costs')}</button>` : '';
  const crew = team > 1 ? `<div class="item crew1 ${miss ? 'add' : 'hand1 sel'}">${face(S.face, 60)}<span><b>Team of ${team}</b><small>${miss ? k ? `You have ${k + 1} so far` : 'Only you so far' : 'You and your employees'}</small>${must}</span>${miss ? `<span class="end">${btn('hiring', `Hire ${miss}`, 'go', 'data-from="staff"')}<small>paid by the hour</small></span>` : end('Free', 'on your payroll')}</div>` : `<div class="item hand1 sel crew1">${face(S.face, 60)}<span><b>You</b><small>Awake since the idea</small>${must}</span>${end('Free', 'all night')}</div>`;
  const lists = [['time', 'Save time'], ['risk', 'Cut the risk']].map(([a, t]) => [t, all.filter(id => G.aim(id) === a)]).filter(x => x[1].length).map(([t, L]) => `<div class="lh"><h2>${t}</h2><small>if you like</small></div><div class="stack">${L.map(row).join('')}</div>`).join('');
  // Not enough money: the ways to get some stand at the top. The button at the bottom is for the decision only, and waits until everything is there.
  const ways = !no ? '' : `${grant || seat ? btn('fund', 'Raise money', 'go', 'data-from="staff"') : ''}${no === 'poor' && !grant && !seat && office.door() ? btn('fund', 'See who else has money', '', 'data-from="staff"') : ''}`, all_ = cost + gear;
  const why = !no ? miss ? `Hire ${miss === 1 ? 'one more person' : `${miss} more people`} first.` : '' : !alone ? `${no === 'poor' ? 'Not enough for all of this.' : 'That would leave the rest of this stage unpaid.'} Take something off the list.` : `${no === 'tight' ? 'That would leave the rest of this stage unpaid. ' : 'Not enough. '}${!redo && plan ? `Pick a cheaper option${seat ? ' or pitch an investor' : ''}.` : grant ? 'There is an equity free grant for you.' : seat ? n === 1 && !G.led(S, 1) ? 'Pitch your parents first.' : 'Pitch an investor first.' : 'Pick a cheaper option.'}`;
  show('staff', redo ? `Repeat step ${J.id}` : `Start step ${J.id}`, `${redo ? `<p>Same plan, done again. ${esc(optOf(n, i, choice)[1])}.</p>` : ''}${ways ? `<div class="short">${ways}</div>` : ''}<div class="lh"><h2>Must have</h2></div><div class="stack">${spend}${kit}${crew}</div>${lists}${closes ? `<p class="blurb">You have not asked anybody for money in this stage. ${C.investors[G.table(S, n)[0]].name} will send ${usd(G.terms(S, n).min)} when you start.</p>` : ''}`,
    { keep, back: redo ? 'close' : 'back', foot: `${sums([['clock', 'Time', span(q.seconds * 1000)], ['hazard', 'Risk', `${G.calmed(S, n, i, q.on)}%`], ['coin', 'You have', money(G.purse(S))]])}${why ? `<p class="${no ? 'err' : 's mid'}">${why}</p>` : ''}${btn('book', `Start${all_ ? ` for ${money(all_)}` : ''}`, 'go', no || miss ? 'disabled' : '')}` });
}
// The faces in the picture of a running step: the team first, then whoever was contracted
const helpers = ids => [...G.staff(S), ...ids].map(id => G.member(id)).map(m => m?.firm ? undefined : m?.face).filter(f => f !== undefined).slice(-3);
let runN = 0;
const meanwhile = (n, all) => { const s = st(n), o = active().find(m => m !== n && !S.jobs[m]), rep = G.reports(S, n).findIndex((_, i) => s.reports[i]?.ok === undefined && G.ST(n).reports[i][0] <= Math.min(G.purse(S), G.free(S))), L = []; if (G.nameless(S)) L.push(['naming', 'letter', 'Name your drug', `${G.drugName(S)} is hard to say on television`, '']); if (o) L.push(['decide', stepIcon(o, st(o).i), `Step ${stepOf(o).id} is waiting`, fill(stepOf(o).task), `data-n="${o}"`]); if (G.canRaise(S, n)) L.push(['fund', 'coin', 'An investor would pick up', `${caller(n)} has time for you`, 'data-from="hint"']); if (rep >= 0) L.push(['study', 'glass', fill(G.reports(S, n)[rep].name), `A report for the next decision, ${usd(G.ST(n).reports[rep][0])}`, `data-n="${n}" data-i="${rep}"`]); if (!s.meets && G.ticket(S, n) <= Math.min(G.purse(S), G.free(S))) L.push(['network', 'badge', 'There is a conference', `${usd(G.ticket(S, n))} and a lot of badges`, '']); if (!s.posts && G.adCost(S, n) <= Math.min(G.purse(S), G.free(S))) L.push(['market', 'horn', 'Nobody knows what you do', `One honest post, ${usd(G.adCost(S, n))} to promote it`, '']); 
  // Something free is always open. It keeps one of the three places, so that a player without money has something to do as well.
  const F = Object.entries(C.side).filter(([k]) => G.sideOk(S, n, k)).map(([k, x]) => [G.sideAt(S, k), k, x]).sort((a, b) => a[0] - b[0]), open_ = F.filter(x => x[0] <= now()), late = F[0];
  const free = open_.map(([, k, x]) => ['aside', x.icon, x.name, x.text, `data-k="${k}" data-n="${n}"`]), top = L.slice(0, free.length ? 2 : 3); if (all) return [...L, ...free]; return [...top, ...free.slice(0, 3 - top.length), ...(top.length + free.length || !late ? [] : [['', late[2].icon, late[2].name, `Again in ${span(late[0] - now())}`, 'disabled']])]; };
const pastime = M => M.length ? `<h2 class="sec">While you wait</h2><div class="stack">${M.map(([a, ic, t, x, d]) => `<button class="item" data-act="${a}" ${d}>${ico(ic, 42)}<span><b>${t}</b><small>${x}</small></span><i class="chev"></i></button>`).join('')}</div>` : '';
const saves = s => s >= 1 ? `<span class="saves">${ico('clock', 18)}Saves ${span(s * 1000)}</span>` : '';
// A running step: tap one or more who save time, see the new time, pay once with the button. Nothing is bought by a tap on a row.
let more = { n: 0, i: 0, ids: [] };
function running(n, keep) {
  const j = S.jobs[n]; if (!j) return close(); runN = n; if (more.n !== n || more.i !== j.i) more = { n, i: j.i, ids: [] };
  const J = G.steps(S, n)[j.i], bad = S.feed.find(f => f.id === j.fix && !f.fixed), all = G.offers(S, n, j.i).filter(id => G.joinQuote(S, now(), n, id)).sort((a, b) => G.price(S, n, j.i, a) - G.price(S, n, j.i, b)), can = !(n === 1 && j.i < 2) && st(n).played[j.i] === undefined;
  const on = more.ids = more.ids.filter(id => all.includes(id)), spare = Math.min(G.free(S), G.purse(S)), q = on.length ? G.joinQuote(S, now(), n, on) : null, left = ids => ids.length ? G.joinQuote(S, now(), n, ids).left : j.due - now(), afford = id => G.price(S, n, j.i, id) <= spare - (q && !on.includes(id) ? q.cost : 0);
  const row = id => { const m = G.bigOne(n, id), sel = on.includes(id), rest = on.filter(x => x !== id); return `<button class="item ${sel ? 'sel' : ''}" data-act="pickup" data-id="${id}" aria-pressed="${sel}" ${sel || afford(id) ? '' : 'disabled'}>${portrait(n, id)}<span><b>${m.name}</b><small>${m.type}</small>${saves((left(rest) - left([...rest, id])) / 1000) || '<small>No time left to save</small>'}</span><span class="end">${owed(G.price(S, n, j.i, id))}</span></button>`; };
  show('run', fill(J.task), `<div class="clock" data-n="${n}"><div class="bar"><i class="fillx"></i></div><b class="leftx">…</b></div>${Note.ask(j)}
    ${bad ? btn('story', Say.card(S, bad).title, 'warn', `data-id="${bad.id}"`) : ''}
    ${all.length || S.wilds.includes('night') ? `<h2>Save time</h2><div class="stack">${all.map(row).join('')}${S.wilds.includes('night') ? `<button class="item" data-act="wild" data-k="night">${ico('cup', 44)}<span><b>Night shift</b><small>Cuts a fifth of the time left</small></span><b class="out">Wildcard</b></button>` : ''}</div>` : ''}${!on.length && all.some(id => !afford(id)) && G.seatLeft(S, n) ? btn('fund', 'Pitch an investor') : ''}
    ${pastime([...(can ? [['playjob', 'star', 'Lend a hand', 'A small game. A good one makes this step up to 15% faster', '']] : []), ...meanwhile(n)])}
    ${j.due - now() > 9e5 ? '<p class="s">It keeps running when you close the game.</p>' : ''}`,
    { keep, meters: true, art: Stage.scene('work', { job: (n - 1 + j.i) % 5, ic: stepIcon(n, j.i), lead: S.face, help: helpers(j.with) }), foot: q ? `${sums([['clock', 'Time left', `<i class="clock2" data-n="${n}" data-less="${j.due - now() - q.left}">${span(q.left)}</i>`], ['coin', 'You have', usd(G.purse(S))]])}${btn('join', `Add for ${usd(q.cost)}`, 'go')}` : '' });
}

/* ---------- results ---------- */
let opening = false;
function envelope(n) {
  track = n; const s = st(n), J = G.steps(S, n).at(-1), c = S.closet.filter(x => x.stage <= n).length;
  show('envelope', 'The result is in', `<p>${n < 5 ? 'The lab has sent a folder.' : n === 5 ? 'The factory has sent a certificate.' : n === 6 ? 'The agency has written back.' : n === 10 ? 'The agency has decided.' : 'The data are locked. Nobody has looked.'} ${stName(n)} is either done or it is not.</p><div class="facts"><div><b>${G.round(S, n) && s.odds ? s.odds.risk ?? s.odds.medium : risk(n)}%</b><small>risk you carried in here</small></div><div><b>${c || 'No'}</b><small>${c === 1 ? 'thing' : 'things'} in the closet that could fall out</small></div></div><p class="s">It was decided when you started step ${J.id}. Waiting will not change it.</p>`, { art: Stage.scene('envelope:' + C.stages[n - 1][6], { who: S.face }), foot: btn('open', 'Open it', 'go', `data-n="${n}"`) });
}
async function openResult(n, b) {
  if (opening) return; opening = true; b.disabled = true; b.textContent = 'Opening…'; beep('envelope');
  try { const [r] = await Promise.all([ask('open', { n }), new Promise(ok => setTimeout(ok, 900))]); log('readout', { stage: n, result: r.result }); opening = false; draft = null; tab = 'hq'; close(); present(r.out); }
  catch (e) { opening = false; if (view === 'envelope') { b.disabled = false; b.textContent = 'Open it'; } toast('Not yet', e.message); }
}
function nextDrug() {
  if (!S.limbo) return close(); const I = G.ideas(S), sel = I.find(x => x.key === draft?.idea), text = x => `${x.t.n} for ${x.d.s}`;
  show('nextdrug', `Drug number ${S.drug.no + 1}`, `<p>${S.limbo.idea ? 'The idea itself did not work. The backup is the same idea.' : 'The team has met without you and has ideas.'} The technology stays the same.</p><div class="stack">${I.map(x => `<button class="opt" data-act="idea2" data-k="${x.key}" aria-pressed="${sel === x}"><small>${G.nextName(S, x.backup)}${x.backup ? ', the backup' : ''}</small><b>${esc(text(x))}</b><small>${x.backup ? `From the freezer. The same target, a different molecule. Improving it takes half the time. ` : `${esc(x.t.r[0][1])} ${esc(x.t.r[1][1])} `}${esc(x.d.r[0][1])}</small></button>`).join('')}</div>`,
    { keep: !!sel, art: sel ? Stage.scene(sel.backup ? 'freezer:Backup' : 'dock', { who: S.face, tech: S.pick[2], label: sel.t.n, place: sel.t.place }) : Stage.scene('bulbs', { who: S.face }), foot: btn('restartdrug', sel ? 'Start this one' : 'Pick one', 'go', sel ? '' : 'disabled') });
}
function runway() {
  if (!broke()) return close(); const n = active()[0], again = S.wilds.includes('intro') && C.investors.some((_, i) => G.canRetry(S, n, i)), g = G.canApply(S) && G.grant(S), late = n > B.grant.hours.length, need = Math.min(...active().map(m => G.study(S, m, st(m).i))), grant = office.offer();
  show('runway', 'End of the runway', `<p>Step ${stepOf(n).id} costs <b class="out">${full$(need)}</b>. You have <b>${full$(S.cash)}</b>. ${grant ? 'There is still an equity free grant for you.' : 'Everyone who would invest already has.'}</p>
    <div class="stack">${again ? `<button class="item" data-act="fund" data-from="runway">${ico('letter', 46)}<span><b>Use your introduction</b><small>One investor who said no would listen again</small></span><i class="chev"></i></button>` : ''}
    ${G.adCost(S, n) <= Math.min(G.purse(S), G.free(S)) ? `<button class="item" data-act="market">${ico('horn', 46)}<span><b>Say something in public</b><small>A little more hype may open one more door</small></span>${pay(G.adCost(S, n))}</button>` : ''}
    ${S.grant ? grantCard() : g ? `<button class="item" data-act="apply">${ico('papers', 46)}<span><b>Apply for a grant</b><small>Ninety-four pages, then ${g.ms < 36e5 ? g.ms / 6e4 + ' minutes' : g.ms === 36e5 ? 'an hour' : g.ms / 36e5 + ' hours'} of waiting. Pays the rest of this stage, costs ${B.grant.hype} hype</small></span>${plus(g.cash)}</button>` : !B.grant.maxPerCompany ? '' : `<div class="item later">${ico('papers', 46)}<span><b>Apply for a grant</b><small>${late ? 'Grants are for early companies. You have grown out of being poor' : `You have had ${S.grants} already. They know your handwriting`}</small></span></div>`}
    ${tools().filter(t => !G.inUse(S, t.id) && G.toolAt(n, st(n).i) !== t).sort((a, b) => G.toolValue(b) - G.toolValue(a)).slice(0, 2).map(t => `<button class="item" data-act="place" data-k="tool" data-id="${t.id}">${toolPic(t)}<span><b>Sell: ${t.name}</b><small>Somebody will take it for ${Math.round(B.resale * 100)}% of the price</small></span>${plus(G.toolValue(t))}</button>`).join('')}
    ${office.door('runway')}
    <button class="item" data-act="fold">${ico('home', 46)}<span><b>Close the company</b><small>You keep the achievements and the story</small></span><i class="chev"></i></button></div>
    <p class="real"><b>In real life</b> running out of money ends more programs than bad science does.</p>`, { art: Stage.scene('runway', { who: S.face }), foot: grant ? btn('fund', 'Raise money', 'go', 'data-from="runway"') : '' });
}
function closet() {
  show('closet', 'The closet', `<p>Shortcuts you took. Each one has a ${B.shortcuts.biteOdds}% chance of coming out in the stage shown. If you tell them first, you pay double and lose ${B.shortcuts.confessHype} hype, but it is over.</p>
    <div class="stack">${S.closet.map(c => { const x = st(c.stage), late = x && (x.ready || S.jobs[c.stage]?.last), owed = Math.round(c.gift * B.shortcuts.confessRepay), poor = owed > G.purse(S) || owed > G.free(S); return `<div class="item closet1"><span><small>Step ${c.step} · could come out in ${stName(c.stage)}</small><b>${esc(c.label)}</b><small>It paid you ${usd(c.gift)}</small></span><button class="btn fix" data-act="clean" data-id="${c.id}" ${late || poor ? 'disabled' : ''}>Tell them<small>${late ? 'too late' : poor ? 'you can’t pay it' : usd(owed)}</small></button></div>`; }).join('') || '<p>It is empty. There is a coat in it.</p>'}</div>`, { art: Stage.scene('closet:Everything fine', { who: S.face }) });
}

let personId = 'you';
function person(id, sure) {
  personId = id; const m = G.member(id), j = jobOf(id), J = j && G.steps(S, j.n)[j.i], c = S.crew[id] || {}, good = (m.good || []).filter(g => +g.split('.')[0] <= S.peak + 1).map(g => { const [n, i] = g.split('.').map(Number); return fill(G.steps(S, n)[i - 1].task).toLowerCase(); }), run_ = jobs()[0];
  show('person', id === 'you' ? esc(S.me || 'You') : m.name, `<div class="big">${face(m.face, 190, 'live')}<p class="say">“${m.line}”</p></div><p class="mid s">${m.type}</p>
    <div class="book"><div><span>Working on</span><b>${j ? fill(J.task) : m.idle}</b></div><div><span>Salary</span><b>${id === 'you' ? 'Nothing' : `${full$(c.wage)} an hour`}</b></div>${id === 'you' ? '' : `<div><span>That is</span><b class="late">${full$(c.wage * 24)} a day</b></div>`}<div><span>Brings</span><b>${pts(id === 'you' ? B.team.founder : m.pts)}${good.length ? `, ${pts(m.pts * B.team.fits).replace(/ points?/, '')} at what they are good at` : ''}</b></div>${good.length ? `<div><span>Good at</span><b>${good.join(', ')}</b></div>` : ''}</div>${sure && G.soleExpert(S, id) ? `<p class="err">Nobody else here knows how to do this. Your risk goes up by ${B.firing.risk[(focus() || S.limbo?.restart || 1) - 1]}%.</p>` : ''}`,
    { foot: `${run_ && !sure ? btn('run', 'See the running job', 'go', `data-n="${run_.n}"`) : ''}${id === 'you' || S.end ? '' : sure ? `<p class="err">It costs nothing, and it is final. ${m.name} can never be hired again.</p>${btn('fire', 'Yes, let them go', 'go', `data-id="${id}" data-sure="1"`)}${btn('person', 'Keep', '', `data-id="${id}"`)}` : btn('fire', 'Let go', '', `data-id="${id}"`)}` });
}
// The score, the average of evidence and hype, decides who invests. The mark is where the stock market opens.
const heat = () => `<div class="hot-m"><i style="width:${S.hype}%"></i><b>${Math.round(S.hype)} hype</b></div>`, num1 = x => x % 1 ? x.toFixed(1) : String(x), gauge = () => { const e = G.evidence(S), h = Math.round(S.hype); return `<div class="score" role="img" aria-label="Evidence ${e}, hype ${h}, average ${num1(G.score(S))} of 100"><i class="ev" style="width:${e / 2}%"></i><i class="hy" style="width:${h / 2}%"></i><u style="left:${B.ipo.level}%"></u></div><p class="scoret"><span>Evidence <b>${e}</b>, hype <b>${h}</b>. Average <b>${num1(G.score(S))}</b></span><span>IPO at ${B.ipo.level}</span></p>${focus() && (focus() === 1 || G.shy(S, focus()) > .02) ? `<button class="calmline" data-act="risk">${ico('hazard', 20)}<span>Lower your risk to get bigger checks</span><i class="chev"></i></button>` : ''}`; };
// Three lists: who would invest now (whoever has invested in this stage is gone until the next one, the owner's words), the Rich In-Laws as one button, and everybody who is out of reach with the score they wait for.
let fundFrom = ''; // a player who came from a decision goes back to it with the grant
function fund(keep) {
  const n = focus(), V = C.investors, T = n ? G.table(S, n) : [], sc = G.score(S), seats = n ? G.round(S, n).seats : [], in_ = V.map((_, i) => i).filter(i => seats[i]), second = S.wilds.includes('intro') ? in_.filter(i => G.canRetry(S, n, i)) : [], paid_ = G.sum(seats.map(x => x?.amount || 0)), listed = !!S.ipo, paid = n && S.ahead === G.roundAt(n), o = G.offer(S), full = G.offer(S, B.ipo.full), gift = G.gift(S);
  const row = (i, sub, x, more = '') => `<button class="item" ${more}>${face(V[i].face, 50)}<span><b>${V[i].name}</b><small>${sub}</small></span>${plus(x)}</button>`;
  const pitchRow = i => { const d = S.cap && G.deal(S, n, i); return row(i, d ? 'The offer is still on the table' : V[i].sub, d ? d.cash : G.seatValue(S, n, i), `data-act="pitch" data-n="${n}" data-i="${i}"`); };
  const open_ = [office.foundation('fund'), G.canList(S) ? `<button class="item" data-act="ipo">${face(V[G.MARKET].face, 50)}<span><b>Go public</b><small>${o.last ? 'New money for the last stage' : `The next stage’s money today.${o.cash < full.cash ? ` At ${B.ipo.full} you get ${usd(full.cash)}` : ' All of it'}`}</small></span>${plus(o.cash)}</button>` : '', ...T.map(pitchRow), ...second.map(i => row(i, 'Your introduction gets you a second meeting', Math.max(0, G.seatValue(S, n, i) - seats[i].amount), `data-act="pitch" data-n="${n}" data-i="${i}"`)), gift ? `<button class="item" data-act="gift">${face(C.gift.face, 50)}<span><b>${C.gift.name}</b><small>${C.gift.sub}</small></span>${plus(gift)}</button>` : ''].join('');
  const none = !n ? 'You need a drug before anybody invests.' : paid ? 'The stock market has paid for this stage already. Investors are back in the next one.' : T.length ? '' : `Everybody who believes in you has invested. They can again in the next stage${G.taken(S, n) < G.places(G.roundAt(n)) ? ', and more hype unlocks others now' : ''}.`;
  const far = [...V.map((v, i) => [v, i]).filter(([v, i]) => i !== G.MARKET && v.level > sc && !seats[i] && !T.includes(i)), ...(listed || G.canList(S) || S.end ? [] : [[V[G.MARKET], G.MARKET]])].sort((a, b) => a[0].level - b[0].level);
  show('fund', 'Raise money', `${gauge()}<h2>Might invest now</h2>${open_ ? `<div class="stack">${open_}</div>` : ''}${none ? `<p class="${open_ ? 's' : ''}">${none}</p>` : ''}${broke() ? btn('runway', 'See the other ways out') : ''}${!open_ && n && !paid ? `<div class="stack">${meanwhile(n).filter(x => !['fund', 'decide', ''].includes(x[0])).map(([a, ic, t, x, d]) => `<button class="item" data-act="${a}" ${d}>${ico(ic, 42)}<span><b>${t}</b><small>${x}</small></span><i class="chev"></i></button>`).join('')}</div>` : ''}${paid_ ? `<p class="s">Raised in this stage: <b class="in">+${usd(paid_)}</b>${in_.length ? `. ${in_.length === 1 ? 'The investor is' : 'Those investors are'} back in the next stage` : ''}</p>` : ''}
    ${office.door('fund')}${far.length ? `<h2>Out of reach</h2><div class="stack far">${far.map(([v, i]) => `<button class="lock1" data-act="locked" data-i="${i}">${Stage.face(v.face, 36)}<span><b>${v.name}</b><small>${v.type}</small></span><em>${v.level > sc ? `Unlocks at ${v.level}` : 'From stage 2 on'}</em></button>`).join('')}</div>` : ''}`, { keep });
}
const fundNow = () => { const n = focus(); return { score: G.score(S), evidence: G.evidence(S), open: n ? G.table(S, n).map(i => C.investors[i].id) : [], ipo: G.canList(S), gift: G.gift(S) > 0, inlaws: !!office.door() }; };
// Going public can’t be undone, so it has a page with what it brings and what it changes.
function ipoPage() {
  if (!G.canList(S)) return fund(); const o = G.offer(S), full = G.offer(S, B.ipo.full), n = G.roundAt(o.n) === 4 ? 6 : G.roundAt(o.n) + 1;
  show('ipo', 'Go public', `${gauge()}<p class="lead">You ring a bell. Strangers own a piece of ${esc(S.name)} by lunch.</p><div class="book"><div><span>You get today</span><b class="in">+${full$(o.cash)}</b></div>${o.last ? '' : `<div><span>New money in ${stName(n)}</span><b>None, this is it</b></div>`}<div><span>After that</span><b>The market pays the biggest check</b></div>${S.cap ? `<div><span>They get</span><b>${G.cutOf(S, G.MARKET)}% of the company</b></div><div><span>You keep</span><b>${G.stake(S) - G.cutOf(S, G.MARKET)}%</b></div>` : ''}<div><span>Setbacks cost</span><b class="out">Half more hype</b></div><div><span>Below ${B.ipo.cold} hype</span><b class="out">Everybody pays ${Math.round((1 - B.ipo.coldPays) * 100)}% less</b></div></div>
    ${o.cash < full.cash ? `<p>With an average of ${B.ipo.full} it would be ${usd(full.cash)}. You can wait. You never have to go public.</p>` : '<p>You never have to go public.</p>'}<p class="real"><b>In real life</b> many biotechs go public in Phase I or II, when the story is strong and the data are young.</p>`, { back: 'tofund', art: Stage.scene('chart:wild~BIOV', { who: S.face }), foot: btn('ipogo', `Go public for +${usd(o.cash)}`, 'go') + btn('tofund', 'Not now') });
}
function research() {
  const n = focus(), R = G.reports(S, n);
  show('research', 'Research', `<p>Every report is a small case. Solve it for a clue you can use in a decision.</p>${lanes()}<div class="stack">${R.map((_, i) => { const r = Say.report(S, n, i), x = st(n).reports[i], d = x?.ok !== undefined, c = G.ST(n).reports[i][0], off = !d && !x && (c > G.purse(S) || c > G.free(S)); return `<button class="item" data-act="study" data-n="${n}" data-i="${i}" ${d || off || st(n).ready ? 'disabled' : ''}>${ico(r.icon, 48)}<span><b>${r.name}</b><small>${d ? 'Filed' : off ? 'Not now. The steps need that money' : r.pitch}</small></span>${d ? '' : x ? '<b class="out">Paid</b>' : pay(c)}</button>`; }).join('')}</div>`, { art: Stage.scene('detective', { who: S.face }) });
}
// The balance, the last entries, then the way to the Rich In-Laws. The whole list opens on request.
let ledger = false;
function books(keep) {
  if (!keep) ledger = false; const pay_ = b => b[0] === 'Running costs', L = [...S.books.filter(pay_), ...S.books.filter(b => !pay_(b)).reverse()], some = ledger ? L : L.slice(0, 4);
  show('books', 'The books', `<div class="total"><span>In the bank</span><b>${full$(S.cash)}</b></div>${S.paid ? `<p class="s">${full$(S.paid)} of it comes from the in-laws. It is spent last.</p>` : ''}
    <div class="book">${some.map(b => `<div><span>${esc(b[0])}</span><b class="${b[1] > 0 ? 'in' : 'out'}">${b[1] > 0 ? '+' : ''}${full$(b[1])}</b></div>`).join('')}</div>${some.length < L.length ? btn('ledger', `Show all ${L.length} entries`) : ''}
    ${G.canHire(S) || G.burn(S) ? runrate() : ''}
    ${office.kept()}${office.door('books')}
    ${G.reserve(S) ? `<p class="s">The steps left in ${active().length > 1 ? 'these stages' : 'this stage'} need ${full$(G.reserve(S))}. Extras can’t touch that money.</p>` : ''}`, { keep });
}
// Behind the garage door: everything that is going on, in one list
function garage(keep) {
  const run_ = jobs().sort((a, b) => a.due - b.due), a = active(), stuck = S.end || S.limbo || broke(), wait = a.filter(n => !S.jobs[n]), ids = Object.keys(S.crew);
  const row = (n, [k, name, icon, text, price, off]) => `<button class="item" data-act="side" data-k="${k}" data-n="${n}" ${off ? 'disabled' : ''}>${ico(icon, 40)}<span><b>${name}</b><small>${text}</small></span>${price ? `<span class="end">${price}</span>` : off ? '' : '<i class="chev"></i>'}</button>`;
  show('garage', G.office(S).id === 'garage' ? 'In the garage' : 'Inside', `<h2>Running now</h2>${run_.length ? `<div class="stack">${run_.map(j => { const bad = S.feed.find(f => f.id === j.fix && !f.fixed); return jobCard(j.n) + (bad ? btn('story', Say.card(S, bad).title, 'warn', `data-id="${bad.id}"`) : ''); }).join('')}</div>` : '<p>Nothing. You can hear the fridge.</p>'}
    ${stuck || wait.length ? `<h2>Waiting for you</h2><div class="stack">${stuck ? todo() : wait.map(n => jobCard(n, true)).join('')}</div>` : ''}
    ${stuck ? '' : a.map((n, i) => `<h2>On the side${a.length > 1 ? `, stage ${n}` : ''}</h2><div class="stack">${extras(n).filter(x => x[0] !== 'hiring' && !(i && x[0] === 'fund')).map(x => row(n, x)).join('')}</div>`).join('')}
    ${OFFICE[G.office(S).id].w ? `<h2>The team</h2><div class="stack"><button class="item" data-act="inside">${ico('team', 46)}<span><b>${many(ids.length - 1, 'employee')}</b><small>See who sits where</small></span><i class="chev"></i></button></div>${runrate()}` : `${G.staff(S).length ? runrate() : ''}<h2>The team</h2><div class="stack">${ids.map(id => { const m = G.member(id); return `<button class="item" data-act="person" data-id="${id}">${face(m.face, 44)}<span><b>${id === 'you' && S.me ? esc(S.me) : m.name}</b><small>${m.type}</small></span><span class="end">${id === 'you' ? '<b>Free</b>' : `<b>${full$(S.crew[id].wage)}</b><small>an hour</small>`}</span></button>`; }).join('')}${recruit('garage')}</div>`}`, { keep, meters: true });
}
// Inside the building. An office is one room for everybody. From the next building on every department has its own.
function inside(keep) {
  const o = G.office(S), B_ = OFFICE[o.id], ids = Object.keys(S.crew), run_ = jobs()[0]; if (!B_.w) return garage(keep);
  const rooms = o.id === 'office' ? [{ id: 'open', name: 'One room for everybody', line: 'The kitchen is also the lab. The label on the fridge helps.', who: ids }] : C.rooms.map(r => ({ ...r, who: r.who.filter(id => S.crew[id]) })).filter(r => r.who.length || tools().some(t => t.room === r.id));
  const seat = (id, i) => { const m = G.member(id), md = moodOf(id); return `<button class="seat ${md ? 'm-' + md.k : run_ ? 'busy' : ''}" style="--t:-${(i * .37 % 3).toFixed(2)}s" data-act="person" data-id="${id}" aria-label="${m.name}, ${m.type}">${Stage.pawn(who(m.face), !!run_, 62)}<span class="tag">${short(m)}</span></button>`; };
  const room = r => { const paid = r.who.filter(id => id !== 'you'), cost = G.sum(paid.map(id => S.crew[id].wage)), gear = tools().filter(t => r.id === 'open' || t.room === r.id), talk = paid.length && G.member(paid[Math.floor(now() / 2e4) % paid.length]); return `<section class="dept r-${r.id}"><div class="dname"><b>${r.name}</b><small>${paid.length ? `${many(paid.length, 'employee')}, ${full$(cost)} an hour` : r.who.length ? 'Only you' : 'Nobody works here yet'}</small></div>${Stage.view('wall_' + r.id, 176, 44)}${talk ? `<p><b>${short(talk)}:</b> “${talk.line}”</p>` : `<p>${r.line}</p>`}${gear.length ? `<div class="gearrow">${gear.map(t => `<button class="tool" data-act="place" data-k="tool" data-id="${t.id}">${Stage.view('in_' + t.id, 64, 56)}<span class="tag">${t.name}</span></button>`).join('')}</div>` : ''}<div class="seats">${r.who.map(seat).join('')}</div></section>`; };
  show('inside', B_.name === 'Headquarters' ? 'Headquarters' : B_.name.replace(/^An? /, 'The '), `<p>${run_ ? `Everybody is on it: <b>${jobs().map(j => fill(G.steps(S, j.n)[j.i].task)).join("</b> and <b>")}</b>.` : 'Nothing is running. Everybody is paid for it anyway.'} Tap somebody to talk to them.</p><div class="tower b-${o.id}"><i class="roof"></i>${rooms.map(room).join('')}</div><div class="stack">${recruit('garage')}</div>${runrate()}`, { keep, meters: true });
}
const rates = () => `<div class="facts three">${B.wages.hypeDiscount.map(x => `<div class="${G.cut(S) === x[1] ? 'mine' : ''}"><b>${x[1]}%</b><small>off new people from ${x[0]} hype</small></div>`).join('')}</div>`;
function hypePage() { const near = focus() && C.investors.filter(v => v.level > G.score(S) && !(v.market && S.ipo)).sort((a, b) => a.level - b.level)[0]; show('hype', 'Hype', `${heat()}<p>Hype is how much people talk about you. Together with your evidence it decides which investors pick up the phone, and it lowers what people ask for. ${discount()}</p>${rates()}${near ? `<div class="item">${face(near.face, 60)}<span><b>${near.name}</b><small>Unlocks at an average of ${near.level}. You have ${num1(G.score(S))}</small></span></div>` : ''}<p>Every choice moves it up or down. Bold claims raise it fastest. They also raise your risk.</p><p>The more you have, the harder it climbs. Do nothing and you lose 1 hype every ${B.hype.fadeHours} hours.</p>`, { foot: btn('fund', 'Raise money', 'go', 'data-from="hype"') }); }

const calmer = '<b>Lower your risk to get bigger checks.</b> Good choices and the right helpers bring it down.';
function riskPage() {
  const n = focus(), at = n || 2, r = n ? risk(n) : 0, kind = r > 45 ? 'High, like most beginnings' : r > 20 ? 'Getting safer' : 'As calm as biotech gets', K = n ? G.causes(S, n) : [], o = G.ST(at).odds;
  show('risk', 'Risk', `${lanes()}<div class="storm" style="--r:${r / B.risk.max}">${ico('hazard', 120, 'bob')}<div><b>${r}%</b><span>${kind}</span></div></div><p>This is how much can still go wrong in ${stName(at)}. Every new stage brings new risk, and the first ones bring the most.</p><p>${calmer}</p>
    ${[['What brings it down', [...(G.back(S) ? ['Your backstory'] : []), ...(n > 1 && G.cover(S, n) ? ['Whoever you paid to cut it'] : []), ...K.filter(c => c[1] < 0).map(c => c[0])], 'calmer'], ['What drives it up', K.filter(c => c[1] > 0).map(c => c[0]), 'late']].filter(x => x[1].length).map(([t, L, c]) => `<h2>${t}</h2><div class="book">${L.map(x => `<div><span>${esc(x)}</span><b class="${c}">${c === 'late' ? '▲' : '▼'}</b></div>`).join('')}</div>`).join('') || '<p class="s">Your choices will show up here, good and bad.</p>'}${o.bad || o.kill ? `<p class="s">On top of that, every company here carries a ${o.bad}% chance of starting the stage again${o.kill ? ` and a ${o.kill}% chance of losing the drug` : ''}. No choice changes that.</p>` : ''}`);
}
const FICON = { poach: 'people', call: 'phone', open: 'home', dry: 'coin', moved: 'home', badge: 'trophy', clear: 'trophy', memo: 'letter', mishap: 'phone', pitch: 'coin', round: 'coin', report: 'glass', hire: 'people', left: 'people', fired: 'people', network: 'badge', post: 'horn', medium: 'cloud', bad: 'cloud', kill: 'pill', bite: 'folder', windfall: 'star', find: 'star', ending: 'star', clean: 'folder', drug: 'flask', named: 'badge', bought: 'coin', grant: 'papers', sent: 'coin', listed: 'bell', gift: 'letter', board: 'people' };
const ficon = f => f.kind === 'job' ? stepIcon(...f.key.split('.').map((x, i) => +x - i)) : f.kind === 'badge' ? G.event['achievement.' + f.key]?.icon || 'trophy' : FICON[f.kind];
const feedItem = (f, cls = '') => { const c = Say.card(S, f); return `<button class="item ${f.seen || cls ? '' : 'new'}" data-act="story" data-id="${f.id}"><span class="face prop k-${f.kind}" style="--z:50px">${ico(ficon(f), 36)}</span><span><small>${c.kind} · Year ${Math.floor(f.month / 12) + 1}</small><b>${esc(c.title)}</b><small>${esc(c.copy)}</small></span></button>`; };
let feedN = 40;
function feedPage(keep) { show('feed', 'Notifications', `${unread() > 1 ? btn('allseen', 'Mark all as read') : ''}<div class="stack">${S.feed.slice(0, feedN).map(f => feedItem(f)).join('')}</div>${S.feed.length > feedN ? btn('morefeed', 'Older ones') : ''}`, { keep }); }
const SHELF = [...EVENTS.filter(e => e.kind === 'achievement').map(e => [e.id.slice(12), e]), ...['paper', 'zombie'].map(k => [k, G.event['ending.' + k]])];
// Who owns the company. It is there once an investor has said yes. Companies from before the cap table have none.
const owns = () => !!S?.cap && Object.keys(S.cap.inv).length > 0;
function captable() {
  if (!owns()) return ''; const own = G.stake(S), team = S.cap.team.length * B.equity.employee, L = Object.entries(S.cap.inv).map(([id, [k, x]]) => [C.investors.find(v => v.id === id), k, x]).sort((a, b) => b[2] - a[2]), inv = 100 - own - team, row = (pic, name, sub, x) => `<div>${pic}<span><b>${name}</b><small>${sub}</small></span><b class="n">${x}%</b></div>`;
  return `<h2 id="cap">Who owns the company</h2><p class="big1">You own ${own}%</p><div class="eq" role="img" aria-label="You ${own}%, team ${team}%, investors ${inv}%"><i class="y" style="width:${own}%"></i><i class="e" style="width:${team}%"></i><i class="v" style="width:${inv}%"></i><u></u></div><div class="leg"><span><i class="y"></i>You ${own}%</span>${team ? `<span><i class="e"></i>Team ${team}%</span>` : ''}<span><i class="v"></i>Investors ${inv}%</span></div>
    <p><b>Below ${B.equity.control}% you lose control.</b> Then the board can fire you if hype gets low or risk gets high.</p>
    <div class="cap">${row(face(-1, 40), 'You', 'Founder', own)}${team ? row(face(G.member(S.cap.team[0]).face, 40), many(S.cap.team.length, 'employee'), `${B.equity.employee}% each, for the first ${B.equity.employees}`, team) : ''}${L.map(([v, k, x]) => row(face(v.face, 40), v.name, v.market ? 'Shares anybody can buy' : k > 1 ? `Invested ${k} times` : 'Invested once', x)).join('')}</div>`;
}
function profile() {
  const got = SHELF.filter(([k]) => S.badges[k] && !S.badges[k].lost).length;
  show('profile', esc(S.name), `<p class="s">${B.start.city[S.pick[1]][0]} · ${B.start.asset[S.pick[2]][0]} · founded ${new Date(S.born).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}</p>
    ${office.account()}
    ${captable()}
    <h2 id="won">Achievements <small>${got} of ${SHELF.length}</small></h2><div class="shelf">${SHELF.map(([k, e]) => { const b = S.badges[k], f = S.feed.find(x => x.kind === 'badge' && x.key === k); return `<button class="${b?.lost ? 'lost' : ''}" ${b && f ? `data-act="story" data-id="${f.id}"` : 'disabled'} aria-label="${b ? fill(e.title) : 'Not earned yet'}" title="${b ? fill(e.title) : 'Not earned yet'}">${ico(b ? e.icon || 'star' : 'lock', 40)}</button>`; }).join('')}</div>
    ${Net.local ? '<p class="s">This company is saved in this browser only.</p>' : `${btn('standings', 'Fastest approvals')}${btn('move', 'Move to another device')}<a class="btn" href="/v1/me/export" download="biovibe.json">Download my data</a>`}${btn('restart', S.end ? 'Start another company' : 'Close this company and start again')}${Net.local ? '' : btn('forget', 'Delete everything about me')}`);
}
// Notifications. Four switches, all on. The browser is asked only after a tap, and never before the company exists.
const NOTES = [['rate', 'When the money runs low while I am away'], ['job', 'When a job is done'], ['event', 'When something happens'], ['offer', 'When money or an investor calls']];
const Note = {
  can: () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && !Net.local && !!Net.company,
  kinds: () => ({ rate: true, job: true, event: true, offer: true, ...opts.note }),
  state() { return !Note.can() || opts.nopush ? 'none' : Notification.permission === 'denied' ? 'blocked' : Notification.permission === 'granted' && opts.push ? 'on' : 'off'; },
  async sub() { const key = (await Net.api('GET', '/v1/push')).key; try { return await Note.reg(key); } catch (e) { opts.nopush = 1; save(); throw e; } }, // some browsers offer it and then can't: they are asked once
  async reg(key) { const reg = await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; return await reg.pushManager.getSubscription() || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }); },
  async tell() { const s = await Note.sub(); await Net.api('POST', '/v1/push', { sub: s.toJSON(), kinds: Note.kinds() }); },
  async on(where) { log('push', { step: 'asked', where }); try { const p = await Notification.requestPermission(); if (p !== 'granted') { log('push', { step: p, where }); return false; } await Note.tell(); opts.push = 1; save(); log('push', { step: 'on', where }); return true; } catch (e) { log('push', { step: 'failed', where, why: String(e.message).slice(0, 80) }); return false; } },
  sync() { if (Note.state() === 'on') Note.tell().catch(() => {}); },
  // Salaries run while nobody plays, so whoever hires can leave an address for a warning.
  dry: () => office.told() && Net.me.news ? '<p class="s">After a day away we email you how long the money lasts.</p>' : office.callable() ? btn('mailme', 'Email me how long the money lasts', '', 'data-from="dry"') : '',
  // A guest can leave an address, which also works inside other apps. Who has an account is written to already.
  ask: j => j.due - now() > 6e4 && office.told() ? '<p class="s">We email you if the result has waited 30 minutes for you.</p>' : j.due - now() > 6e4 && office.callable() ? opts.noteNo ? '' : `<div class="askn">${btn('mailme', 'Email me when it is done', 'small')}<button class="link" data-act="notno">No thanks</button></div>` : Note.state() === 'off' && !opts.noteNo && j.due - now() > 12e4 ? `<div class="askn">${btn('notify', 'Tell me when it is done', 'small', 'data-from="job"')}<button class="link" data-act="notno">No thanks</button></div>` : '',
  page() { const st = Note.state(), k = Note.kinds(); return `<h2>Notifications</h2><p class="s">${{ on: 'On for this phone. You hear from us when something has waited 30 minutes for you.', off: 'Off on this phone. Turn them on and you hear from us when something has waited 30 minutes for you.', blocked: 'Blocked in this browser. Allow notifications for this site in the browser’s settings.', none: Net.local || !Net.company ? 'They work once your company is saved online.' : 'This browser cannot do them. On an iPhone, add BioVibe to the home screen first.' }[st]}</p>${Net.me?.ways?.some(w => w.way === 'email') ? `<label class="check">${Net.me.mail && !Net.me.news ? 'Email me when a job is done' : 'Email me when a job is done, and up to four times about my company while I am away'} <input type="checkbox" id="o_mail" ${office.told() ? 'checked' : ''}></label>` : ''}${NOTES.map(([id, t]) => `<label class="check">${t} <input type="checkbox" id="o_n_${id}" ${k[id] ? 'checked' : ''}></label>`).join('')}${st === 'off' ? btn('notify', 'Turn on notifications', '', 'data-from="settings"') : ''}`; },
};
function settings() {
  show('settings', 'Settings', `<h2>Light or dark</h2><div class="lookpick">${lookPicker()}</div>
    <label class="check">Sound <input type="checkbox" id="o_sound" ${opts.sound ? 'checked' : ''}></label><label class="check">Less motion <input type="checkbox" id="o_calm" ${opts.calm ? 'checked' : ''}></label>${Net.local || !S ? '' : `<label class="check">Show my company in the competition landscape <input type="checkbox" id="o_scape" ${shows.in ? 'checked' : ''}></label>`}${Note.page()}${office.thrift()}
    ${Net.flags.tools || Net.local && /[?&]tools/.test(location.search) ? `<h2>Playtest tools</h2><p class="s">A company that uses them is left out of the rankings.</p>${btn('tool', 'Finish the running job now', '', `data-k="finish" ${jobs().length ? '' : 'disabled'}`)}${btn('tool', 'Cause trouble in the running job', '', `data-k="trouble" ${jobs().length ? '' : 'disabled'}`)}${btn('tool', 'Add 20 hype', '', 'data-k="hype"')}${btn('tool', 'Add money', '', 'data-k="cash"')}` : ''}
    ${btn('terms', 'Terms and privacy')}`);
}
function terms() { show('terms', 'Terms and privacy', `<p>We record your moves to save your company, and how you play to improve the game. That is part of playing. Names, addresses and posts are not in those records.</p>
  <a class="btn" href="/terms">Terms of Service</a><a class="btn" href="/privacy">Privacy Policy</a>
  <p>Questions? <a href="mailto:contact@biovibe.fun">contact@biovibe.fun</a></p>`, { foot: btn('close', 'Back', 'go') }); }
// The terms this browser has agreed to. Companies from before a change see the page below once, and nothing is recorded until they agree.
const TERMS = '2026-12-25c', TKEY = 'biovibe.terms', agreed = () => { try { localStorage.setItem(TKEY, TERMS); } catch {} }, outdated = () => { try { return !Net.local && localStorage.getItem(TKEY) !== TERMS; } catch { return false; } };
function renew() { const last = (() => { try { return ['2026-12-25a', '2026-12-25b'].includes(localStorage.getItem(TKEY)); } catch { return false; } })(); show('renew', 'The terms changed', `<p class="lead">You can now see who else works on your disease. They can see you too.</p><p>The competition landscape mixes players and companies run by the game. Once stage 1 is done, other players see your company’s name, your drug and how far it is. That includes a company name you typed. A founder’s name you typed stays hidden unless you show it.</p><label class="check">Show my company to other players <input type="checkbox" id="o_scape" ${shows.in ? 'checked' : ''}></label><p class="s">You can change this at any time, in the landscape and in settings.</p>${last ? '' : `<p>We record how you play, and playing without that is not possible.</p><p>That means what you open, choose and skip, how long you take, and which link brought you here. Your name, your company’s name and your address are not in those records.</p><p>Our pages also load a script from X, so we can see which of our ads bring players. X learns that you visited and that you founded a company.</p><p>Game cash is a fictional token with no value outside the game. Purchases are final and cannot be refunded.</p>`}<p class="legal">Read the <a href="/terms">Terms</a> and the <a href="/privacy">Privacy Policy</a>.</p>${btn('forget', 'No. Delete everything about me')}`, { foot: btn('agree', 'Agree and play', 'go') }); }
function finale(n, keep) {
  const x = st(n); if (!x) return; const CH = x.choices, good = CH.filter(c => c.ok).length, f = S.feed.find(q => q.key === 'stage_' + n), a = active().filter(m => m !== n), c_ = f && Say.card(S, f), next_ = a.length > 1 ? 'Two stages at once' : a[0] ? `${stName(a[0])} is next` : 'What now';
  const rate = (k, q, v) => `<div class="field"><b>${q}</b><div class="rate" role="group" aria-label="${q}">${v.map(y => `<button data-act="rate" data-k="${k}" data-v="${y}" aria-pressed="${fb[k] === y}">${y}</button>`).join('')}</div></div>`;
  show('finale', next_, `${c_ ? `<h2 class="won">${esc(c_.title)}</h2><p>${esc(c_.copy)}</p>` : ''}<div class="facts three"><div><b>${good}/${CH.length}</b><small>supported by evidence</small></div><div><b>${usd(S.cash)}</b><small>left</small></div><div><b>${a[0] ? risk(a[0]) : 0}%</b><small>risk ahead</small></div></div>
    <ol class="steps">${CH.map((c, i) => { const nm = k => esc(optOf(n, i, k)[1]); return `<li class="${c.ok ? 'ok' : 'bad'}"><i>${c.ok ? '✓' : c.closet ? '?' : '!'}</i><span><b>${nm(c.choice)}</b><small>${c.closet ? 'In the closet' : c.ok ? 'The evidence supports it' : `Better: ${nm(G.best(S, n, i))}`} · <b class="hot">${sign(c.h)} hype</b>${c.r ? `, <b class="late">${sign(c.r)} risk</b>` : ''}</small></span></li>`; }).join('')}</ol>
    ${a[0] ? `<p class="blurb">${a.length > 1 ? 'The safety studies and the factory run side by side now. Both have to finish before you can ask for a trial.' : `You enter ${stName(a[0])} with ${risk(a[0])}% risk. A good team brings that down.`} ${good === CH.length ? 'You did your homework.' : 'Some of that has your signature on it.'}</p>` : ''}
    ${f ? btn('share', n === 1 ? 'Share the front page' : 'Share it', '', `data-id="${f.id}"`) : ''}
    ${n > 1 ? '' : `<h2>Three questions before stage 2</h2>${fb.sent ? '<p>Thank you. We read everything, including the pauses.</p>' : `${rate('laugh', 'Did it make you laugh?', ['No', 'A little', 'Yes'])}${rate('send', 'Would you send a card to someone?', ['No', 'Maybe', 'Yes'])}${rate('more', 'Will you go on?', ['No', 'Maybe', 'Now'])}
    <div class="field"><label for="fbtext">What should change?</label><textarea id="fbtext" maxlength="600">${esc(fb.text || '')}</textarea></div>${btn('feedback', 'Send', '', fb.laugh && fb.send && fb.more ? '' : 'disabled')}`}`}`, { keep, art: `${Stage.scene(c_ ? c_.scene : 'trophy', c_ ? gag(f) : { who: S.face })}<span class="ribbon t-gold">${ico('trophy', 34)}<b>Stage cleared!</b></span>${f?.h ? `<span class="chips stick">${chip(f.h, 'hype')}</span>` : ''}`, foot: btn('close', a.length ? 'Go on' : 'Back', 'go') });
}
function ending() {
  const e = S.end; if (!e) return; const f = S.feed.find(x => x.kind === 'ending' && x.key !== 'sold'), c = f && Say.card(S, f), ok = e.kind === 'approved', took = e.at - S.born, D = [...S.old, { no: S.drug.no, end: e.kind, stage: Math.max(...Object.keys(S.st).map(Number), S.limbo?.stage || 1), tgt: S.drug.tgt, ind: S.drug.ind }];
  const nm = o => { const v = Say.view(S, o.no), t = G.target(v), d = G.disease(v); return t ? `${t.n}${d ? ` for ${d.s}` : ''}` : G.asset(S).tech; }, how = o => o.end === 'approved' ? 'approved' : o.end === 'sold' ? `sold in ${stName(o.stage)}` : o.end === 'theranope' ? 'part of the investigation' : o.end === 'fired' ? `the board keeps it` : o.end === 'folded' ? `stopped in ${stName(o.stage)}` : `ended in ${stName(o.stage)}`;
  show('ending', c ? c.title : 'The end', `<p>${c ? esc(c.copy) : ''}</p><div class="facts three"><div><b>${e.years}</b><small>${e.years === 1 ? 'year' : 'years'} in the game</small></div><div><b>${took > 864e5 ? (took / 864e5).toFixed(1) + ' d' : span(took)}</b><small>of your life</small></div><div><b>${S.cuts}</b><small>${S.cuts === 1 ? 'shortcut' : 'shortcuts'}</small></div></div>
    <ol class="steps">${D.filter((o, i, a) => a.findIndex(x => x.no === o.no) === i).map(o => `<li class="${o.end === 'approved' ? 'ok' : 'bad'}"><i>${o.no}</i><span><b>${G.drugName(S, o.no)}</b><small>${esc(nm(o))}, ${how(o)}</small></span></li>`).join('')}</ol>
    ${f ? btn('share', 'Share it', '', `data-id="${f.id}"`) : ''}${ok && !Net.local ? btn('standings', 'Put it on the board') : ''}<p class="real"><b>In real life</b> ${c ? esc(c.fact) : ''}</p>`, { art: Stage.scene(c ? c.scene : 'grave:' + S.name, { who: S.face }), foot: btn('restart', e.kind === 'fired' ? `Start over with ${usd(e.cash)}` : 'Start another company', 'go', 'data-sure="1"') });
}
let board = null, boardK = null;
// The competition landscape: who works on the same disease. The server puts the list together, `scape` is the last one it sent.
let scape = null, shows = { in: true, founder: null };
const scapeKey = () => `${Net.company} ${S.drug.no} ${S.drug.ind} ${active().join()} ${active().map(n => st(n).i).join()}`, hasScape = () => !Net.local && !!S && S.drug.ind !== null;
async function scout() { if (!hasScape()) return null; const k = scapeKey(); await Net.flush(); const d = await Net.api('GET', '/v1/landscape'); scape = { ...d, k, at: Date.now() }; shows = { in: d.in !== false, founder: d.founder ?? null }; return d.none ? null : d; }
const scapeLine = () => {
  if (!hasScape() || S.limbo) return ''; const fresh = scape?.k === scapeKey() && Date.now() - scape.at < 6e4; if (!fresh && !scout.busy) { scout.busy = 1; scout().catch(() => {}).then(() => { setTimeout(() => { scout.busy = 0; }, 4000); if (tab === 'roadmap' && pg.hidden) render(); }); }
  const d = scape?.rows && scape.disease === G.disease(S).s ? scape : null; return `<button class="item scapeline" data-act="landscape"><span class="minis" aria-hidden="true"><i></i><i></i><i></i></span><span><b>Competition landscape</b><small>${d?.rank ? `You are ${d.rank} of ${d.total} in ${esc(d.disease)}` : `Who else works on ${esc(G.disease(S).s)}`}</small></span><i class="chev"></i></button>`;
};
// The columns of the chart in percent: preclinical holds stages 1 to 6, then one for each phase and the approval
const COLS = [['Preclinical', 40], ['Phase I', 18], ['Phase II', 18], ['Phase III', 18], ['✓', 6]], barTo = r => r.tag === 'Approved' ? 100 : Math.max(3, r.stage < 7 ? 40 * (r.stage - 1 + r.part) / 6 : r.stage < 10 ? 40 + 18 * (r.stage - 7 + r.part) : 94 + 5 * r.part);
const program = r => { if (r.more) return `<li class="more">and ${r.more} more</li>`; const e = barTo(r); return `<li class="${r.mine ? 'you' : ''} ${r.tag === 'Discontinued' ? 'gone' : ''}"><div class="who"><b>${esc(r.name)}</b><small>${[r.tag, r.mine ? 'You' : esc(r.founder || '')].filter(Boolean).join(' · ')}</small></div><div class="pipe"><p>${COLS.map(c => `<i style="width:${c[1]}%"></i>`).join('')}</p><u style="width:${e.toFixed(1)}%"></u><span ${e > 45 ? 'class="in" data-on="95,207,138"' : ''} style="${e > 45 ? 'left:9px' : `left:calc(${e.toFixed(1)}% + 5px)`}">${esc(r.drug)}</span></div></li>`; };
function landscape(first, keep) {
  const d = scape?.rows ? scape : null, back = first && S.jobs[1] ? 'scaperun' : 'close'; if (!keep) landscape.seen = 0; if (!d) return show('landscape', 'The competition', '<p>Counting the others…</p>', { back });
  const hid = !d.in ? 'Other players do not see you. ' : d.name !== 'fine' ? 'Other players see “A company in stealth mode” instead of your name. ' : d.early ? 'Other players see you once stage 1 is done. ' : '';
  show('landscape', esc(d.title.replace(/ \(.*\)$/, '')), `<p class="s">Competition landscape.${d.rank ? ` You are ${d.rank} of ${d.total}.` : ''}</p>
    <div class="chart"><div class="heads">${COLS.map(c => `<span style="width:${c[1]}%">${c[0]}</span>`).join('')}</div><ol>${d.rows.map(program).join('')}</ol></div>
    <p class="s">The landscape mixes players and companies run by the game.</p><p class="s">${hid}<button class="link" data-act="scapein">${d.in ? 'Leave the landscape' : 'Show my company again'}</button></p>
    ${d.in && d.founder !== null ? `<p class="s">${d.founder ? 'Your founder’s name is shown.' : 'You typed your founder’s name, so it stays hidden.'} <button class="link" data-act="scapeme">${d.founder ? 'Hide it' : 'Show it'}</button></p>` : ''}`, { keep, back, foot: btn(back, 'Back to work', 'go') }); if (!keep || !landscape.seen) { landscape.seen = 1; $('.chart .you')?.scrollIntoView({ block: 'nearest' }); }
}
const openScape = async first => { landscape(first); try { await Net.api('POST', '/v1/landscape', { told: true }); await scout(); } catch (e) { if (view === 'landscape' && !scape?.rows) show('landscape', 'The competition', '<p>The list is not reachable right now. The others can’t see it either.</p>'); return; } if (view === 'landscape') landscape(first, true); };
const setScape = async o => { log(o.in === undefined ? 'landscape_founder' : o.in ? 'landscape_joined' : 'landscape_left', o); await Net.api('POST', '/v1/landscape', { told: true, ...o }); shows = { ...shows, ...o }; if (scape) scape.at = 0; };
async function standings() {
  if (S?.paidUsed && boardK === null) boardK = 'open'; show('standings', 'Fastest approvals', '<p>Counting…</p>'); try { board = await Net.api('GET', '/v1/standings'); } catch (e) { board = null; } if (view !== 'standings') return; if (!board) return show('standings', 'Fastest approvals', '<p>The board is not reachable right now. Your time is safe on the server.</p>');
  const K = boardK || 'bootstrapped', B_ = board[K], own = S?.paidUsed ? 'open' : 'bootstrapped', can = S?.end?.kind === 'approved' && !S.tool, mine = B_.mine, t = ms => ms >= 864e5 ? `${Math.floor(ms / 864e5)} d ${Math.floor(ms % 864e5 / 36e5)} h` : span(ms);
  show('standings', 'Fastest approvals', `<p>Time from founding to approval, nights and setbacks included. The server measures it.</p>
    <div class="rate two"><button data-act="boardk" data-k="bootstrapped" aria-pressed="${K === 'bootstrapped'}">Bootstrapped</button><button data-act="boardk" data-k="open" aria-pressed="${K === 'open'}">Open</button></div><p class="s">${K === 'open' ? 'Everybody, including those with rich in-laws.' : 'Companies that never spent a bought dollar.'}</p>
    ${can && !mine && (K === own || K === 'open') ? `<section class="task"><h2>Your time: ${t(S.end.ms)}</h2><p>Pick a public name. It does not have to be the company’s.</p><input id="alias" type="text" maxlength="24" autocomplete="off" aria-label="Public name" value="${esc(S.name.slice(0, 24))}">${btn('publish', 'Put it on the board', 'go')}<p class="err" id="aerr" role="alert"></p></section>` : ''}
    ${mine ? `<div class="item sel">${face(mine.face, 46)}<span><b>${esc(mine.alias)}</b><small>You, number ${mine.rank}</small></span><b>${t(mine.ms)}</b></div>${btn('unpublish', 'Take me off the board')}` : ''}
    <ol class="ranks">${B_.top.map((x, i) => `<li><i>${i + 1}</i>${Stage.face(x.face, 40)}<span><b>${esc(x.alias)}</b><small>${x.drugs === 1 ? 'First drug' : `Drug ${x.drugs}`} · ${B.start.asset[x.tech]?.[0] || ''}</small></span><b>${t(x.ms)}</b></li>`).join('')}</ol>${B_.top.length ? '' : '<p class="blurb">Nobody has been approved yet. The first place has never been this cheap.</p>'}`, { art: Stage.scene('race:pill~truck~Approved', { who: S?.face || 0 }) });
}
async function move() { show('move', 'Move to another device', '<p>Getting a code…</p>'); try { const d = await Net.api('POST', '/v1/handoff', {}); if (view !== 'move') return; show('move', 'Move to another device', `<p>Open the game on the other device, tap <b>I have a code</b> and type this. It works once, for ten minutes.</p><b class="figure code">${d.code}</b><p class="s">Both devices then play the same company. Whoever has the code has the company, so do not post it.</p>`, { art: Stage.scene('bus:Moving day', { who: S.face }) }); } catch (e) { show('move', 'Move to another device', `<p>${esc(e.message)}</p>`); } }
function claim(err = '') { show('claim', 'I have a code', `<p>Type the code from your other device.</p><input id="hand" type="text" inputmode="text" maxlength="9" autocomplete="one-time-code" autocapitalize="characters" aria-label="Code"><p class="err" role="alert">${esc(err)}</p>`, { foot: btn('claimgo', 'Bring my company here', 'go') }); }
function away(out, ms) {
  const main = out.filter(f => ['job', 'mishap', 'badge', 'clear', 'ending', 'grant'].includes(f.kind)), L = (main.length ? main : out).slice(0, 6), n = active().find(m => st(m).ready), d = active().find(m => !S.jobs[m] && !st(m).ready); log('return_summary', { away: Math.round(ms / 1000), events: out.length });
  show('away', 'While you were away', `<p>${ms > 36e5 * 20 ? 'The company went on without you. It does that.' : 'Things finished. Some of them well.'}</p><div class="stack">${L.map(f => feedItem(f)).join('')}</div>${out.length > L.length ? `<p class="s">${out.length - L.length} more in the notifications.</p>` : ''}`, { art: Stage.scene('away', { who: S.face, crew: G.staff(S).map(k => G.member(k).face) }), foot: n ? btn('envelope', 'Open the result', 'go', `data-n="${n}"`) : d ? btn('decide', `Go on with step ${stepOf(d).id}`, 'go', `data-n="${d}"`) : btn('close', 'Back to work', 'go') });
}

/* ---------- pop-up cards: events, achievements, updates ---------- */
const LOOK = { poach: '#ffd08a', call: '#8fd3ff', open: '#8fd3ff', dry: '#ff9a85', moved: '#ffd08a', badge: '#ffcf47', clear: '#ffcf47', job: '#8fe3d0', memo: '#c9b6ff', mishap: '#ff9a85', medium: '#ff9a85', bad: '#ff7d6b', kill: '#93a4ba', bite: '#b3a0e8', windfall: '#a8e58f', find: '#ffcf47', ending: '#ffcf47', pitch: '#a8e58f', round: '#a8e58f', report: '#8fd3ff', hire: '#ffd08a', left: '#ffd08a', fired: '#ffd08a', network: '#ffb8d2', post: '#c9b6ff', clean: '#a8e58f', drug: '#8fe3d0', named: '#8fe3d0', bought: '#a8e58f', grant: '#a8e58f', sent: '#a8e58f', listed: '#a8e58f', gift: '#a8e58f', board: '#ff9a85' };
// The tag on a card says what kind of news it is, in one look
const TAG = { poach: 'Offer!', call: 'Voicemail', badge: 'Achievement!', clear: 'Stage cleared!', job: 'Task completed', medium: 'Setback', bad: 'Bad setback', bite: 'Caught!', mishap: 'Delay!', windfall: 'Good news!', find: 'Lucky find!', bought: 'Money arrived', grant: 'Money arrived', listed: 'Going public', board: 'Board meeting' };
const TONE = { poach: 'bad', call: 'good', dry: 'bad', moved: 'good', badge: 'gold', clear: 'gold', ending: 'gold', job: 'good', windfall: 'good', find: 'gold', round: 'good', pitch: 'good', clean: 'good', bought: 'good', grant: 'good', sent: 'good', listed: 'good', gift: 'good', hire: 'good', medium: 'bad', bad: 'bad', bite: 'bad', mishap: 'bad', kill: 'dark', left: 'dark', fired: 'dark', open: 'info', memo: 'info', report: 'info', network: 'info', post: 'info', drug: 'info', named: 'info', board: 'bad' };
let whacks = 0;
const gag = f => ({ ...Say.gag(S, f), ...(f.kind === 'mishap' && !f.fixed ? { hit: whacks } : {}) }), seen = f => { if (!f.seen) quiet('seen', { ids: [f.id] }); };
const jobFix = id => jobs().find(j => j.fix === id);
function full(f, fresh, more = []) {
  won = null; seen(f); f = S.feed.find(x => x.id === f.id) || f; more = more.map(live).filter(x => !x.seen).slice(0, 2); more.forEach(seen); const c = Say.card(S, f), trouble = f.kind === 'mishap' && !f.fixed && jobFix(f.id), job = f.kind === 'job';
  const chips = [f.cash ? f.cash > 0 ? plus(f.cash) : `<b class="out">${usd(f.cash)}</b>` : '', ...(job ? [] : [chip(f.h, 'hype'), chip(f.r, 'risk')]), f.extra ? `<b class="late">+${span(f.extra)}</b>` : '', f.saved ? `<b class="in">−${span(f.saved)}</b>` : '', f.wild ? `<b class="in">${ico(C.wilds[f.wild].icon, 24)}${C.wilds[f.wild].name}</b>` : ''].join('');
  root.inert = pg.inert = true; card.hidden = false; $('#soon').hidden = true; card.className = `k-${f.kind} ${trouble ? 'trouble' : ''}`; card.style.setProperty('--c', LOOK[f.kind]);
  card.innerHTML = `<div class="pop"><${trouble ? `button data-act="whack" aria-label="${c.fix}"` : 'div'} class="pict">${Stage.scene(c.scene, gag(f))}<span class="ribbon t-${f.key === 'fired' && f.kind === 'ending' ? 'bad' : TONE[f.kind]}">${ico(ficon(f), 34)}<b>${f.kind === 'ending' && f.key === 'fired' ? TAG.board : TAG[f.kind] || c.kind}</b></span>${job ? `<span class="callx">Your call: ${esc(c.call)}</span>` : ''}${chips ? `<span class="chips stick">${chips}</span>` : ''}</${trouble ? 'button' : 'div'}>
    ${more.length ? `<div class="alsos"><div>${more.map(x => `<button class="also" data-act="story" data-id="${x.id}">${ico(ficon(x), 24)}<b>${x.kind === 'badge' ? 'Achievement: ' : 'Also: '}${esc(Say.card(S, x).title)}</b>${chip(x.h, 'hype')}${chip(x.r, 'risk')}</button>`).join('')}</div></div>` : ''}<div class="tell"><h2 id="cardTitle">${esc(c.title)}</h2>${c.quote ? `<p class="quote">“${esc(c.quote)}”</p>` : ''}${job ? `<p class="joke call ${c.good ? 'yes' : 'no'}">${ico(c.good ? 'tick' : 'nope', 30)}<span><b class="vh">${c.good ? 'Good call.' : 'Weak call.'} </b>${esc(c.real)} ${esc(c.copy)}</span></p>` : `<p class="joke">${esc(c.copy)}</p>`}
      ${trouble ? `<div class="whack"><span>${c.fix}</span><div class="bar"><i id="wh" style="width:0"></i></div></div>` : ''}
      ${c.blame ? `<p class="real no">${esc(c.blame)}${f.kind === 'medium' ? ' The last step has to be repeated.' : f.kind === 'bad' ? ' The stage starts again.' : ''}</p>` : ''}${c.fact ? `<p class="real"><b>In real life</b> ${esc(c.fact)}</p>` : ''}
      <div class="row">${f.kind === 'poach' && G.bid(S) === f.key ? btn('bidno', 'Let them go') + btn('bidyes', `Pay ${usd(G.match(S) - S.crew[f.key].wage)} more an hour`, 'go') : f.kind === 'board' && f.key === 'warning' && S.board === f.at ? btn('boardhype', 'Raise hype') + btn('boardrisk', 'Cut risk', 'go') : f.kind === 'call' && !S.end && focus() ? btn('uncard', 'Later') + btn('callback', 'Call back', 'go') : btn('share', 'Share', 'fix', `data-id="${f.id}"`) + btn('uncard', trouble ? 'Live with it' : 'Continue', trouble ? '' : 'go')}</div></div></div>`;
  if (fresh && job && c.good && f.key !== '1.1') won = f; if (fresh) beep(Sound.card(f));
  Stage.flush(); card.querySelector('.row .btn:last-child')?.focus({ preventScroll: true });
}
function uncard() { if (card.classList.contains('k-won')) log('grant_later', { stage: G.foundation(S)?.n }); card.hidden = true; card.innerHTML = ''; pg.inert = false; root.inert = !pg.hidden; rest(REST); if (view === 'run' && queue[0]?.card) { tab = 'hq'; pg.hidden = true; pg.innerHTML = ''; view = null; root.inert = false; render(); } else if (view === 'run') running(runN, true); else if (view === 'feed') feedPage(true); else if (pg.hidden) render(); setTimeout(next, 160); setTimeout(maybeTour, 700); }
// The same news can reach a phone twice: the server's copy of the company is a little older and lives through the last minutes again.
// News is recognized by what it says, not by its number, and never told twice.
const same = f => [S.born, f.kind, f.key, f.no, f.month].join('|'), live = f => S.feed.find(x => x.id === f.id && same(x) === same(f)) || S.feed.find(x => same(x) === same(f)) || f;
const tell = f => { const k = same(f); if (!told.includes(k)) { told.push(k); if (told.length > 80) told.shift(); } };
function untold(out) { const old = out.filter(f => told.includes(same(f))); if (old.length) quiet('seen', { ids: old.map(f => f.id) }); return out.filter(f => !old.includes(f) && !queue.some(q => q.f && same(q.f) === same(f))); }
// One card at a time and at most one for everything that happened together (DESIGN-RULES rule 27). The most important news gets the card, the rest are lines on it.
// Quiet news never opens a card: a short note at the top, or a line on the next result. All of it is in the notifications.
const VISIT = ['poach', 'call'], visit = f => VISIT.includes(f.kind) || f.kind === 'board' && f.key === 'warning', LOUD = ['ending', 'kill', 'dry', 'board', 'poach', 'call', 'bad', 'medium', 'bite', 'mishap', 'moved', 'windfall', 'find', 'grant', 'bought', 'listed', 'open', 'left', 'drug', 'clean', 'pitch', 'network', 'post', 'job'];
let held = [];
function note(f) { const c = Say.card(S, f); tell(f); toast(`${f.kind === 'badge' ? 'Achievement: ' : ''}${c.title}`, f.kind === 'badge' ? '' : f.kind === 'round' ? `${usd(f.total)} raised` : c.kind, f); }
function present(out) {
  if (S) feel(out); const party = out.find(f => ['badge', 'clear'].includes(f.kind) && /^stage_\d+$/.test(f.key)), n = party && +party.key.slice(6), rest_ = out.filter(f => f !== party && !(party && f.kind === 'job'));
  const f = LOUD.map(k => rest_.find(x => x.kind === k && x.key !== 'calm')).find(Boolean), quiet_ = rest_.filter(x => x !== f), memos = quiet_.filter(x => x.kind === 'memo'), lines = quiet_.filter(x => x.kind !== 'memo');
  if (party) { held = []; tell(party); const q = () => { const now_ = live(party); seen(now_); out.filter(x => x.kind === 'job').forEach(x => seen(live(x))); finale(n); beep('fanfare'); }; q.key = party.key; queue.unshift(q); setTimeout(next, 60); } // the party goes first
  if (f) {
    if (f.kind === 'job') queue = queue.filter(q => q.f?.kind !== 'job'); // an older result nobody opened stays in the notifications
    const more = [...lines, ...(f.kind === 'job' ? held.splice(0) : [])], q = () => { whacks = 0; log('card_shown', { card: f.kind, key: f.key, lines: more.length }); tell(f); more.forEach(tell); full(live(f), true, more); }; q.f = f; push(q, true);
  } else lines.forEach(note);
  held = [...held, ...memos].slice(-2);
  if (f?.kind === 'ending' && f.key !== 'sold') push(ending); if (f?.kind === 'kill' || f?.key === 'sold') setTimeout(() => push(() => { draft = null; nextDrug(); }));
}

/* ---------- games ---------- */
const prize = 'Up to 15% faster. Three stars win a wildcard.';
async function testing() {
  const T = G.asset(S).targets, r = await Games.torch({ me: S.face, names: T.map(t => t.n), ratings: T.map(t => t.r), tests: C.tests, prize });
  if (!r) return left_('torch'); after(run('test', { seen: r.seen, stars: r.stars }), 'torch', r.stars); render(); decide(1);
}
async function dating() {
  const r = await Games.dates({ me: S.face, tech: G.asset(S).tech, inds: G.diseases(S), criteria: C.criteria, prize });
  if (!r) return left_('dates'); after(run('test', { seen: r.seen, stars: r.stars }), 'dates', r.stars); render(); decide(1);
}
const back = () => { const r = ret; ret = null; if (r) push(r); }, left_ = g => { log('game_left', { game: g }); if (view === 'run') running(runN, true); else { render(); back(); } setTimeout(next, 100); };
function after(r, game, stars) { log('game', { game, stars, saved: Math.round(r.saved / 1000), wild: r.wild }); if (r.saved) toast(`${span(r.saved)} saved`); else if (r.ahead) toast(`Next step ${Math.round(r.ahead * 100)}% faster`, 'You earned that.'); if (r.wild) toast(`Wildcard: ${C.wilds[r.wild].name}`, 'It is in Action.'); present(r.out); }
// Several games stand in for one step, so every game meets enough players to be compared (docs/v1/ANALYTICS.md, "The game trial").
// The company's own seed decides. Nobody gets the same game twice as long as there is another one for the step.
const TRIAL = { '1.3': ['listen', 'tune'], '1.4': ['claims', 'runner', 'defend'], '1.5': ['pipette', 'noise', 'slides'], '2.1': ['impostor', 'cold'], '2.2': ['plates', 'conveyor'], '2.3': ['lock', 'wires'], '2.4': ['repeat', 'sums'], '2.5': ['balance', 'corridor'], '3.1': ['sliders', 'climb'], '3.2': ['shells', 'monitor'], '3.3': ['runner', 'defend'] };
function gameOf(n, i) {
  const at = `${n}.${i + 1}`, had = new Set(), at_ = {}; for (const [k, L] of Object.entries(TRIAL)) { const free = L.filter(g => !had.has(g)), A = free.length ? free : L, g = A[G.hash(`${S.seed}|trial|${S.drug.no}|${k}`) % A.length]; if (k === at) return g; at_[k] = g; had.add(g); }
  // The later steps have a game each. If the trial has already used it, one that this company has not seen takes its place: first one of the same step of the trial.
  for (let m = 4; m <= 10; m++) for (const [k, own] of G.steps(S, m).map((x, j) => [`${m}.${j + 1}`, x.game])) { let g = own; if (had.has(own)) { const near = Object.values(TRIAL).filter(L => L.includes(own)).flat(), later = new Set([4, 5, 6, 7, 8, 9, 10].flatMap(q => G.steps(S, q).map(x => x.game))); g = [...near, ...Object.values(TRIAL).flat()].find(x => !had.has(x) && (near.includes(x) || !later.has(x))) || own; } had.add(g); if (k === at) return g; }
  return G.steps(S, n)[i].game;
}
async function playJob(n) {
  const j = S.jobs[n], i = j?.i; if (!j || st(n).played[i] !== undefined || Games.busy()) return; const D = G.disease(S), g = gameOf(n, i); log('game_opened', { game: g, job: `${n}.${i + 1}`, left: Math.round((j.due - now()) / 1000) });
  const r = await Games[g](playing(prize, D));
  if (!r) return left_(g); const won = quiet('game', { n, i, stars: r.stars }), over = S.jobs[n]?.i !== i; if (won) after(won, g, r.stars); if (over && !won?.ahead) toast('The work was done before you were'); /* the job can end while the game is open */ if (S.jobs[n]) running(n); else close(); loop(); setTimeout(next, 100);
}
// Every investor has a small game of their own (games3.js). Whoever finished it once in this company goes straight to the question the next time.
// This phone remembers the games. On another phone a game can come back once, which costs nobody anything.
const MET = 'biovibe.met', met = () => { try { const d = JSON.parse(localStorage.getItem(MET)); return d?.seed === S.seed ? d.games : []; } catch (e) { return []; } }, meet = g => { try { localStorage.setItem(MET, JSON.stringify({ seed: S.seed, games: [...new Set([...met(), g])] })); } catch (e) {} };
async function pitch(n, i) {
  const V = C.investors[i], q = G.question(S, n, i), worth = G.seatValue(S, n, i) - (G.round(S, n).seats[i]?.amount || 0), lead = G.isLead(S, n, i), again = met().includes(V.game), v = { name: V.name, face: V.face, line: V.line, end: V.end, real: V.real, again: V.again, ask: fill(q.ask), options: q.options.map(x => fill(x)), right: q.right };
  if (!G.seatOpen(S, n, i) && !(S.wilds.includes('intro') && G.canRetry(S, n, i))) return fund(true); close(); track = n;
  const fresh = S.cap && !G.round(S, n).seats[i]; if (fresh && G.deal(S, n, i)) return offer(n, i); // they have said yes before, and nobody signed
  log('pitch_opened', { who: V.id, lead, worth, score: G.score(S), again });
  const r = await Games[again ? 'again' : V.game]({ me: S.face, inv: v, illness: G.disease(S)?.s, prize: `Worth ${plus(worth)}` });
  if (!r) { log('pitch_left', { who: V.id }); ret = () => { if (!S.end) fund(); }; return left_(again ? 'again' : V.game); } meet(V.game);
  if (fresh) { const d = settle('hear', { n, seat: i, answer: r.answer, hits: r.hits }); if (!d) return; log('pitch_answered', { who: V.id, lead, answer: r.answer, hits: r.hits, ok: d.good, amount: d.cash, part: d.eq, own: d.own, again }); render(); return offer(n, i); }
  const o = settle('pitch', { n, seat: i, answer: r.answer, hits: r.hits }); if (!o) return; log('pitch_answered', { who: V.id, lead: !!o.lead, answer: r.answer, hits: r.hits, ok: o.good, amount: o.amount, again }); render(); present(o.out);
}
// What the investor pays, what they take and what is left. The money comes with the signature. Without one the offer waits until the stage is over.
let deal_ = null;
function offer(n, i) {
  const V = C.investors[i], d = G.deal(S, n, i), yes = d.good || G.isLead(S, n, i), low = d.own < B.equity.control, c = Say.card(S, { kind: 'pitch', key: `${G.roundAt(n)}.${i}`, by: V.id, good: d.good, right: d.right, lead: G.isLead(S, n, i), no: S.drug.no, month: S.month, stage: n }); deal_ = { n, i };
  root.inert = pg.inert = true; card.hidden = false; $('#soon').hidden = true; card.className = 'k-pitch k-deal'; card.style.setProperty('--c', LOOK.pitch); log('offer_shown', { who: V.id, amount: d.cash, part: d.eq, own: d.own });
  card.innerHTML = `<div class="pop"><div class="pict">${Stage.scene(c.scene, { who: S.face, face: V.face, sum: usd(d.cash), hit: 0 })}<span class="ribbon t-good">${ico('coin', 34)}<b>${yes ? 'Offer!' : 'Half an offer'}</b></span></div><div class="tell"><h2 id="cardTitle">${esc(c.title)}</h2><div class="deal"><div><small>You get</small><b class="in">${usd(d.cash)}</b></div><div><small>They get</small><b>${d.eq}%</b></div><div><small>You keep</small><b class="${low ? 'late' : ''}">${d.own}%</b></div></div>${low ? `<p><b>Below ${B.equity.control}% you lose control.</b> Then the board can fire you if hype gets low or risk gets high.</p>` : `<p class="joke">${esc(c.copy)}</p>`}<p class="real"><b>In real life</b> ${esc(c.fact)}</p><div class="row">${btn('nodeal', 'No thanks')}${btn('sign', 'Sign', 'go')}</div></div></div>`;
  beep(yes ? 'coin' : 'no'); Stage.flush(); card.querySelector('.row .btn:last-child')?.focus({ preventScroll: true });
}
// The grant, offered after a good result: once per stage until it is taken, also to somebody with plenty of money. Not after the first decision, where most people leave.
// It is the second page of the good news and never the second card on top of other news (DESIGN-RULES rule 27).
let won = null;
function grantCard1() {
  const g = office.offer(); won = null; if (!g || S.offered?.[g.n] || S.end || queue[0]?.card) return; quiet('offered'); log('grant_shown', { from: 'success', stage: g.n, cash: g.cash, guest: office.guest(), short: g.short });
  const L = B.grant.signup, top = L[L.length - 1], more = g.cash >= top ? '' : g.n === 1 ? ` It is ${usd(L[1])} in stage 2 and ${usd(top)} from stage 3 on.` : ` It is ${usd(top)} from stage 3 on.`;
  root.inert = pg.inert = true; card.hidden = false; $('#soon').hidden = true; card.className = 'k-won k-deal'; card.style.setProperty('--c', LOOK.grant);
  card.innerHTML = `<div class="pop"><div class="pict">${Stage.scene('check', { who: S.face, sum: usd(g.cash) })}<span class="ribbon t-good">${ico('papers', 34)}<b>Congratulations!</b></span></div><div class="tell"><h2 id="cardTitle">Somebody noticed</h2><p>The ${G.GIVER} offers you an <b>equity free grant</b>. They had given up on finding a molecule that works.</p><div class="deal"><div><small>You get</small><b class="in">${usd(g.cash)}</b></div><div><small>They take</small><b>0%</b></div><div><small>Pay back</small><b>$0</b></div></div><p class="s">You can take it only once.${more}</p><div class="row">${btn('uncard', 'Not now')}${btn('foundation', office.guest() ? 'Sign up to receive it' : 'Take the grant', 'go', 'data-from="success"')}</div></div></div>`;
  beep('coin'); Stage.flush(); card.querySelector('.row .btn:last-child')?.focus({ preventScroll: true });
}
function signDeal() {
  if (!deal_) return; const { n, i } = deal_, h = G.round(S, n).heard?.[i]; deal_ = null; const o = settle('pitch', { n, seat: i, answer: 0, hits: 0 }); if (!o) return uncard(); const f = o.out.find(x => x.kind === 'pitch'); log('offer_signed', { who: C.investors[i].id, amount: o.amount, part: f.eq, own: f.own, ok: h?.good });
  tell(f); quiet('seen', { ids: [f.id] }); uncard(); render(); reveal({ h: f.h, r: f.r }, 'Signed'); beep('stamp'); const more = o.out.filter(x => x !== f); if (more.length) setTimeout(() => present(more), 1700);
}
async function study(n, i) {
  const again = view === 'decide', r0 = G.reports(S, n)[i]; track = n; if (!st(n).reports[i] && office.dips(G.ST(n).reports[i][0], () => study(n, i))) return; if (!st(n).reports[i]) { run('buy', { n, i }); log('report_bought', { report: `${n}.${i}` }); } ret = view === 'run' ? () => S.jobs[n] && running(n) : null; close(); render();
  const D = G.disease(S), T = fill('{target}'), c = Say.report(S, n, i), r = n === 1 ? await Games[r0.game]({ me: S.face, target: T, fact: G.fact(S, 'repeated'), claims: C.claims.map(c => [c[0], fill(c[1])]), plan: `${G.asset(S).tech}, aimed at ${T}, for ${D ? D.s : 'a disease you will choose'}.` }) : await Games.report({ me: S.face, name: c.name, c, skin: n + i });
  if (!r) { toast('The report is paid', 'Finish it any time in Research.'); return left_('report'); }
  const o = settle('file', { n, i, ok: !!r.ok }); if (!o) return; log('report_filed', { report: `${n}.${i}`, ok: !!r.ok, stars: r.stars }); render(); present(o.out); if (again && !S.jobs[n]) push(() => decide(n)); else back();
}
// Hiring. From the garage it starts with a stack of CVs. A company with an office gets a list and can make many offers at once.
let hireN = 1, wanted = null;
const toStep = () => draft?.choice && active().includes(draft.n) && !S.jobs[draft.n] ? staff() : null;
async function hiring(from) {
  // A step that waits for people gets the player back, also when they went to hire from another page
  const waits = draft?.choice && active().includes(draft.n) && !S.jobs[draft.n] && (from === 'staff' || from !== 'run' && G.missing(S, draft.n)); hireN = waits ? draft.n : from === 'run' ? runN : focus() || S.limbo?.restart || 1;
  ret = waits ? toStep : from === 'run' ? () => S.jobs[runN] && running(runN) : null; close(); log('hiring_opened', { staff: G.staff(S).length });
  if (G.staff(S).length > 2) { wanted = { ids: G.pool(S).map(m => m.id), on: [], n: 12 }; return offers(); }
  const all = mix(G.pool(S)), fit = all.filter(m => G.fitsStep(...stepAt(hireN), m.id)), real = [...fit.slice(0, 2), ...all.filter(m => m.wage < 1000), ...all].filter((m, i, a) => a.indexOf(m) === i).slice(0, 3);
  const cv = m => ({ id: m.id, name: m.name, type: m.type.split(',')[0], cv: m.cv || m.line, ref: m.ref || C.refs[m.face % C.refs.length], face: m.face, says: m.says || [C.glad[m.face % C.glad.length], C.sad[m.face % C.sad.length]] });
  const r = await Games.swipe({ me: S.face, cvs: mix([...real.map(cv), ...mix(C.duds).slice(0, 5 - real.length)]) });
  if (!r) return left_('swipe'); log('game', { game: 'swipe', stars: r.stars, kept: r.kept.map(k => k.id || 'dud') }); const ids = r.kept.filter(k => k.id).map(k => k.id); wanted = { ids, on: [], n: 12, bad: r.kept.filter(k => !k.id) }; offers();
}
const stepAt = n => [n, Math.min(st(n)?.i || 0, G.ST(n).seconds.length - 1)];
function offers(keep) {
  const at = stepAt(hireN), step = `${at[0]}.${at[1] + 1}`, P = G.pool(S), W = wanted, L = W.ids.map(id => P.find(m => m.id === id)).filter(Boolean).sort((a, b) => G.fitsStep(...at, b.id) - G.fitsStep(...at, a.id) || G.points(...at, b.id) - G.points(...at, a.id)), on = W.on = W.on.filter(id => L.some(m => m.id === id)), burn = on.length ? G.pay(S) + G.sum(on.map(id => G.wage(S, id))) + G.officeFor(G.staff(S).length + on.length).lease + G.upkeep(S) : G.burn(S), now_ = G.office(S), then_ = G.officeFor(G.staff(S).length + on.length), poor = on.length && G.purse(S) < burn, lackN = G.missing(S, at[0]);
  const row = m => { const fit = G.fitsStep(...at, m.id); return `<button class="item hand1 ${on.includes(m.id) ? 'sel' : ''}" data-act="want" data-id="${m.id}" aria-pressed="${on.includes(m.id)}">${face(m.face, 60)}<span><b>${m.name}</b><small>${m.type}</small><em>+${pts(G.points(...at, m.id))}${fit ? `, <b class="in">good at step ${step}</b>` : ''}</em></span><span class="end"><b>${full$(G.wage(S, m.id))}</b><small>an hour</small></span></button>`; };
  const out = (W.bad || []).map(b => `<div class="item later">${Stage.face(b.face, 60)}<span><b>${b.name} is out</b><small>${b.out}</small></span></div>`).join(''), need = lackN ? `<small>Step ${step} needs ${lackN === 1 ? 'one' : lackN} more</small>` : '';
  show('refs', W.bad ? L.length ? 'You called the references' : 'Nobody made it' : 'Hire people', `${out ? `<div class="stack">${out}</div>` : ''}${L.length ? `<div class="lh"><h2>${W.bad ? 'Still interested' : 'Looking for a job'}</h2>${need}</div>${W.bad || !lackN ? '' : btn('want10', lackN === 1 ? 'Pick somebody for me' : `Pick ${lackN} for me`)}<div class="stack">${L.slice(0, W.n).map(row).join('')}</div>${L.length > W.n ? btn('wantmore', `Show ${L.length - W.n} more`) : ''}` : W.bad ? '<p>You shredded everyone who could do the work. It happens to larger companies.</p>' : '<p>Nobody new is looking right now. More people turn up in later stages.</p>'}`,
    { keep, foot: L.length ? `<div class="sumup"><span>Run rate <b class="${on.length ? 'late' : 'out'}">${usd(burn * 24)} a day</b></span><span>Money lasts <b>${lasts(burn)}</b></span></div>${on.length && then_.lease > now_.lease ? `<p class="s mid">With them you need ${OFFICE[then_.id].name === 'Headquarters' ? 'headquarters' : OFFICE[then_.id].name.toLowerCase()}, ${full$(then_.lease)} an hour.</p>` : ''}${owns() && S.cap.team.length < B.equity.employees ? `<p class="s mid">Each of the first ${B.equity.employees} employees gets ${B.equity.employee}% of the company.</p>` : ''}${poor ? '<p class="err">You can’t pay them for the first hour.</p>' : ''}${btn('hire', on.length ? `Offer ${on.length === 1 ? 'the job' : `${on.length} jobs`}` : 'Pick somebody', 'go', !on.length || poor ? 'disabled' : '')}` : btn('close', 'Back') });
}
// Who said yes, and what the others said instead
function answers(yes, no) {
  const item = (id, text, cls) => { const m = G.member(id); return `<div class="item ${cls}">${face(m.face, 60)}<span><b>${m.name} ${cls ? 'said no' : 'is in'}</b><small>${text}</small></span></div>`; };
  show('answers', yes.length ? no.length ? `${yes.length} yes, ${no.length} no` : many(yes.length, 'yes', 'times yes') : 'Not today', `<div class="stack">${no.map(id => item(id, `“${G.member(id).no}”`, 'later')).join('')}${yes.map(id => item(id, G.member(id).joined, '')).join('')}</div>${no.length ? '<p class="s">Whoever said no can be asked again in the next stage. More hype makes a yes more likely.</p>' : ''}${yes.length ? runrate() + Note.dry() : ''}`, { foot: btn('close', ret === toStep ? `Back to step ${stepOf(draft.n).id}` : 'Go on', 'go') });
}
async function network() {
  const n = focus(), s = st(n); if (!s || s.ready) return; const cost = G.ticket(S, n); if (office.dips(cost, network)) return; if (cost > G.purse(S) || cost > G.free(S)) return toast('Not now', 'The steps in this stage need that money.'); if (view) close();
  log('conference_opened'); const key = n === 1 ? `1.${Math.min(5, s.i + 1)}` : n, A = mix(C.asks.filter(a => String(a[0]) === String(key))).slice(0, 3), r = await Games.badges({ me: S.face, asks: A, bystanders: C.bystanders, fill: t => fill(t), prize: 'Find two of three to win an introduction.' });
  if (!r) return left_('badges'); const o = settle('network', { n, score: r.score, last: Math.max(0, C.asks.findIndex(a => a[3] === r.last)) }); if (!o) return; log('game', { game: 'badges', stars: r.score, intro: o.good }); render(); present(o.out);
}
// Free things to do while something runs. A small game stands for it, and now and then it brings a lucky find.
async function aside(n, k) {
  const x = C.side[k]; if (!x || !G.sideOk(S, n, k) || G.sideAt(S, k) > now() || Games.busy()) return; ret = view === 'run' ? () => S.jobs[n] && running(n) : null; close(); const g = x.games[((opts.asides ||= {})[k] = (opts.asides[k] ?? Math.floor(Math.random() * x.games.length)) + 1) % x.games.length], D = G.disease(S); log('aside_opened', { kind: k, game: g });
  const prize = 'Two stars or more, and you may get lucky.', r = g === 'badges' ? await Games.badges({ me: S.face, asks: mix(C.asks.filter(a => String(a[0]) === String(n))).slice(0, 3), bystanders: C.bystanders, fill: t => fill(t), prize }) : await Games[g](playing(prize, D));
  if (!r) return left_(g); const o = settle('side', { n, k, stars: g === 'badges' ? r.score : r.stars }); if (!o) return; log('game', { game: g, stars: r.stars ?? r.score, aside: k, find: o.find }); render(); if (o.h && !o.find) reveal({ h: o.h }, x.name); present(o.out); back(); loop();
}
const playing = (prize, D) => ({ me: S.face, prize, noise: C.noise, need: D?.need, needs: D ? [D.need, ...C.needs] : C.needs, target: G.target(S)?.n || 'your target', illness: D?.s, young: G.young(S), marker: D ? `${D.marker[0].toUpperCase()}${D.marker.slice(1)}`.slice(0, 26) : undefined, name: G.asset(S).drug.replace(/^y/, 'Y'), icon: ['pill', 'pill', 'flask', 'flask', 'flask', 'flask', 'flask'][S.pick[2]] });
const HAVE = ['', ['an idea and a garage', 'a disease and a stack of papers', 'one experiment about to start'], 'a plate that glowed twice', 'one molecule, one backup and a freezer', 'animal studies that are still running', 'a small batch in a large fridge', 'an application in the mail', 'a few healthy volunteers', 'patients in a trial, and no result yet', 'a large trial that nobody may look into', 'a very long file and a deadline'];
async function market() {
  const n = focus(), s = st(n); if (!s || s.ready) return; const cost = G.adCost(S, n); if (office.dips(cost, market)) return; if (cost > G.purse(S) || cost > G.free(S)) return toast('Not now', 'The steps in this stage need that money.'); if (view) close(); log('post_opened'); const d = Say.draft(S, n), r = await Games.legal({ me: S.face, draft: d.map(x => Array.isArray(x) ? x.map(w => fill(w)) : fill(x)), name: S.name, readers: C.readers, bots: C.bots, have: n === 1 ? HAVE[1][C.drafts.indexOf(d)] : HAVE[n] });
  if (!r) return left_('legal'); log('game', { game: 'legal', stars: r.stars, wrong: r.wrong });
  const o = settle('post', { n, words: r.picks, wrong: r.wrong }); if (!o) return; render(); present(o.out);
}

// Marketing after Phase I: the drug gets a name instead of its code. The server knows which names are still free.
let naming_ = null;
function naming(keep) {
  const { list, roll } = naming_, on = list.find(x => x.roll === roll);
  show('naming', 'Name your drug', `<p>${G.drugName(S)} has been in people. It deserves a name that people can say. You choose once, and it stays.</p><div class="stack">${list.map(x => `<button class="opt" data-act="nameit" data-k="${x.roll}" aria-pressed="${roll === x.roll}"><b class="bigname">${x.name}</b></button>`).join('')}</div><p class="real"><b>In real life</b> the company suggests a few names, and a committee of the World Health Organization picks. The ending tells what kind of drug it is.</p>`, { keep, art: Stage.scene(`sign:${G.drugName(S)}~${on ? on.name.split(' ')[0] : 'Your ad here'}`, { who: S.face }), foot: btn('namego', on ? `Call it ${on.name.split(' ')[0]}` : 'Pick one', 'go', on ? '' : 'disabled') });
}
async function openNaming() {
  if (!G.nameless(S)) return; log('naming_opened'); const from = tap; let list = G.nameIdeas(S); if (!Net.local) { try { await Net.flush(); list = (await Net.api('GET', '/v1/drugnames')).names; } catch (e) { return toast('No connection', 'The naming committee can’t be reached. Try again in a moment.'); } } if (!list.length || !G.nameless(S)) return; naming_ = { list, roll: null }; if (from?.view === view) tap = from; naming(); tap = null;
}

/* ---------- sharing ---------- */
let shot = null;
async function sharePage(f, tall = false) {
  const c = Say.card(S, f), text = `${c.title}. ${S.name}, a biotech I run in BioVibe.`; shot = { f, tall, text, c, link: shot?.f?.id === f.id ? shot.link : null, name: `biovibe-${f.kind}-${f.id}.png` };
  show('share', 'Share it', '<div class="shot wait" id="shotBox">Drawing the picture…</div>'); const me = shot;
  try {
    if (Net.local) me.src = (await Cards.draw({ ...c, company: S.name, gag: gag(f) }, tall)).toDataURL('image/png');
    else { if (!me.link) { await Net.flush(); me.link = await Net.api('POST', '/v1/cards', { company: Net.company, feed: f.id }, 20000); } me.src = tall ? me.link.tall : me.link.image; }
  } catch (e) { if (view === 'share' && shot === me) show('share', 'Share it', `<p>The picture is not ready. ${esc(e.message)}</p>${btn('shareagain', 'Try again', 'go')}`); return; }
  if (view !== 'share' || shot !== me) return; const url = me.link?.url || '';
  show('share', 'Share it', `<div id="shotBox"></div><div class="rate two"><button data-act="wide" aria-pressed="${!tall}">For X</button><button data-act="tall" aria-pressed="${tall}">For messages</button></div>
    ${tall ? btn('sendpic', 'Send the picture', 'go') : `<a class="btn go" href="https://x.com/intent/post?text=${encodeURIComponent(text)}${url ? '&url=' + encodeURIComponent(url) : ''}" target="_blank" rel="noopener" data-act="x">Post on X</a>`}
    <a class="btn" href="${esc(me.src)}" download="${me.name}" data-act="savepic">Save the picture</a>${url ? btn('copylink', 'Copy the link') : ''}
    <small id="shareNote" role="status">${url && !tall ? 'X shows the picture under your post by itself. ' : ''}Sharing earns nothing except respect.</small>`);
  const im = new Image(); im.alt = `${c.title}. ${c.copy}`; im.className = 'shot'; im.src = me.src; $('#shotBox').append(im);
}

/* ---------- actions ---------- */
const waiting = [];
function toast(t, c = '', f) { waiting.push([t, c, f]); if (waiting.length > 3) waiting.shift(); pop(); }
function pop() {
  if (!waiting.length || !card.hidden || Games.busy() || $('#toasts').children.length) return; const [t, c, f] = waiting.shift(), d = document.createElement('div'), b = document.createElement('b');
  d.className = 'toast'; b.textContent = t; d.append(b, c); if (f) { d.insertAdjacentHTML('afterbegin', ico(ficon(f), 30)); if (f.h || f.r) d.insertAdjacentHTML('beforeend', `<span class="chips">${chip(f.h, 'hype')}${chip(f.r, 'risk')}</span>`); beep(Sound.card(f)); } $('#toasts').append(d); setTimeout(() => { d.remove(); pop(); }, 2600);
}
// Names nobody has yet. The server sends a few at a time. Without a server the names in content.js do.
let names = [];
const moreNames = () => { if (!Net.local) Net.api('GET', '/v1/names').then(d => { names = [...new Set([...names, ...d.names])]; }, () => {}); };
function fresh_() { if (names.length < 4) moreNames(); return names.length ? names.shift() : mix(C.names.filter(n => n !== F.name))[0]; }
const badName = () => { const n = F.name.trim(); return n.length < 2 ? 'Give it at least two letters.' : G.badName(n) ? 'That name is taken, or should be. Try another.' : ''; };
let founding_ = false;
const office = Office({ run, $, esc, usd, ico, btn, show, close, leave, push, toast, log, beep, save, books, fund, settings, profile, present, refresh, got(f) { tell(f); quiet('seen', { ids: [f.id] }); render(); toast(plus(f.cash).replace(/<[^>]+>/g, ''), 'Equity free, from a foundation.'); beep('coin'); }, get S() { return S; }, get F() { return F; }, get view() { return view; }, get opts() { return opts; }, reset() { try { localStorage.setItem(KEY, JSON.stringify({ opts, F: { ...F, step: 0 }, page: 'land' })); } catch (e) {} KEEP = false; } });
const act = {
  ...office.act,
  start() { agreed(); page = 'found'; F.step = PATH()[0]; log('guest_started', { terms: TERMS, page: counted(), look: lookName() }); Net.sendEvents(); if (pg.hidden) render(); else close(); showLooks(); },
  terms() { log('terms_opened'); terms(); }, async agree(d, b) { const on = $('#o_scape').checked; b.disabled = true; try { await Net.api('POST', '/v1/landscape', { told: true, in: on }); shows.in = on; } catch (e) { b.disabled = false; return toast('Not saved', e.message); } agreed(); Net.quiet = false; if (!on) log('landscape_left', { from: 'terms' }); log('terms_agreed', { version: TERMS }); view = null; close(); welcome(); },
  face(d) { F.face = +d.i; beep(440 + d.i * 50); render(); },
  roll() { F.name = fresh_(); F.typed = 0; log('name_rolled'); beep(520, 620); render(); },
  picked(d) { F[d.k] = +d.i; beep(480 + d.i * 40); log('backstory', { [d.k]: +d.i }); render(); },
  fback() { if (F.step > PATH()[0]) F.step = PATH()[PATH().indexOf(F.step) - 1]; else page = 'land'; render(); },
  fnext() { if (!F.step && F.me.trim() && G.badName(F.me)) { $('#ferr').textContent = 'That name is taken, or should be. Try another.'; return; } if (F.step === 1) { const bad = badName(); if (bad) { $('#ferr').textContent = bad; return; } } F.step = PATH()[PATH().indexOf(F.step) + 1]; log('founding_step', { step: F.step, again: F.again ? 1 : undefined }); render(); },
  async found(d, b) {
    if (founding_) return; founding_ = true; const o = { name: F.name.trim().replace(/\s+/g, ' '), me: F.me.trim().length > 1 ? F.me.trim().replace(/\s+/g, ' ') : '', face: F.face, background: F.background, city: F.city, asset: F.asset, past: F.past || [], again: !!F.again }; b.disabled = true; b.textContent = 'Opening…';
    try { S = Net.local ? G.found(o, now(), Math.random().toString(36).slice(2), o.past, F.again) : await Net.found(o); } catch (e) { founding_ = false; b.disabled = false; b.textContent = 'Open the garage'; $('#ferr').textContent = e.status ? e.message : 'No connection. Check it and try again.'; return; }
    founding_ = false; draft = null; queue = []; tab = 'hq'; shownCash = null; track = 0; fb = {}; log('company_founded', { background: F.background, city: F.city, asset: F.asset, face: F.face, ownName: !!F.typed, again: F.again ? 1 : undefined }); F.again = undefined; render(); if (S.name !== o.name) toast('That name was taken', `You are ${S.name} now.`); present([S.feed.at(-1)]);
  },
  tab(d) { tab = d.k; if (opts.tabs) opts.tabs[tab] = 1; log('tab', { tab }); root.dataset.tab = ''; render(); }, track(d) { track = +d.n; beep(480); if (view === 'research') research(); else if (view === 'risk') riskPage(); else render(); },
  decide(d) { // a result that is still waiting comes before the next decision, never after it
    const n = +d.n || focus(); draft = null; trim(); if (!queue.length) return decide(n); push(() => decide(n)); close(); restUntil = 0; next();
  }, envelope(d) { log('envelope_opened', { stage: +d.n }); envelope(+d.n || focus()); }, open(d, b) { openResult(+d.n, b); },
  choose(d) { draft.choice = d.k; draft.q = d.q === undefined ? undefined : +d.q; log('option', { job: G.steps(S, draft.n)[draft.i].id, option: d.k }); beep(480); choose(true); },
  note(d) { run('note', { n: draft.n, k: d.k }); log('asked', { job: G.steps(S, draft.n)[draft.i].id, option: d.k }); beep('paper'); choose(true); },
  go() { staff(); }, back() { trail = trail.filter(t => t.view !== 'decide' && t.view !== 'staff'); tap = null; choose(); }, // one step back is never a page to come back to
 
  assign(d) { draft.with = draft.with.includes(d.id) ? draft.with.filter(x => x !== d.id) : [...draft.with, d.id]; log('assigned', { who: d.id, on: draft.with.includes(d.id) }); beep(500); staff(true); },
  second() { run('wild', { k: 'second', n: draft.n }); if (draft.choice === st(draft.n).cross.k) draft.choice = null; log('wildcard', { k: 'second' }); choose(true); },
  book() {
    const Q = G.quote(S, draft.n, draft.choice, draft.with); const gear = G.lacks(S, draft.n); if (office.dips(Q.study + Q.fee + (gear ? G.toolPrice(gear) : 0), () => act.book())) return;
    const { n, i, choice, redo } = draft, top = S.feed.length ? S.feed[0].id : 0, j = run('book', { n, choice, with: draft.with }), id = G.steps(S, n)[i].id;
    log('booked', { job: id, option: j.choice, ok: j.ok, h: j.h, r: j.r, with: j.with, staff: G.staff(S).length, points: Math.round(j.power), cost: j.spent, seconds: j.total }); if (gear) { log('equipped', { tool: gear.id, cost: G.toolPrice(gear) }); toast(`${gear.name} delivered`, gear.says[0]); } draft = null; tab = 'hq'; trail = []; tap = null;
    running(n); if (!redo) reveal(j, 'Decision made'); shownCash = null; setTimeout(() => beep(n < 6 ? 'spin' : 'type'), redo ? 0 : 950);
    const news = S.feed.filter(f => f.id > top).reverse(), game = !(n === 1 && i < 2) && st(n).played[i] === undefined; setTimeout(() => { if (game) push(() => playJob(n)); present(news); }, game || news.length ? 1900 : 0);
    // The disease is chosen: once, the player sees who else works on it. Without a connection it simply does not open.
    if (n === 1 && i === 1 && !redo && hasScape() && opts.scape !== Net.company) { const id = Net.company; scout().then(d => { if (d && S && Net.company === id) setTimeout(() => push(() => { opts.scape = id; save(); log('landscape_opened', { from: 'first' }); openScape(true); }), 1900); }, () => {}); }
  },
  run(d) { log('run_opened'); running(+d.n || jobs()[0]?.n); }, playjob() { playJob(runN); },
  pickup(d) { more.ids = more.ids.includes(d.id) ? more.ids.filter(x => x !== d.id) : [...more.ids, d.id]; beep(500); running(runN, true); },
  join(d) { const ids = more.ids, Q = ids.length && G.joinQuote(S, now(), runN, ids); if (!Q) return running(runN, true); if (office.dips(Q.cost, () => act.join(d))) return; const q = run('join', { n: runN, who: ids }); for (const who of ids) log('joined', { who, cost: G.price(S, runN, more.i, who) }); more.ids = []; beep('hello'); toast(ids.length > 1 ? `${ids.length} more are on it` : `${G.bigOne(runN, ids[0]).name} is on it`, 'For this step only.'); running(runN, true); },
  bigone(d) { log('big_opened', { id: d.id }); bigone(+d.n, d.id); }, place(d) { log('place_opened', { place: d.k === 'tool' ? d.id : d.k }); placePage(d.k, d.id); }, pan(d) { panTo(d.k, true); }, scrap(d, b) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Really sell it?'; return; } const o = run('scrap', { id: d.id }); log('tool_sold', { tool: o.id, cash: o.cash }); beep('coin'); close(); render(); toast('Sold', `${usd(o.cash)}. It left without looking back.`); },
  equip(d) { const t = C.instruments.find(t => t.id === d.id), back_ = draft?.choice && t.steps.some(x => +x.split('.')[0] === draft.n); const o = run('equip', { id: d.id }); if (!o) return; log('equipped', { tool: d.id, cost: o.cost }); beep('yes'); render(); toast(`${t.name} delivered`, t.says[0]); trail = trail.filter(t => t.view !== 'place'); if (back_) { tap = null; staff(); } else placePage('tool', d.id); }, person(d) { log('person_opened', { who: d.id }); person(d.id); },
  bidyes() { const o = run('answer', { yes: true }); log('bid', { who: o.who, yes: true }); beep('yes'); uncard(); render(); toast(`${G.member(o.who).name} stays`, `For ${usd(o.wage)} an hour. The desk is a mess again.`); }, bidno() { const o = run('answer', { yes: false }); log('bid', { who: o.who, yes: false }); uncard(); render(); present(o.out); },
  callback() { log('called_back'); uncard(); act.fund({ from: 'call' }); },
  fire(d) { if (!d.sure) return person(d.id, true); const o = run('fire', { who: d.id }); log('fired', { who: d.id }); close(); render(); present(o.out); }, stage(d) { log('stage_opened', { stage: +d.n }); stagePage(+d.n); },
  fund(d) { fundFrom = d?.from || view || tab; log('fund_opened', { from: fundFrom, ...fundNow() }); fund(); }, tofund() { log('ipo_later'); fund(); }, ipo() { log('ipo_opened', { score: G.score(S), cash: G.offer(S)?.cash }); ipoPage(); },
  ipogo() { const c = G.score(S), o = settle('ipo'); if (!o) return; log('ipo_done', { score: c, amount: S.ipo.cash }); beep('yes'); close(); render(); present(o.out); }, gift() { const o = settle('gift'); if (!o) return; log('gift_taken', { amount: o.out[0].cash }); render(); fund(true); toast(C.gift.name, `${usd(o.out[0].cash)} in an envelope with two doves on it.`); },
  locked(d) { const v = C.investors[+d.i], miss = v.level - G.score(S); log('locked_tapped', { who: v.id, level: v.level, score: G.score(S) }); toast(`${v.name} wants an average of ${v.level}`, miss > 0 ? `You have ${num1(G.score(S))}. Two points of hype add one. A finished stage adds five.` : 'Finish the first stage before you ring a bell.'); }, pitch(d) { pitch(+d.n, +d.i); }, research() { research(); }, study(d) { study(+d.n, +d.i); },
  hiring(d) { hiring(d.from); }, want(d) { const W = wanted; W.on = W.on.includes(d.id) ? W.on.filter(x => x !== d.id) : [...W.on, d.id]; beep(500); offers(true); }, wantmore() { wanted.n = 99; offers(true); },
  // Picks as many as the stage still needs, best value first
  want10() { const at = stepAt(hireN), W = wanted; W.on = G.pool(S).sort((a, b) => G.fitsStep(...at, b.id) - G.fitsStep(...at, a.id) || a.wage / a.pts - b.wage / b.pts).slice(0, G.missing(S, at[0])).map(m => m.id); W.ids = [...new Set([...W.on, ...W.ids])]; W.n = 99; log('hire_picked', { k: W.on.length }); beep(520); offers(true); },
  hire() { const o = run('hire', { ids: wanted.on }); log('hired', { yes: o.yes, no: o.no, staff: G.staff(S).length, burn: G.burn(S) }); wanted = null; beep(o.yes.length ? 'hello' : 'no'); const f = o.out.find(x => x.kind === 'hire'); if (f) { quiet('seen', { ids: [f.id] }); feel([f]); } answers(o.yes, o.no); present(o.out.filter(x => x !== f)); }, network() { network(); }, aside(d) { aside(+d.n, d.k); }, market() { market(); },
  wild(d) { if (d.k === 'intro') return act.fund({ from: 'wild' }); if (d.k === 'second') { const n = active().find(m => !S.jobs[m] && !st(m).ready); return n ? decide(n) : toast('Not yet', 'Use it on your next decision.'); } const fx = run('wild', { k: d.k, n: view === 'run' ? runN : jobs()[0]?.n }); log('wildcard', { k: d.k }); beep('bubble'); if (fx) reveal(fx, C.wilds[d.k].name); else toast(C.wilds[d.k].name, 'The job is running faster.'); if (view === 'run') running(runN, true); else render(); },
  intro() { if (draft.intro = !draft.intro) log('intro_opened', { step: G.steps(S, draft.n)[draft.i].id }); choose(true); },
  closet() { log('closet_opened'); closet(); }, clean(d, b) { if (!b.dataset.sure) { b.dataset.sure = 1; b.firstChild.textContent = 'Sure?'; return; } const o = run('clean', { id: d.id }); log('confessed', { key: d.id }); close(); present(o.out); },
  nextdrug() { draft = null; nextDrug(); }, idea2(d) { draft = { idea: d.k }; beep(480); nextDrug(); }, restartdrug() { const o = run('next', { k: draft.idea }); log('next_drug', { option: draft.idea, h: o.h, r: o.r }); draft = null; tab = 'hq'; close(); reveal(o, 'Decision made'); setTimeout(() => present(o.out), 1700); },
  runway() { log('runway'); runway(); }, apply() { run('apply'); log('grant_applied', { stage: S.grant.n }); beep('stamp'); close(); render(); toast('Application sent', 'Somebody will read it. All of it, in theory.'); }, fold(d, b) { if (!b.dataset.sure) { b.dataset.sure = 1; b.querySelector('b').textContent = 'Really? Tap again to close it for good'; return; } const o = run('fold'); log('folded'); close(); present(o.out); },
  naming() { return openNaming(); }, nameit(d) { naming_.roll = +d.k; beep(520); naming(true); }, namego() { const o = run('christen', { roll: naming_.roll }); log('drug_named', { h: o.h }); beep('up'); close(); render(); present(o.out); },
  landscape() { log('landscape_opened', { from: 'roadmap' }); openScape(); }, scaperun() { S.jobs[1] ? running(1) : close(); }, async scapein() { const on = !scape.in; await setScape({ in: on }); await scout().catch(() => {}); toast(on ? 'You are back in it' : 'You have left', on ? '' : 'Other players no longer see your company.'); if (view === 'landscape') landscape(false, true); }, async scapeme() { await setScape({ founder: !scape.founder }); await scout().catch(() => {}); if (view === 'landscape') landscape(false, true); },
  ending() { ending(); }, standings() { log('standings_opened'); standings(); }, move() { log('move_opened'); move(); }, claim() { claim(); },
  async claimgo(d, b) { const code = $('#hand').value.trim(); if (!code) return; b.disabled = true; try { await Net.api('POST', '/v1/handoff/claim', { code }); localStorage.removeItem(KEY); location.reload(); } catch (e) { claim(e.message); } },
  boardk(d) { boardK = d.k; standings(); },
  async publish(d, b) { if (office.guest()) return office.signin('board', '', standings); b.disabled = true; try { await Net.flush(); await Net.api('POST', '/v1/standings', { company: Net.company, alias: $('#alias').value.trim() }); log('published'); standings(); } catch (e) { b.disabled = false; $('#aerr').textContent = e.message; } }, async unpublish() { try { await Net.api('DELETE', '/v1/standings'); } catch (e) { toast('Not possible', e.message); } standings(); },
  async forget(d, b) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Really? Tap again to delete it all'; return; } b.disabled = true; try { await Net.api('DELETE', '/v1/me'); Net.drop(); S = null; page = 'land'; F.step = 0; fb = {}; localStorage.removeItem(KEY); localStorage.removeItem(TKEY); location.reload(); } catch (e) { b.disabled = false; toast('Not possible', e.message); } },
  feed() { log('feed_opened'); feedN = 40; feedPage(); }, morefeed() { feedN += 60; feedPage(true); }, allseen() { run('seen', { all: true }); trim(); feedPage(true); },
  story(d) { const f = S.feed.find(x => x.id === +d.id); if (!f) return; log('card_opened', { card: f.kind, key: f.key }); whacks = 0; full(f); },
  uncard() { const f = won; uncard(); if (f) grantCard1(); }, soon() { restUntil = 0; next(); },
  whack() { whacks++; const id = +card.querySelector('[data-act=share]').dataset.id, f = S.feed.find(x => x.id === id), j = f && jobFix(id); if (!j) return uncard(); beep(whacks >= 8 ? 'yes' : 300 + whacks * 60); $('#wh').style.width = whacks / 8 * 100 + '%'; Stage.set(card.querySelector('.scenec'), Say.card(S, f).scene, gag(f)); const a = card.querySelector('.pict'); a.classList.remove('jolt'); void a.offsetWidth; a.classList.add('jolt'); if (whacks >= 8) { const b = run('fix', { n: j.n }); log('trouble_handled', { saved: Math.round(b / 1000) }); uncard(); toast('Fixed', `${span(b)} saved.`); } },
  share(d) { const f = S.feed.find(x => x.id === +d.id); log('share_opened', { card: f.kind, key: f.key }); if (!card.hidden) { card.hidden = true; card.innerHTML = ''; pg.inert = false; } sharePage(f); },
  shareagain() { sharePage(shot.f, shot.tall); }, wide() { sharePage(shot.f, false); }, tall() { sharePage(shot.f, true); },
  x() { log('share_x', { key: shot.f.key, code: shot.link?.code }); },
  async copylink() { log('share_copy', { key: shot.f.key, code: shot.link?.code }); try { await navigator.clipboard.writeText(shot.link.url); $('#shareNote').textContent = 'Copied. The picture travels with it.'; } catch (e) { $('#shareNote').textContent = shot.link.url; } },
  async sendpic() { log('share_send', { key: shot.f.key, code: shot.link?.code }); try { const b = await (await fetch(shot.src)).blob(), file = new File([b], shot.name, { type: 'image/png' }); if (!navigator.canShare?.({ files: [file] })) throw 0; await navigator.share({ files: [file], text: shot.link ? `${shot.text} ${shot.link.url}` : shot.text }); } catch (e) { if (e?.name !== 'AbortError') $('#shareNote').textContent = 'This browser can’t send pictures. Save it and add it to your message.'; } },
  savepic() { log('share_save', { key: shot.f.key }); },
  owners() { log('owners_opened', { own: G.stake(S) }); profile(); $('#cap')?.scrollIntoView(); }, sign() { signDeal(); }, nodeal() { log('offer_declined', { who: C.investors[deal_.i].id, own: G.stake(S) }); deal_ = null; uncard(); fund(); }, boardhype() { uncard(); act.hype(); }, boardrisk() { uncard(); act.risk(); },
  garage() { log('garage_opened', { jobs: jobs().length }); garage(); }, inside() { log('garage_opened', { jobs: jobs().length, inside: true }); inside(); }, side(d) { track = +d.n; act[d.k](d); }, ledger() { ledger = true; books(true); },
  books() { log('books_opened'); books(); office.ask(); }, hype() { log('hype_opened'); hypePage(); }, risk() { log('risk_opened'); riskPage(); }, settings() { settings(); }, notify(d) { Note.on(d.from).then(() => { if (opts.nopush) toast('This browser can’t do that', office.callable() ? 'We can email you instead.' : ''); d.from === 'settings' ? settings() : running(runN, true); }); }, foundation(d) { const from = d.from, n = G.foundation(S)?.n || active()[0], f = () => { close(); if (from === 'success') return office.claimGrant(() => {}, true); office.claimGrant(() => G.foundation(S) || draft?.n !== n || !['decide', 'staff'].includes(fundFrom) ? fund() : fundFrom === 'staff' ? staff() : decide(n)); }; log('grant_opened', { stage: n, from }); if (from === 'success') { card.classList.remove('k-won'); uncard(); } office.guest() ? office.signin('grant', '', f) : f(); }, mailme(d) { const n = runN; log('mail_asked', { stage: n }); office.signin(d.from === 'dry' ? 'dry' : 'wait', '', () => d.from === 'dry' ? back() : running(n)); }, notno() { opts.noteNo = 1; save(); log('push', { step: 'no', where: 'job' }); running(runN, true); }, profile() { profile(); }, won() { profile(); $('#won').scrollIntoView(); }, looks() { looks.hidden ? openLooks() : closeLooks(); }, theme(d) { setDark(d.k === 'dark'); }, close() { leave(); },
  rate(d) { fb[d.k] = d.v; fb.text = $('#fbtext')?.value; finale(1, true); },
  feedback() { fb.text = $('#fbtext').value.trim(); log('feedback', { laugh: fb.laugh, send: fb.send, more: fb.more, text: fb.text }); fb.sent = true; save(); finale(1, true); },
  restart(d, b) { if (!b.dataset.sure && S && !S.end) { b.dataset.sure = 1; b.textContent = 'Really? Tap again to close it for good'; return; } log('company_closed'); F.again = undefined; if (S?.end?.kind === 'fired') comeback({ cash: S.end.cash, background: S.pick[0], city: S.pick[1], face: S.face, me: S.me }); if (S?.end) F.past = [...(S.past || []), { name: S.name, kind: S.end.kind, years: S.end.years }].slice(-20); Net.sendEvents(); Net.retire(); S = null; draft = null; queue = []; ret = null; fb = {}; page = 'found'; shownCash = null; track = 0; F.step = PATH()[0]; F.name = fresh_(); F.typed = 0; log('new_company'); close(); },
  async tool(d) { try { await ask('tool', { k: d.k, n: focus() }); } catch (e) { return toast('Not possible', e.message); } log('tool', { tool: d.k }); close(); loop(); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  if (!['x', 'savepic'].includes(b.dataset.act)) e.preventDefault();
  const bad = err => { if (!(err instanceof TypeError)) toast('Not possible', err.message); else console.error(err); log('refused', { act: b.dataset.act, why: String(err.message).slice(0, 120) }); };
  if (b.dataset.hint) log('hint_tapped', { to: b.dataset.act });
  tap = { view, again: AGAIN[view]?.(), y: $('.pmain')?.scrollTop || 0 };
  try { const p = act[b.dataset.act](b.dataset, b); p?.catch?.(bad); } catch (err) { bad(err); }
  tap = null;
  save();
});
/* ---------- the back button of the phone or the browser ----------
   It does what ‹ does: it closes what is on top and never leaves the game by surprise. At HQ it says once that the next press leaves. The start page lets everybody go at once.
   How: after a tap the page puts a few entries of its own into the history. Each press uses one up, the next tap fills them up again. Browsers skip entries that were added without a tap. */
function stepBack() { // closes the top layer and says which one it was, or nothing if there is none
  const was = place(); if (looks.classList.contains('demo')) closeLooks(); if (Games.busy()) Games.leave(); else if (!card.hidden) uncard(); else if (!looks.hidden && !looks.classList.contains('demo')) closeLooks(); else if (tour) tourEnd('skipped'); else if (!pg.hidden && backAct !== 'none') act[backAct]({}); else if (pg.hidden && S && tab !== 'hq') act.tab({ k: 'hq' }); else if (pg.hidden && !S && page === 'found') act.fback(); else return ''; save(); return was;
}
const DEPTH = 7; let at = history.state?.bv || 0, jump = 0;
const jumpBy = n => { if (!n) return; clearTimeout(jump); jump = setTimeout(() => { jump = 0; }, 600); history.go(n); };
document.addEventListener('click', () => { if (!S && page === 'land' && pg.hidden) return; try { while (at < DEPTH) history.pushState({ bv: ++at }, ''); } catch (e) {} });
addEventListener('popstate', e => {
  const to = e.state?.bv || 0, back_ = to < at; at = to; if (jump) { clearTimeout(jump); jump = 0; return; } if (!back_) return;
  const was = stepBack(); if (was) return log('back_pressed', { s: was });
  if (!S && page === 'land') return jumpBy(-at - 1); // nothing to lose here
  log('back_pressed', { s: place(), leaving: 1 }); waiting.length = 0; $('#toasts').innerHTML = ''; toast('Press back again to leave', 'Your company is saved.'); jumpBy(-at);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && (Games.busy() || !card.hidden || !pg.hidden)) stepBack(); });
Games.told((name, d) => log(name, d));
Games.asked((game, stay) => log('leave_asked', { game: Games.now || game, stay }));
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'f_name' || t.id === 'f_me') { F[t.id === 'f_me' ? 'me' : 'name'] = t.value; if (t.id === 'f_name') F.typed = 1; Stage.set($('.art .scenec'), 'creator', preview()); $('#ferr').textContent = ''; } else if (t.id === 'fbtext') fb.text = t.value;
  else if (t.id === 'adult') office.adult(t.checked); else if (t.id === 'agree') office.agree(t.checked); else if (t.id === 'o_keep') { run('keep', { on: +t.checked }); log('own_money', { on: t.checked }); }
  else if (t.id === 'o_scape') { const on = t.checked; if (view !== 'renew') setScape({ in: on }).catch(e => { t.checked = !on; toast('Not saved', e.message); }); }
  else if (t.id === 'o_mail') { const on = t.checked; log('mail', { on }); Net.api('POST', '/v1/mail', { on }).then(() => { Net.me.mail = on; if (on) Net.me.news = true; }, e => { t.checked = !on; toast('Not saved', e.message); }); }
  else if (t.id.startsWith('o_n_')) { opts.note = { ...Note.kinds(), [t.id.slice(4)]: t.checked }; log('push', { step: 'kinds', ...opts.note }); Note.sync(); }
  else if (t.id === 'o_sound') opts.sound = t.checked; else if (t.id === 'o_calm') { opts.calm = t.checked; document.body.classList.toggle('calm', t.checked); }
  save();
});
addEventListener('error', e => log('crash', { why: String(e.message).slice(0, 120), s: place() }));
addEventListener('unhandledrejection', e => log('crash', { why: String(e.reason?.message || e.reason).slice(0, 120), s: place() }));

/* ---------- time ---------- */
// What is on the screen right now, for the time records
const place = () => Games.busy() ? 'game:' + (Games.now || '') : !card.hidden ? 'card:' + (/k-(\w+)/.exec(card.className)?.[1] || '') : view || (S ? tab : page === 'found' ? 'found' + F.step : 'land');
function clock() {
  document.body.classList.toggle('saving', Net.slow); if (!S) return; { const c = $('header .stat[data-act=books] b'), v = usd(S.cash); if (c && c.textContent !== v) { c.textContent = v; shownCash = S.cash; } } const J = jobs().concat(S.grant || []), first = J.sort((a, b) => a.due - b.due)[0]; document.title = first ? `${span(first.due - now())} · BioVibe` : 'BioVibe';
  document.querySelectorAll('.clock').forEach(c => { const j = c.dataset.grant ? S.grant : S.jobs[c.dataset.n]; if (!j) return; const rest = j.due - now(), f = c.querySelector('.fillx'), l = c.querySelector('.leftx'); if (f) f.style.width = Math.min(100, 100 - rest / (j.total * 10)) + '%'; if (l) l.textContent = span(rest); }); document.querySelectorAll('.clock2').forEach(c => { const j = S.jobs[c.dataset.n]; if (j) c.textContent = span(Math.max(B.team.minSeconds * 1000, j.due - now() - c.dataset.less)); });
}
let lastLoop = Date.now();
function loop() {
  office.clock(place()); if (!S) return; watchJobs(); const gap = Date.now() - lastLoop; lastLoop = Date.now(); const ran = Object.keys(S.jobs).join(), all = G.tick(S, now()), out = untold(all), ended = ran !== Object.keys(S.jobs).join();
  if (out.length) {
    out.forEach(f => log('event', { kind: f.kind, key: f.key })); save();
    // An offer or a call waits for an answer, so it has a card of its own after the summary.
    if (gap > 12e4 && !Games.busy() && card.hidden) { queue = []; const guest = out.filter(visit), rest = out.filter(f => !visit(f)); rest.forEach(tell); const n = out.find(f => f.key === 'stage_1'); if (rest.length) away(rest, gap); if (n) push(() => finale(1)); if (guest.length) present(guest); }
    else { present(out); if (!Games.busy() && card.hidden) { if (view === 'run') S.jobs[runN] ? running(runN, true) : close(); else if (view === 'person' || view === 'runway') close(); else if (view === 'garage') garage(true); else if (view === 'inside') inside(true); else if (pg.hidden) render(); } }
  } else if (ended || all.length) { save(); if (view === 'person' || view === 'run' && !S.jobs[runN] && !Games.busy() && card.hidden) close(); else if (view === 'garage') garage(true); else if (view === 'inside') inside(true); else if (pg.hidden) render(); }
  else if (view === 'run' && !S.jobs[runN] && !Games.busy() && card.hidden) close();
  clock();
}

/* ---------- start ---------- */
let welcome = () => {};
async function boot() {
  let d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} if (d && d.S && d.S.v !== 4) d = null; if (d?.S) G.upgrade(d.S);
  known = !!d; if (d) { S = d.S || null; opts = { ...opts, ...d.opts }; F = { ...F, ...d.F }; page = d.page || 'land'; fb = d.fb || {}; told = d.told || []; }
  if (Start.arm) F.arm = Start.arm; // the words this visitor is already reading
  // A link can set light or dark. Old links with a style, and players who had a 3D style, get Pixel in the light or dark they had.
  { const th = new URLSearchParams(location.search).get('theme'); delete opts.style; delete opts.room; if (!opts.chose && (th === 'dark' || th === 'light')) opts.dark = th === 'dark'; applyLook(); }
  const gone = d?.at ? Date.now() - d.at : 0, was = d?.net?.company; render(); Start.ready();
  const b = await Net.boot(d?.net); const code = /[?&]c=(\w+)/.exec(location.search)?.[1], old = (S || b?.company) && outdated(); if (old) Net.quiet = true;
  log(S || b?.company ? 'returned' : 'landing_opened', { width: innerWidth, height: innerHeight, touch: 'ontouchstart' in window, x: /Twitter/i.test(navigator.userAgent), loadMs: Math.round(performance.now()), seen: !document.hidden, code, look: lookName(), page: S || b?.company ? undefined : counted(), ...office.origin() }); Start.done(); Net.sendEvents();
  if (b && !S) { if (b.again) comeback(b.again); else F.again = undefined; if (!PATH().includes(F.step)) F.step = PATH()[0]; }
  if (b?.me) shows.in = b.me.landscape !== false; if (b?.names) { names = b.names; if ((page === 'land' || page === 'found' && !F.step) && !F.typed && !S) F.name = fresh_(); }
  if (b) { if (b.company) { if (!S || was !== b.company.id || !Net.waiting) S = b.company.state; } else if (S && was) { S = null; page = 'land'; } }
  else if (b === null && was && S && !Net.local) S = null;
  lastLoop = Date.now() - gone; loop(); if (pg.hidden && !(!S && page === 'found' && document.activeElement?.matches('#root input'))) render(); welcome = () => { if (S && gone < 12e4) resume(); office.arrivals(); if (S && !S.end && (!d || gone > 6e4)) { const u = new URLSearchParams(location.search), to = /^(mail|push)$/.test(u.get('utm_source')) && { runway: books, spend: books, rival: () => openScape() }[u.get('utm_content')]; if (to) push(to); } }; if (S && old) renew(); else { Net.quiet = false; welcome(); } showLooks(); setInterval(loop, 250); document.body.dataset.ready = 1;
}
// After a reload the cards nobody has read yet are in the bell. Only the ones that block the way open again.
function resume() { const f = S.feed[0]; if (S.end) { if (!f.seen) push(ending); } else if (S.limbo && !busy()) push(() => { draft = null; nextDrug(); }); }
boot();
}
