// Stage 1 rules. No screen code here, so the same file can later run on the server.
const Engine = (C => {
  const sum = a => a.reduce((x, y) => x + y, 0), rnd = () => Math.random();
  const member = id => C.crew.find(c => c.id === id);

  function found(o, now) {
    const [b, c, a] = [C.background[o.background], C.city[o.city], C.asset[o.asset]], cost = b[1] + c[1] + a[1];
    if (cost > C.grant) throw Error('That backstory costs more than you have.');
    const s = {
      v: 2, name: o.name, face: o.face, pick: [o.background, o.city, o.asset], ind: null, cash: C.grant - cost, hype: b[2] + c[2] + a[2], city: c[3],
      born: now, next: 0, job: null, choices: [], played: [], reports: {}, seats: [], closed: false, met: null, post: null,
      crew: { you: { paid: 0 }, enzo: { paid: 0 } }, wilds: [], badges: {}, feed: [], books: [], risk: 0, month: 0, done: 0, skew: 0,
      fact: rnd() < 0.5, deck: C.everyday.map(e => e.id).sort(() => rnd() - 0.5), seed: Math.floor(rnd() * 1e9)
    };
    s.books.push(['Your savings', C.grant]);
    if (cost) s.books.push(['Your backstory', -cost]);
    feed(s, now, 'open', C.opening.title, C.opening.copy, { prop: C.opening.prop, scene: C.opening.scene });
    return s;
  }

  const asset = s => C.assets[s.pick[2]], disease = s => s.ind === null ? null : asset(s).inds[s.ind];
  const fill = (s, t) => String(t).replace(/\{(\w+)\}/g, (_, k) => k === 'ind' ? (disease(s)?.s || 'the disease') : asset(s)[k]);
  const slots = s => s.next >= 5 ? 2 : s.next >= 1 ? 1 : 0; // AI agents at work, and also desks for employees
  const seatsOpen = s => C.round.seats.filter(h => s.hype >= h).length;
  const seatValue = i => i ? (C.round.max - C.round.min) / 4 : C.round.min;
  const options = (s, i) => i === 1 ? asset(s).inds.map((d, k) => ['ABC'[k], d.n, '']) : C.jobs[i].options.map(o => [o[0], fill(s, o[1]), fill(s, o[2]), o[3]]);
  const funded = (i, k) => !!(C.jobs[i].options.find(o => o[0] === k) || [])[3];
  const study = (s, i, extra) => Math.ceil(C.study[i] * s.city) + (extra ? Math.ceil(C.study[i] * C.fundedShare) : 0);
  // Money the rest of the stage still needs. Optional spending may not touch it.
  const reserve = (s, from = s.next) => sum(C.study.slice(from).map(x => Math.ceil(x * s.city)));
  const free = s => s.cash - Math.max(0, reserve(s) - (s.seats[0] || s.closed ? 0 : C.round.min));

  const people = s => Object.keys(s.crew).filter(id => member(id).kind !== 'agent'), agents = s => Object.keys(s.crew).filter(id => member(id).kind === 'agent');
  const fee = id => { const m = member(id); return m.kind === 'agent' ? C.agents.fee : C.leads[m.kind].fee * (m.hire ? C.hire.fee : 1); };
  function quote(s, i, who, n, choice) {
    const m = member(who), l = C.leads[m.kind], good = m.good.includes(i);
    return {
      seconds: Math.round(C.seconds[i] * Math.max(C.minTime, l.time * (good ? C.play.good : 1) * C.agents.mult[n])),
      study: study(s, i, funded(i, choice)), labor: Math.ceil(C.labor * fee(who)) + Math.ceil(C.labor * C.agents.fee) * n,
      risk: Math.round(l.risk * (good ? C.play.calm : 1)) + (l.sup ? 0 : C.agents.risk * n), good
    };
  }
  const sound = (s, i, k) => i === 4 ? k === (s.fact ? 'B' : 'A') : !!C.jobs[i].ok[k];
  const best = (s, i) => i === 4 ? (s.fact ? 'B' : 'A') : Object.keys(C.jobs[i].ok)[0];
  const why = (s, i, k) => i === 1 ? asset(s).inds['ABC'.indexOf(k)].why : i === 4 ? C.jobs[4].why[best(s, 4)] : C.jobs[i].why;

  const add = (s, label, n) => { s.cash += n; s.books.push([label, n]); };
  const gain = (s, n) => { s.hype = Math.max(0, Math.min(100, s.hype + n)); };
  function feed(s, now, kind, title, copy, more = {}) { s.feed.unshift({ id: s.feed.length + 1, at: now, kind, title, copy, month: s.month, ...more }); return s.feed[0]; }
  function badge(s, now, key) {
    if (s.badges[key]) return;
    s.badges[key] = now; const b = C.badges[key];
    return feed(s, now, 'badge', b[0], b[1], { key, prop: b[2] });
  }
  function wild(s, k) {
    k = k || ['night', 'second', 'press'].filter(x => !s.wilds.includes(x)).sort(() => rnd() - 0.5)[0];
    if (!k || s.wilds.length >= C.play.wild + 1) { gain(s, 1); return null; }
    s.wilds.push(k); return k;
  }

  function book(s, now, choice, who, help = []) {
    const i = s.next, n = help.length;
    if (s.job || i > 4) throw Error('One job at a time.');
    if (!s.crew[who] || member(who).kind === 'agent' || help.some(h => !agents(s).includes(h))) throw Error('They do not work here yet.');
    if (n > slots(s)) throw Error('One agent at a time in this stage.');
    const q = quote(s, i, who, n, choice), cost = q.study + q.labor;
    if (cost > s.cash) throw Error('Not enough cash.');
    if (cost > study(s, i) && s.cash - cost < reserve(s, i + 1) - (s.seats[0] || s.closed || i === 4 ? 0 : C.round.min)) throw Error('That would leave the rest of the stage unpaid.');
    const ok = sound(s, i, choice), id = C.jobs[i].id;
    if (i === 4) closeRound(s, now);
    if (i === 1) s.ind = 'ABC'.indexOf(choice);
    if (q.study) add(s, `${id} study cost`, -q.study);
    const own = Math.ceil(C.labor * fee(who));
    if (own) { add(s, `${id} ${member(who).name}`, -own); s.crew[who].paid += own; }
    help.forEach(h => { const f = Math.ceil(C.labor * C.agents.fee); add(s, `${id} ${member(h).name}`, -f); s.crew[h].paid += f; });
    const hit = rnd() * 100 < q.risk, ms = q.seconds * 1000;
    s.choices[i] = { choice, ok };
    s.job = { i, choice, ok, who, help: [...help], start: now, due: now + ms, total: q.seconds, spent: cost, fee: own, hit: hit ? now + ms * 0.45 : 0, card: now + ms * 0.3 };
    gain(s, C.hype.decision);
    if (member(who).kind === 'expert' && n) badge(s, now, 'supervised');
    return s.job;
  }
  function helpQuote(s, now, id) {
    const j = s.job; if (!j || j.help.includes(id) || j.help.length >= slots(s) || !s.crew[id]) return null;
    const left = Math.max(0, j.due - now), share = Math.min(1, left / (j.total * 1000)), n = j.help.length, l = C.leads[member(j.who).kind];
    return { cost: Math.ceil(C.labor * C.agents.fee * share), left: left * C.agents.mult[n + 1] / C.agents.mult[n], risk: l.sup ? 0 : C.agents.risk * share };
  }
  function addHelp(s, now, id) {
    const q = helpQuote(s, now, id), j = s.job;
    if (!q || q.cost > free(s) || q.cost > s.cash) throw Error('Not enough spare cash.');
    add(s, `${member(id).name} joined ${C.jobs[j.i].id}`, -q.cost); s.crew[id].paid += q.cost; j.help.push(id); j.spent += q.cost; j.due = now + q.left;
    j.total = Math.max(1, (j.due - j.start) / 1000);
    if (!j.hit && rnd() * 100 < q.risk) j.hit = now + q.left * 0.4;
  }
  // The player's own part of a job. A good hand saves time and can win a wildcard.
  function play(s, now, i, stars) {
    if (s.played[i] !== undefined) return { saved: 0, wild: null };
    s.played[i] = stars; let saved = 0; const j = s.job;
    if (j && j.i === i) { saved = Math.min(Math.max(0, j.due - now), j.total * 1000 * C.play.cut[stars]); j.due -= saved; j.total -= saved / 1000; }
    const out = i === 4 && stars === 3 ? [badge(s, now, 'steady')].filter(Boolean) : [];
    return { saved, wild: stars === 3 ? wild(s) : null, out };
  }
  // Bring the company up to the current time. Returns what happened, newest last.
  function tick(s, now) {
    const j = s.job, out = [];
    if (!j) return out;
    if (j.card && now >= j.card) {
      j.card = 0;
      const e = j.i > 0 && C.everyday.find(x => x.id === s.deck[s.deck.length - 1]);
      if (e) { s.deck.pop(); out.push(feed(s, now, 'memo', e.title, e.copy, { fact: e.fact, prop: e.prop, scene: e.scene })); }
    }
    if (j.hit && now >= j.hit) {
      const m = member(j.who), l = C.leads[m.kind], ai = !l.sup && j.help.length && rnd() < 0.5, e = C.mishaps[ai ? 'agents' : m.kind], extra = Math.round(j.total * C.mishap.delay * 1000);
      j.hit = 0; j.due += extra; j.total += extra / 1000; gain(s, -C.mishap.hype);
      const f = feed(s, now, 'mishap', e.title, e.copy, { fact: e.fact, face: ai ? member(j.help[0]).face : m.face, prop: e.prop, scene: e.scene, extra, fix: e.fix });
      j.fix = f.id; out.push(f);
    }
    if (now >= j.due) {
      const J = C.jobs[j.i], at = j.due;
      s.month += C.months[j.i]; s.next = j.i + 1; s.job = null;
      if (!j.ok) s.risk += C.misfit;
      out.push(feed(s, at, 'job', J.title, J.result, { job: j.i, ok: j.ok, choice: j.choice, prop: ['papers', 'star', 'cup', 'check', 'flask'][j.i], scene: ['attic', 'pitch', 'conference', 'pitch', 'lab'][j.i] }));
      if (j.i === 0) { s.crew.kevin = { paid: 0 }; out.push(badge(s, at, 'first_job'), badge(s, at, 'first_ai')); }
      if (j.i === 4) { gain(s, C.hype.done); s.done = at; out.push(badge(s, at, 'stage_1')); }
    }
    return out.filter(Boolean);
  }
  function fix(s, now) {
    const j = s.job, f = j && s.feed.find(x => x.id === j.fix);
    if (!f || f.fixed) return 0;
    const back = Math.min(f.extra / 2, Math.max(0, j.due - now));
    f.fixed = true; j.due -= back; j.total -= back / 1000;
    return back;
  }

  function pitch(s, now, seat, answer, hits = 3) {
    const inv = C.investors[seat], old = s.seats[seat], right = answer === inv.right, good = right && hits > 0, again = s.wilds.indexOf('intro');
    if (s.closed) throw Error('The round is closed.');
    if (seat >= seatsOpen(s) || (old && !(again >= 0 && !old.good && seat))) throw Error('That seat is not open.');
    const full = seatValue(seat), amount = seat && !good ? Math.round(full * C.round.missed) : full; let got = amount;
    if (old) { s.wilds.splice(again, 1); got = good ? full - old.amount : 0; if (got) add(s, `${inv.name}, second meeting`, got); s.seats[seat] = { good, amount: good ? full : old.amount, again: true }; }
    else { s.seats[seat] = { good, amount }; add(s, inv.name, amount); }
    const out = [feed(s, now, 'pitch', good || !seat ? `${inv.name} said yes` : `${inv.name} hesitated`, right && !good ? 'Right answer. They were on their phone when you gave it.' : good ? inv.yes : inv.no, { face: inv.face, fact: inv.why, cash: got, scene: 'pitch' })];
    if (!seat) { out.push(badge(s, now, 'first_check')); if (s.hype < 1) out.push(badge(s, now, 'no_hype')); }
    if (!good) out.push(badge(s, now, 'first_no'));
    return { good, right, amount: got, out: out.filter(Boolean) };
  }
  function closeRound(s, now) {
    if (s.closed) return;
    if (!s.seats[0]) { s.seats[0] = { good: true, amount: C.round.min, auto: true }; add(s, 'Your parents', C.round.min); badge(s, now, 'first_check'); }
    s.closed = true; s.wilds = s.wilds.filter(w => w !== 'intro');
    const extra = s.seats.filter(Boolean).length - 1, total = sum(s.seats.filter(Boolean).map(x => x.amount));
    gain(s, -C.round.seatCost * extra);
    feed(s, now, 'round', 'The round is closed', `${s.name} has raised $${total.toLocaleString('en-US')} from people who will be at Christmas.`, { total, prop: 'coin', scene: 'pitch' });
  }
  function report(s, now, i, ok) {
    const r = C.reports[i], key = s.fact ? 'yes' : 'no', h = ok ? r.hype : Math.round(r.hype * C.hype.second);
    if (!s.reports[i] || s.reports[i].ok !== undefined) throw Error('Already filed.');
    s.reports[i] = { ok }; gain(s, h);
    const out = [feed(s, now, 'report', `${r.name}: ${ok ? 'done' : 'done, roughly'}`, r.joke[key] || r.joke, { fact: r.why[key] || r.why, prop: r.icon, scene: 'attic', hype: h })];
    if (C.reports.every((_, k) => s.reports[k]?.ok !== undefined)) out.push(badge(s, now, 'reader'));
    return { ok, out: out.filter(Boolean) };
  }
  function buyReport(s, i) {
    const r = C.reports[i];
    if (s.reports[i]) return;
    if (r.cost > s.cash || r.cost > free(s)) throw Error('That would leave the rest of the stage unpaid.');
    add(s, r.name, -r.cost); s.reports[i] = {};
  }
  const desk = s => !Object.keys(s.crew).some(id => member(id).hire) || slots(s) > 1;
  const pool = s => C.crew.filter(m => m.ref && !s.crew[m.id] && (!m.hire || desk(s)) && m.id !== 'enzo');
  function hire(s, now, id) {
    const m = member(id), cost = m.hire ? C.labor * C.hire.retainer : 0;
    if (s.next < 1 || !pool(s).includes(m)) throw Error('No desk for that yet.');
    if (cost > s.cash || cost > free(s)) throw Error('That would leave the rest of the stage unpaid.');
    if (cost) add(s, `${m.name} signed`, -cost);
    s.crew[id] = { paid: cost };
    return [feed(s, now, 'hire', `${m.name} is in`, m.joined, { face: m.face, cash: -cost || undefined, scene: m.good.includes(4) ? 'lab' : 'conference' }), badge(s, now, 'first_hire')].filter(Boolean);
  }
  function network(s, now, score, last) {
    const cost = C.labor * C.network.cost;
    if (s.met !== null) throw Error('The conference is over.');
    if (cost > s.cash || cost > free(s)) throw Error('That would leave the rest of the stage unpaid.');
    add(s, 'Conference ticket', -cost); s.met = score;
    const good = score >= 2; if (good) wild(s, 'intro');
    return { good, out: [feed(s, now, 'network', good ? 'You got an introduction' : 'You have a new contact', good ? `${last} Then somebody introduced you to somebody.` : 'You exchanged cards. Theirs is yours, from last year.', { prop: 'badge', scene: 'conference' })] };
  }
  function post(s, now, quote, good) {
    if (s.post !== null) throw Error('One post counts per stage.');
    const h = good ? C.hype.marketing : 1; s.post = good; gain(s, h);
    return [feed(s, now, 'post', 'You posted', good ? C.posts[s.next % 2] : 'Legal has replied. It was one word. The word was “no.”', { quote, prop: 'horn', scene: 'conference', hype: h })];
  }
  function useWild(s, now, k) {
    const at = s.wilds.indexOf(k); if (at < 0) throw Error('You do not have that card.');
    if (k === 'night') { if (!s.job) throw Error('Nothing is running.'); const cut = Math.max(0, s.job.due - now) * C.play.night; s.job.due -= cut; s.job.total -= cut / 1000; }
    else if (k === 'press') gain(s, C.play.press);
    s.wilds.splice(at, 1);
  }
  return { found, asset, disease, fill, slots, seatsOpen, seatValue, options, study, funded, reserve, free, people, agents, member, fee, quote, sound, best, why, book, helpQuote, addHelp, play, tick, fix, pitch, closeRound, report, buyReport, pool, desk, hire, network, post, useWild, sum };
})(typeof module !== 'undefined' ? require('./content.js') : CONTENT);
if (typeof module !== 'undefined') module.exports = Engine;
