{
const C = CONTENT, G = Engine, $ = q => document.querySelector(q), root = $('#root'), pg = $('#page'), card = $('#card');
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const usd = n => (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US'), plus = n => `<b class="in">+${usd(n)}</b>`, pay = n => `<b class="out">${n ? usd(n) : 'Free'}</b>`;
const sign = n => (n < 0 ? '−' : '+') + Math.abs(n), span = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return s < 60 ? `${s} s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const who = i => i < 0 || i === undefined ? (S ? S.face : F.face) : i, face = (i, z = 52, cls = '') => Stage.face(who(i), z, cls), ico = Art.icon, mix = a => [...a].sort(() => Math.random() - 0.5);
const KEY = 'biovibe.stage1.v3', JOBICON = ['glass', 'star', 'cup', 'check', 'flask'];
let S = null, tab = 'hq', queue = [], draft = null, shownCash = null, page = 'land', fb = {}, ret = null;
let F = { step: 0, name: mix(C.names)[0], face: 4, background: 0, city: 0, asset: 0 }, ideas = mix(C.names).slice(0, 4);
let opts = { sound: true, calm: false }, account = false, L = { sid: Math.random().toString(36).slice(2, 10), n: 0, events: [] };
const now = () => Date.now() + (S ? S.skew : 0);

/* ---------- records: every action from the first screen ---------- */
let cloud = null, dirty = false, sending = false;
const pack = () => ({ S, L, opts, F, page, account, at: Date.now() });
function log(name, more = {}) {
  L.events.push({ n: ++L.n, t: Date.now(), name, ...(S ? { cash: S.cash, hype: S.hype, next: S.next, skew: S.skew || undefined } : {}), ...more });
  if (L.events.length > 600) L.events.splice(300, 1);
  dirty = true; save();
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(pack())); } catch (e) {} }
async function send() {
  if (!cloud || !dirty || sending) return;
  sending = true; dirty = false;
  try {
    await cloud.db.doc(`runs/${cloud.id}/games/${L.sid}`).set({ version: C.version, updated: Date.now(), events: L.events.map(e => JSON.stringify(e)), next: S ? S.next : -1, finished: !!(S && S.done) });
    if (S) await cloud.db.doc(`data/users/${cloud.id}/save`).set({ at: Date.now(), save: JSON.stringify(pack()) });
  } catch (e) { dirty = true; if (++cloud.fails > 4) cloud = null; }
  sending = false;
}
setInterval(send, 6000);
document.addEventListener('visibilitychange', () => { log(document.hidden ? 'left' : 'returned'); if (document.hidden) send(); });
async function connect() {
  try {
    const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]), id = user && await user.id?.(); if (!db || !id) return;
    if (!S && page === 'land') {
      const old = await db.doc(`data/users/${id}/save`).get().catch(() => null);
      if (old && old.exists && !S && page === 'land') { try { const d = JSON.parse(old.data().save); if (d.S?.v === 3) { load(d); log('restored_from_account'); render(); } } catch (e) {} }
    }
    cloud = { db, id, fails: 0 }; dirty = true; send();
  } catch (e) {}
}

/* ---------- sound ---------- */
let audio;
function beep(...notes) {
  if (!opts.sound) return;
  try {
    audio = audio || new AudioContext();
    notes.forEach((f, i) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * 0.09; o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(0.035, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.13); });
  } catch (e) {}
}
Games.sound(beep);

/* ---------- screens ---------- */
const btn = (act, label, cls = '', more = '') => `<button class="btn ${cls}" data-act="${act}" ${more}>${label}</button>`;
const line = d => `<svg class="mono" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const TABS = [['hq', 'HQ', line('<path d="M3 11 12 4l9 7M5 10v10h14V10M9 20v-6h6v6"/>')], ['roadmap', 'Roadmap', line('<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>')], ['resources', 'Resources', line('<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2.300.700 3.500 2.700 3.500 5.500"/>')], ['action', 'Action', line('<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>')]];
const cashB = () => `<button class="stat" data-act="books" aria-label="Cash ${usd(S.cash)}, open the books">${ico('coin', 24)}<b>${usd(S.cash)}</b></button>`;
const meters = () => `<button class="stat m-risk ${G.risk(S) > 24 ? 'high' : ''}" data-act="risk" aria-label="Risk ${G.risk(S)} percent">${ico('cloud', 24)}<b>${G.risk(S)}%</b></button><button class="stat m-hype" data-act="hype" aria-label="Hype ${Math.round(S.hype)}">${ico('flame', 24)}<b>${Math.round(S.hype)}</b></button>`;
const unread = () => S.feed.filter(f => !f.seen).length;
function render() {
  document.body.classList.toggle('calm', opts.calm);
  if (!S) { const y = $('.pane')?.scrollTop || 0, same = root.dataset.tab === page + F.step; root.innerHTML = page === 'found' ? founding() : landing(); root.dataset.tab = page + F.step; if (same && $('.pane')) $('.pane').scrollTop = y; Stage.flush(); return; }
  const keep = $('.pane')?.scrollTop || 0, same = root.dataset.tab === tab, n = unread(); root.dataset.tab = tab;
  root.innerHTML = `<header><button class="me" data-act="settings" aria-label="Company and settings">${face(-1, 40)}<span><b>${esc(S.name)}</b><small>Month ${S.month}</small></span></button>${cashB()}${meters()}<button class="bell" data-act="feed" aria-label="Notifications, ${n} new">${ico('bell', 26, n ? '' : 'rest')}${n ? `<u>${n}</u>` : ''}</button></header>
    <div class="pane ${tab}">${{ hq, roadmap, resources, action }[tab]()}</div>
    <nav aria-label="Main">${TABS.map(([k, t, i]) => `<button data-act="tab" data-k="${k}" ${tab === k ? 'aria-current="page"' : ''}>${i}<span>${t}</span></button>`).join('')}</nav>`;
  if (shownCash !== null && S.cash > shownCash) fly(S.cash - shownCash); shownCash = S.cash;
  if (same) $('.pane').scrollTop = keep; clock(); Stage.flush();
}
function fly(n) { const d = document.createElement('b'); d.textContent = '+' + usd(n); $('#fly').append(d); setTimeout(() => d.remove(), 1500); beep(784, 988, 1175); }
// Hype and risk stay hidden until the choice is made. Then they pop up and fly to their meters.
const chip = (n, what) => n ? `<b class="${what}">${ico(what === 'hype' ? 'flame' : 'cloud', 24)}${sign(n)} ${what}</b>` : '';
function reveal(fx, title = '') { if (!fx || !fx.h && !fx.r) return; const d = document.createElement('div'); d.className = 'fx'; d.innerHTML = `${title ? `<h2>${title}</h2>` : ''}${chip(fx.h, 'hype')}${chip(fx.r, 'risk')}`; $('#fxs').append(d); setTimeout(() => d.remove(), 2300); beep(...(fx.h >= 0 ? [523, 784] : [392, 311])); if (fx.r) setTimeout(() => beep(...(fx.r > 0 ? [220, 165] : [660, 880])), 420); }

const landing = () => `<div class="land"><div class="hero"><h1 class="logo">BioVibe</h1>
  ${[[1, 24, 96, 9], [5, 74, 97, 12], [3, 50, 90, 10]].map(([f, x, y, d]) => `<span class="mover" style="left:${x}%;top:${y}%;--d:${d}s">${Stage.pawn(f, 0, 84)}</span>`).join('')}</div>
  <div class="landfoot"><h2>You have $3,000, a garage and a drug that might work</h2>${btn('start', 'Start as a guest', 'go')}${btn('signup', 'Sign up')}<p class="s legal">By playing you agree to the <button class="link" data-act="terms">terms</button>, including gameplay tracking.</p></div></div>`;
const left = () => C.grant - C.background[F.background][1] - C.city[F.city][1] - C.asset[F.asset][1];
const STEPS = ['Who is behind this?', 'What is it called?', 'What do you have?', 'Where did you learn this?', 'Where is the garage?'];
const preview = (t = 0) => ({ who: F.face, city: F.city, tech: F.asset, school: F.background, step: F.step, label: F.name.trim() || '…', n: t });
function founding() {
  const s = F.step, k = [0, 0, 'asset', 'background', 'city'][s], x = k && C[k][F[k]];
  const tiles = s === 0 ? `<div class="tiles3">${[0, 1, 2, 3, 4, 5].map(i => `<button class="pick" data-act="face" data-i="${i}" aria-pressed="${F.face === i}" aria-label="Founder ${i + 1}">${Stage.face(i, 0)}</button>`).join('')}</div>`
    : s === 1 ? `<div class="row"><input id="f_name" type="text" maxlength="28" autocomplete="off" aria-label="Company name" value="${esc(F.name)}"><button class="btn fix" data-act="roll">Roll</button></div><div class="ideas">${ideas.map(n => `<button data-act="idea" data-n="${esc(n)}" aria-pressed="${n === F.name}">${esc(n)}</button>`).join('')}</div>`
    : `<div class="tiles3 ${k === 'asset' ? 'four' : ''}">${C[k].map((o, i) => `<button class="pick" data-act="picked" data-k="${k}" data-i="${i}" aria-pressed="${F[k] === i}">${Stage.pic({ asset: 'tech', background: 'school', city: 'city' }[k] + i, 58)}<b>${o[0]}</b>${pay(o[1])}</button>`).join('')}</div>
      <div class="blurb">${k === 'asset' ? `${C.assets[F.asset].what}<div class="cans">${C.assets[F.asset].facts.map(f => `<span class="${f[0] ? 'can' : 'cannot'}">${f[1]}</span>`).join('')}</div>` : C.blurbs[k][F[k]]}${x[2] ? ` <b class="hot">+${x[2]} hype</b>` : ''}${k === 'city' && x[3] > 1 ? ` <span class="s">Studies cost ${Math.round((x[3] - 1) * 1000) / 10}% more.</span>` : ''}</div>`;
  return `<div class="pbar"><button class="x" data-act="fback" aria-label="Back">‹</button><h1>${STEPS[s]}</h1><span class="dots" aria-label="Step ${s + 1} of 5">${STEPS.map((_, i) => `<i class="${i <= s ? 'on' : ''}"></i>`).join('')}</span></div>
    <div class="pane arty"><div class="art">${Stage.scene('creator', preview())}</div><div class="pbody">${tiles}</div></div>
    <div class="foot"><div class="purse"><span>Left to run the company</span><b class="${left() < 0 ? 'late' : ''}">${usd(left())}</b></div><p class="err" id="ferr" role="alert">${left() < 0 ? 'That backstory costs more than you have.' : ''}</p>${s < 4 ? btn('fnext', 'Next', 'go', left() < 0 ? 'disabled' : '') : btn('found', 'Open the garage', 'go', left() < 0 ? 'disabled' : '')}</div>`;
}

/* HQ */
const SPOTS = { you: [50, 78, 9], enzo: [20, 88, 26], kevin: [80, 72, 14], hania: [66, 94, 12], weiss: [32, 70, 8], lin: [87, 92, 8], marta: [13, 70, 9], sen: [62, 68, 10], jan: [38, 96, 14] };
const working = id => !!S.job && (S.job.who === id || S.job.help.includes(id));
const short = m => m.name.replace(/^Dr (\w+).*/, 'Dr $1').split(' ').slice(0, m.name.startsWith('Dr') ? 2 : 1).join(' ');
function yard() {
  const ids = Object.keys(S.crew), chatty = ids[Math.floor(now() / 9000) % ids.length];
  return `<div class="scene"><div class="sign">${esc(S.name)}</div>${ids.map(id => { const m = G.member(id), [x, y, dx] = SPOTS[id], busy = working(id); return `<button class="mover ${busy ? 'busy' : ''}" style="left:${x}%;top:${y}%;--dx:${dx * 2}px;--d:${5 + dx % 5}s;z-index:${y}" data-act="person" data-id="${id}" aria-label="${m.name}${busy ? ', working' : ''}">${busy ? `<span class="work">${ico(JOBICON[S.job.i], 24)}</span>` : id === chatty ? `<span class="bub">${m.idle}</span>` : ''}${Stage.pawn(who(m.face), busy, 66)}<span class="tag">${short(m)}</span></button>`; }).join('')}</div>`;
}
const staffed = j => `${j.who === 'you' ? 'You are' : G.member(j.who).name + ' is'} on it${j.help.length ? `, with ${j.help.map(h => G.member(h).name).join(' and ')}` : ''}`;
function jobCard() {
  if (S.job) { const j = S.job; return `<button class="task run" data-act="run"><span class="row">${ico(JOBICON[j.i], 46, 'fix')}<span><b class="h">${C.jobs[j.i].title}</b><small>${staffed(j)}</small></span><i class="chev"></i></span><span class="clock"><span class="bar"><i class="fillx"></i></span><b class="leftx">…</b></span></button>`; }
  if (S.next < 5) { const J = C.jobs[S.next]; return `<section class="task"><div class="row">${ico(JOBICON[S.next], 58, 'fix')}<div><small>Step ${J.id}</small><h2>${J.title}</h2><p>${J.task}</p></div></div><div class="meter5">${C.jobs.map((_, i) => `<i class="${i < S.next ? 'ok' : ''}"></i>`).join('')}</div>${btn('decide', 'Start', 'go')}</section>`; }
  return `<section class="task"><div class="row">${ico('trophy', 58, 'fix')}<div><h2>Stage 1 is done</h2><p>You have a disease, a plan and one curve.</p></div></div>${btn('finale', 'See how you did', 'go')}</section>`;
}
const hq = () => yard() + `<div class="pad">${jobCard()}</div>`;

/* Roadmap: a board with ten numbered tiles and one dashed route */
const TILE = [[17, 10], [50, 10], [83, 10], [69, 35], [31, 35], [17, 60], [50, 60], [83, 60], [83, 85], [39, 85]], here = () => S.next >= 5 ? 1 : 0;
function roadmap() {
  const at = here(), won = S.feed.find(f => f.kind === 'badge'), n = Object.keys(S.badges).length;
  const top = S.job || S.next >= 5 ? jobCard() : `<button class="task mini" data-act="decide">${ico(JOBICON[S.next], 40, 'fix')}<span><small>${C.stages[0][0]} · ${C.jobs[S.next].id}</small><b>${C.jobs[S.next].title}</b><span class="meter5">${C.jobs.map((_, i) => `<i class="${i < S.next ? 'ok' : ''}"></i>`).join('')}</span></span><i class="chev"></i></button>`;
  return `<div class="pad"><div class="row sec top"><h2>Roadmap</h2><span class="fix tally">${S.next} / ${G.sum(C.steps)} cleared</span></div>${top}
    <div class="world"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M17 10H83V26.500H31V35H69V26.500M50 35V51.500H17V60H83V85H39"/></svg><span class="both">4 + 5 together</span>
      ${C.stages.map((s, n) => `<button class="spot ${n < at ? 'ok' : n === at ? 'on' : ''}" style="left:${TILE[n][0]}%;top:${TILE[n][1]}%" data-act="stage" data-n="${n}" aria-label="${n + 1}. ${s[0]}. In real life: ${s[1]}"><i>${n < at ? '✓' : n === 9 ? '★' : String(n + 1).padStart(2, '0')}</i><b>${s[6]}</b><small>${s[1]}</small></button>`).join('')}</div>
    <p class="real"><b>In real life</b> all of this takes 10 to 15 years. The times on the map are what real companies need.</p>
    ${won ? `<div class="row sec"><h2>Achievements</h2><button class="fix link" data-act="settings">All ${n}</button></div><button class="item" data-act="story" data-id="${won.id}"><span class="face prop k-badge" style="--z:56px">${ico(C.badges[won.key][2], 40)}</span><span><b>${won.title}</b><small>${won.copy}</small></span></button>` : ''}</div>`;
}
function stagePage(n) {
  const s = C.stages[n];
  const list = n ? s[3].map((t, i) => `<li><i>·</i><span><b>${t}</b></span></li>`).join('') : C.jobs.map((j, i) => { const done = i < S.next, on = i === S.next; return `<li class="${done ? 'ok' : on ? 'on' : ''}"><i>${done ? '✓' : j.id}</i><span><b>${s[3][i]}</b>${done || on ? `<small>${done ? `You chose ${esc(G.options(S, i).find(o => o[0] === S.choices[i].choice)[1])}` : S.job ? 'Running now' : 'Next'}</small>` : ''}</span></li>`; }).join('');
  show('stage', `${n + 1}. ${s[0]}`, `<div class="facts"><div>${ico('calendar', 30)}<b>${s[1]}</b><small>in real life</small></div><div>${ico('pill', 30)}<b>${s[2] ? s[2] + '%' : 'Low'}</b><small>${s[2] ? 'of drugs end here in this game' : 'risk of losing the drug'}</small></div></div><p class="real"><b>In real life</b> ${s[5]}</p><ol class="steps">${list}</ol><p class="blurb">${s[4]}</p>${n ? '<p class="s">Not playable in this version yet.</p>' : ''}`, { foot: n === 0 && S.next < 5 && !S.job ? btn('decide', 'Start the next step', 'go') : '' });
}

/* Resources */
function resources() {
  const ids = Object.keys(S.crew), total = G.sum(ids.map(id => S.crew[id].paid));
  return `<div class="pad"><div class="row sec top"><h2>Working for you</h2><span class="fix s">Paid so far <b class="out">${usd(total)}</b></span></div><div class="stack">${ids.map(id => { const m = G.member(id), busy = working(id), cost = busy ? (S.job.who === id ? S.job.fee : Math.ceil(C.labor * C.agents.fee)) : 0; return `<button class="item res ${busy ? 'busy live' : ''}" data-act="person" data-id="${id}">${face(m.face, 68)}<span><b>${m.name}</b><small>${m.type}</small><em>${busy ? `${C.jobs[S.job.i].id} ${C.jobs[S.job.i].task}` : m.idle}</em>${busy ? '<span class="bar thin"><i class="fillx"></i></span>' : ''}</span><span class="end"><b class="out">${usd(S.crew[id].paid)}</b><small>${busy ? (cost ? `${usd(cost)} now` : 'free') : 'paid'}</small></span></button>`; }).join('')}
    <div class="item res ${S.job?.i === 4 ? 'busy live' : ''}">${Stage.pic('scope', 68)}<span><b>Microscope</b><small>Equipment, formerly a school’s</small><em>${S.job?.i === 4 ? '1.5 Run the first discovery experiment' : 'Holding down a stack of papers'}</em></span><span class="end"><b class="out">$0</b><small>paid</small></span></div>
    ${recruit()}</div></div>`;
}
const discount = () => { const c = G.cut(S), next = C.hire.hype.find(x => x[0] > S.hype); return `${c ? `They have heard of you, so people work for <b class="hot">${c}% less</b>, for good.` : 'Nobody has heard of you, so they ask full price.'}${next ? ` At ${next[0]} hype it is ${next[1]}% off.` : ''}`; };
const recruit = (from = '') => S.next < 5 && G.pool(S).length ? `<button class="item add" data-act="hiring" data-from="${from}"><span class="face plus">+</span><span><b>Recruit someone</b><small>Swipe through five CVs</small></span></button>` : '';

/* Action */
function action() {
  const over = S.next >= 5, open_ = C.investors.map((_, i) => i).filter(i => G.seatOpen(S, i)), seat = open_[0], rep = C.reports.findIndex((_, i) => S.reports[i]?.ok === undefined), tkt = Math.ceil(C.labor * C.network.cost);
  const T = [
    ['fund', 'Fundraising', 'coin', S.closed ? 'Round closed' : open_.length ? `${open_.length === 1 ? C.investors[seat].name : open_.length + ' investors'} will take your call` : 'Everyone else wants more hype', open_.length ? plus(G.sum(open_.map(G.seatValue))) : '', 0],
    ['research', 'Research', 'glass', rep < 0 ? 'All reports filed' : C.reports[rep].name, rep < 0 ? '' : S.reports[rep] ? '<b class="out">Paid</b>' : pay(C.reports[rep].cost), 0],
    ['network', 'Networking', 'badge', S.met === null ? 'One conference per stage' : 'Conference is over', S.met === null ? pay(tkt) : '', S.met !== null || over],
    ['hiring', 'Hiring', 'people', 'Swipe through CVs', '', over || !G.pool(S).length],
    ['market', 'Marketing', 'horn', S.post === null ? 'Say something in public' : 'Again, just for fun', '', over]];
  return `<div class="pad"><h2 class="sec top">What now?</h2><div class="tiles">${T.map((t, i) => `<button class="tile2 t${i}" data-act="${t[0]}" ${t[5] ? 'disabled' : ''}>${ico(t[2], i ? 48 : 62)}<span><b>${t[1]}</b><small>${t[3]}</small></span><em>${t[4]}</em></button>`).join('')}</div>
    <p class="s sec">Everything here moves your hype and your risk. You find out which way afterwards.</p>
    <h2 class="sec">Wildcards</h2>${S.wilds.length ? `<div class="hand">${S.wilds.map((k, i) => `<button class="wild" style="--i:${i}" data-act="wild" data-k="${k}">${ico(C.wilds[k].icon, 52, 'bob')}<b>${C.wilds[k].name}</b><small>${C.wilds[k].text}</small></button>`).join('')}</div>` : `<div class="hand"><div class="wild none">${ico('lock', 40)}<b>Empty hand</b><small>Win three stars in a step, or work the room at a conference.</small></div></div>`}</div>`;
}

/* ---------- full-screen pages ---------- */
let view = null;
function show(name, title, html, o = {}) {
  const y = o.keep ? $('.pmain')?.scrollTop || 0 : 0; view = name; root.inert = true; pg.hidden = false; pg.className = `v-${name} ${o.keep ? 'still' : ''}`;
  pg.innerHTML = `<div class="pbar"><button class="x" data-act="${o.back || 'close'}" aria-label="Back">‹</button><h1 id="pageTitle">${title}</h1>${o.meters ? meters() : ''}</div><div class="pmain ${o.art ? 'arty' : ''}">${o.art ? `<div class="art">${o.art}</div>` : ''}<div class="pbody">${html}</div></div>${o.foot ? `<div class="foot">${o.foot}</div>` : ''}`;
  $('.pmain').scrollTop = y; if (!o.keep) pg.focus({ preventScroll: true }); clock(); Stage.flush();
}
function close() { if (pg.hidden) return; pg.hidden = true; pg.innerHTML = ''; view = null; root.inert = false; render(); setTimeout(next, 200); }
const busy = () => !pg.hidden && view !== 'run' || !card.hidden || Games.busy();
function next() { if (!busy() && queue.length) queue.shift()(); else if (!busy()) pop(); }
const push = f => { queue.push(f); setTimeout(next, 60); };

function decide() {
  const i = S.next; if (S.job || i > 4) return;
  if (i === 0 && !S.tests) { close(); return testing(); } if (i === 1 && !S.seen) { close(); return dating(); }
  if (!draft || draft.i !== i) draft = { i, choice: null, who: Object.keys(S.crew).length === 1 ? 'you' : null, help: [], cut: null, order: mix(G.options(S, i).map(o => o[0])) };
  log('decision_shown', { job: C.jobs[i].id }); choose();
}
const picture = (i, o) => { if (!o) return Stage.scene('think', { who: S.face, job: i, icons: [['pill', 'glass', 'star'], ['star', 'cup', 'people'], ['cup', 'papers', 'coin'], ['check', 'papers', 'coin'], ['flask', 'scope', 'star']][i] });
  const n = 'ABC'.indexOf(o[0]); return Stage.scene(o[5], { who: S.face, face: o[5] === 'cashrain' ? 7 : undefined, tech: S.pick[2], label: o[1], place: i ? undefined : S.tests[n].includes(0) ? G.asset(S).targets[n].place : 'hidden' }); };
function choose(keep) {
  const { i, order, choice } = draft, J = C.jobs[i], c = J.clue, filed = c && S.reports[c.report]?.ok !== undefined, R = c && C.reports[c.report], O = G.options(S, i), sel = O.find(x => x[0] === choice), known = [S.tests, S.seen][i];
  const cell = (k, q) => known['ABC'.indexOf(k)].includes(q), pressed = k => `data-act="choose" data-k="${k}" aria-pressed="${choice === k}" ${draft.cut === k ? 'disabled' : ''}`;
  const grid = () => { const said = sel && (draft.q !== undefined ? [draft.q] : [0, 1, 2, 3]).find(q => sel[6][q] && cell(choice, q)); return `<div class="dates choosing"><div class="dhead"></div>${order.map(k => `<button class="colh ${draft.cut === k ? 'cut' : ''}" ${pressed(k)}>${esc(O.find(x => x[0] === k)[1])}</button>`).join('')}${(i ? C.criteria : C.tests).map((t, q) => `<div class="crit">${t}</div>${order.map(k => { const r = O.find(x => x[0] === k)[6][q], on = cell(k, q); return `<button class="tile ${on ? `flip v${r[0]}` : ''} ${draft.cut === k ? 'shut' : ''}" ${pressed(k)} data-q="${q}" tabindex="-1">${on ? Games.pips(r[0]) : '?'}</button>`; }).join('')}`).join('')}</div>
    <p class="say">${sel ? `<b>${esc(i ? sel[2] : sel[1])}</b>${said === undefined ? '. You never found out.' : `: ${sel[6][said][1]}`}` : 'Tap a column. Red is weak, green is strong, “?” is what you did not find out.'}</p>`; };
  show('decide', G.fill(S, J.ask), `<p>${G.fill(S, J.brief)}</p>
    ${filed ? `<p class="clue">${ico(R.icon, 30)}<span>${c.fact ? c[S.fact ? 'yes' : 'no'] : c.text}</span></p>` : c ? `<button class="clue ask" data-act="study" data-i="${c.report}">${ico(R.icon, 30)}<span><b>${R.name}</b> first?</span>${S.reports[c.report] ? '<b class="out">Paid</b>' : pay(R.cost)}</button>` : ''}
    ${i < 2 ? grid() : `<div class="stack">${order.map(k => { const o = O.find(x => x[0] === k); return `<button class="opt ${draft.cut === k ? 'cut' : ''}" ${pressed(k)}><b>${o[1]}</b><small>${o[2]}${o[3] ? ` <b class="out">Costs ${usd(Math.ceil(C.study[i] * C.fundedShare))} more.</b>` : ''}</small></button>`; }).join('')}</div>`}
    ${S.wilds.includes('second') && !draft.cut ? btn('second', 'Use Second opinion', '') : ''}`, { keep, art: picture(i, sel), foot: btn('go', choice ? 'Go with this' : 'Pick one', 'go', choice ? '' : 'disabled') });
}
function staff(keep) {
  const { i, choice, who: w, help } = draft, q = w && G.quote(S, i, w, help.length, choice), base = G.study(S, i, G.funded(i, choice)), cost = q ? q.study + q.labor : base, rest = G.reserve(S, i + 1), lead = S.seats[0] || S.closed || i === 4 ? 0 : C.round.min;
  const poor = cost > S.cash, tight = !poor && cost > G.study(S, i) && S.cash - cost < rest - lead;
  const row = id => { const m = G.member(id), ai = m.kind === 'agent', x = ai ? null : G.quote(S, i, id, 0, choice), on = ai ? help.includes(id) : w === id; return `<button class="item hand1 ${on ? 'sel' : ''}" data-act="assign" data-id="${id}" aria-pressed="${on}" ${ai && !G.slots(S) ? 'disabled' : ''}>${face(m.face, 60)}<span><b>${m.name}</b><small>${m.type}</small><em>${ai ? '15% faster, 2% more delays' : `${x.risk}% chance of a delay${x.good ? ` · <b class="in">good at ${C.jobs[i].good}</b>` : ''}`}</em></span><span class="end">${pay(ai ? Math.ceil(C.labor * C.agents.fee) : x.labor)}<small>${ai ? 'helps' : span(x.seconds * 1000)}</small></span></button>`; };
  show('staff', 'Who does it?', `<div class="stack">${[...G.people(S), ...G.agents(S)].map(row).join('')}${recruit('staff')}</div>${i === 4 && !S.closed ? `<p class="blurb">Starting this closes your round for good. ${S.seats[0] ? '' : 'Your parents will sign automatically.'}</p>` : ''}`,
    { keep, back: 'back', art: w ? Stage.scene('work', { job: i, lead: who(G.member(w).face), help: help.map(h => G.member(h).face) }) : Stage.scene('think', { who: S.face, job: i, icons: ['people', 'robot', 'coin'] }),
      foot: `<div class="sumup"><span>Study <b class="out">${usd(base)}</b></span><span>People <b class="out">${usd(q ? q.labor : 0)}</b></span><span>You have <b>${usd(S.cash)}</b></span></div>
    ${poor ? `<p class="err">${S.seats[0] || S.closed ? 'Not enough. Do it yourself or pick a cheaper option.' : 'Not enough. Pitch your parents first, in Action.'}</p>` : tight ? '<p class="err">That would leave the rest of this stage unpaid. Pick cheaper help.</p>' : ''}${btn('book', w ? `Start · ${span(q.seconds * 1000)}` : 'Pick who leads', 'go', !w || poor || tight ? 'disabled' : '')}` });
}
function running(keep) {
  const j = S.job; if (!j) return close(); const J = C.jobs[j.i], bad = S.feed.find(f => f.id === j.fix && !f.fixed), O = G.options(S, j.i).find(o => o[0] === j.choice);
  const extra = Object.keys(S.crew).map(id => [G.member(id), G.joinQuote(S, now(), id)]).filter(x => x[1]);
  show('run', J.title, `<div class="clock"><div class="bar"><i class="fillx"></i></div><b class="leftx">…</b></div><p class="s"><b>${esc(O[1])}.</b> ${staffed(j)}.</p>
    ${bad ? btn('story', bad.title, 'warn', `data-id="${bad.id}"`) : ''}
    <h2>Add resources</h2><div class="stack">${extra.map(([m, q]) => { const no = q.cost > G.free(S) || q.cost > S.cash; return `<button class="item" data-act="join" data-id="${m.id}" ${no ? 'disabled' : ''}>${face(m.face, 60)}<span><b>${m.name}</b><small>${no ? 'The steps in this stage need that money' : q.lead ? 'Takes over the lead' : 'Helps from here on'}</small></span><span class="end">${pay(q.cost)}<small>${span(q.left)} left</small></span></button>`; }).join('')}
    ${S.wilds.includes('night') ? `<button class="item" data-act="wild" data-k="night">${ico('cup', 44)}<span><b>Night shift</b><small>Cuts a fifth of the time left</small></span><b class="out">Wildcard</b></button>` : ''}${recruit('run')}${extra.length ? '' : '<p class="s">Nobody else on your payroll can speed this one up.</p>'}</div>`,
    { keep, meters: true, art: Stage.scene('work', { job: j.i, lead: who(G.member(j.who).face), help: j.help.map(h => G.member(h).face) }), foot: j.i > 1 && S.played[j.i] === undefined ? btn('playjob', 'Do your part, up to 15% faster', 'go') : '' });
}
function person(id) {
  const m = G.member(id), on = working(id), j = S.job, J = on && C.jobs[j.i];
  show('person', m.id === 'you' ? 'You' : m.name, `<div class="big">${face(m.face, 190, 'live')}<p class="say">“${m.line}”</p></div><p class="mid s">${m.type}</p>
    <div class="book"><div><span>Working on</span><b>${on ? J.task : m.idle}</b></div><div><span>Time left</span><b ${on ? 'class="leftx"' : ''}>${on ? '…' : 'Available'}</b></div><div><span>Cost of this job</span><b class="out">${on ? usd(j.who === id ? j.fee : Math.ceil(C.labor * C.agents.fee)) : usd(0)}</b></div><div><span>Paid so far</span><b class="out">${usd(S.crew[id].paid)}</b></div>${S.crew[id].cut ? `<div><span>Hype discount</span><b class="hot">${S.crew[id].cut}% off</b></div>` : ''}${m.good.length ? `<div><span>Good at</span><b>${m.good.map(g => C.jobs[g].good).join(', ')}</b></div>` : ''}</div>`,
    { foot: j && !on ? btn('run', 'See the running job', 'go') : '' });
}
const heat = () => `<div class="hot-m"><i style="width:${S.hype}%"></i><b>${Math.round(S.hype)} hype</b></div>`;
function fund() {
  const seat = i => { const v = C.investors[i], s = S.seats[i], need = G.seatNeed(i), locked = S.hype < need && !s, redo = s && !s.good && i && S.wilds.includes('intro') && !S.closed;
    return `<button class="item" data-act="pitch" data-i="${i}" ${(s && !redo) || locked || S.closed ? 'disabled' : ''}>${face(v.face, 60)}<span><b>${v.name}</b><small>${s ? (redo ? 'Your introduction gets you a second meeting' : s.good || !i ? 'Signed' : 'Wrote half a check') : S.closed ? 'Did not invest' : locked ? `Calls back at ${need} hype` : i > 4 ? 'Heard about you. Calls early' : 'Has nine minutes for you'}</small></span>${s ? plus(redo ? G.seatValue(i) - s.amount : s.amount) : plus(G.seatValue(i))}</button>`; };
  show('fund', 'Everyone with money', `${heat()}<p>Hype decides who picks up. Enough of it and investors from later rounds call early. ${S.closed ? 'This round is closed.' : 'Your round closes when you start step 1.5.'}</p>
    ${C.groups.map(g => `<div class="row sec"><h2>${g.name}</h2><span class="fix s">Stage ${g.stage} · ${g.round}</span></div><div class="stack">${g.seats.map(seat).join('')}${(g.later || []).map(l => `<div class="item later">${Stage.face(l[2], 60, 'shade')}<span><b>${l[0]}</b><small>${l[1]}</small></span></div>`).join('')}</div>`).join('')}`);
}
function research() {
  show('research', 'Research', `<p>Every report is a small case. Solve it for a clue you can use in a decision.</p><div class="stack">${C.reports.map((r, i) => { const d = S.reports[i]?.ok !== undefined, off = !d && (S.next >= 5 || (!S.reports[i] && (r.cost > S.cash || r.cost > G.free(S)))); return `<button class="item" data-act="study" data-i="${i}" ${d || off ? 'disabled' : ''}>${ico(r.icon, 48)}<span><b>${r.name}</b><small>${d ? 'Filed' : off && S.next < 5 ? 'Not now. The steps need that money' : r.pitch}</small></span>${d ? '' : S.reports[i] ? '<b class="out">Paid</b>' : pay(r.cost)}</button>`; }).join('')}</div>`, { art: Stage.scene('detective', { who: S.face }) });
}
function books() { show('books', 'The books', `<div class="book">${S.books.map(b => `<div><span>${esc(b[0])}</span><b class="${b[1] > 0 ? 'in' : 'out'}">${b[1] > 0 ? '+' : ''}${usd(b[1])}</b></div>`).join('')}</div><div class="total"><span>In the bank</span><b>${usd(S.cash)}</b></div>${S.next < 5 ? `<p class="s">The steps left in this stage need ${usd(G.reserve(S))}. Extras can’t touch that money.</p>` : ''}`); }
const rates = () => `<div class="facts three">${C.hire.hype.map(x => `<div class="${G.cut(S) === x[1] ? 'mine' : ''}"><b>${x[1]}%</b><small>off new people from ${x[0]} hype</small></div>`).join('')}</div>`;
function hypePage() { const near = C.investors.map((v, i) => [v, G.seatNeed(i)]).filter(x => x[1] > S.hype).sort((a, b) => a[1] - b[1])[0]; show('hype', 'Hype', `${heat()}<p>Hype is how much people talk about you. It decides which investors pick up the phone and how much people ask for.</p>${rates()}${near && !S.closed ? `<div class="item">${face(near[0].face, 60)}<span><b>${near[0].name}</b><small>Calls back at ${near[1]} hype</small></span></div>` : ''}<p>Every choice moves it up or down. Bold claims raise it fastest. They also raise your risk.</p>`, { foot: btn('fund', 'See all investors', 'go') }); }
function riskPage() {
  const r = G.risk(S), kind = r > 24 ? 'It looks like rain' : r > 13 ? 'Some clouds' : 'Mostly clear';
  show('risk', 'Risk', `<div class="storm" style="--r:${r / C.risk.max}">${ico('cloud', 120, 'bob')}<div><b>${r}%</b><span>${kind}</span></div></div><p>This is the chance that something goes wrong in Discovery. When it does, the event comes from this list.</p>
    <div class="book"><div><span>Biology. Nobody’s fault</span><b>${C.risk.base}%</b></div>${S.causes.map(c => `<div><span>${esc(c[0])}</span><b class="late">${sign(c[1])}</b></div>`).join('')}</div>${S.causes.length ? '' : '<p class="s">Your choices will show up here, good and bad.</p>'}`);
}
const KIND = { open: 'Company', badge: 'Achievement', job: 'Step finished', memo: 'Daily life', mishap: 'Delay', pitch: 'Fundraising', round: 'Fundraising', report: 'Research', hire: 'Hiring', network: 'Networking', post: 'Marketing' };
function feedPage() { show('feed', 'Notifications', `<div class="stack">${S.feed.map(f => `<button class="item ${f.seen ? '' : 'new'}" data-act="story" data-id="${f.id}"><span class="face prop k-${f.kind}" style="--z:50px">${ico({ open: 'home', badge: 'trophy', job: JOBICON[f.job] || 'check', memo: 'letter', mishap: 'phone', pitch: 'coin', round: 'coin', report: 'glass', hire: 'people', network: 'badge', post: 'horn' }[f.kind], 36)}</span><span><small>${KIND[f.kind]} · Month ${f.month}</small><b>${esc(f.title)}</b><small>${esc(f.copy)}</small></span></button>`).join('')}</div>`); }
function settings() {
  show('settings', esc(S.name), `<p class="s">${C.city[S.pick[1]][0]} · ${C.asset[S.pick[2]][0]}</p>
    <h2>Achievements</h2><div class="shelf">${Object.entries(C.badges).map(([k, b]) => { const f = S.feed.find(x => x.key === k); return `<button ${f ? `data-act="story" data-id="${f.id}"` : 'disabled'} aria-label="${f ? b[0] : 'Not earned yet'}">${ico(f ? b[2] : 'lock', 40)}</button>`; }).join('')}</div>
    <label class="check">Sound <input type="checkbox" id="o_sound" ${opts.sound ? 'checked' : ''}></label><label class="check">Less motion <input type="checkbox" id="o_calm" ${opts.calm ? 'checked' : ''}></label>
    ${account ? '' : btn('signup', 'Sign up')}<div class="row"><claude-share></claude-share><claude-comment></claude-comment></div>
    <h2>Playtest tools</h2><p class="s">For reviewing this build. Using them is noted in the records.</p>
    ${btn('t_finish', 'Finish the running job now', '', S.job ? '' : 'disabled')}${btn('t_trouble', 'Cause trouble in the running job', '', S.job && !S.job.fix ? '' : 'disabled')}${btn('t_hype', 'Add 20 hype')}
    ${btn('terms', 'Terms')}${btn('restart', 'Close this company and start again')}`);
}
function signup() {
  show('signup', 'Sign up', `<p>Keep your company on every device.</p>${btn('claudein', cloud ? 'Use my Claude account' : 'Use my Claude account · not available here', 'go', cloud ? '' : 'disabled')}
    <div class="soon">${['X', 'Google', 'Email'].map(x => `<span>${x}</span>`).join('')}</div><p class="s">X, Google and email arrive with the public version. ${cloud ? '' : 'You can start as a guest now. Your company is saved in this browser.'}</p>${S ? '' : btn('start', 'Start as a guest')}`);
}
function terms() { show('terms', 'Terms, first draft', `<p><b>The game.</b> BioVibe is satire. The companies and people are invented. The diseases are real, but the ratings are simplified and are not medical or investment advice.</p>
  <p><b>What we record.</b> Playing means you agree that we record how you play, from the first screen: what you open, choose, answer, share and skip, how you do in the games, when, and your screen size. We use it to run and improve the game.</p>
  <p><b>What we leave out.</b> Your company name, your name, your email address and the text of your posts are not part of those records. What you write in the feedback box is.</p>
  <p><b>Where it goes.</b> In this test build your game is saved in this browser. If you are signed in to Claude and allowed to contribute to this page, your records and a copy of your game are also saved with the page. The page’s owner and editors can read the records.</p>
  <p><b>Money.</b> This build sells nothing. Game cash has no value, which it shares with several real companies.</p>`, { foot: btn('close', 'Fair enough', 'go') }); }
function finale(keep) {
  const good = S.choices.filter(c => c.ok).length, st = G.sum(S.played.map(x => x || 0)), f = S.feed.find(x => x.key === 'stage_1');
  const rate = (k, q, a) => `<div class="field"><b>${q}</b><div class="rate" role="group" aria-label="${q}">${a.map(x => `<button data-act="rate" data-k="${k}" data-v="${x}" aria-pressed="${fb[k] === x}">${x}</button>`).join('')}</div></div>`;
  show('finale', 'Discovery is next', `<div class="facts three"><div><b>${good}/5</b><small>supported by evidence</small></div><div><b>${usd(S.cash)}</b><small>left</small></div><div><b>${G.risk(S)}%</b><small>risk</small></div></div>
    <ol class="steps">${C.jobs.map((j, i) => { const c = S.choices[i], O = G.options(S, i), b = G.best(S, i), nm = k => esc(O.find(o => o[0] === k)[1]); return `<li class="${c.ok ? 'ok' : 'bad'}"><i>${c.ok ? '✓' : '!'}</i><span><b>${nm(c.choice)}</b><small>${c.ok ? 'The evidence supports it' : `Better: ${nm(b)}`} · <b class="hot">${sign(c.h)} hype</b>, <b class="late">${sign(c.r)} risk</b></small></span></li>`; }).join('')}</ol>
    <p class="blurb">You enter Discovery with a ${G.risk(S)}% chance of trouble. ${C.risk.base}% of that is biology. ${G.risk(S) > C.risk.base ? 'The rest has your signature on it.' : 'You did your homework.'} You also won ${st} of 15 stars.</p>
    ${btn('share', 'Share the front page', 'go', `data-id="${f.id}"`)}
    <h2>Three questions before stage 2</h2>${S.rated ? '<p>Thank you. We read everything, including the pauses.</p>' : `${rate('laugh', 'Did it make you laugh?', ['No', 'A little', 'Yes'])}${rate('send', 'Would you send a card to someone?', ['No', 'Maybe', 'Yes'])}${rate('more', 'Do you want stage 2?', ['No', 'Maybe', 'Now'])}
    <div class="field"><label for="fbtext">What should change?</label><textarea id="fbtext" maxlength="600">${esc(fb.text || '')}</textarea></div>${btn('feedback', 'Send', '', fb.laugh && fb.send && fb.more ? '' : 'disabled')}`}
    ${btn('restart', 'Start another company')}`, { keep, art: Stage.scene('trophy', { who: S.face }) });
}

/* ---------- pop-up cards: events, achievements, updates ---------- */
const LOOK = { open: '#8fd3ff', badge: '#ffcf47', job: '#8fe3d0', memo: '#c9b6ff', mishap: '#ff9a85', pitch: '#a8e58f', round: '#a8e58f', report: '#8fd3ff', hire: '#ffd08a', network: '#ffb8d2', post: '#c9b6ff' };
let whacks = 0;
const gag = f => ({ who: S.face, face: f.face, sum: f.sum ? usd(f.sum) : undefined, hit: f.fixed ? 8 : f.kind === 'mishap' ? whacks : 0 });
function full(f, fresh) {
  const job = f.kind === 'job', trouble = f.kind === 'mishap' && !f.fixed && S.job?.fix === f.id; f.seen = 1;
  const chips = [f.cash ? f.cash > 0 ? plus(f.cash) : `<b class="out">${usd(f.cash)}</b>` : '', ...(job ? [] : [chip(f.h, 'hype'), chip(f.r, 'risk')]), f.extra ? `<b class="late">+${span(f.extra)}</b>` : ''].join(''), O = job && G.options(S, f.job).find(o => o[0] === f.choice);
  root.inert = pg.inert = true; card.hidden = false; card.className = `k-${f.kind} ${trouble ? 'trouble' : ''}`; card.style.setProperty('--c', LOOK[f.kind]);
  card.innerHTML = `<div class="pop"><${trouble ? `button data-act="whack" aria-label="${f.fix}"` : 'div'} class="pict">${Stage.scene(f.scene, gag(f))}<span class="ribbon">${job ? `Your call: ${esc(O[1])}` : KIND[f.kind]}</span>${chips ? `<span class="chips stick">${chips}</span>` : ''}</${trouble ? 'button' : 'div'}>
    <div class="tell"><h2 id="cardTitle">${esc(f.title)}</h2>${f.quote ? `<p class="quote">“${esc(f.quote)}”</p>` : ''}<p class="joke">${esc(f.copy)}</p>
      ${trouble ? `<div class="whack"><span>${f.fix}</span><div class="bar"><i id="wh" style="width:0"></i></div></div>` : ''}
      ${job ? `<p class="real ${f.ok ? 'yes' : 'no'}">${esc(G.why(S, f.job, f.choice))}</p>` : ''}${f.fact ? `<p class="real"><b>In real life</b> ${esc(f.fact)}</p>` : ''}
      <div class="row">${btn('share', 'Share', 'fix', `data-id="${f.id}"`)}${btn('uncard', trouble ? 'Live with it' : 'Continue', trouble ? '' : 'go')}</div></div></div>`;
  if (fresh) ({ badge: () => beep(523, 659, 784, 1046), mishap: () => beep(220, 196, 165), job: () => beep(523, 659, 784), pitch: () => beep(523, 784) }[f.kind] || (() => beep(392, 494)))();
  Stage.flush(); card.querySelector('.row .btn:last-child')?.focus({ preventScroll: true });
}
function uncard() { card.hidden = true; card.innerHTML = ''; pg.inert = false; root.inert = !pg.hidden; if (view === 'run') running(true); else if (view === 'feed') feedPage(); else if (pg.hidden) render(); setTimeout(next, 160); }
const present = out => out.forEach(f => push(() => { whacks = 0; log('card_shown', { card: f.kind, key: f.key || f.title }); full(f, true); }));

/* ---------- games ---------- */
const prize = 'Up to 15% faster. Three stars win a wildcard.';
async function testing() {
  const T = G.asset(S).targets, r = await Games.torch({ me: S.face, names: T.map(t => t.n), ratings: T.map(t => t.r), tests: C.tests, prize });
  if (!r) return left_('torch'); S.tests = r.seen; settle(0, r.stars); render(); decide();
}
async function dating() {
  const r = await Games.dates({ me: S.face, tech: G.asset(S).tech, inds: G.diseases(S), criteria: C.criteria, prize });
  if (!r) return left_('dates'); S.seen = r.seen; settle(1, r.stars); render(); decide();
}
const back = () => { const r = ret; ret = null; if (r) push(r); }, left_ = g => { log('game_left', { game: g }); if (view === 'run') running(true); else { render(); back(); } setTimeout(next, 100); };
function settle(i, stars) {
  const r = G.play(S, now(), i, stars); log('game', { game: C.jobs[i].game, stars, saved: Math.round(r.saved / 1000), wild: r.wild });
  if (r.saved) toast(`${span(r.saved)} saved`); if (r.wild) toast(`Wildcard: ${C.wilds[r.wild].name}`, 'It is in Action.'); present(r.out); save();
}
async function playJob() {
  const i = S.job?.i; if (i === undefined || S.played[i] !== undefined || Games.busy()) return; const D = G.disease(S), g = C.jobs[i].game;
  log('game_opened', { game: g });
  const r = await Games[g]({ me: S.face, prize, noise: C.noise, need: D?.need, needs: D ? [D.need, ...C.needs] : C.needs });
  if (!r) return left_(g); settle(i, r.stars); if (S.job) running(); else close(); loop(); setTimeout(next, 100);
}
async function pitch(i) {
  close(); const v = C.investors[i], d = G.disease(S); log('pitch_opened', { seat: i });
  const r = await Games.pitch({ me: S.face, inv: v, slides: [d ? `We start with ${d.s}` : S.tgt !== null ? `We go after ${G.target(S).n}` : `We have ${G.asset(S).tech}`, G.asset(S).what.split('. ')[0], `We need ${usd(G.seatValue(i))}`], prize: `Worth ${plus(G.seatValue(i))}` });
  if (!r) return left_('pitch'); const o = G.pitch(S, now(), i, r.answer, r.hits); log('pitch_answered', { seat: i, answer: r.answer, hits: r.hits, ok: o.good, amount: o.amount }); render(); present(o.out);
}
async function study(i) {
  const again = view === 'decide', r0 = C.reports[i]; if (!S.reports[i]) { G.buyReport(S, i); log('report_bought', { report: i }); } close(); render();
  const D = G.disease(S), T = G.fill(S, '{target}'), r = await Games[r0.game]({ me: S.face, target: T, fact: S.fact, claims: C.claims.map(c => [c[0], G.fill(S, c[1])]), plan: `${G.asset(S).tech}, aimed at ${T}, for ${D ? D.s : 'a disease you will choose'}.` });
  if (!r) { toast('The report is paid', 'Finish it any time in Research.'); return left_(r0.game); }
  const o = G.report(S, now(), i, r.ok); log('report_filed', { report: i, ok: r.ok, stars: r.stars }); render(); present(o.out); if (again && !S.job) push(() => decide());
}
async function hiring(from) {
  ret = from === 'staff' ? () => S.job ? null : staff() : from === 'run' ? () => S.job && running() : null; close();
  const all = mix(G.pool(S)), real = [...all.filter(m => m.kind === 'agent'), ...all.filter(m => m.good.includes(S.next)), ...all].filter((m, i, a) => a.indexOf(m) === i).slice(0, 3); log('hiring_opened');
  const cv = m => ({ id: m.id, name: m.name, type: m.type.split(',')[0], cv: m.cv, ref: m.ref, face: m.face, says: m.says });
  const r = await Games.swipe({ me: S.face, cvs: mix([...real.map(cv), ...mix(C.duds).slice(0, 5 - real.length)]) });
  if (!r) return left_('swipe'); log('game', { game: 'swipe', stars: r.stars, kept: r.kept.map(k => k.id || 'dud') }); references(r);
}
function references(r) {
  const ok = r.kept.filter(k => k.id), bad = r.kept.filter(k => !k.id);
  show('refs', ok.length ? 'You called the references' : 'Nobody made it', `${bad.map(b => `<div class="item later">${Stage.face(b.face, 60)}<span><b>${b.name} is out</b><small>Reference: ${b.ref}</small></span></div>`).join('')}${ok.length ? `<h2>Bring one of them in</h2><p>${discount()}</p><div class="stack">${ok.map(k => { const m = G.member(k.id), cost = G.signing(S, k.id), no = cost > S.cash || cost > G.free(S); return `<button class="item" data-act="hire" data-id="${m.id}" ${no ? 'disabled' : ''}>${face(m.face, 76)}<span><b>${m.name}</b><small>${m.type}</small><em>${m.good.length ? `Good at ${m.good.map(g => C.jobs[g].good).join(', ')}. ` : ''}${m.kind === 'agent' ? 'Makes others 15% faster' : m.hire ? '40% off every job' : 'Paid per job'}${m.kind !== 'agent' && G.cut(S) ? `, <b class="hot">${G.cut(S)}% off for your hype</b>` : ''}</em></span><span class="end">${pay(cost)}<small>to sign</small></span></button>`; }).join('')}</div>` : '<p>You shredded everyone who could do the work. It happens to larger companies.</p>'}`, { foot: btn('close', ok.length ? 'Nobody today' : 'Back') });
}
async function network() {
  if (S.met !== null) return; const cost = Math.ceil(C.labor * C.network.cost); if (cost > S.cash || cost > G.free(S)) return toast('Not now', 'The steps in this stage need that money.');
  log('conference_opened'); const r = await Games.badges({ me: S.face, asks: mix(C.asks.filter(a => a[0] === Math.min(4, S.next))), bystanders: C.bystanders, fill: t => G.fill(S, t), prize: 'Find two of three to win an introduction.' });
  if (!r) return left_('badges'); const o = G.network(S, now(), r.score, r.last); log('game', { game: 'badges', stars: r.score, intro: o.good }); render(); present(o.out);
}
async function market() {
  log('post_opened'); const n = S.next < 2 ? 0 : S.next < 4 ? 1 : 2, r = await Games.legal({ me: S.face, draft: C.drafts[n].map(x => Array.isArray(x) ? x.map(w => G.fill(S, w)) : G.fill(S, x)), name: S.name, readers: C.readers, bots: C.bots, have: ['an idea and a garage', 'a disease and a stack of papers', 'one experiment about to start'][n] });
  if (!r) return left_('legal'); log('game', { game: 'legal', stars: r.stars, wrong: r.wrong });
  if (S.post === null) present(G.post(S, now(), r.text, r.wrong)); else toast('Posted again', 'Nobody minded.'); render();
}

/* ---------- sharing ---------- */
let shot = null;
async function sharePage(f, tall = false) {
  const c0 = { title: f.title, copy: f.copy, quote: f.quote, company: S.name, scene: f.scene, gag: gag(f), stamp: `Month ${f.month} · ${usd(S.cash)} left` };
  const text = `${f.title}. ${f.quote ? `“${f.quote}” ` : ''}${f.copy}\n\n${S.name}, a biotech I run in BioVibe. Satire, mostly.`;
  shot = { f, tall, text, name: `biovibe-${f.key || f.kind}-${f.id}.png` };
  show('share', 'Share it', '<p id="shotBox">Drawing the picture…</p>');
  const c = await Cards.draw(c0, tall); if (view !== 'share' || shot.f !== f || shot.tall !== tall) return;
  let url = ''; try { url = c.toDataURL('image/png'); } catch (e) {}
  shot.canvas = c;
  show('share', 'Share it', `<div id="shotBox"></div><div class="rate two"><button data-act="wide" aria-pressed="${!tall}">For X</button><button data-act="tall" aria-pressed="${tall}">For messages</button></div>
    <a class="btn go" href="https://x.com/intent/post?text=${encodeURIComponent(text)}" target="_blank" rel="noopener" data-act="x">Write the post on X</a>
    <button class="btn" data-act="savepic" id="savepic" hidden>Save the picture</button>${btn('copytext', 'Copy the text')}
    <small id="shareNote">Touch and hold the picture to save it, then add it to your post. Sharing earns nothing except respect.</small>`);
  if (url) { const im = new Image(); im.src = url; im.alt = `${f.title}. ${f.copy}`; im.className = 'shot'; $('#shotBox').append(im); } else { c.className = 'shot'; $('#shotBox').append(c); }
  const d = await window.claude?.use?.('downloads').catch(() => null); if (d && $('#savepic')) { shot.save = d; $('#savepic').hidden = false; }
}

/* ---------- actions ---------- */
const waiting = [];
function toast(t, c = '') { waiting.push([t, c]); if (waiting.length > 3) waiting.shift(); pop(); }
function pop() {
  if (!waiting.length || busy() || $('#toasts').children.length) return; const [t, c] = waiting.shift(), d = document.createElement('div'), b = document.createElement('b');
  d.className = 'toast'; b.textContent = t; d.append(b, c); $('#toasts').append(d); setTimeout(() => { d.remove(); pop(); }, 2600);
}
const blocked = /\b(pfizer|novartis|roche|moderna|bayer|merck|sanofi|astrazeneca|theranos|genentech|eli lilly|nazis?|rape|rapist|hitler|fags?|faggots?|cunts?)\b|fuck|shit|nigg/i;
const badName = () => { const n = F.name.trim(); return n.length < 2 ? 'Give it at least two letters.' : blocked.test(n) ? 'That name is taken, or should be. Try another.' : ''; };
const act = {
  start() { page = 'found'; F.step = 0; log('guest_started'); if (pg.hidden) render(); else close(); },
  signup() { log('signup_opened'); signup(); },
  claudein() { account = true; log('signed_up'); if (!S) page = 'found'; send(); close(); toast('Signed up', 'Your company now follows you.'); },
  terms() { log('terms_opened'); terms(); },
  face(d) { F.face = +d.i; beep(440 + d.i * 50); render(); },
  roll() { F.name = mix(C.names.filter(n => n !== F.name))[0]; ideas = mix(C.names).slice(0, 4); log('name_rolled'); beep(520, 620); render(); }, idea(d) { F.name = d.n; beep(520); render(); },
  picked(d) { F[d.k] = +d.i; beep(480 + d.i * 40); log('backstory', { [d.k]: +d.i }); render(); },
  fback() { if (F.step) F.step--; else page = 'land'; render(); },
  fnext() { if (F.step === 1) { const bad = badName(); if (bad) { $('#ferr').textContent = bad; return; } } F.step++; log('founding_step', { step: F.step }); render(); },
  found() {
    const n = F.name.trim().replace(/\s+/g, ' ');
    S = G.found({ ...F, name: n }, Date.now()); draft = null; queue = []; tab = 'hq'; shownCash = null;
    log('company_founded', { background: F.background, city: F.city, asset: F.asset, face: F.face, ownName: !C.names.includes(n) }); render(); present([S.feed[0]]);
  },
  tab(d) { tab = d.k; log('tab', { tab }); root.dataset.tab = ''; render(); },
  decide() { draft = null; decide(); },
  choose(d) { draft.choice = d.k; draft.q = d.q === undefined ? undefined : +d.q; log('option', { job: C.jobs[draft.i].id, option: d.k }); beep(480); choose(true); },
  go() { staff(); }, back() { choose(); },
  assign(d) { const m = G.member(d.id); if (m.kind === 'agent') { if (draft.help.includes(d.id)) draft.help = []; else if (G.slots(S)) draft.help = [d.id]; } else draft.who = d.id; log('assigned', { who: d.id }); beep(500); staff(true); },
  second() { const k = draft.order.find(x => !G.sound(S, draft.i, x)); G.useWild(S, now(), 'second'); draft.cut = k; if (draft.choice === k) draft.choice = null; log('wildcard', { k: 'second' }); choose(true); },
  book() {
    const top = S.feed.length, i = S.next, j = G.book(S, now(), draft.choice, draft.who, draft.help);
    log('booked', { job: C.jobs[i].id, option: j.choice, ok: j.ok, h: j.h, r: j.r, lead: j.who, help: j.help, cost: j.spent, seconds: j.total }); draft = null; tab = 'hq';
    running(); reveal(j, 'Decision made'); shownCash = null;
    const news = S.feed.filter(f => f.id > top).reverse(), game = i > 1 && S.played[i] === undefined; setTimeout(() => { present(news); if (game) push(playJob); }, game || news.length ? 1900 : 0);
  },
  run() { log('run_opened'); running(); }, playjob() { playJob(); },
  join(d) { const q = G.join(S, now(), d.id); log('joined', { who: d.id, cost: q.cost }); beep(500, 700); toast(`${G.member(d.id).name} is on it`); running(true); },
  person(d) { log('person_opened', { who: d.id }); person(d.id); }, stage(d) { log('stage_opened', { stage: +d.n + 1 }); stagePage(+d.n); },
  fund() { log('fund_opened'); fund(); }, pitch(d) { pitch(+d.i); }, research() { research(); }, study(d) { study(+d.i); },
  hiring(d) { hiring(d.from); }, hire(d) { const o = G.hire(S, now(), d.id); log('hired', { who: d.id }); close(); present(o); back(); }, network() { network(); }, market() { market(); },
  wild(d) { if (d.k === 'intro') return fund(); if (d.k === 'second') return S.next < 5 && !S.job ? decide() : toast('Not yet', 'Use it on your next decision.'); const fx = G.useWild(S, now(), d.k); log('wildcard', { k: d.k }); beep(660, 880, 1100); if (fx) reveal(fx, C.wilds[d.k].name); else toast(C.wilds[d.k].name, 'The job is running faster.'); if (view === 'run') running(true); else render(); },
  feed() { log('feed_opened'); feedPage(); },
  story(d) { const f = S.feed.find(x => x.id === +d.id); log('card_opened', { card: f.kind, key: f.key || f.title }); whacks = 0; full(f); },
  uncard() { uncard(); },
  whack() { whacks++; const f = S.feed.find(x => x.id === S.job?.fix); if (!f) return uncard(); beep(300 + whacks * 60); $('#wh').style.width = whacks / 8 * 100 + '%'; Stage.set(card.querySelector('.scenec'), f.scene, gag(f)); const a = card.querySelector('.pict'); a.classList.remove('jolt'); void a.offsetWidth; a.classList.add('jolt'); if (whacks >= 8) { const b = G.fix(S, now()); log('trouble_handled', { saved: Math.round(b / 1000) }); uncard(); toast('Fixed', `${span(b)} saved.`); } },
  share(d) { const f = S.feed.find(x => x.id === +d.id); log('share_opened', { card: f.kind, key: f.key || f.title }); if (!card.hidden) { card.hidden = true; card.innerHTML = ''; pg.inert = false; } if (view === 'run') ret = () => S.job && running(); sharePage(f); },
  wide() { sharePage(shot.f, false); }, tall() { sharePage(shot.f, true); },
  x() { log('share_x', { key: shot.f.key || shot.f.title }); },
  async copytext() { log('share_copy', { key: shot.f.key || shot.f.title }); try { await navigator.clipboard.writeText(shot.text); $('#shareNote').textContent = 'Copied. It reads better with the picture.'; } catch (e) { $('#shareNote').textContent = shot.text; } },
  async savepic() { log('share_save', { key: shot.f.key || shot.f.title }); try { const data = await new Promise(r => shot.canvas.toBlob(r, 'image/png')); await shot.save.save({ filename: shot.name, data }); } catch (e) { $('#shareNote').textContent = 'The picture was not saved. Touch and hold it instead.'; } },
  books() { log('books_opened'); books(); }, hype() { log('hype_opened'); hypePage(); }, risk() { log('risk_opened'); riskPage(); }, settings() { settings(); }, close() { close(); back(); },
  finale() { log('finale_opened'); finale(); },
  rate(d) { fb[d.k] = d.v; fb.text = $('#fbtext')?.value; finale(true); },
  feedback() { fb.text = $('#fbtext').value.trim(); log('feedback', fb); S.rated = true; save(); send(); finale(true); },
  restart(d, b) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Really? Tap again to close it for good'; return; } log('company_closed'); send(); S = null; draft = null; queue = []; ret = null; fb = {}; page = 'found'; shownCash = null; L = { sid: Math.random().toString(36).slice(2, 10), n: 0, events: [] }; F.step = 0; F.name = mix(C.names)[0]; log('new_company'); close(); },
  t_finish() { if (!S.job) return; S.job.hit = 0; S.job.card = 0; S.skew += Math.max(0, S.job.due - now()) + 50; log('tool', { tool: 'finish' }); close(); loop(); },
  t_trouble() { if (!S.job) return; S.job.hit = now(); log('tool', { tool: 'trouble' }); close(); loop(); },
  t_hype() { S.hype = Math.min(100, S.hype + 20); log('tool', { tool: 'hype' }); close(); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  if (b.dataset.act !== 'x') e.preventDefault();
  try { act[b.dataset.act](b.dataset, b); } catch (err) { if (!(err instanceof TypeError)) toast('Not possible', err.message); else console.error(err); log('refused', { act: b.dataset.act, why: err.message }); }
  save();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !Games.busy()) { if (!card.hidden) uncard(); else if (!pg.hidden) act.close(); } });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'f_name') { F.name = t.value; Stage.set($('.art .scenec'), 'creator', preview()); $('#ferr').textContent = ''; } else if (t.id === 'fbtext') fb.text = t.value;
  else if (t.id === 'o_sound') opts.sound = t.checked; else if (t.id === 'o_calm') { opts.calm = t.checked; document.body.classList.toggle('calm', t.checked); }
  save();
});
addEventListener('error', e => log('crash', { why: String(e.message).slice(0, 120) }));
addEventListener('unhandledrejection', e => log('crash', { why: String(e.reason?.message || e.reason).slice(0, 120) }));

