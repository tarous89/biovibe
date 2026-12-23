// Stage 1 rules. No screen code here, so the same file can later run on the server.
const Engine = (C => {
  const sum = a => a.reduce((x, y) => x + y, 0), rnd = () => Math.random(), ABC = 'ABC';
  const member = id => C.crew.find(c => c.id === id);

  function found(o, now) {
    const [b, c, a] = [C.background[o.background], C.city[o.city], C.asset[o.asset]], cost = b[1] + c[1] + a[1];
    if (cost > C.grant) throw Error('That backstory costs more than you have.');
    const s = {
      v: 3, name: o.name, face: o.face, pick: [o.background, o.city, o.asset], tgt: null, ind: null, cash: C.grant - cost, hype: b[2] + c[2] + a[2], city: c[3],
      born: now, next: 0, job: null, choices: [], played: [], tests: null, seen: null, reports: {}, seats: [], closed: false, met: null, post: null,
      crew: { you: { paid: 0 } }, wilds: [], badges: {}, feed: [], read: 0, books: [], causes: [], month: 0, done: 0, skew: 0,
      fact: rnd() < 0.5, deck: C.everyday.map(e => e.id).sort(() => rnd() - 0.5), seed: Math.floor(rnd() * 1e9)
    };
    s.books.push(['Your savings', C.grant]);
    if (cost) s.books.push(['Your backstory', -cost]);
    feed(s, now, 'open', C.opening.title, C.opening.copy, { scene: C.opening.scene, fact: C.opening.fact });
    return s;
  }

  const asset = s => C.assets[s.pick[2]], target = s => s.tgt === null ? null : asset(s).targets[s.tgt];
  // One disease as shown to the player: name, short name, quote, four ratings and its hidden style.
  const illness = ([id, score, text, style]) => { const d = C.diseases[id]; return { id, n: d[0], s: d[1], need: d[2], r: [[score, text], d[3], d[4], d[5]], style }; };
  const diseases = s => (target(s) || asset(s).targets[0]).inds.map(illness), disease = s => s.ind === null ? null : diseases(s)[s.ind];
  const fill = (s, t) => String(t).replace(/\{(\w+)\}/g, (_, k) => k === 'ind' ? (disease(s)?.s || 'the disease') : k === 'target' ? (target(s)?.n || 'your target') : asset(s)[k]);
  const slots = s => s.next >= 5 ? 2 : s.next >= 1 ? 1 : 0; // AI agents at work, and also desks for employees

  // The options of a decision: key, name, line, paid, style, scene, ratings
  const options = (s, i) => i === 0 ? asset(s).targets.map((t, k) => [ABC[k], t.n, '', 0, t.style, 'dock', t.r]) : i === 1 ? diseases(s).map((d, k) => [ABC[k], d.s, d.n, 0, d.style, 'date', d.r])
    : C.jobs[i].options.map(o => [o[0], fill(s, o[1]), fill(s, o[2]), o[3], style(s, i, o[0]), o[5]]);
  function style(s, i, k) {
    if (i === 0) return asset(s).targets[ABC.indexOf(k)].style;
    if (i === 1) return diseases(s)[ABC.indexOf(k)].style;
    if (i === 4) return s.fact ? (k === 'B' ? 'smart' : 'dull') : (k === 'A' ? 'careful' : 'flashy'); // depends on what the evidence report says
    return C.jobs[i].options.find(o => o[0] === k)[4];
  }
  const sound = (s, i, k) => !!C.effects[style(s, i, k)][2];
  const best = (s, i) => options(s, i).filter(o => C.effects[o[4]][2]).sort((a, b) => (b[4] === 'smart') - (a[4] === 'smart'))[0][0];
  function why(s, i, k) {
    if (i > 1) return i === 4 ? C.jobs[4].why[s.fact ? 'B' : 'A'] : C.jobs[i].why;
    const o = options(s, i).find(x => x[0] === k), r = o[6], low = [...r].sort((a, b) => a[0] - b[0])[0];
    if (C.effects[o[4]][2]) return `The evidence is on your side. ${r[0][1]} ${r[1][1]}`;
    return i === 1 && r[0][0] === 1 ? `The biology does not fit. ${r[0][1]}` : `Tempting, but there is a problem. ${low[1]}`;
  }

  const seatNeed = i => i < 5 ? C.round.seats[i] : C.early[i - 5][0], seatValue = i => i === 0 ? C.round.min : i < 5 ? (C.round.max - C.round.min) / 4 : C.early[i - 5][1];
  const seatOpen = (s, i) => !s.closed && !s.seats[i] && s.hype >= seatNeed(i);
  const funded = (i, k) => i > 1 && !!C.jobs[i].options.find(o => o[0] === k)?.[3];
  const study = (s, i, extra) => Math.ceil(C.study[i] * s.city) + (extra ? Math.ceil(C.study[i] * C.fundedShare) : 0);
  // Money the rest of the stage still needs. Optional spending may not touch it.
  const reserve = (s, from = s.next) => sum(C.study.slice(from).map(x => Math.ceil(x * s.city)));
  const free = s => s.cash - Math.max(0, reserve(s) - (s.seats[0] || s.closed ? 0 : C.round.min));
  const risk = s => Math.max(C.risk.min, Math.min(C.risk.max, C.risk.base + sum(s.causes.map(c => c[1]))));

  const people = s => Object.keys(s.crew).filter(id => member(id).kind !== 'agent'), agents = s => Object.keys(s.crew).filter(id => member(id).kind === 'agent');
  // Hype makes people a little cheaper. The discount is set on the day they join and stays. AI agents do not care.
  const cut = s => (C.hire.hype.filter(x => s.hype >= x[0]).pop() || [0, 0])[1];
  const fee = (s, id) => { const m = member(id); return m.kind === 'agent' ? C.agents.fee : C.leads[m.kind].fee * (m.hire ? C.hire.fee : 1) * (1 - (s.crew[id]?.cut || 0) / 100); };
  const pace = (i, m) => C.leads[m.kind].time * (m.good.includes(i) ? C.play.good : 1);
  function quote(s, i, who, n, choice) {
    const m = member(who), l = C.leads[m.kind], good = m.good.includes(i), done = s.played[i] === undefined ? 0 : C.play.cut[s.played[i]];
    return {
      seconds: Math.round(C.seconds[i] * Math.max(C.minTime, pace(i, m) * C.agents.mult[n] * (1 - done))),
      study: study(s, i, funded(i, choice)), labor: Math.ceil(C.labor * fee(s, who)) + Math.ceil(C.labor * C.agents.fee) * n,
      risk: Math.round(l.risk * (good ? C.play.calm : 1)) + (l.sup ? 0 : C.agents.risk * n), good
    };
  }

  const add = (s, label, n) => { s.cash += n; s.books.push([label, n]); };
  const gain = (s, n) => { s.hype = Math.max(0, Math.min(100, s.hype + n)); };
  // Every move changes hype at once and leaves a named cause for later.
  function move(s, [h, r], label) { gain(s, h); if (r) s.causes.push([label, r]); return { h, r }; }
  function feed(s, now, kind, title, copy, more = {}) { s.feed.unshift({ id: s.feed.length + 1, at: now, kind, title, copy, month: s.month, ...more }); return s.feed[0]; }
  function badge(s, now, key, more) {
    if (s.badges[key]) return;
    s.badges[key] = now; const b = C.badges[key];
    return feed(s, now, 'badge', b[0], b[1], { key, scene: b[3], fact: b[4], ...more });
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
    const o = options(s, i).find(x => x[0] === choice), q = quote(s, i, who, n, choice), cost = q.study + q.labor;
    if (cost > s.cash) throw Error('Not enough cash.');
    if (cost > study(s, i) && s.cash - cost < reserve(s, i + 1) - (s.seats[0] || s.closed || i === 4 ? 0 : C.round.min)) throw Error('That would leave the rest of the stage unpaid.');
    const fx = C.effects[o[4]], id = C.jobs[i].id;
    if (i === 4) closeRound(s, now);
    if (i === 0) s.tgt = ABC.indexOf(choice);
    if (i === 1) s.ind = ABC.indexOf(choice);
    if (q.study) add(s, `${id} study cost`, -q.study);
    const own = Math.ceil(C.labor * fee(s, who));
    if (own) { add(s, `${id} ${member(who).name}`, -own); s.crew[who].paid += own; }
    help.forEach(h => { const f = Math.ceil(C.labor * C.agents.fee); add(s, `${id} ${member(h).name}`, -f); s.crew[h].paid += f; });
    const hit = rnd() * 100 < q.risk, ms = q.seconds * 1000, got = move(s, fx, `${id} You chose “${o[1]}”`);
    s.choices[i] = { choice, ok: !!fx[2], style: o[4], ...got };
    s.job = { i, choice, ok: !!fx[2], who, help: [...help], start: now, due: now + ms, total: q.seconds, spent: cost, fee: own, hit: hit ? now + ms * 0.45 : 0, card: now + ms * 0.3, ...got };
    if (member(who).kind === 'expert' && n) badge(s, now, 'supervised');
    return s.job;
  }
  // Resources can join while a job runs and cost only the share of the work that is left.
  function joinQuote(s, now, id) {
    const j = s.job; if (!j || !s.crew[id] || id === j.who || j.help.includes(id)) return null;
    const m = member(id), left = Math.max(0, j.due - now), share = Math.min(1, left / (j.total * 1000)), l = C.leads[member(j.who).kind];
    if (m.kind === 'agent') return j.help.length >= slots(s) ? null : { cost: Math.ceil(C.labor * C.agents.fee * share), left: left * C.agents.mult[j.help.length + 1] / C.agents.mult[j.help.length], risk: l.sup ? 0 : C.agents.risk * share };
    const speed = pace(j.i, m) / pace(j.i, member(j.who));
    return speed >= 1 ? null : { cost: Math.ceil(C.labor * fee(s, id) * share), left: left * speed, risk: 0, lead: true };
  }
  function join(s, now, id) {
    const q = joinQuote(s, now, id), j = s.job;
    if (!q) throw Error('They can’t speed this one up.');
    if (q.cost > free(s) || q.cost > s.cash) throw Error('Not enough spare cash.');
    if (q.cost) add(s, `${member(id).name} joined ${C.jobs[j.i].id}`, -q.cost);
    s.crew[id].paid += q.cost; j.spent += q.cost; j.due = now + q.left; j.total = Math.max(1, (j.due - j.start) / 1000);
    if (q.lead) { j.who = id; j.fee = q.cost; } else j.help.push(id);
    if (!j.hit && rnd() * 100 < q.risk) j.hit = now + q.left * 0.4;
    return q;
  }
  // The player's own part of a job. A good hand saves time and can win a wildcard.
  function play(s, now, i, stars) {
    if (s.played[i] !== undefined) return { saved: 0, wild: null, out: [] };
    s.played[i] = stars; let saved = 0; const j = s.job;
    if (j && j.i === i) { saved = Math.min(Math.max(0, j.due - now), j.total * 1000 * C.play.cut[stars]); j.due -= saved; j.total -= saved / 1000; }
    return { saved, wild: stars === 3 ? wild(s) : null, out: i === 4 && stars === 3 ? [badge(s, now, 'steady')].filter(Boolean) : [] };
  }
  // Bring the company up to the current time. Returns what happened, newest last.
  function tick(s, now) {
    const j = s.job, out = [];
    if (!j) return out;
    if (j.card && now >= j.card) {
      j.card = 0;
      const e = j.i > 0 && C.everyday.find(x => x.id === s.deck[s.deck.length - 1]);
      if (e) { s.deck.pop(); out.push(feed(s, now, 'memo', e.title, e.copy, { fact: e.fact, scene: e.scene })); }
    }
    if (j.hit && now >= j.hit) {
      const m = member(j.who), l = C.leads[m.kind], ai = !l.sup && j.help.length && rnd() < 0.5, e = C.mishaps[ai ? 'agents' : m.kind], extra = Math.round(j.total * C.mishap.delay * 1000);
      j.hit = 0; j.due += extra; j.total += extra / 1000; gain(s, -C.mishap.hype);
      const f = feed(s, now, 'mishap', e.title, e.copy, { fact: e.fact, face: ai ? member(j.help[0]).face : m.face, scene: e.scene, extra, h: -C.mishap.hype, fix: e.fix });
      j.fix = f.id; out.push(f);
    }
    if (now >= j.due) {
      const J = C.jobs[j.i], at = j.due;
      s.month += C.months[j.i]; s.next = j.i + 1; s.job = null;
      out.push(feed(s, at, 'job', J.title, J.result, { job: j.i, ok: j.ok, choice: j.choice, scene: J.scene, h: j.h, r: j.r, fact: J.fact }));
      if (j.i === 0) out.push(badge(s, at, 'first_job'));
      if (j.i === 4) { gain(s, C.moves.done[0]); s.done = at; out.push(badge(s, at, 'stage_1', { h: C.moves.done[0] })); }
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
    if (old ? again < 0 || old.good || !seat : !seatOpen(s, seat)) throw Error('That seat is not open.');
    const full = seatValue(seat), amount = seat && !good ? Math.round(full * C.round.missed) : full; let got = amount;
    if (old) { s.wilds.splice(again, 1); got = good ? full - old.amount : 0; if (got) add(s, `${inv.name}, second meeting`, got); s.seats[seat] = { good, amount: good ? full : old.amount, again: true }; }
    else { s.seats[seat] = { good, amount }; add(s, inv.name, amount); }
    const fx = move(s, good ? C.moves.pitchYes : C.moves.pitchNo, good ? `Honest answer to ${seat ? inv.name : 'your parents'}` : `A question left open: ${inv.name}`);
    if (seat > 4 && !old) { s.causes.push([`Big news owed to ${inv.name} every quarter`, C.early[seat - 5][2]]); fx.r += C.early[seat - 5][2]; }
    const out = [feed(s, now, 'pitch', good || !seat ? `${inv.name} said yes` : `${inv.name} hesitated`, right && !good ? 'Right answer. They were on their phone when you gave it.' : good ? inv.yes : inv.no, { face: inv.face, fact: seat > 4 && good ? C.facts.early : inv.why, cash: got, scene: good || !seat ? 'check' : 'phonecheck', sum: got, ...fx })];
    if (!seat) { out.push(badge(s, now, 'first_check', { face: 7, sum: got })); if (s.hype < 2) out.push(badge(s, now, 'no_hype')); }
    if (!good) out.push(badge(s, now, 'first_no', { face: inv.face }));
    return { good, right, amount: got, out: out.filter(Boolean) };
  }
  function closeRound(s, now) {
    if (s.closed) return;
    if (!s.seats[0]) { s.seats[0] = { good: true, amount: C.round.min, auto: true }; add(s, 'Your parents', C.round.min); badge(s, now, 'first_check', { face: 7, sum: C.round.min }); }
    s.closed = true; s.wilds = s.wilds.filter(w => w !== 'intro');
    const all = s.seats.filter(Boolean), extra = all.length - 1, total = sum(all.map(x => x.amount));
    gain(s, -C.round.seatCost * extra);
    feed(s, now, 'round', 'The round is closed', `${s.name} has raised $${total.toLocaleString('en-US')} from people who will be at Christmas.`, { total, scene: 'closed', fact: C.facts.round, h: -C.round.seatCost * extra || undefined });
  }
  function report(s, now, i, ok) {
    const r = C.reports[i], key = s.fact ? 'yes' : 'no';
    if (!s.reports[i] || s.reports[i].ok !== undefined) throw Error('Already filed.');
    s.reports[i] = { ok }; const fx = move(s, ok ? C.moves.reportOk : C.moves.reportRough, `${r.name}: ${ok ? 'checked' : 'half checked'}`);
    const out = [feed(s, now, 'report', `${r.name}: ${ok ? 'done' : 'done, roughly'}`, r.joke[key] || r.joke, { fact: r.why[key] || r.why, scene: 'detective', ...fx })];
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
  const pool = s => C.crew.filter(m => m.ref && !s.crew[m.id] && (!m.hire || slots(s) && desk(s)) && (m.kind !== 'agent' || slots(s)));
  const signing = (s, id) => member(id).hire ? Math.ceil(C.labor * C.hire.retainer * (1 - cut(s) / 100)) : 0;
  function hire(s, now, id) {
    const m = member(id), cost = signing(s, id);
    if (!pool(s).includes(m)) throw Error('No desk for that yet.');
    if (cost > s.cash || cost > free(s)) throw Error('That would leave the rest of the stage unpaid.');
    if (cost) add(s, `${m.name} signed`, -cost);
    s.crew[id] = { paid: cost, cut: m.kind === 'agent' ? 0 : cut(s) }; const fx = move(s, m.fx, `${m.name} joined`);
    if (m.kind === 'agent') return [badge(s, now, 'first_ai', fx)];
    return [feed(s, now, 'hire', `${m.name} is in`, m.joined, { face: m.face, cash: -cost || undefined, scene: 'chair', fact: C.facts.hire, ...fx }), badge(s, now, 'first_hire', { face: m.face })].filter(Boolean);
  }
  function network(s, now, score, last) {
    const cost = C.labor * C.network.cost;
    if (s.met !== null) throw Error('The conference is over.');
    if (cost > s.cash || cost > free(s)) throw Error('That would leave the rest of the stage unpaid.');
    add(s, 'Conference ticket', -cost); s.met = score;
    const good = score >= 2; if (good) wild(s, 'intro');
    const fx = move(s, good ? C.moves.networkOk : C.moves.networkNo, good ? 'You asked the right people' : 'You asked a brand strategist about biology');
    return { good, out: [feed(s, now, 'network', good ? 'You got an introduction' : 'You have a new contact', good ? `${last} Then somebody introduced you to somebody.` : 'You exchanged cards. Theirs is yours, from last year.', { scene: 'cards', face: 12, fact: C.facts.network, ...fx })] };
  }
  // wrong: how many false claims the player left in the post
  function post(s, now, quote, wrong) {
    if (s.post !== null) throw Error('One post counts per stage.');
    s.post = wrong; const [h, r] = C.moves.postFalse, fx = move(s, wrong ? [h * wrong + 1, r * wrong] : C.moves.postTrue, wrong ? `Your post had ${wrong} ${wrong === 1 ? 'claim' : 'claims'} you can’t prove` : 'Your post was true');
    return [feed(s, now, 'post', 'You posted', wrong ? C.boast[wrong > 1 ? 1 : 0] : C.posts[s.next % 2], { quote, scene: 'horn', fact: C.facts.post, ...fx })];
  }
  function useWild(s, now, k) {
    const at = s.wilds.indexOf(k); if (at < 0) throw Error('You do not have that card.');
    let fx = null;
    if (k === 'night') { if (!s.job) throw Error('Nothing is running.'); const cut = Math.max(0, s.job.due - now) * C.play.night; s.job.due -= cut; s.job.total -= cut / 1000; }
    else if (k === 'press') fx = move(s, C.moves.press, 'A journalist expects an update');
    s.wilds.splice(at, 1); return fx;
  }
  return { found, asset, target, disease, diseases, fill, slots, seatNeed, seatValue, seatOpen, options, style, study, funded, reserve, free, risk, people, agents, member, cut, fee, quote, sound, best, why, book, joinQuote, join, play, tick, fix, pitch, closeRound, report, buyReport, pool, signing, desk, hire, network, post, useWild, sum };
})(typeof module !== 'undefined' ? require('./content.js') : CONTENT);
if (typeof module !== 'undefined') module.exports = Engine;
