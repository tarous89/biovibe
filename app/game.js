{
const C = CONTENT, G = Engine, $ = q => document.querySelector(q), root = $('#root'), sheet = $('#sheet'), body = $('#sheetBody'), card = $('#card');
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const usd = n => (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US'), plus = n => `<b class="in">+${usd(n)}</b>`, pay = n => `<b class="out">${n ? usd(n) : 'Free'}</b>`;
const span = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return s < 60 ? `${s} s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const who = i => i < 0 ? (S ? S.face : F.face) : i, spot = i => `background-position:${(i % 5) * 25}% ${Math.floor(i / 5) * 100 / 3}%`;
const face = (i, z = 52, tag = 'span', more = '') => `<${tag} class="face" style="--z:${z}px;${spot(who(i))}" ${more}></${tag}>`, ico = Art.icon;
const KEY = 'biovibe.stage1.v2', JOBICON = ['glass', 'star', 'cup', 'check', 'flask'];
let S = null, tab = 'hq', queue = [], draft = null, shownCash = null, page = 'land', fb = {};
let F = { name: C.names[Math.floor(Math.random() * C.names.length)], face: 4, background: 0, city: 0, asset: 0 };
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
      if (old && old.exists && !S && page === 'land') { try { const d = JSON.parse(old.data().save); if (d.S?.v === 2) { load(d); log('restored_from_account'); render(); } } catch (e) {} }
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
const TABS = [['hq', 'HQ', 'home'], ['roadmap', 'Roadmap', 'map'], ['resources', 'Resources', 'people'], ['action', 'Action', 'bolt']];
function render() {
  document.body.classList.toggle('calm', opts.calm);
  if (!S) { root.innerHTML = page === 'found' ? founding() : landing(); root.dataset.tab = page; return; }
  const keep = $('.pane')?.scrollTop || 0, same = root.dataset.tab === tab; root.dataset.tab = tab;
  root.innerHTML = `<header><button class="me" data-act="settings" aria-label="Company and settings">${face(-1, 40)}<span><b>${esc(S.name)}</b><small>${C.city[S.pick[1]][0]} · Month ${S.month}</small></span></button>
    <button class="stat" data-act="books" aria-label="Cash ${usd(S.cash)}, open books">${ico('coin', 26)}<b id="cash">${usd(S.cash)}</b></button>
    <button class="stat" data-act="hype" aria-label="Hype ${Math.round(S.hype)}">${ico('flame', 26)}<b>${Math.round(S.hype)}</b></button></header>
    <div class="pane ${tab}">${{ hq, roadmap, resources, action }[tab]()}</div>
    <nav aria-label="Main">${TABS.map(([k, n, i]) => `<button data-act="tab" data-k="${k}" ${tab === k ? 'aria-current="page"' : ''}>${ico(i, 30, tab === k ? '' : 'rest')}<span>${n}</span>${k === 'action' && tab !== k && hint() ? '<i class="dot"></i>' : ''}</button>`).join('')}</nav>`;
  if (shownCash !== null && S.cash > shownCash) fly(S.cash - shownCash); shownCash = S.cash;
  const p = $('.pane'); if (same) p.scrollTop = keep; else if (tab === 'roadmap') p.scrollTop = 99999; clock();
}
const hint = () => !S.closed && [...Array(G.seatsOpen(S)).keys()].some(i => !S.seats[i]);
function fly(n) { const d = document.createElement('b'); d.textContent = '+' + usd(n); $('#fly').append(d); setTimeout(() => d.remove(), 1500); beep(784, 988, 1175); }

const landing = () => `<div class="land"><div class="hero"><h1 class="logo">BioVibe</h1>
  ${[[1, 24, 78, 5], [5, 70, 84, 7], [18, 46, 70, 6]].map(([l, x, y, d]) => `<span class="mover" style="left:${x}%;top:${y}%;--d:${d}s">${Art.walker(Art.looks[l], 72)}</span>`).join('')}<p class="note">You have $3,000, a garage and a drug that might work.</p></div>
  <div class="landfoot"><h2>Take it to approval before the money runs out</h2>${btn('start', 'Start as a guest', 'go')}${btn('signup', 'Sign up')}<p class="s legal">By playing you agree to the <button class="link" data-act="terms">terms</button>, including gameplay tracking.</p></div></div>`;
const left = () => C.grant - C.background[F.background][1] - C.city[F.city][1] - C.asset[F.asset][1];
const PICKS = { asset: ['Your drug idea', 'pill'], background: ['Your education', 'papers'], city: ['Your city', 'home'] };
function founding() {
  return `<div class="pane stack"><h2>Who is behind this?</h2>
    <div class="faces" role="group" aria-label="Your face">${[0, 1, 2, 3, 4, 5].map(i => face(i, 0, 'button', `data-act="face" data-i="${i}" aria-pressed="${F.face === i}" aria-label="Face ${i + 1}"`)).join('')}</div>
    <div class="field"><label for="f_name">Company name</label><div class="row"><input id="f_name" type="text" maxlength="28" autocomplete="off" value="${esc(F.name)}"><button class="btn fix" data-act="roll">Roll</button></div></div>
    ${Object.keys(PICKS).map(k => { const x = C[k][F[k]]; return `<button class="item" data-act="pick" data-k="${k}">${ico(PICKS[k][1], 40)}<span><small>${PICKS[k][0]}</small><b>${x[0]}</b></span>${pay(x[1])}<i class="chev"></i></button>`; }).join('')}
    <p class="blurb">${C.assets[F.asset].what}</p></div>
    <div class="foot"><div class="purse"><span>Left to run the company</span><b>${usd(left())}</b></div><p class="err" id="ferr" role="alert">${left() < 0 ? 'That backstory costs more than you have.' : ''}</p>${btn('found', 'Open the garage', 'go', left() < 0 ? 'disabled' : '')}</div>`;
}
function pickSheet(k) {
  show(head(PICKS[k][0]) + `<div class="stack">${C[k].map((x, i) => `<button class="item ${F[k] === i ? 'sel' : ''}" data-act="picked" data-k="${k}" data-i="${i}"><span><b>${x[0]}</b><small>${k === 'asset' ? C.assets[i].what : k === 'city' ? (x[3] > 1 ? `Studies cost ${Math.round((x[3] - 1) * 1000) / 10}% more` : 'Studies cost the normal price') : ['Several browser tabs, one long winter', 'They have a very good canteen', 'You mention it in the first minute', 'You mention it before your name', 'You mention not finishing it even earlier'][i]}</small></span><span class="end">${pay(x[1])}${x[2] ? `<small class="hot">+${x[2]} hype</small>` : ''}</span></button>`).join('')}</div>`, 'pick');
}

/* HQ */
const SPOTS = { you: [50, 66, 9], enzo: [22, 80, 26], kevin: [78, 58, 14], hania: [66, 82, 12], weiss: [34, 60, 8], lin: [84, 84, 10], marta: [14, 58, 9], sen: [60, 92, 14], jan: [38, 92, 18] };
function scene() {
  return `<div class="scene">${S.next >= 5 ? `<i class="deco" style="left:71%;top:37%">${ico('flask', 34)}</i>` : ''}${S.seats[0] ? `<i class="deco" style="left:29%;top:36%">${ico('cup', 28)}</i>` : ''}
    ${Object.keys(S.crew).map(id => { const m = G.member(id), [x, y, dx] = SPOTS[id], busy = working(id), l = m.face < 0 ? S.face : m.face; return `<button class="mover ${busy ? 'busy' : ''}" style="left:${x}%;top:${y}%;--dx:${dx * 2}px;--d:${4 + dx % 5}s" data-act="person" data-id="${id}" aria-label="${m.name}${busy ? ', working' : ''}">${busy ? `<span class="work">${ico(JOBICON[S.job.i], 24)}</span>` : ''}${Art.walker(Art.looks[l], 62)}<span class="tag">${m.name.replace(/^Dr (\w+).*/, 'Dr $1').split(' ').slice(0, m.name.startsWith('Dr') ? 2 : 1).join(' ')}</span></button>`; }).join('')}</div>`;
}
const working = id => !!S.job && (S.job.who === id || S.job.help.includes(id));
function jobCard() {
  if (S.job) {
    const j = S.job, J = C.jobs[j.i], bad = S.feed.find(f => f.id === j.fix && !f.fixed), m = G.member(j.who);
    return `<section class="task run"><div class="row">${ico(JOBICON[j.i], 46, 'fix')}<div><h2>${J.title}</h2><small>${m.id === 'you' ? 'You are' : m.name + ' is'} on it${j.help.length ? `, with ${j.help.map(h => G.member(h).name).join(' and ')}` : ''}</small></div></div>
      <div class="clock"><div class="bar"><i id="fill"></i></div><b id="left">…</b></div>
      ${S.played[j.i] === undefined ? btn('playjob', `Do your part <small>saves up to 15%</small>`, 'go') : ''}${bad ? btn('story', bad.title, 'warn', `data-id="${bad.id}"`) : ''}</section>`;
  }
  if (S.next < 5) { const J = C.jobs[S.next]; return `<section class="task"><div class="row">${ico(JOBICON[S.next], 58, 'fix')}<div><small>Step ${J.id}</small><h2>${J.title}</h2><p>${J.task}</p></div></div><div class="meter5">${C.jobs.map((_, i) => `<i class="${i < S.next ? 'ok' : ''}"></i>`).join('')}</div>${btn('decide', 'Decide', 'go')}</section>`; }
  return `<section class="task"><div class="row">${ico('trophy', 58, 'fix')}<div><h2>Stage 1 is done</h2><p>You have a disease, a plan and one curve.</p></div></div>${btn('finale', 'See how you did', 'go')}</section>`;
}
const pic = f => f.prop ? `<span class="face prop k-${f.kind}" style="--z:46px">${ico(f.prop, 34)}</span>` : face(f.face ?? -1, 46);
const story = f => `<button class="item" data-act="story" data-id="${f.id}">${pic(f)}<span><b>${esc(f.title)}</b><small>${esc(f.copy)}</small></span></button>`;
const hq = () => scene() + `<div class="pad">${jobCard()}<div class="row sec"><h2>Company feed</h2>${S.feed.length > 3 ? '<button class="link fix" data-act="feed">See all</button>' : ''}</div><div class="stack">${S.feed.slice(0, 3).map(story).join('')}</div></div>`;

/* Roadmap */
const STOPS = [[30, 372], [84, 336], [34, 300], [88, 264], [36, 228], [82, 178], [30, 142], [84, 106], [36, 70], [72, 34]];
const here = () => S.next >= 5 ? 1 : 0;
function roadmap() {
  return `<div class="world"><img src="${Art.world(120, 400, STOPS, here())}" alt="">${C.stages.map((s, n) => { const [x, y] = STOPS[n], at = n === here(); return `<button class="node ${n < here() ? 'ok' : at ? 'on' : ''}" style="left:${x / 1.2}%;top:${y / 4}%" data-act="stage" data-n="${n}">${at ? `<span class="pin">${face(-1, 44)}</span>` : ''}<i>${n < here() ? '✓' : n + 1}</i><b>${s[0]}</b></button>`; }).join('')}</div>`;
}
function stageSheet(n) {
  const s = C.stages[n];
  const list = n ? s[3].map((t, i) => `<li><i>${n + 1}.${i + 1}</i><span><b>${t}</b></span></li>`).join('') : C.jobs.map((j, i) => { const done = i < S.next, on = i === S.next; return `<li class="${done ? 'ok' : on ? 'on' : ''}"><i>${done ? '✓' : j.id}</i><span><b>${s[3][i]}</b><small>${done ? (i === 1 ? `You chose ${G.disease(S).s}` : S.choices[i].ok ? 'Done' : 'Done, and a risk went into Discovery') : on ? (S.job ? 'Running now' : 'Next') : span(C.seconds[i] * 1000)}</small></span></li>`; }).join('');
  show(head(`${n + 1}. ${s[0]}`) + `<div class="facts"><div>${ico('calendar', 30)}<b>${s[1]}</b><small>of waiting</small></div><div>${ico('pill', 30)}<b>${s[2] ? s[2] + '%' : 'Low'}</b><small>${s[2] ? 'of drugs end here' : 'risk of losing the drug'}</small></div></div><ol class="steps">${list}</ol><p class="blurb">${s[4]}</p>${n === 0 && S.next < 5 && !S.job ? btn('decide', 'Decide the next step', 'go') : n ? '<p class="s">Not playable in this version yet.</p>' : ''}`, 'stage');
}

/* Resources */
function resources() {
  const ids = Object.keys(S.crew), total = G.sum(ids.map(id => S.crew[id].paid));
  return `<div class="pad"><div class="row sec top"><h2>Working for you</h2><span class="fix s">Paid so far <b class="out">${usd(total)}</b></span></div><div class="stack">${ids.map(id => { const m = G.member(id), busy = working(id), cost = busy ? (S.job.who === id ? S.job.fee : Math.ceil(C.labor * C.agents.fee)) : 0; return `<button class="item res ${busy ? 'busy' : ''}" data-act="person" data-id="${id}">${face(m.face, 54)}<span><b>${m.name}</b><small>${m.type}</small><em>${busy ? `${C.jobs[S.job.i].id} ${C.jobs[S.job.i].task}` : m.idle}</em>${busy ? '<span class="bar thin"><i class="fillx"></i></span>' : ''}</span><span class="end"><b class="out">${usd(S.crew[id].paid)}</b><small>${busy ? (cost ? `${usd(cost)} now` : 'free') : 'paid'}</small></span></button>`; }).join('')}
    <div class="item res">${`<span class="face prop k-hire" style="--z:54px">${ico('scope', 40)}</span>`}<span><b>Microscope</b><small>Equipment, formerly a school’s</small><em>${S.job?.i === 4 ? '1.5 Run the first discovery experiment' : 'Holding down a stack of papers'}</em></span><span class="end"><b class="out">$0</b><small>paid</small></span></div></div>
    ${btn('hiring', S.next < 1 ? 'Hiring opens after step 1.1' : 'Find someone', 'go', S.next < 1 || S.next > 4 || !G.pool(S).length ? 'disabled' : '')}</div>`;
}

/* Action */
function action() {
  const over = S.next >= 5, seat = [...Array(G.seatsOpen(S)).keys()].find(i => !S.seats[i]), rep = C.reports.findIndex((_, i) => S.reports[i]?.ok === undefined), tkt = Math.ceil(C.labor * C.network.cost);
  const T = [
    ['fund', 'Fundraising', 'coin', S.closed ? 'Round closed' : seat !== undefined ? `Pitch ${seat ? C.investors[seat].name : 'your parents'}` : 'Get more hype first', S.closed ? '' : seat !== undefined ? plus(G.seatValue(seat)) : '', S.closed],
    ['research', 'Research', 'glass', rep < 0 ? 'All reports filed' : C.reports[rep].name, rep < 0 ? '' : S.reports[rep] ? '<b class="out">Paid</b>' : pay(C.reports[rep].cost), 0],
    ['network', 'Networking', 'badge', S.met === null ? 'Badge blackout' : 'Conference is over', S.met === null ? pay(tkt) : '', S.met !== null || over],
    ['hiring', 'Hiring', 'people', S.next < 1 ? 'After step 1.1' : 'Swipe to hire', S.next < 1 ? '' : pay(0), S.next < 1 || over || !G.pool(S).length],
    ['market', 'Marketing', 'horn', S.post === null ? 'Legal is typing' : 'Again, just for fun', S.post === null ? '<b class="in">+2 hype</b>' : '', over]];
  return `<div class="pad"><h2 class="sec top">What now?</h2><div class="tiles">${T.map((t, i) => `<button class="tile2 t${i}" data-act="${t[0]}" ${t[5] ? 'disabled' : ''}>${ico(t[2], i ? 48 : 62)}<span><b>${t[1]}</b><small>${t[3]}</small></span><em>${t[4]}</em></button>`).join('')}</div>
    <h2 class="sec">Wildcards</h2>${S.wilds.length ? `<div class="hand">${S.wilds.map((k, i) => `<button class="wild" style="--i:${i}" data-act="wild" data-k="${k}">${ico(C.wilds[k].icon, 52, 'bob')}<b>${C.wilds[k].name}</b><small>${C.wilds[k].text}</small></button>`).join('')}</div>` : `<div class="hand"><div class="wild none">${ico('lock', 40)}<b>Empty hand</b><small>Win three stars in a step, or work the room at a conference.</small></div></div>`}</div>`;
}

/* ---------- sheets ---------- */
const head = t => `<div class="head"><h2 id="sheetTitle">${t}</h2><button class="x" data-act="close" aria-label="Close">×</button></div>`;
let view = null;
function show(html, name, keep) { const y = keep ? body.scrollTop : 0; view = name; body.innerHTML = html; if (!sheet.open) sheet.showModal(); body.scrollTop = y; clock(); }
function close() { if (sheet.open) sheet.close(); }
sheet.addEventListener('close', () => { if (sheet.open) return; view = null; body.innerHTML = ''; render(); setTimeout(next, 200); });
sheet.addEventListener('click', e => { if (e.target === sheet) close(); });
const busy = () => sheet.open || !card.hidden || Games.busy();
function next() { if (!busy() && queue.length) queue.shift()(); else if (!busy()) pop(); }
const push = f => { queue.push(f); setTimeout(next, 60); };

function decide() {
  const i = S.next; if (S.job || i > 4) return;
  if (i === 1 && S.played[1] === undefined) { close(); return dating(); }
  if (!draft || draft.i !== i) draft = { i, choice: null, who: null, help: [], cut: null, order: G.options(S, i).map(o => o[0]).sort(() => Math.random() - 0.5) };
  log('decision_shown', { job: C.jobs[i].id }); choose();
}
const banner = (scene, icon) => `<div class="band" style="background-image:url(assets/${scene}.webp)">${ico(icon, 92, 'bob')}</div>`;
const SCENES = ['attic', 'conference', 'conference', 'pitch', 'lab'];
function choose(keep) {
  const { i, order } = draft, J = C.jobs[i], c = J.clue, filed = c && S.reports[c.report]?.ok !== undefined, R = c && C.reports[c.report], O = G.options(S, i);
  show(banner(SCENES[i], JOBICON[i]) + head(G.fill(S, J.ask)) + `<p>${G.fill(S, J.brief)}</p>
    ${filed ? `<p class="clue">${ico(R.icon, 30)}<span>${c.fact ? c[S.fact ? 'yes' : 'no'] : c.text}</span></p>` : c ? `<button class="clue ask" data-act="study" data-i="${c.report}">${ico(R.icon, 30)}<span><b>${R.name}</b> first?</span>${S.reports[c.report] ? '<b class="out">Paid</b>' : pay(R.cost)}</button>` : ''}
    <div class="stack">${order.map(k => { const o = O.find(x => x[0] === k), x = G.funded(i, k) ? Math.ceil(C.study[i] * C.fundedShare) : 0, d = i === 1 && G.asset(S).inds['ABC'.indexOf(k)]; return `<button class="opt ${draft.cut === k ? 'cut' : ''}" data-act="choose" data-k="${k}" ${draft.cut === k ? 'disabled' : ''}><b>${o[1]}</b>${o[2] ? `<small>${o[2]}</small>` : ''}${d ? `<span class="rates">${C.criteria.map((t, q) => `<span><small>${t}</small>${S.seen?.['ABC'.indexOf(k)].includes(q) ? Games.pips(d.r[q][0]) : '<em>not asked</em>'}</span>`).join('')}</span>` : ''}${x ? `<b class="out tagx">Costs ${usd(x)} more</b>` : ''}</button>`; }).join('')}</div>
    ${S.wilds.includes('second') && !draft.cut ? btn('second', 'Use Second opinion', '') : ''}`, 'decide', keep);
}
function staff(keep) {
  const { i, choice, who: w, help } = draft, q = w && G.quote(S, i, w, help.length, choice), base = G.study(S, i, G.funded(i, choice)), cost = q ? q.study + q.labor : base, rest = G.reserve(S, i + 1), lead = S.seats[0] || S.closed || i === 4 ? 0 : C.round.min;
  const poor = cost > S.cash, tight = !poor && cost > G.study(S, i) && S.cash - cost < rest - lead, full = help.length >= G.slots(S);
  const row = id => { const m = G.member(id), ai = m.kind === 'agent', x = ai ? null : G.quote(S, i, id, 0, choice), on = ai ? help.includes(id) : w === id; return `<button class="item hand1 ${on ? 'sel' : ''}" data-act="assign" data-id="${id}" aria-pressed="${on}">${face(m.face, 54)}<span><b>${m.name}</b><small>${m.type}</small><em>${ai ? '15% faster. Slightly more trouble' : `${x.risk}% chance of trouble${x.good ? ` · <b class="in">good at ${C.jobs[i].good}</b>` : ''}`}</em></span><span class="end">${pay(ai ? Math.ceil(C.labor * C.agents.fee) : x.labor)}<small>${ai ? 'helps' : span(x.seconds * 1000)}</small></span></button>`; };
  show(head('Who works on this?') + `<p class="s">Pick one person to lead. An AI agent can help, but cannot lead.</p><div class="stack">${[...G.people(S), ...G.agents(S)].map(row).join('')}</div>
    ${i === 4 && !S.closed ? `<p class="blurb">Starting this closes your round for good. ${S.seats[0] ? '' : 'Your parents will sign automatically. '}</p>` : ''}
    <div class="foot in-sheet"><div class="sumup"><span>Study <b class="out">${usd(base)}</b></span><span>People <b class="out">${usd(q ? q.labor : 0)}</b></span><span>Trouble <b>${q ? q.risk : 0}%</b></span></div>
    ${poor ? `<p class="err">You have ${usd(S.cash)}. ${S.seats[0] || S.closed ? 'Do it yourself or pick a cheaper option.' : 'Pitch your parents first.'}</p>` : tight ? '<p class="err">That would leave the rest of this stage unpaid. Pick cheaper help.</p>' : ''}
    <div class="row">${btn('back', 'Back', 'fix')}${btn('book', w ? `Start · ${span(q.seconds * 1000)}` : 'Pick who leads', 'go', !w || poor || tight ? 'disabled' : '')}</div></div>`, 'staff', keep);
}
function person(id) {
  const m = G.member(id), on = working(id), j = S.job, J = on && C.jobs[j.i];
  show(`<div class="head"><span class="fix">${face(m.face, 84)}</span><span><h2 id="sheetTitle">${m.id === 'you' ? 'You' : m.name}</h2><small>${m.type}</small></span><button class="x" data-act="close" aria-label="Close">×</button></div>
    <div class="book"><div><span>Working on</span><b>${on ? J.task : m.idle}</b></div><div><span>Time left</span><b ${on ? 'class="leftx"' : ''}>${on ? '…' : 'Available'}</b></div><div><span>Cost of this job</span><b class="out">${on ? usd(j.who === id ? j.fee : Math.ceil(C.labor * C.agents.fee)) : usd(0)}</b></div><div><span>Paid so far</span><b class="out">${usd(S.crew[id].paid)}</b></div>${m.good.length ? `<div><span>Good at</span><b>${m.good.map(g => C.jobs[g].good).join(', ')}</b></div>` : ''}</div>
    <p class="blurb">“${m.line}”</p>${m.kind === 'agent' && j && !on ? (() => { const q = G.helpQuote(S, now(), id); return q ? btn('assist', `Put ${m.name} on the running job · ${usd(q.cost)}`, 'go', `data-id="${id}" ${q.cost > G.free(S) || q.cost > S.cash ? 'disabled' : ''}`) : ''; })() : ''}`, 'person');
}
function fund() {
  show(banner('pitch', 'coin') + head('Friends and family round') + `<p class="s">One pitch each. It closes for good when you start step 1.5.</p><div class="stack">${C.investors.map((v, i) => { const s = S.seats[i], locked = S.hype < C.round.seats[i] && !s, redo = s && !s.good && i && S.wilds.includes('intro') && !S.closed; return `<button class="item" data-act="pitch" data-i="${i}" ${(s && !redo) || locked || S.closed ? 'disabled' : ''}>${face(v.face, 50)}<span><b>${v.name}</b><small>${s ? (redo ? 'Your introduction gets you a second meeting' : s.good || !i ? 'Signed' : 'Wrote half a check') : S.closed ? 'Did not invest' : locked ? `Calls back at ${C.round.seats[i]} hype` : 'Has nine minutes for you'}</small></span>${s ? plus(redo ? G.seatValue(i) - s.amount : s.amount) : plus(G.seatValue(i))}</button>`; }).join('')}</div>`, 'fund');
}
function research() {
  show(banner('attic', 'glass') + head('Research') + `<p class="s">Every report is a small case. Solve it for a clue and 3 hype.</p><div class="stack">${C.reports.map((r, i) => { const d = S.reports[i]?.ok !== undefined, off = !d && (S.next >= 5 || (!S.reports[i] && (r.cost > S.cash || r.cost > G.free(S)))); return `<button class="item" data-act="study" data-i="${i}" ${d || off ? 'disabled' : ''}>${ico(r.icon, 44)}<span><b>${r.name}</b><small>${d ? 'Filed' : off && S.next < 5 ? 'Not now. The steps need that money' : r.pitch}</small></span>${d ? '' : S.reports[i] ? '<b class="out">Paid</b>' : pay(r.cost)}</button>`; }).join('')}</div>`, 'research');
}
function books() { show(head('The books') + `<div class="book">${S.books.map(b => `<div><span>${esc(b[0])}</span><b class="${b[1] > 0 ? 'in' : 'out'}">${b[1] > 0 ? '+' : ''}${usd(b[1])}</b></div>`).join('')}</div><div class="total"><span>In the bank</span><b>${usd(S.cash)}</b></div>${S.next < 5 ? `<p class="s">The steps left in this stage need ${usd(G.reserve(S))}. Extras can’t touch that money.</p>` : ''}`, 'books'); }
function hypeSheet() { show(head(`${Math.round(S.hype)} hype`) + `<div class="hot-m"><i style="width:${S.hype}%"></i>${C.round.seats.slice(1).map((x, i) => `<span style="left:${x}%" class="${S.hype >= x ? 'ok' : ''}">${face(C.investors[i + 1].face, 34)}<small>${x}</small></span>`).join('')}</div><p>Each face is an investor who calls back once you reach that number.</p><p class="s">Decisions, research and one post per stage raise it. Trouble and closing a round lower it.</p>`, 'hype'); }
function settings() {
  show(`<div class="head"><span class="fix">${face(-1, 64)}</span><span><h2 id="sheetTitle">${esc(S.name)}</h2><small>${C.city[S.pick[1]][0]} · ${C.asset[S.pick[2]][0]}</small></span><button class="x" data-act="close" aria-label="Close">×</button></div>
    <h3>Badges</h3><div class="shelf">${Object.entries(C.badges).map(([k, b]) => { const f = S.feed.find(x => x.key === k); return `<button ${f ? `data-act="story" data-id="${f.id}"` : 'disabled'} aria-label="${f ? b[0] : 'Not earned yet'}">${ico(f ? b[2] : 'lock', 40)}</button>`; }).join('')}</div>
    <label class="check">Sound <input type="checkbox" id="o_sound" ${opts.sound ? 'checked' : ''}></label><label class="check">Less motion <input type="checkbox" id="o_calm" ${opts.calm ? 'checked' : ''}></label>
    ${account ? '' : btn('signup', 'Sign up')}<div class="row"><claude-share></claude-share><claude-comment></claude-comment></div>
    <h3>Playtest tools</h3><p class="s">For reviewing this build. Using them is noted in the records.</p>
    ${btn('t_finish', 'Finish the running job now', '', S.job ? '' : 'disabled')}${btn('t_trouble', 'Cause trouble in the running job', '', S.job && !S.job.fix ? '' : 'disabled')}${btn('t_hype', 'Add 20 hype')}
    ${btn('terms', 'Terms')}${btn('restart', 'Close this company and start again')}`, 'settings');
}
function signup() {
  show(head('Sign up') + `<p>Keep your company on every device.</p>${btn('claudein', cloud ? 'Use my Claude account' : 'Use my Claude account · not available here', 'go', cloud ? '' : 'disabled')}
    <div class="soon">${['X', 'Google', 'Email'].map(x => `<span>${x}</span>`).join('')}</div><p class="s">X, Google and email arrive with the public version. ${cloud ? '' : 'You can start as a guest now. Your company is saved in this browser.'}</p>${S ? '' : btn('start', 'Start as a guest')}`, 'signup');
}
function terms() {
  show(head('Terms, first draft') + `<p><b>The game.</b> BioVibe is satire. The companies and people are invented. The diseases are real, but the ratings are simplified and are not medical or investment advice.</p>
  <p><b>What we record.</b> Playing means you agree that we record how you play, from the first screen: what you open, choose, answer, share and skip, how you do in the games, when, and your screen size. We use it to run and improve the game.</p>
  <p><b>What we leave out.</b> Your company name, your name, your email address and the text of your posts are not part of those records. What you write in the feedback box is.</p>
  <p><b>Where it goes.</b> In this test build your game is saved in this browser. If you are signed in to Claude and allowed to contribute to this page, your records and a copy of your game are also saved with the page. The page’s owner and editors can read the records.</p>
  <p><b>Money.</b> This build sells nothing. Game cash has no value, which it shares with several real companies.</p>${btn('close', 'Fair enough', 'go')}`, 'terms');
}
function finale(keep) {
  const good = S.choices.filter(c => c.ok).length, st = G.sum(S.played.map(x => x || 0)), f = S.feed.find(x => x.key === 'stage_1');
  const rate = (k, q, a) => `<div class="field"><b>${q}</b><div class="rate" role="group" aria-label="${q}">${a.map(x => `<button data-act="rate" data-k="${k}" data-v="${x}" aria-pressed="${fb[k] === x}">${x}</button>`).join('')}</div></div>`;
  show(banner('lab', 'trophy') + head('Discovery is next') + `<div class="facts three"><div><b>${good}/5</b><small>good decisions</small></div><div><b>${usd(S.cash)}</b><small>left</small></div><div><b>${st}/15</b><small>stars</small></div></div>
    <ol class="steps">${C.jobs.map((j, i) => { const c = S.choices[i], b = G.best(S, i), O = i === 1 ? G.asset(S).inds.map((d, k) => ['ABC'[k], d.n]) : G.options(S, i); return `<li class="${c.ok ? 'ok' : 'bad'}"><i>${c.ok ? '✓' : '!'}</i><span><b>${O.find(o => o[0] === c.choice)[1]}</b><small>${c.ok ? 'The evidence supports it' : `Better: ${O.find(o => o[0] === b)[1]}`}</small></span></li>`; }).join('')}</ol>
    <p class="blurb">${S.risk ? `You carry ${S.risk} points of extra risk into Discovery. Biology adds 14 of its own.` : 'You carry no extra risk into Discovery. Biology still adds 14 points of its own.'}</p>
    ${btn('share', 'Share the front page', 'go', `data-id="${f.id}"`)}
    <h3>Three questions before stage 2</h3>${S.rated ? '<p>Thank you. We read everything, including the pauses.</p>' : `${rate('laugh', 'Did it make you laugh?', ['No', 'A little', 'Yes'])}${rate('send', 'Would you send a card to someone?', ['No', 'Maybe', 'Yes'])}${rate('more', 'Do you want stage 2?', ['No', 'Maybe', 'Now'])}
    <div class="field"><label for="fbtext">What should change?</label><textarea id="fbtext" maxlength="600">${esc(fb.text || '')}</textarea></div>${btn('feedback', 'Send', '', fb.laugh && fb.send && fb.more ? '' : 'disabled')}`}
    ${btn('restart', 'Start another company')}`, 'finale', keep);
}

/* ---------- full-screen cards ---------- */
const LOOK = { open: ['#8fd3ff', 'star'], badge: ['#ffcf47', 'star'], job: ['#8fe3d0', 'papers'], memo: ['#c9b6ff', 'letter'], mishap: ['#ff9a85', 'papers'], pitch: ['#a8e58f', 'coin'], round: ['#a8e58f', 'coin'], report: ['#8fd3ff', 'papers'], hire: ['#ffd08a', 'star'], network: ['#ffb8d2', 'badge'], post: ['#c9b6ff', 'horn'] };
function full(f, fresh) {
  const [color, bits] = LOOK[f.kind], job = f.kind === 'job', trouble = f.kind === 'mishap' && !f.fixed && S.job?.fix === f.id, chips = [];
  if (f.cash) chips.push(f.cash > 0 ? plus(f.cash) : `<b class="out">${usd(f.cash)}</b>`); if (f.hype) chips.push(`<b class="hot">+${f.hype} hype</b>`); if (f.extra) chips.push(`<b class="late">+${span(f.extra)}</b>`);
  if (job) chips.push(f.ok ? '<b class="in">Good decision</b>' : '<b class="late">+10 risk in Discovery</b>');
  const O = job && G.options(S, f.job).find(o => o[0] === f.choice);
  root.inert = true; card.hidden = false; card.className = `k-${f.kind} ${trouble ? 'trouble' : ''}`; card.style.setProperty('--c', color);
  card.innerHTML = `<div class="show"><div class="backdrop" style="background-image:url(assets/${f.scene || 'garage'}.webp)"></div><div class="tint"></div><div class="rays"></div>
      <div class="bits">${Array.from({ length: 14 }, (_, i) => `<span style="left:${(i * 37) % 96}%;--t:${3 + (i * 7 % 5) * .7}s;--w:${-(i * 1.3 % 6)}s">${ico(bits, 18 + i * 5 % 14)}</span>`).join('')}</div>
      ${trouble ? '<button class="actor" data-act="whack" aria-label="' + f.fix + '">' : '<div class="actor">'}${f.prop ? ico(f.prop, 176) : face(f.face ?? -1, 190)}<i class="floor"></i>${trouble ? '</button>' : '</div>'}
      ${f.kind === 'badge' ? '<span class="ribbon">Badge earned</span>' : ''}</div>
    <div class="tell"><h2 id="cardTitle">${esc(f.title)}</h2>${f.quote ? `<p class="quote">“${esc(f.quote)}”</p>` : ''}<p class="joke">${esc(f.copy)}</p>${chips.length ? `<div class="chips">${chips.join('')}</div>` : ''}
      ${job ? `<p class="real"><b>You chose “${esc(O[1])}.”</b> ${esc(G.why(S, f.job, f.choice))}</p>` : f.fact ? `<p class="real"><b>In real life:</b> ${esc(f.fact)}</p>` : ''}
      ${trouble ? `<div class="whack"><span>${f.fix}</span><div class="bar"><i id="wh" style="width:0"></i></div></div>` : ''}
      <div class="row">${btn('share', 'Share', 'fix', `data-id="${f.id}"`)}${btn('uncard', trouble ? 'Live with it' : 'Continue', trouble ? '' : 'go')}</div></div>`;
  if (fresh) ({ badge: () => beep(523, 659, 784, 1046), mishap: () => beep(220, 196, 165), job: () => beep(523, 659, 784), pitch: () => beep(523, 784) }[f.kind] || (() => beep(392, 494)))();
  card.querySelector('.btn.go')?.focus({ preventScroll: true });
}
function uncard() { card.hidden = true; card.innerHTML = ''; root.inert = false; render(); setTimeout(next, 160); }
let whacks = 0;
const present = out => out.forEach(f => push(() => { whacks = 0; log('card_shown', { card: f.kind, key: f.key || f.title }); full(f, true); }));

/* ---------- games ---------- */
const prize = 'Up to 15% faster. Three stars win a wildcard.';
async function dating() {
  const A = G.asset(S), r = await Games.dates({ tech: A.tech, inds: A.inds, criteria: C.criteria, order: [0, 1, 2].sort(() => Math.random() - 0.5), prize: 'Ask about the biology of all three to win a wildcard.' });
  if (!r) return left_('dates'); S.seen = r.seen; settle(1, r.stars); render(); decide();
}
const left_ = g => { log('game_left', { game: g }); render(); setTimeout(next, 100); };
function settle(i, stars) {
  const r = G.play(S, now(), i, stars); log('game', { game: C.jobs[i].game, stars, saved: Math.round(r.saved / 1000), wild: r.wild });
  if (r.saved) toast(`${span(r.saved)} saved`); if (r.wild) toast(`Wildcard: ${C.wilds[r.wild].name}`, 'It is in Action.'); if (r.out) present(r.out); save();
}
async function playJob() {
  const i = S.job?.i; if (i === undefined || S.played[i] !== undefined) return; const A = G.asset(S), D = G.disease(S), g = C.jobs[i].game;
  log('game_opened', { game: g });
  const r = await Games[g]({ prize, facts: A.facts, noise: C.noise, need: D?.need, needs: D ? [D.need, ...C.needs] : C.needs });
  if (!r) return left_(g); settle(i, r.stars); render(); loop(); setTimeout(next, 100);
}
async function pitch(i) {
  close(); const v = C.investors[i], d = G.disease(S); log('pitch_opened', { seat: i });
  const r = await Games.pitch({ inv: v, face: face(v.face, 120), slides: [d ? `We start with ${d.s}` : 'We are choosing the disease', G.asset(S).what.split('. ')[0], `We need ${usd(G.seatValue(i))}`], prize: `Worth ${plus(G.seatValue(i))}` });
  if (!r) return left_('pitch'); const o = G.pitch(S, now(), i, r.answer, r.hits); log('pitch_answered', { seat: i, answer: r.answer, hits: r.hits, ok: o.good, amount: o.amount }); render(); present(o.out);
}
async function study(i) {
  const back = view === 'decide', r0 = C.reports[i]; if (!S.reports[i]) { G.buyReport(S, i); log('report_bought', { report: i }); } close(); render();
  const D = G.disease(S), r = await Games[r0.game]({ target: G.asset(S).target, fact: S.fact, claims: C.claims.map(c => [c[0], G.fill(S, c[1])]), plan: `${G.asset(S).tech}, aimed at ${G.asset(S).target}, for ${D ? D.s : 'a disease you will choose'}.` });
  if (!r) { toast('The report is paid', 'Finish it any time in Research.'); return left_(r0.game); }
  const o = G.report(S, now(), i, r.ok); log('report_filed', { report: i, ok: r.ok, stars: r.stars }); render(); present(o.out); if (back && !S.job) push(() => decide());
}
async function hiring() {
  close(); const real = G.pool(S).sort((a, b) => b.good.includes(S.next) - a.good.includes(S.next) || Math.random() - 0.5).slice(0, 3), look = m => ({ ...Art.looks[m.face] });
  const duds = [...C.duds].sort(() => Math.random() - 0.5).slice(0, 5 - real.length).map((d, i) => ({ ...d, look: { s: i, h: (i * 3 + 1) % 7, t: 6 - i } })); log('hiring_opened');
  const r = await Games.swipe({ cvs: [...real.map(m => ({ id: m.id, name: m.name, type: m.type.split(',')[0], cv: m.cv, ref: m.ref, look: look(m) })), ...duds].sort(() => Math.random() - 0.5) });
  if (!r) return left_('swipe'); log('game', { game: 'swipe', stars: r.stars, kept: r.kept.map(k => k.id || 'dud') }); references(r);
}
function references(r) {
  const ok = r.kept.filter(k => k.id), bad = r.kept.filter(k => !k.id);
  show(head(ok.length ? 'You called the references' : 'Nobody made it') + `${bad.map(b => `<p class="clue bad">${ico('phone', 30)}<span><b>${b.name}</b> is out. Reference: ${b.ref}</span></p>`).join('')}${ok.length ? `<p>Bring one of them in.</p><div class="stack">${ok.map(k => { const m = G.member(k.id), cost = m.hire ? C.labor * C.hire.retainer : 0, no = cost > S.cash || cost > G.free(S); return `<button class="item" data-act="hire" data-id="${m.id}" ${no ? 'disabled' : ''}>${face(m.face, 60)}<span><b>${m.name}</b><small>${m.type}</small><em>Good at ${m.good.map(g => C.jobs[g].good).join(', ')}. ${m.hire ? '40% off every job' : 'Paid per job'}</em></span>${pay(cost)}</button>`; }).join('')}</div>` : '<p>You passed on everyone who could do the work. It happens to larger companies.</p>'}${btn('close', ok.length ? 'Nobody today' : 'Back')}`, 'refs');
}
async function network() {
  if (S.met !== null) return; const cost = Math.ceil(C.labor * C.network.cost); if (cost > S.cash || cost > G.free(S)) return toast('Not now', 'The steps in this stage need that money.');
  const all = C.asks.filter(a => a[0] === Math.min(4, S.next)).sort(() => Math.random() - 0.5); log('conference_opened');
  const r = await Games.badges({ asks: all, bystanders: C.bystanders, fill: t => G.fill(S, t), prize: 'Find two of three to win an introduction.' });
  if (!r) return left_('badges'); const o = G.network(S, now(), r.score, r.last); log('game', { game: 'badges', stars: r.score, intro: o.good }); render(); present(o.out);
}
async function market() {
  log('post_opened'); const n = S.next < 2 ? 0 : S.next < 4 ? 1 : 2, r = await Games.legal({ draft: C.drafts[n].map(x => Array.isArray(x) ? x.map(w => G.fill(S, w)) : G.fill(S, x)), name: S.name, face: face(-1, 44), readers: C.readers, bots: C.bots, have: ['an idea and a garage', 'a disease and a stack of papers', 'one experiment about to start'][n], prize: S.post === null ? 'A true post is worth 2 hype.' : '' });
  if (!r) return left_('legal'); log('game', { game: 'legal', stars: r.stars, ok: r.good });
  if (S.post === null) present(G.post(S, now(), r.text, r.good)); else toast('Posted again', 'Nobody minded.'); render();
}

/* ---------- sharing ---------- */
let shot = null;
async function shareSheet(f, tall = false) {
  const c0 = { title: f.title, copy: f.copy, quote: f.quote, company: S.name, face: who(f.face ?? -1), prop: f.prop, scene: f.scene, color: LOOK[f.kind][0], stamp: `Month ${f.month} · ${usd(S.cash)} left` };
  const text = `${f.title}. ${f.quote ? `“${f.quote}” ` : ''}${f.copy}\n\n${S.name}, a biotech I run in BioVibe. Satire, mostly.`;
  shot = { f, tall, text, name: `biovibe-${f.key || f.kind}-${f.id}.png` };
  show(head('Share it') + '<p id="shotBox">Drawing the picture…</p>', 'share');
  const c = await Cards.draw(c0, tall); if (view !== 'share' || shot.f !== f || shot.tall !== tall) return;
  let url = ''; try { url = c.toDataURL('image/png'); } catch (e) {}
  shot.canvas = c;
  show(head('Share it') + `<div id="shotBox"></div><div class="rate two"><button data-act="wide" aria-pressed="${!tall}">For X</button><button data-act="tall" aria-pressed="${tall}">For messages</button></div>
    <a class="btn go" href="https://x.com/intent/post?text=${encodeURIComponent(text)}" target="_blank" rel="noopener" data-act="x">Write the post on X</a>
    <button class="btn" data-act="savepic" id="savepic" hidden>Save the picture</button>${btn('copytext', 'Copy the text')}
    <small id="shareNote">Touch and hold the picture to save it, then add it to your post. Sharing earns nothing except respect.</small>`, 'share');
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
const keepName = () => { const e = $('#f_name'); if (e) F.name = e.value; };
const act = {
  start() { page = 'found'; log('guest_started'); if (sheet.open) close(); else render(); },
  signup() { log('signup_opened'); signup(); },
  claudein() { account = true; log('signed_up'); if (!S) page = 'found'; send(); close(); toast('Signed up', 'Your company now follows you.'); },
  terms() { log('terms_opened'); terms(); },
  face(d) { F.face = +d.i; keepName(); render(); },
  roll() { const o = C.names.filter(n => n !== F.name); F.name = o[Math.floor(Math.random() * o.length)]; log('name_rolled'); render(); },
  pick(d) { keepName(); pickSheet(d.k); }, picked(d) { F[d.k] = +d.i; log('backstory', { [d.k]: +d.i }); close(); },
  found() {
    keepName(); const n = F.name.trim().replace(/\s+/g, ' '), bad = n.length < 2 ? 'Give it at least two letters.' : blocked.test(n) ? 'That name is taken, or should be. Try another.' : '';
    if (bad) { $('#ferr').textContent = bad; return; }
    S = G.found({ ...F, name: n }, Date.now()); draft = null; queue = []; tab = 'hq'; shownCash = null;
    log('company_founded', { background: F.background, city: F.city, asset: F.asset, face: F.face, ownName: !C.names.includes(n) }); render(); present([S.feed[0]]);
  },
  tab(d) { tab = d.k; log('tab', { tab }); root.dataset.tab = ''; render(); },
  decide() { draft = null; decide(); },
  choose(d) { draft.choice = d.k; log('option', { job: C.jobs[draft.i].id, option: d.k }); staff(); },
  back() { choose(); },
  assign(d) { const m = G.member(d.id); if (m.kind === 'agent') { if (draft.help.includes(d.id)) draft.help = []; else if (G.slots(S)) draft.help = [d.id]; } else draft.who = d.id; log('assigned', { who: d.id }); beep(500); staff(true); },
  second() { const k = draft.order.find(x => !G.sound(S, draft.i, x)); G.useWild(S, now(), 'second'); draft.cut = k; log('wildcard', { k: 'second' }); choose(true); },
  book() {
    const had = Object.keys(S.badges), i = S.next, j = G.book(S, now(), draft.choice, draft.who, draft.help);
    log('booked', { job: C.jobs[i].id, option: j.choice, ok: j.ok, lead: j.who, help: j.help, cost: j.spent, seconds: j.total }); draft = null; tab = 'hq'; beep(330, 440); close();
    present(S.feed.filter(f => f.kind === 'badge' && !had.includes(f.key))); if (S.played[i] === undefined) push(playJob);
  },
  playjob() { playJob(); },
  assist(d) { G.addHelp(S, now(), d.id); log('agent_added'); beep(500, 700); close(); },
  person(d) { log('person_opened', { who: d.id }); person(d.id); }, stage(d) { log('stage_opened', { stage: +d.n + 1 }); stageSheet(+d.n); },
  fund() { log('fund_opened'); fund(); }, pitch(d) { pitch(+d.i); }, research() { research(); }, study(d) { study(+d.i); },
  hiring() { hiring(); }, hire(d) { const o = G.hire(S, now(), d.id); log('hired', { who: d.id }); close(); present(o); }, network() { network(); }, market() { market(); },
  wild(d) { if (d.k === 'intro') return fund(); if (d.k === 'second') return S.next < 5 && !S.job ? decide() : toast('Not yet', 'Use it on your next decision.'); G.useWild(S, now(), d.k); log('wildcard', { k: d.k }); beep(660, 880, 1100); toast(C.wilds[d.k].name, d.k === 'press' ? '+3 hype' : 'The job is running faster.'); render(); },
  feed() { show(head('Company feed') + `<div class="stack">${S.feed.map(story).join('')}</div>`, 'feed'); },
  story(d) { const f = S.feed.find(x => x.id === +d.id); log('card_opened', { card: f.kind, key: f.key || f.title }); whacks = 0; if (sheet.open) { close(); push(() => full(f)); } else full(f); },
  uncard() { uncard(); },
  whack() { whacks++; beep(300 + whacks * 60); $('#wh').style.width = whacks / 8 * 100 + '%'; const a = card.querySelector('.actor'); a.style.setProperty('--hit', 1 - whacks * .07); a.classList.remove('jolt'); void a.offsetWidth; a.classList.add('jolt'); if (whacks >= 8) { const b = G.fix(S, now()); log('trouble_handled', { saved: Math.round(b / 1000) }); uncard(); toast('Fixed', `${span(b)} saved.`); } },
  share(d) { const f = S.feed.find(x => x.id === +d.id); log('share_opened', { card: f.kind, key: f.key || f.title }); if (!card.hidden) { card.hidden = true; card.innerHTML = ''; root.inert = false; } shareSheet(f); },
  wide() { shareSheet(shot.f, false); }, tall() { shareSheet(shot.f, true); },
  x() { log('share_x', { key: shot.f.key || shot.f.title }); },
  async copytext() { log('share_copy', { key: shot.f.key || shot.f.title }); try { await navigator.clipboard.writeText(shot.text); $('#shareNote').textContent = 'Copied. It reads better with the picture.'; } catch (e) { $('#shareNote').textContent = shot.text; } },
  async savepic() { log('share_save', { key: shot.f.key || shot.f.title }); try { const data = await new Promise(r => shot.canvas.toBlob(r, 'image/png')); await shot.save.save({ filename: shot.name, data }); } catch (e) { $('#shareNote').textContent = 'The picture was not saved. Touch and hold it instead.'; } },
  books() { log('books_opened'); books(); }, hype() { log('hype_opened'); hypeSheet(); }, settings() { settings(); }, close() { close(); },
  finale() { log('finale_opened'); finale(); },
  rate(d) { fb[d.k] = d.v; fb.text = $('#fbtext')?.value; finale(true); },
  feedback() { fb.text = $('#fbtext').value.trim(); log('feedback', fb); S.rated = true; save(); send(); finale(true); },
  restart(d, b) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Really? Tap again to close it for good'; return; } log('company_closed'); send(); S = null; draft = null; queue = []; fb = {}; page = 'found'; shownCash = null; L = { sid: Math.random().toString(36).slice(2, 10), n: 0, events: [] }; F.name = C.names[Math.floor(Math.random() * C.names.length)]; log('new_company'); close(); },
  t_finish() { if (!S.job) return; S.job.hit = 0; S.job.card = 0; S.skew += Math.max(0, S.job.due - now()) + 50; log('tool', { tool: 'finish' }); close(); loop(); },
  t_trouble() { if (!S.job) return; S.job.hit = now(); log('tool', { tool: 'trouble' }); close(); loop(); },
  t_hype() { S.hype = Math.min(100, S.hype + 20); log('tool', { tool: 'hype' }); close(); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  if (b.dataset.act !== 'x') e.preventDefault();
  try { act[b.dataset.act](b.dataset, b); } catch (err) { toast('Not possible', err.message); log('refused', { act: b.dataset.act, why: err.message }); }
  save();
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'f_name') F.name = t.value; else if (t.id === 'fbtext') fb.text = t.value;
  else if (t.id === 'o_sound') opts.sound = t.checked; else if (t.id === 'o_calm') { opts.calm = t.checked; document.body.classList.toggle('calm', t.checked); }
  save();
});
addEventListener('error', e => log('crash', { why: String(e.message).slice(0, 120) }));
addEventListener('unhandledrejection', e => log('crash', { why: String(e.reason?.message || e.reason).slice(0, 120) }));

/* ---------- time ---------- */
function clock() {
  if (!S || !S.job) return; const j = S.job, rest = j.due - now(), w = Math.min(100, 100 - rest / (j.total * 10)) + '%';
  if ($('#fill')) { $('#fill').style.width = w; $('#left').textContent = span(rest); }
  document.querySelectorAll('.fillx').forEach(x => x.style.width = w); document.querySelectorAll('.leftx').forEach(x => x.textContent = span(rest));
}
function loop() {
  if (!S) return;
  const out = G.tick(S, now());
  if (out.length) {
    out.forEach(f => log('event', { kind: f.kind, key: f.key || f.title }));
    present(out); if (out.some(f => f.key === 'stage_1')) push(finale);
    if (view === 'person' || view === 'staff') close(); if (!Games.busy() && card.hidden) render(); save();
  }
  clock();
}
setInterval(loop, 250);

/* ---------- start ---------- */
function load(d) { S = d.S || null; L = d.L || L; opts = { ...opts, ...d.opts }; F = { ...F, ...d.F }; page = d.page || 'land'; account = !!d.account; }
function boot(hot = {}) {
  let d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (hot.save && (!d || hot.save.at > d.at)) d = hot.save;
  if (d && (!d.S || d.S.v === 2)) load(d); else d = null;
  window.claude?.hot?.snapshot?.(() => ({ save: pack() }));
  log(d ? 'returned' : 'landing_opened', { width: innerWidth, touch: 'ontouchstart' in window, x: /Twitter/i.test(navigator.userAgent), loadMs: Math.round(performance.now()) });
  render(); if (S && S.next >= 5 && !S.rated) push(finale); loop(); connect();
}
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
for (const n of ['cast', 'attic', 'pitch', 'conference', 'lab']) new Image().src = `assets/${n}.webp`;
}