/* ---------- time ---------- */
function clock() {
  if (!S || !S.job) return; const j = S.job, rest = j.due - now(), w = Math.min(100, 100 - rest / (j.total * 10)) + '%';
  document.querySelectorAll('.fillx').forEach(x => x.style.width = w); document.querySelectorAll('.leftx').forEach(x => x.textContent = span(rest));
}
function loop() {
  if (!S) return;
  const out = G.tick(S, now());
  if (out.length) {
    out.forEach(f => log('event', { kind: f.kind, key: f.key || f.title }));
    present(out); if (out.some(f => f.key === 'stage_1')) push(finale);
    if (!Games.busy() && card.hidden) { if (view === 'run') S.job ? running(true) : close(); else if (view === 'person') close(); else if (pg.hidden) render(); } save();
  } else if (view === 'run' && !S.job && !Games.busy() && card.hidden) close();
  clock();
}
setInterval(loop, 250);

/* ---------- start ---------- */
function load(d) { S = d.S || null; L = d.L || L; opts = { ...opts, ...d.opts }; F = { ...F, ...d.F }; page = d.page || 'land'; account = !!d.account; }
function boot(hot = {}) {
  let d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (hot.save && (!d || hot.save.at > d.at)) d = hot.save;
  if (d && (!d.S || d.S.v === 3)) load(d); else d = null;
  window.claude?.hot?.snapshot?.(() => ({ save: pack() }));
  log(d ? 'returned' : 'landing_opened', { width: innerWidth, touch: 'ontouchstart' in window, x: /Twitter/i.test(navigator.userAgent), loadMs: Math.round(performance.now()) });
  render(); if (S && S.next >= 5 && !S.rated) push(finale); loop(); connect();
}
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
}
