{
const C = CONTENT, G = Engine, $ = q => document.querySelector(q), root = $('#root'), sheet = $('#sheet'), body = $('#sheetBody');
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const usd = n => (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');
const span = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return s < 60 ? `${s} s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const pos = i => `background-position:${(i % 3) * 50}% ${Math.floor(i / 3) * 50}%`;
const face = (i, tag = 'span', more = '') => `<${tag} class="face" style="${pos(i < 0 ? (S ? S.face : F.face) : i)}" ${more}></${tag}>`;
const room = i => `<span class="pic" style="background-position:${(i % 2) * 100}% ${Math.floor(i / 2) * 100}%"></span>`;
const KEY = 'biovibe.stage1', V = C.version;
let S = null, tab = 'hq', view = null, queue = [], draft = null, lastCash = null;
let F = { name: C.names[Math.floor(Math.random() * C.names.length)], face: 6, background: 0, city: 0, asset: 0 };
let opts = { sound: true, calm: false }, started = false, L = { sid: Math.random().toString(36).slice(2, 10), n: 0, events: [] };
const now = () => Date.now() + (S ? S.skew : 0);

/* ---------- records: every action from the first screen ---------- */
let cloud = null, dirty = false, sending = false;
function log(name, more = {}) {
  L.events.push({ n: ++L.n, t: Date.now(), name, ...(S ? { cash: S.cash, hype: S.hype, next: S.next, skew: S.skew || undefined } : {}), ...more });
  if (L.events.length > 600) L.events.splice(300, 1);
  dirty = true; save();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify({ S, L, opts, F, started, at: Date.now() })); } catch (e) {}
}
async function send() {
  if (!cloud || !dirty || sending) return;
  sending = true; dirty = false;
  try {
    await cloud.db.doc(`runs/${cloud.id}/games/${L.sid}`).set({ version: V, updated: Date.now(), events: L.events.map(e => JSON.stringify(e)), next: S ? S.next : -1, finished: !!(S && S.done) });
    if (S) await cloud.db.doc(`data/users/${cloud.id}/save`).set({ at: Date.now(), save: JSON.stringify({ S, L, opts, F, started }) });
  } catch (e) { dirty = true; if (++cloud.fails > 4) cloud = null; }
  sending = false;
}
setInterval(send, 6000);
document.addEventListener('visibilitychange', () => { log(document.hidden ? 'left' : 'returned'); if (document.hidden) send(); });
async function connect() {
  try {
    const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]);
    const id = user && await user.id?.(); if (!db || !id) return;
    if (!S && !started) {
      const old = await db.doc(`data/users/${id}/save`).get().catch(() => null);
      if (old && old.exists && !S && !started) { try { const d = JSON.parse(old.data().save); if (d.S) { load(d); log('restored_from_account'); render(); } } catch (e) {} }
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

/* ---------- screens ---------- */
const btn = (act, label, cls = '', more = '') => `<button class="btn ${cls}" data-act="${act}" ${more}>${label}</button>`;
function render() {
  document.body.classList.toggle('calm', opts.calm);
  if (!S) { root.innerHTML = started ? founding() : landing(); return; }
  const keep = $('.pane')?.scrollTop || 0, same = root.dataset.tab === tab; root.dataset.tab = tab;
  root.innerHTML = `<header><div class="co">${esc(S.name)}<span>${S.next >= 5 ? 'Stage 1 complete' : 'Research strategy'} · Month ${S.month}</span></div>
    <button data-act="books" class="${lastCash !== null && lastCash !== S.cash ? 'bump' : ''}" aria-label="Cash ${usd(S.cash)}, open books"><small>Cash</small><b>${usd(S.cash)}</b></button>
    <button data-act="hype" aria-label="Hype ${Math.round(S.hype)}"><small>Hype</small><b>${Math.round(S.hype)}</b></button></header>
    ${tab === 'hq' ? scene() : ''}<div class="pane">${{ hq, roadmap, resources, action }[tab]()}</div>
    <nav aria-label="Main">${[['hq', 'HQ'], ['roadmap', 'Roadmap'], ['resources', 'People'], ['action', 'Action']].map(([k, n]) => `<button data-act="tab" data-k="${k}" ${tab === k ? 'aria-current="page"' : ''}>${n}${k === 'action' && tab !== k && !S.closed && !S.seats[0] ? '<i class="dot"></i>' : ''}</button>`).join('')}</nav>`;
  lastCash = S.cash; if (same) $('.pane').scrollTop = keep; clock();
}
const landing = () => `<div class="land"><div class="hero"><div class="sign px">BioVibe</div><p class="note">You have $3,000. Your first hire wants $210 and a chair.</p></div>
  <div class="landfoot"><h1>Take a drug to approval before the money runs out</h1><p>Good decisions help. Biology can still say no.</p>
  ${btn('start', 'Start as a guest', 'go')}<p class="s legal">By playing you agree to the <button class="link" data-act="terms">terms</button>, including gameplay tracking.</p></div></div>`;
function founding() {
  const list = (k, label, tail) => `<div class="field"><label for="f_${k}">${label}</label><select id="f_${k}" data-f="${k}">${C[k].map((x, i) => `<option value="${i}" ${F[k] === i ? 'selected' : ''}>${x[0]} · ${x[1] ? usd(x[1]) : 'free'}${x[2] ? ` · +${x[2]} hype` : ''}</option>`).join('')}</select>${tail ? `<small>${tail}</small>` : ''}</div>`;
  const left = leftover();
  return `<div class="pane stack"><h2>Who is behind this?</h2>
    <div class="faces" role="group" aria-label="Your face">${Array.from({ length: 9 }, (_, i) => face(i, 'button', `data-act="face" data-i="${i}" aria-pressed="${F.face === i}" aria-label="Face ${i + 1}"`)).join('')}</div>
    <div class="field"><label for="f_name">Company name</label><div class="row"><input id="f_name" type="text" maxlength="28" autocomplete="off" value="${esc(F.name)}"><button class="btn fix" style="width:auto" data-act="roll">Roll</button></div></div>
    ${list('background', 'Your education', 'The free options are a perfectly good start.')}${list('city', 'Your city', 'Expensive cities raise every study cost a little.')}${list('asset', 'Your first drug idea')}
    </div><div class="foundfoot"><div class="purse"><span>Left to run the company</span><b id="left">${usd(left)}</b></div>
    <p class="err" id="ferr" role="alert"></p>${btn('found', 'Open the garage', 'go', left < 0 ? 'disabled' : '')}</div>`;
}
const leftover = () => C.grant - C.background[F.background][1] - C.city[F.city][1] - C.asset[F.asset][1];

function scene() {
  const j = S.job, p = S.hire && C.people.find(x => x.id === S.hire), ext = j && (j.who === 'team' || j.who === 'expert') ? C.leads[j.who] : null;
  const who = [[S.face, 'You', j && j.who === 'founder', 50]];
  if (p) who.push([p.face, p.name.split(' ')[0], j && j.who === 'hire', 23]);
  if (ext) who.push([ext.face, ext.name === 'Expert' ? 'Expert' : 'Provider', true, 77]);
  return `<div class="scene">${says() ? `<p class="say">${says()}</p>` : ''}${who.map(w => `<button class="who ${w[2] ? 'busy' : ''}" style="left:${w[3]}%" data-act="tab" data-k="resources" aria-label="${w[1]}">${face(w[0])}<span class="tag">${w[1]}</span></button>`).join('')}</div>`;
}
function says() {
  if (S.next >= 5) return 'The garage is officially a strategy.';
  if (S.job) return { founder: 'Founder at work. Please knock on the car.', team: 'He is on it. He is on several things.', expert: 'She started before you finished the sentence.', hire: 'Real work is happening. It is quieter than expected.' }[S.job.who];
  return ['Your lab has a drain in the floor. The car used to be here.', 'You are now a founder. Your mother says “between jobs.”', 'The microscope is from a school. It has a sticker.', 'The neighbors think it is a band.', 'One more decision and you have a strategy.'][S.next];
}
function hq() {
  let top;
  if (S.job) {
    const j = S.job, J = C.jobs[j.i], bad = S.feed.find(f => f.id === j.fix && !f.fixed), a = G.agentQuote(S, now());
    top = `<section class="task"><h2>${J.title}</h2><div class="bar"><i id="fill"></i></div><div class="clock"><span>${J.task}</span><b id="left">…</b></div>
      ${bad ? `<div class="oops"><b>${bad.title}</b><span>${bad.copy}</span>${btn('fix', `${bad.fix} · saves ${span(bad.extra / 2)}`)}</div>` : ''}
      ${a ? btn('agent', `Add an AI agent · ${usd(a.cost)}`, '', a.cost > G.free(S) || a.cost > S.cash ? 'disabled' : '') : ''}</section>`;
  } else if (S.next < 5) {
    const J = C.jobs[S.next];
    top = `<section class="task"><small>Step ${S.next + 1} of 5</small><h2>${J.title}</h2><p>${J.task}.</p>${btn('decide', 'Decide', 'go')}</section>`;
  } else top = `<section class="task"><h2>Stage 1 is done</h2><p>You have a target, a patent opinion and relatives with expectations.</p>${btn('finale', 'See how you did', 'go')}</section>`;
  const t = todos();
  return top + (t.length ? `<h3 class="sec">${S.job ? 'While you wait' : 'Also possible'}</h3><div class="todo">${t.join('')}</div>` : '') + `<h3 class="sec">Company feed</h3><div class="news">${S.feed.length ? S.feed.map(story).join('') : '<p class="s">Nothing has happened yet. Enjoy it.</p>'}</div>`;
}
const story = f => `<button class="item" data-act="story" data-id="${f.id}">${face(f.face ?? S.face)}<span><b>${esc(f.title)}</b><small>${esc(f.copy)}</small></span></button>`;
const item = (act, pic, title, note, tail, off, more = '') => `<button class="item" data-act="${act}" ${more} ${off ? 'disabled' : ''}>${pic}<span><b>${title}</b><small>${note}</small></span>${tail ? `<em>${tail}</em>` : ''}</button>`;
function todos() {
  const out = [], open = !S.closed && G.seatsOpen(S);
  if (!S.closed) { const i = [...Array(open).keys()].find(k => !S.seats[k]); if (i !== undefined) out.push(item('pitch', face(C.investors[i].face), `Pitch ${C.investors[i].name.toLowerCase().replace('aunt', 'Aunt').replace('uncle', 'Uncle')}`, i ? 'They heard about you.' : 'They cannot say no. They will ask, though.', `+${usd(G.seatValue(i))}`, 0, `data-i="${i}"`)); }
  if (S.next < 5) { const r = C.reports.findIndex((_, k) => S.reports[k]?.ok === undefined); if (r >= 0) out.push(item('research', room(3), `Read: ${C.reports[r].name}`, 'A clue for a later decision, and hype.', S.reports[r] ? 'Paid' : usd(C.reports[r].cost), 0, `data-i="${r}"`)); }
  if (S.next >= 1 && S.next < 5 && !S.hire) out.push(item('hiring', face(1), 'Hire somebody', 'Three people replied. One was serious.', usd(C.labor * C.hire.retainer)));
  if (S.post === null && S.next < 5) out.push(item('post', room(0), 'Post something', 'Two hype. No science required.', 'Free'));
  return out.slice(0, 3);
}
function roadmap() {
  return `<h2 style="margin-bottom:14px">The long way to approval</h2><ol class="path">${C.stages.map((s, n) => {
    if (n) return `<li><span class="n">${n + 1}</span><span><b>${s[0]}</b><small>${s[1]} of waiting${s[2] ? ` · ${s[2]}% of drugs die here` : ''}</small></span></li>`;
    return C.jobs.map((j, i) => { const c = S.choices[i], done = i < S.next, on = i === S.next; return `<li class="${done ? 'ok' : on ? 'on' : ''}"><span class="n">${j.id}</span><span><b>${j.title}</b><small>${done ? `Done${c.ok ? '' : ' · a risk went into stage 2'}` : on && S.job ? 'Running' : j.task}</small></span></li>`; }).join('');
  }).join('')}</ol><p class="s" style="margin-top:14px">Stages 2 to 10 arrive in later builds. From stage 2 on, things can go wrong and it won’t always be your fault.</p>`;
}
function resources() {
  const n = G.slots(S), badges = Object.entries(C.badges);
  return `<h2 style="margin-bottom:12px">People</h2><div class="todo">${G.leads(S).map(([k, l]) => `<div class="item">${face(l.face)}<span><b>${l.name}</b><small>${l.note}</small></span><em>${Math.round(l.time * 100)}% time</em></div>`).join('')}
    <div class="item">${room(3)}<span><b>AI agents</b><small>${n ? 'Each one costs the same and helps a little less than the last. An expert keeps them honest.' : 'The first one arrives after 1.1.'}</small></span><em>${n} of 5</em></div>
    ${S.hire ? '' : item('hiring', face(1), 'Hire somebody', S.next ? 'One desk is free. It is a door on two crates.' : 'Opens after 1.1.', usd(C.labor * C.hire.retainer), S.next < 1)}</div>
    <h3 class="sec">Reports</h3><div class="todo">${C.reports.map((r, i) => item('research', room(3), r.name, S.reports[i]?.ok === undefined ? `Helps with ${r.helps}` : 'Filed. Tap to read again.', S.reports[i]?.ok !== undefined ? '' : S.reports[i] ? 'Paid' : usd(r.cost), S.next >= 5 && S.reports[i]?.ok === undefined, `data-i="${i}"`)).join('')}</div>
    <h3 class="sec">Badges · ${Object.keys(S.badges).length} of ${badges.length}</h3><div class="todo">${badges.map(([k, b]) => { const f = S.feed.find(x => x.key === k); return f ? story(f) : `<div class="item" style="opacity:.6"><span><b>${b[0]}</b><small>Not yet.</small></span></div>`; }).join('')}</div>`;
}
function action() {
  const raised = G.sum(S.seats.filter(Boolean).map(x => x.amount)), over = S.next >= 5;
  return `<h2 style="margin-bottom:12px">Friends and family round</h2><p class="s" style="margin-bottom:12px">${S.closed ? `Closed with ${usd(raised)}. It does not open again.` : `One pitch each. The round closes for good when you book the last job of this stage. Raised so far: ${usd(raised)}.`}</p>
  <div class="todo">${C.investors.map((v, i) => { const s = S.seats[i], locked = S.hype < C.round.seats[i] && !s, redo = s && !s.good && S.intro && i && !S.closed; return item('pitch', face(v.face), v.name, s ? (redo ? 'Your introduction gets you a second meeting.' : s.good ? 'Signed in full.' : i ? 'Wrote half a check.' : 'Signed. Asked questions.') : S.closed ? 'Did not invest.' : locked ? `Returns your call at ${C.round.seats[i]} hype.` : v.line, s ? usd(s.amount) : usd(G.seatValue(i)), (s && !redo) || S.closed || locked, `data-i="${i}"`); }).join('')}</div>
  <h3 class="sec">Get out of the garage</h3><div class="todo">
    ${item('research', room(3), 'Research', 'Reports with clues for your decisions.', '', over)}
    ${item('hiring', room(0), 'Hiring', S.hire ? 'Desk taken.' : S.next ? 'Three candidates, one desk.' : 'Opens after 1.1.', '', S.hire || S.next < 1 || over)}
    ${item('network', room(2), 'Conference', S.met === null ? 'One ticket. Half the time you meet someone useful.' : 'You went. You still have the tote bag.', S.met === null ? usd(C.labor * C.network.cost) : '', S.met !== null || over)}
    ${item('post', room(1), 'Post something', S.post === null ? 'Two hype, once per stage.' : 'You have said enough.', S.post === null ? 'Free' : '', S.post !== null || over)}</div>
  ${btn('settings', 'Settings and playtest tools')}`;
}

/* ---------- sheets ---------- */
const head = t => `<div class="head"><h2 id="sheetTitle">${t}</h2><button class="x" data-act="close" aria-label="Close">×</button></div>`;
const band = i => `<div class="band" style="background-position:${(i % 2) * 100}% ${Math.floor(i / 2) * 100}%"></div>`;
function show(html, name, keep) {
  const y = keep ? body.scrollTop : 0; view = name; body.innerHTML = html; if (!sheet.open) sheet.showModal(); body.scrollTop = y;
}
function close() { if (sheet.open) sheet.close(); }
sheet.addEventListener('close', () => { if (sheet.open) return; view = null; body.innerHTML = ''; if (S) render(); setTimeout(() => { next(); pop(); }, 250); });
sheet.addEventListener('click', e => { if (e.target === sheet) close(); });
function next() { if (!sheet.open && queue.length) queue.shift()(); }
const push = f => { queue.push(f); next(); };

function decide(keep) {
  const i = S.next, J = C.jobs[i], d = draft && draft.i === i ? draft : draft = { i, choice: null, who: 'founder', agents: 0, order: J.options.map(o => o[0]).sort(() => Math.random() - 0.5) };
  const n = G.slots(S), clue = J.clue && S.reports[J.clue.report]?.ok !== undefined ? (J.clue.fact ? J.clue[S.fact ? 'yes' : 'no'] : J.clue.text) : null;
  d.agents = Math.min(d.agents, n);
  let html = head(J.ask) + `<p>${J.brief}</p>` + (clue ? `<p class="clue">From your report: ${clue}</p>` : J.clue && i ? `<p class="s">The ${C.reports[J.clue.report].name.toLowerCase()} would help here. <button class="link" data-act="research" data-i="${J.clue.report}">${S.reports[J.clue.report] ? 'Read it' : `Read it for ${usd(C.reports[J.clue.report].cost)}`}</button></p>` : '');
  html += `<div class="stack" role="group" aria-label="Options">${d.order.map(k => { const o = J.options.find(x => x[0] === k), x = G.funded(i, k) ? Math.ceil(C.study[i] * C.fundedShare) : 0; return `<button class="opt" data-act="choose" data-k="${k}" aria-pressed="${d.choice === k}"><b>${o[1]}</b><span class="s">${o[2]}</span>${x ? `<em>+${usd(x)}</em>` : ''}</button>`; }).join('')}</div>`;
  if (d.choice) {
    const q = G.quote(S, i, d.who, d.agents, d.choice), cost = q.study + q.labor, after = S.cash - cost, rest = G.reserve(S, i + 1), lead = S.seats[0] || S.closed ? 0 : C.round.min;
    const poor = cost > S.cash, tight = !poor && cost > G.study(S, i) && after < rest - (i === 4 ? 0 : lead);
    html += `<h3>Who does the work?</h3><div class="stack">${G.leads(S).map(([k, l]) => { const x = G.quote(S, i, k, 0, d.choice); return `<button class="lead" data-act="who" data-k="${k}" aria-pressed="${d.who === k}">${face(l.face)}<span><b>${l.name}</b><small>${x.risk}% chance of trouble</small></span><i>${span(x.seconds * 1000)}<br>${x.labor ? usd(x.labor) : 'Free'}</i></button>`; }).join('')}</div>
      <div class="step"><span><b>AI agents</b><small>${n ? `${usd(C.labor * C.agents.fee)} each. ${n} available.` : 'The first one arrives after this job.'}</small></span><button data-act="less" aria-label="Fewer agents" ${d.agents ? '' : 'disabled'}>−</button><b>${d.agents}</b><button data-act="more" aria-label="More agents" ${d.agents < n ? '' : 'disabled'}>+</button></div>
      ${i === 4 && !S.closed ? `<p class="clue">Booking this closes your round. ${S.seats[0] ? '' : 'Your parents will sign automatically. '}Anyone you haven’t pitched keeps their money.</p>` : ''}
      <div class="total"><span>Study ${usd(q.study)} + labor ${usd(q.labor)}</span><span>${usd(cost)}</span></div>
      ${poor ? `<p class="err">You have ${usd(S.cash)}. ${S.seats[0] || S.closed ? 'Do it yourself and pick the cheaper option.' : 'Pitch your parents first.'}</p>` : tight ? '<p class="err">That would leave the rest of this stage unpaid. Pick cheaper help or a cheaper option.</p>' : ''}
      ${btn('book', `Start · ${span(q.seconds * 1000)}`, 'go', poor || tight ? 'disabled' : '')}`;
  }
  show(html, 'decide', keep);
}
function result(f) {
  const J = C.jobs[f.job], c = S.choices[f.job], picked = J.options.find(o => o[0] === f.choice), why = J.why[f.choice] || Object.values(J.why)[0];
  const best = f.job === 0 || f.job === 4 ? (f.ok ? J.why[f.choice] : J.why[f.choice === 'A' ? 'B' : 'A']) : why;
  show(head('Job done') + `<div class="row"><span class="fix">${face(S.face)}</span><p class="big">${J.result}</p></div>
    <div class="verdict ${f.ok ? '' : 'bad'}"><b>${f.ok ? 'The evidence supports you' : 'That one may come back'}</b><p>${best}${f.ok ? '' : ' It adds 10 points of risk in stage 2.'}</p><small>You chose: ${picked[1]}</small></div>
    ${btn('close', f.job === 4 ? 'Finish the stage' : 'Continue', 'go')}${btn('share', 'Share this', '', `data-id="${f.id}"`)}`, 'result');
}
function ask(q, act, i, answered) {
  return `<h3>${q.ask}</h3><div class="stack">${q.order.map(k => `<button class="opt ${answered === undefined ? '' : k === q.right ? 'right' : k === answered ? 'wrong' : ''}" data-act="${act}" data-i="${i}" data-k="${k}" ${answered === undefined ? '' : 'disabled'}><b style="padding:0">${q.options[k]}</b></button>`).join('')}</div>`;
}
const orders = {}, order = (k, n) => orders[k] = orders[k] || [...Array(n).keys()].sort(() => Math.random() - 0.5);
function pitchSheet(i, done) {
  const v = C.investors[i];
  if (!done) log('pitch_opened', { seat: i });
  show(band(1) + head(v.name) + `<div class="row"><span class="fix">${face(v.face)}</span><p class="big">“${v.line}”</p></div>` + ask({ ...v, order: order('p' + i, 3) }, 'answerPitch', i, done?.answer) +
    (done ? `<div class="verdict ${done.good ? '' : 'bad'}"><b>${done.good || !i ? `${usd(done.amount)} is yours` : `Half a check: ${usd(done.amount)}`}</b><p>${done.good ? v.yes : v.no}</p></div><p class="fact">${v.why}</p>${btn('close', 'Continue', 'go')}${btn('share', 'Share this', '', `data-id="${done.id}"`)}` : '<small>One pitch per investor. The first answer counts.</small>'), 'pitch');
}
function reportList() {
  show(band(3) + head('Research') + `<div class="todo">${C.reports.map((r, i) => item('research', room(3), r.name, `Helps with ${r.helps}`, S.reports[i]?.ok !== undefined ? 'Filed' : S.reports[i] ? 'Paid' : usd(r.cost), 0, `data-i="${i}"`)).join('')}</div>`, 'reports');
}
function reportSheet(i, id) {
  const r = C.reports[i], k = S.fact ? 'yes' : 'no', got = S.reports[i], t = x => typeof x === 'object' && !Array.isArray(x) ? x[k] : x, filed = got?.ok !== undefined;
  if (!got) {
    const poor = r.cost > S.cash || r.cost > G.free(S);
    return show(band(3) + head(r.name) + `<p>A short report, one question and a clue for decision ${r.helps}. A right first answer is worth 3 hype.</p>${poor ? `<p class="err">Not now. The rest of this stage still needs ${usd(G.reserve(S))}.</p>` : ''}${btn('buy', `Buy for ${usd(r.cost)}`, 'go', `data-i="${i}" ${poor ? 'disabled' : ''}`)}`, 'report');
  }
  show(band(3) + head(r.name) + `<p class="big">${t(r.brief)}</p>` + ask({ ask: r.ask, options: r.options, right: t(r.right), order: order('r' + i, 3) }, 'answerReport', i, filed ? got.answer : undefined) +
    (filed ? `<div class="verdict ${got.ok ? '' : 'bad'}"><b>${got.ok ? 'Right the first time. +3 hype' : 'Not quite. +1 hype'}</b><p>${t(r.joke)}</p></div><p class="fact">${t(r.why)}</p>${btn('close', 'File it', 'go')}` : '<small>The first answer sets the hype. The explanation comes either way.</small>'), 'report');
}
function hiring() {
  const cost = C.labor * C.hire.retainer, poor = cost > S.cash || cost > G.free(S);
  show(band(0) + head('One desk, three candidates') + `<p>A one-time ${usd(cost)}, then 40% off the usual rate on every job they lead.</p>${poor ? `<p class="err">Not now. The rest of this stage still needs ${usd(G.reserve(S))}.</p>` : ''}
    <div class="stack">${C.people.map(p => `<div class="task" style="margin:0"><div class="row"><span class="fix">${face(p.face)}</span><span><b>${p.name}</b><small style="display:block">${p.role} · works like ${p.kind === 'expert' ? 'an expert' : 'a provider'}</small></span></div><p>“${p.quote}”</p><small>${p.catch}</small>${btn('hire', `Hire ${p.name.split(' ')[0] === 'Dr' ? p.name : p.name.split(' ')[0]}`, '', `data-k="${p.id}" ${poor ? 'disabled' : ''}`)}</div>`).join('')}</div>`, 'hiring');
}
function network() {
  const cost = C.labor * C.network.cost, poor = cost > S.cash || cost > G.free(S);
  show(band(2) + head('BioWhatever, day two') + `<p>You can afford one conversation before the badge scanner notices your ticket. ${usd(cost)}.</p><div class="stack">${C.guests.map((g, i) => `<button class="lead" data-act="meet" data-i="${i}" ${poor ? 'disabled' : ''}>${face(g.face)}<span><b>${g.name}</b><small>${g.line}</small></span></button>`).join('')}</div>`, 'network');
}
function posting() { show(band(1) + head('Tell the world') + `<p>One post per stage. All of them are worth 2 hype. Science has not found out why.</p><div class="stack">${C.posts.map((p, i) => `<button class="opt" data-act="send" data-i="${i}"><b style="padding:0">“${p[0]}”</b></button>`).join('')}</div>`, 'post'); }
function storySheet(f) {
  if (f.kind === 'job') return result(f);
  const label = { badge: 'New badge', memo: 'Company feed', mishap: 'A small delay', pitch: 'Fundraising', round: 'Fundraising', report: 'Research', hire: 'New colleague', network: 'Conference', post: 'Marketing' }[f.kind];
  show(head(esc(f.title)) + `<div class="row"><span class="fix">${face(f.face ?? S.face)}</span><span><small>${label} · Month ${f.month}</small>${f.quote ? `<p class="big">“${esc(f.quote)}”</p>` : ''}<p class="big">${esc(f.copy)}</p></span></div>${f.fact ? `<div class="fact"><b>In real life</b><p>${esc(f.fact)}</p></div>` : ''}${btn('share', 'Share this', 'go', `data-id="${f.id}"`)}${btn('close', 'Back to work')}`, 'story');
}
let shot = null;
async function shareSheet(f, tall = false) {
  const front = f.kind === 'round' || f.key === 'stage_1';
  const card = { layout: front ? 'front' : f.kind === 'badge' ? 'certificate' : 'memo', title: f.title, copy: f.copy, quote: f.quote, company: S.name, face: f.face ?? S.face, stamp: `Month ${f.month} · ${usd(S.cash)} left` };
  if (card.face < 0) card.face = S.face;
  const text = `${f.title}. ${f.quote ? `“${f.quote}” ` : ''}${f.copy}\n\n${S.name}, a biotech I run in BioVibe. Satire, mostly.`;
  shot = { f, tall, text, name: `biovibe-${f.key || f.kind}-${f.id}.png` };
  show(head('Share it') + '<p id="shotBox">Drawing the picture…</p>', 'share');
  const c = await Cards.draw(card, tall); if (view !== 'share') return;
  let url = ''; try { url = c.toDataURL('image/png'); } catch (e) {}
  shot.canvas = c;
  show(head('Share it') + `<div id="shotBox"></div><div class="rate" style="grid-template-columns:1fr 1fr"><button data-act="wide" aria-pressed="${!tall}">For X</button><button data-act="tall" aria-pressed="${tall}">For messages</button></div>
    <a class="btn go" href="https://x.com/intent/post?text=${encodeURIComponent(text)}" target="_blank" rel="noopener" data-act="x">Write the post on X</a>
    <button class="btn" data-act="savepic" id="savepic" hidden>Save the picture</button>${btn('copytext', 'Copy the text')}
    <small id="shareNote">Touch and hold the picture to save it, then add it to your post. Sharing earns nothing except respect.</small>`, 'share');
  if (url) { const im = new Image(); im.src = url; im.alt = `${f.title}. ${f.copy}`; im.className = 'shot'; $('#shotBox').append(im); } else { c.className = 'shot'; $('#shotBox').append(c); }
  const d = await window.claude?.use?.('downloads').catch(() => null); if (d && $('#savepic')) { shot.save = d; $('#savepic').hidden = false; }
}
function books() { show(head('The books') + `<div class="book">${S.books.map(b => `<div><span>${esc(b[0])}</span><b>${usd(b[1])}</b></div>`).join('')}</div><div class="total big"><span>In the bank</span><span>${usd(S.cash)}</span></div>${S.next < 5 ? `<p class="s">Study costs left in this stage: ${usd(G.reserve(S))}. Optional spending can’t touch that money.</p>` : ''}`, 'books'); }
function hypeSheet() { show(head(`${Math.round(S.hype)} hype`) + `<div class="meter"><i style="width:${S.hype}%"></i>${C.round.seats.slice(1).map(x => `<u style="left:${x}%"></u>`).join('')}</div><p>Each line is one more investor who returns your call: at 20, 40, 60 and 75.</p><p>Decisions, reports and one post per stage raise it. Trouble and closing a round lower it. It fades while work is running.</p>`, 'hype'); }
function settings() {
  show(head('Settings') + `<label class="check">Sound <input type="checkbox" id="o_sound" ${opts.sound ? 'checked' : ''}></label><label class="check">Less motion <input type="checkbox" id="o_calm" ${opts.calm ? 'checked' : ''}></label>
    <div class="row"><claude-share></claude-share><claude-comment></claude-comment></div>
    <h3>Playtest tools</h3><p class="s">For reviewing this build. Using them is noted in the records.</p>
    ${btn('t_finish', 'Finish the running job now', '', S.job ? '' : 'disabled')}${btn('t_trouble', 'Cause trouble in the running job', '', S.job && !S.job.fix ? '' : 'disabled')}${btn('t_hype', 'Add 20 hype')}
    ${btn('terms', 'Terms')}${btn('restart', 'Close this company and start again')}`, 'settings');
}
function terms() {
  show(head('Terms, first draft') + `<div class="terms"><p><b>The game.</b> BioVibe is satire. Lumen syndrome, the companies and the people are invented. Nothing here is medical or investment advice.</p>
  <p><b>What we record.</b> Playing means you agree that we record how you play, from the first screen: what you open, choose, answer, share and skip, when, how the game responds, and your screen size. We use it to run and improve the game.</p>
  <p><b>What we leave out.</b> Your company name, your name, your email address and anything in your posts are not part of those records. What you write in the feedback box is.</p>
  <p><b>Where it goes.</b> In this test build your game is saved in this browser. If you are signed in to Claude and allowed to contribute to this page, your records and a copy of your game are also saved with the page. The page’s owner and editors can read the records.</p>
  <p><b>Money.</b> This build sells nothing. Game cash has no value, which it shares with several real companies.</p></div>${btn('close', 'Fair enough', 'go')}`, 'terms');
}
let fb = {};
function finale(keep) {
  const good = S.choices.filter(c => c.ok).length, t = (S.done - S.skew - S.born) / 1000, f = S.feed.find(x => x.key === 'stage_1');
  const rate = (k, q, a) => `<div class="field"><b>${q}</b><div class="rate" role="group" aria-label="${q}">${a.map(x => `<button data-act="rate" data-k="${k}" data-v="${x}" aria-pressed="${fb[k] === x}">${x}</button>`).join('')}</div></div>`;
  show(head('Stage 1 complete') + `<p class="big">“${C.badges.stage_1[0]}.” ${C.badges.stage_1[1]}</p>
    <div class="stats"><div><b>${good}/5</b><small>supported</small></div><div><b>${usd(S.cash)}</b><small>left</small></div><div><b>${span(t * 1000)}</b><small>founding time</small></div></div>
    ${S.risk ? `<p class="verdict bad">You carry ${S.risk} points of extra risk into stage 2. Biology adds 14 of its own.</p>` : '<p class="verdict">You carry no extra risk into stage 2. Biology still adds 14 points of its own.</p>'}
    ${btn('share', 'Share the front page', 'go', `data-id="${f.id}"`)}
    <h3>Three questions before stage 2</h3>${S.rated ? '<p>Thank you. We read everything, including the pauses.</p>' : `${rate('laugh', 'Did it make you laugh?', ['No', 'A little', 'Yes'])}${rate('send', 'Would you send a card to someone?', ['No', 'Maybe', 'Yes'])}${rate('more', 'Do you want stage 2?', ['No', 'Maybe', 'Now'])}
    <div class="field"><label for="fbtext">What should change?</label><textarea id="fbtext" maxlength="600">${esc(fb.text || '')}</textarea></div>${btn('feedback', 'Send', '', fb.laugh && fb.send && fb.more ? '' : 'disabled')}`}
    ${btn('restart', 'Start another company')}`, 'finale', keep);
}

/* ---------- actions ---------- */
const waiting = [];
function toast(t, c = '') { waiting.push([t, c]); if (waiting.length > 3) waiting.shift(); pop(); }
function pop() {
  if (!waiting.length || sheet.open || $('#toasts').children.length) return; const [t, c] = waiting.shift();
  const d = document.createElement('div'); d.className = 'toast'; const b = document.createElement('b'); b.textContent = t; d.append(b, c); $('#toasts').append(d); setTimeout(() => { d.remove(); pop(); }, 3200);
}
function badges(list) { for (const f of list) if (f.kind === 'badge') { toast(`Badge: ${f.title}`, f.copy); beep(660, 880, 1100); } }
const blocked = /\b(pfizer|novartis|roche|moderna|bayer|merck|sanofi|astrazeneca|theranos|genentech|eli lilly|nazis?|rape|rapist|hitler|fags?|faggots?|cunts?)\b|fuck|shit|nigg/i;
const act = {
  start() { started = true; log('guest_started'); render(); },
  terms() { log('terms_opened'); terms(); },
  face(d) { F.face = +d.i; keepName(); render(); },
  roll() { const o = C.names.filter(n => n !== F.name); F.name = o[Math.floor(Math.random() * o.length)]; log('name_rolled'); render(); $('#f_name')?.focus(); },
  found() {
    keepName(); const n = F.name.trim().replace(/\s+/g, ' '), bad = n.length < 2 ? 'Give it at least two letters.' : blocked.test(n) ? 'That name is taken, or should be. Try another.' : '';
    if (bad) { $('#ferr').textContent = bad; return; }
    S = G.found({ ...F, name: n }, Date.now()); draft = null; queue = []; tab = 'hq';
    log('company_founded', { background: F.background, city: F.city, asset: F.asset, face: F.face, ownName: !C.names.includes(n) }); beep(440, 550, 660); render();
  },
  tab(d) { tab = d.k; log('tab', { tab }); root.dataset.tab = ''; render(); },
  decide() { draft = null; log('decision_shown', { job: C.jobs[S.next].id, clue: !!(C.jobs[S.next].clue && S.reports[C.jobs[S.next].clue.report]?.ok !== undefined) }); decide(); },
  choose(d) { draft.choice = d.k; log('option', { job: C.jobs[draft.i].id, option: d.k }); decide(true); },
  who(d) { draft.who = d.k; log('lead_compared', { lead: d.k }); decide(true); },
  less() { draft.agents--; decide(true); }, more() { draft.agents++; decide(true); },
  book() {
    const had = Object.keys(S.badges), i = S.next, j = G.book(S, now(), draft.choice, draft.who, draft.agents);
    log('booked', { job: C.jobs[i].id, option: j.choice, ok: j.ok, lead: j.who, agents: j.agents, cost: j.spent, seconds: j.total });
    badges(S.feed.filter(f => f.kind === 'badge' && !had.includes(f.key))); draft = null; beep(330, 440); close();
  },
  agent() { G.addAgent(S, now()); log('agent_added', { agents: S.job.agents }); beep(500, 700); render(); },
  fix() { const b = G.fix(S, now()); log('trouble_handled', { saved: Math.round(b / 1000) }); beep(600, 500, 700); render(); },
  pitch(d) { const i = +d.i, s = S.seats[i]; if (S.closed || (s && !(S.intro && !s.good && i))) return; pitchSheet(i); },
  answerPitch(d) { const i = +d.i, k = +d.k, r = G.pitch(S, now(), i, k); log('pitch_answered', { seat: i, answer: k, ok: r.good, amount: r.amount }); r.good ? beep(523, 659, 784) : beep(300, 240); pitchSheet(i, { answer: k, good: r.good, amount: r.amount, id: r.out[0].id }); badges(r.out); render(); },
  research(d) { if (d.i === undefined) return reportList(); log('report_opened', { report: +d.i }); reportSheet(+d.i); },
  buy(d) { G.buyReport(S, +d.i); log('report_bought', { report: +d.i }); reportSheet(+d.i); render(); },
  answerReport(d) { const r = G.report(S, now(), +d.i, +d.k); log('report_answered', { report: +d.i, answer: +d.k, ok: r.ok }); r.ok ? beep(523, 659, 784) : beep(300, 240); reportSheet(+d.i); badges(r.out); render(); },
  hiring() { log('hiring_opened'); hiring(); },
  hire(d) { const o = G.hire(S, now(), d.k); log('hired', { who: d.k }); beep(440, 660); storySheet(o[0]); badges(o); render(); },
  network() { log('conference_opened'); network(); },
  meet(d) { const r = G.network(S, now(), +d.i); log('met', { guest: +d.i, intro: r.good }); storySheet(r.out[0]); render(); },
  post() { log('post_opened'); posting(); },
  send(d) { const o = G.post(S, now(), +d.i); log('posted_in_game', { post: +d.i }); beep(700, 900); storySheet(o[0]); render(); },
  story(d) { const f = S.feed.find(x => x.id === +d.id); log('card_opened', { card: f.kind, key: f.key || f.title }); storySheet(f); },
  share(d) { const f = S.feed.find(x => x.id === +d.id); log('share_opened', { card: f.kind, key: f.key || f.title }); shareSheet(f); },
  wide() { shareSheet(shot.f, false); }, tall() { shareSheet(shot.f, true); },
  x() { log('share_x', { key: shot.f.key || shot.f.title }); return true; },
  async copytext() { log('share_copy', { key: shot.f.key || shot.f.title }); try { await navigator.clipboard.writeText(shot.text); $('#shareNote').textContent = 'Copied. It reads better with the picture.'; } catch (e) { $('#shareNote').textContent = shot.text; } },
  async savepic() { log('share_save', { key: shot.f.key || shot.f.title }); try { const data = await new Promise(r => shot.canvas.toBlob(r, 'image/png')); await shot.save.save({ filename: shot.name, data }); } catch (e) { $('#shareNote').textContent = 'The picture was not saved. Touch and hold it instead.'; } },
  books() { log('books_opened'); books(); }, hype() { log('hype_opened'); hypeSheet(); }, settings() { settings(); }, close() { close(); },
  finale() { log('finale_opened'); finale(); },
  rate(d) { fb[d.k] = d.v; fb.text = $('#fbtext')?.value; finale(true); },
  feedback() { fb.text = $('#fbtext').value.trim(); log('feedback', fb); S.rated = true; save(); send(); finale(true); },
  restart(d, b) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Really? Tap again to close it for good'; return; } log('company_closed'); send(); S = null; draft = null; queue = []; fb = {}; for (const k in orders) delete orders[k]; started = true; lastCash = null; close(); L = { sid: Math.random().toString(36).slice(2, 10), n: 0, events: [] }; F.name = C.names[Math.floor(Math.random() * C.names.length)]; log('new_company'); render(); },
  t_finish() { if (!S.job) return; if (S.job.hit) S.job.hit = 0; S.skew += Math.max(0, S.job.due - now()) + 50; log('tool', { tool: 'finish' }); close(); loop(); },
  t_trouble() { if (!S.job) return; S.job.hit = now(); log('tool', { tool: 'trouble' }); close(); loop(); },
  t_hype() { S.hype = Math.min(100, S.hype + 20); log('tool', { tool: 'hype' }); close(); }
};
const keepName = () => { const e = $('#f_name'); if (e) F.name = e.value; };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  if (b.dataset.act !== 'x') e.preventDefault();
  try { act[b.dataset.act](b.dataset, b); } catch (err) { toast('Not possible', err.message); log('refused', { act: b.dataset.act, why: err.message }); }
  save();
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'f_name') F.name = t.value;
  else if (t.dataset.f) { keepName(); F[t.dataset.f] = +t.value; const l = leftover(); $('#left').textContent = usd(l); $('[data-act=found]').disabled = l < 0; $('#ferr').textContent = l < 0 ? 'That backstory costs more than you have.' : ''; }
  else if (t.id === 'fbtext') fb.text = t.value;
  else if (t.id === 'o_sound') opts.sound = t.checked; else if (t.id === 'o_calm') { opts.calm = t.checked; document.body.classList.toggle('calm', t.checked); }
  save();
});
addEventListener('error', e => log('crash', { why: String(e.message).slice(0, 120) }));

/* ---------- time ---------- */
function clock() {
  if (!S || !S.job || !$('#fill')) return; const j = S.job, left = j.due - now();
  $('#fill').style.width = Math.min(100, 100 - left / (j.total * 10)) + '%'; $('#left').textContent = span(left);
}
function loop() {
  if (!S) return;
  const out = G.tick(S, now());
  if (out.length) {
    for (const f of out) {
      log('event', { kind: f.kind, key: f.key || f.title });
      if (f.kind === 'job') { beep(523, 659, 784, 1046); push(() => result(f)); if (f.job === 4) push(finale); }
      else if (f.kind === 'mishap') { beep(220, 196, 165); toast(f.title, `${f.copy} It costs you ${span(f.extra)}.`); }
      else if (f.kind === 'memo') { beep(392, 440); toast(f.title, f.copy); }
    }
    badges(out); render(); save();
  }
  clock();
}
setInterval(loop, 250);

/* ---------- start ---------- */
function load(d) { S = d.S || null; L = d.L || L; opts = { ...opts, ...d.opts }; F = { ...F, ...d.F }; started = !!d.started; }
function boot(hot = {}) {
  let d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (hot.save && (!d || hot.save.at > d.at)) d = hot.save;
  if (d) load(d);
  window.claude?.hot?.snapshot?.(() => ({ save: { S, L, opts, F, started, at: Date.now() } }));
  if (S && S.next >= 5 && !S.rated) push(finale);
  log(d ? 'returned' : 'landing_opened', { width: innerWidth, touch: 'ontouchstart' in window, x: /Twitter/i.test(navigator.userAgent), loadMs: Math.round(performance.now()) });
  render(); loop(); connect();
}
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
for (const n of ['faces', 'rooms']) new Image().src = `assets/${n}.webp`;
}
