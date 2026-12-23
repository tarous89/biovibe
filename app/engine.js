// Stage 1 rules. No screen code here, so the same file can later run on the server.
const Engine = (C => {
  const sum = a => a.reduce((x, y) => x + y, 0);
  const rnd = () => Math.random();

  function found(o, now) {
    const [b, c, a] = [C.background[o.background], C.city[o.city], C.asset[o.asset]];
    const cost = b[1] + c[1] + a[1];
    if (cost > C.grant) throw Error('That backstory costs more than you have.');
    const s = {
      v: 1, name: o.name, face: o.face, pick: [o.background, o.city, o.asset], cash: C.grant - cost, hype: b[2] + c[2] + a[2], city: c[3],
      born: now, at: now, next: 0, job: null, choices: [], reports: {}, seats: [], closed: false, intro: false, met: null, post: null, hire: null,
      badges: {}, feed: [], books: [], risk: 0, month: 0, done: 0, skew: 0,
      fact: rnd() < 0.5, deck: C.everyday.map(e => e.id).sort(() => rnd() - 0.5), seed: Math.floor(rnd() * 1e9)
    };
    s.books.push(['Your savings', C.grant]);
    if (cost) s.books.push(['Your backstory', -cost]);
    return s;
  }

  const slots = s => s.next >= 5 ? 2 : s.next >= 1 ? 1 : 0;
  const seatsOpen = s => C.round.seats.filter(h => s.hype >= h).length;
  const seatValue = i => i ? (C.round.max - C.round.min) / 4 : C.round.min;
  const study = (s, i, extra) => Math.ceil(C.study[i] * s.city) + (extra ? Math.ceil(C.study[i] * C.fundedShare) : 0);
  const funded = (i, k) => k === 'B' || (i === 3 && k === 'C');
  // Money the rest of the stage still needs. Optional spending may not touch it.
  const reserve = (s, from = s.next) => sum(C.study.slice(from).map(x => Math.ceil(x * s.city)));
  const free = s => s.cash - Math.max(0, reserve(s) - (s.seats[0] || s.closed ? 0 : C.round.min));

  function leads(s) {
    const out = [['founder', C.leads.founder]];
    if (s.hire) {
      const p = C.people.find(x => x.id === s.hire), k = C.leads[p.kind];
      out.push(['hire', { ...k, name: p.name, note: p.catch, fee: k.fee * C.hire.fee, face: p.face }]);
    }
    out.push(['team', C.leads.team], ['expert', C.leads.expert]);
    return out;
  }
  function quote(s, i, who, agents, choice) {
    const l = Object.fromEntries(leads(s))[who];
    return {
      seconds: Math.round(C.seconds[i] * Math.max(C.minTime, l.time * C.agents.mult[agents])),
      study: study(s, i, funded(i, choice)), labor: Math.ceil(C.labor * (l.fee + C.agents.fee * agents)),
      risk: l.risk + (l.sup ? 0 : C.agents.risk * agents)
    };
  }
  function sound(s, i, k) {
    if (i === 0) return k === (s.cash >= 2000 ? 'B' : 'A');
    if (i === 4) return k === (s.fact ? 'B' : 'A');
    return k in C.jobs[i].why;
  }
  const add = (s, label, n) => { s.cash += n; s.books.push([label, n]); };
  const gain = (s, n) => { s.hype = Math.max(0, Math.min(100, s.hype + n)); };
  function feed(s, now, kind, title, copy, more = {}) { s.feed.unshift({ id: s.feed.length + 1, at: now, kind, title, copy, month: s.month, ...more }); return s.feed[0]; }
  function badge(s, now, key) {
    if (s.badges[key]) return;
    s.badges[key] = now;
    return feed(s, now, 'badge', ...C.badges[key], { key });
  }

  function book(s, now, choice, who, agents) {
    const i = s.next, q = quote(s, i, who, agents, choice), cost = q.study + q.labor;
    if (s.job || i > 4) throw Error('One job at a time.');
    if (agents > slots(s)) throw Error('No agent slot yet.');
    if (cost > s.cash) throw Error('Not enough cash.');
    if (cost > study(s, i) && s.cash - cost < reserve(s, i + 1) - (s.seats[0] || s.closed || i === 4 ? 0 : C.round.min)) throw Error('That would leave the rest of the stage unpaid.');
    const ok = sound(s, i, choice);
    if (i === 4) closeRound(s, now);
    if (q.study) add(s, `${C.jobs[i].id} study cost`, -q.study);
    if (q.labor) add(s, `${C.jobs[i].id} labor`, -q.labor);
    const hit = rnd() * 100 < q.risk;
    s.choices[i] = { choice, ok };
    s.job = { i, choice, ok, who, agents, start: now, due: now + q.seconds * 1000, solo: C.seconds[i], total: q.seconds, spent: cost, hit: hit ? now + q.seconds * 450 : 0, card: now + q.seconds * 300 };
    gain(s, C.hype.decision);
    if (who === 'expert' && agents || s.hire === 'weiss' && who === 'hire' && agents) badge(s, now, 'supervised');
    return s.job;
  }
  function agentQuote(s, now) {
    const j = s.job; if (!j || j.agents >= slots(s)) return null;
    const left = Math.max(0, j.due - now), share = left / (j.total * 1000), l = Object.fromEntries(leads(s))[j.who];
    const f = n => Math.max(C.minTime, l.time * C.agents.mult[n]);
    return { cost: Math.ceil(C.labor * C.agents.fee * Math.min(1, share)), left: left * f(j.agents + 1) / f(j.agents), risk: l.sup ? 0 : C.agents.risk * share };
  }
  function addAgent(s, now) {
    const q = agentQuote(s, now), j = s.job;
    if (!q || q.cost > free(s) || q.cost > s.cash) throw Error('Not enough spare cash.');
    add(s, 'AI agent joined', -q.cost); j.agents++; j.spent += q.cost; j.due = now + q.left;
    j.total = Math.max(1, (j.due - j.start) / 1000);
    if (!j.hit && rnd() * 100 < q.risk) j.hit = now + q.left * 0.4;
  }
  // Bring the company up to the current time. Returns what happened, newest last.
  function tick(s, now) {
    const j = s.job, out = [];
    if (!j) { s.at = now; return out; }
    if (j.card && now >= j.card) {
      j.card = 0;
      const id = s.deck.pop(), e = C.everyday.find(x => x.id === id);
      if (e && j.i > 0) out.push(feed(s, now, 'memo', e.title, e.copy, { fact: e.fact, face: e.face }));
      else if (id) s.deck.push(id);
    }
    if (j.hit && now >= j.hit) {
      const lead = j.who === 'hire' ? C.people.find(p => p.id === s.hire).kind : j.who, l = C.leads[lead];
      const e = C.mishaps[!l.sup && j.agents && rnd() < 0.5 ? 'agents' : lead];
      const extra = Math.round(j.total * C.mishap.delay * 1000);
      j.hit = 0; j.due += extra; j.total += extra / 1000; gain(s, -C.mishap.hype);
      const f = feed(s, now, 'mishap', e.title, e.copy, { fact: e.fact, face: l.face, extra, fix: e.fix });
      j.fix = f.id; out.push(f);
    }
    if (now >= j.due) {
      const J = C.jobs[j.i], at = j.due;
      s.month += C.months[j.i]; s.next = j.i + 1; s.job = null;
      if (!j.ok) s.risk += C.misfit;
      out.push(feed(s, at, 'job', J.title, J.result, { job: j.i, ok: j.ok, choice: j.choice }));
      if (j.i === 0) out.push(badge(s, at, 'first_job'));
      if (j.i === 4) { gain(s, C.hype.done); s.done = at; out.push(badge(s, at, 'stage_1')); }
    }
    s.at = now;
    return out.filter(Boolean);
  }
  function fix(s, now) {
    const j = s.job, f = j && s.feed.find(x => x.id === j.fix);
    if (!f || f.fixed) return 0;
    const back = Math.min(f.extra / 2, Math.max(0, j.due - now));
    f.fixed = true; j.due -= back; j.total -= back / 1000;
    return back;
  }

  function pitch(s, now, seat, answer) {
    const inv = C.investors[seat], old = s.seats[seat], good = answer === inv.right;
    if (s.closed) throw Error('The round is closed.');
    if (seat >= seatsOpen(s) || (old && !(s.intro && !old.good && seat))) throw Error('That seat is not open.');
    const full = seatValue(seat), amount = seat && !good ? Math.round(full * C.round.missed) : full;
    if (old) { s.intro = false; if (good) add(s, `${inv.name}, second meeting`, full - old.amount); s.seats[seat] = { good, amount: good ? full : old.amount, again: true }; }
    else { s.seats[seat] = { good, amount }; add(s, inv.name, amount); }
    const out = [feed(s, now, 'pitch', good ? `${inv.name} said yes` : `${inv.name} hesitated`, good ? inv.yes : inv.no, { face: inv.face, fact: inv.why })];
    if (!seat) { out.push(badge(s, now, 'first_check')); if (s.hype < 1) out.push(badge(s, now, 'no_hype')); }
    if (!good) out.push(badge(s, now, 'first_no'));
    return { good, amount, out: out.filter(Boolean) };
  }
  function closeRound(s, now) {
    if (s.closed) return;
    if (!s.seats[0]) { s.seats[0] = { good: true, amount: C.round.min, auto: true }; add(s, 'Your parents', C.round.min); badge(s, now, 'first_check'); }
    s.closed = true;
    const extra = s.seats.filter(Boolean).length - 1, total = sum(s.seats.filter(Boolean).map(x => x.amount));
    gain(s, -C.round.seatCost * extra);
    feed(s, now, 'round', 'The round is closed', `${s.name} has raised $${total.toLocaleString('en-US')} from people who will be at Christmas.`, { total });
  }
  function report(s, now, i, answer) {
    const r = C.reports[i], key = s.fact ? 'yes' : 'no', right = typeof r.right === 'object' ? r.right[key] : r.right;
    if (s.reports[i]?.ok !== undefined) throw Error('Already filed.');
    const ok = answer === right;
    s.reports[i] = { ok, answer };
    gain(s, ok ? r.hype : Math.round(r.hype * C.hype.second));
    const out = [feed(s, now, 'report', `${r.name} filed`, r.joke[key] || r.joke, { fact: r.why[key] || r.why })];
    if (C.reports.every((_, k) => s.reports[k]?.ok !== undefined)) out.push(badge(s, now, 'reader'));
    return { ok, right, out: out.filter(Boolean) };
  }
  function buyReport(s, i) {
    const r = C.reports[i];
    if (s.reports[i]) return;
    if (r.cost > s.cash || r.cost > free(s)) throw Error('That would leave the rest of the stage unpaid.');
    add(s, r.name, -r.cost); s.reports[i] = {};
  }
  function hire(s, now, id) {
    const cost = C.labor * C.hire.retainer, p = C.people.find(x => x.id === id);
    if (s.hire || s.next < 1) throw Error('No desk for that yet.');
    if (cost > s.cash || cost > free(s)) throw Error('That would leave the rest of the stage unpaid.');
    add(s, `${p.name} retainer`, -cost); s.hire = id;
    return [feed(s, now, 'hire', `${p.name} joined`, p.hired, { face: p.face }), badge(s, now, 'first_hire')].filter(Boolean);
  }
  function network(s, now, i) {
    const cost = C.labor * C.network.cost;
    if (s.met !== null) throw Error('The conference is over.');
    if (cost > s.cash || cost > free(s)) throw Error('That would leave the rest of the stage unpaid.');
    add(s, 'Conference ticket', -cost); s.met = i;
    const good = rnd() * 100 < C.network.intro; if (good) s.intro = true;
    return { good, out: [feed(s, now, 'network', good ? 'You got an introduction' : 'You have a new contact', (good ? C.intros : C.duds)[i], { face: C.guests[i].face })] };
  }
  function post(s, now, i) {
    if (s.post !== null) throw Error('One post per stage.');
    s.post = i; gain(s, C.hype.marketing);
    return [feed(s, now, 'post', 'You posted', C.posts[i][1], { quote: C.posts[i][0] })];
  }
  return { found, slots, seatsOpen, seatValue, study, funded, reserve, free, leads, quote, sound, book, agentQuote, addAgent, tick, fix, pitch, closeRound, report, buyReport, hire, network, post, sum };
})(typeof module !== 'undefined' ? require('./content.js') : CONTENT);
if (typeof module !== 'undefined') module.exports = Engine;
