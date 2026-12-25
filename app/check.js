// node app/check.js — checks the texts of all ten stages and plays 4,000 random companies plus 1,200 whole companies through the rules.
const fs = require('fs'), path = require('path'), assert = require('assert'), { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const C = require('./content.js'), E = require('./engine.js'), { BALANCE: B, EVENTS: EV } = require('./data.js'), { play } = require('./bot.js');
const Sound = require('./sound.js');
const LETTERS = /[{}]|undefined|null|NaN/;
const text = (s, f) => { // everything a card shows, filled in for this company
  const e = E.event[f.key] || E.event['achievement.' + f.key] || E.event['ending.' + f.key]; return e ? [e.title, e.copy, e.fact, e.offer, e.bite?.copy].filter(Boolean).map(t => E.fill(s, t)) : [];
};

if (isMainThread) { // every sound the game asks for exists, and so does the sound of every kind of card
  for (const f of ['game.js', 'games.js', 'games2.js', 'office.js']) for (const [call] of fs.readFileSync(path.join(__dirname, f), 'utf8').matchAll(/beep\([^;]*/g)) for (const [, n] of call.matchAll(/'([a-z]+)'/g)) assert(Sound.LIST[n], `${f}: no sound called ${n}`);
  for (const [k, n] of Object.entries(Sound.CARD)) assert(Sound.LIST[n], `card ${k}: no sound called ${n}`);
}

if (!isMainThread) {
  const { from, to } = workerData, ends = {}, seen = {};
  for (let i = from; i < to; i++) for (const kind of ['careful', 'average', 'cheat']) {
    const r = play(kind, i, { stars: i % 4, step(s) {
      assert(s.cash >= 0 && s.hype >= 0 && s.hype <= 100 && s.wilds.length <= C.play.wild + 1, 'numbers out of range'); assert.equal(s.cash, E.sum(s.books.map(b => b[1])));
    } }), s = r.s;
    ends[kind + ' ' + s.end.kind] = (ends[kind + ' ' + s.end.kind] || 0) + 1;
    for (const f of s.feed) { seen[f.key] = 1; for (const t of text(s, f)) assert(!LETTERS.test(t), f.key + ': ' + t); if (f.sev) assert(f.cause); if (/You chose/.test(f.cause)) assert(f.step && f.later && !LETTERS.test(f.later), 'a failure must name the choice: ' + JSON.stringify(f)); }
    if (i % 10 === 0) { // the same commands give the same company, which is what the server relies on
      const again = E.found({ background: 0, city: 0, asset: 0, name: 'Bot Bio', face: 0 }, 1e12, 'seed' + i); again.pick[2] = s.pick[2]; for (const [t, name, args] of r.log) E.run(again, t, name, args, r.roll); assert.equal(E.digest(again), E.digest(s), 'replay differs');
    }
  }
  parentPort.postMessage({ ends, seen }); return;
}

assert(fs.readFileSync(path.join(__dirname, 'data.js'), 'utf8') === require('../tools/build-data.js').out, 'app/data.js is old. Run node tools/build-data.js');
assert(fs.readFileSync(path.join(__dirname, '../docs/v1/decisions.json'), 'utf8') === require('../tools/build-data.js').decisions(), 'docs/v1/decisions.json is old. Run node tools/build-data.js');
// Amounts are short everywhere and exact in the books. Companies from before every amount grew a hundredfold are converted once.
{ const Say = require('./say.js');
  for (const [n, t, x = t] of [[0, '$0'], [900, '$900'], [35000, '$35K', '$35,000'], [142500, '$143K', '$142,500'], [300000, '$300K', '$300,000'], [999499, '$999K', '$999,499'], [999500, '$1M', '$999,500'], [1650000, '$1.65M', '$1,650,000'], [16500000, '$16.5M', '$16,500,000'], [306e6, '$306M', '$306,000,000'], [1.25e9, '$1.25B', '$1,250,000,000'], [-250000, '−$250K', '−$250,000']]) { assert.equal(Say.usd(n), t); assert.equal(Say.full(n), x); }
  const small = E.found({ background: 1, city: 1, asset: 1, name: 'Old Bio', face: 1 }, 1e12, 'old'), good = structuredClone(small), jobs = { 1: { spent: 420, fee: 168, cash: 80, hit: 7 } };
  delete small.unit; small.cash /= 100; small.books.forEach(b => b[1] /= 100); Object.assign(small, { crew: { priya: { paid: 168, cut: 10 } }, paid: 500, closet: [{ gift: 375 }], jobs, rounds: { 1: { seats: [{ amount: 1500 }, null], total: 1500 } } });
  const was = structuredClone(small), now = E.load(JSON.stringify(small)); assert.equal(now.cash, good.cash); assert.deepEqual(now.books, good.books); assert.deepEqual([now.crew.priya.paid, now.crew.priya.cut, now.paid, now.closet[0].gift, now.jobs[1].spent, now.jobs[1].fee, now.jobs[1].cash, now.jobs[1].hit, now.rounds[1].seats[0].amount, now.rounds[1].total, now.hype], [16800, 10, 50000, 37500, 42000, 16800, 8000, 7, 150000, 150000, was.hype]);
  assert.equal(E.digest(E.upgrade(structuredClone(now))), E.digest(now), 'converted only once'); }
assert(C.stages.length === 10 && C.stages.every(s => s[5] && s[6] && !/\b(min|h|s)$/.test(s[1])), 'the roadmap shows real-life time');
assert(C.names.length >= 100 && new Set(C.names).size === C.names.length);

// Every text for every technology, target and disease the player can end up with.
const bad = [], say = (w, t, max) => { if (typeof t !== 'string' || !t.trim() || LETTERS.test(t) || /!/.test(t) || t.length > max) bad.push(`${w}: ${String(t).slice(0, 90)} (${String(t).length}/${max})`); };
let companies = 0, choices = 0;
C.assets.forEach((a, k) => a.targets.forEach((t, tgt) => t.inds.forEach((_, ind) => [1, 2, 3].forEach(no => [0, 1].forEach(flip => {
  const s = E.found({ name: 'Test Bio', face: 1, background: 0, city: 0, asset: 0 }, 0, 'x' + flip); s.pick[2] = k; Object.assign(s.drug, { no, tgt, ind }); companies++;
  for (let n = no > 1 ? 2 : 1; n <= 10; n++) { s.st[n] = { ...s.st[1], notes: {}, reports: {} }; const J = E.steps(s, n); assert.equal(J.length, B.stages[n - 1].seconds.length); assert.equal(E.reports(s, n).length, B.stages[n - 1].reports.length);
    J.forEach((j, i) => {
      const w = `${no}/${j.id}/${a.tech}/${t.n}`, o = E.options(s, n, i), good = o.filter(x => E.sound(x[4])); choices++;
      say(w + ' ask', E.fill(s, j.ask), 170); if (n > 1) say(w + ' brief', E.fill(s, j.brief), 190); say(w + ' fact', E.fill(s, j.fact), 260); assert(good.length && good.length < o.length, w + ' needs a good and a weak option'); assert.equal(E.shown(s, n, i).length, o.length);
      o.forEach(x => { say(w + ' option', x[1], 62); if (n > 1 || i > 1) say(w + ' line', x[2], 120); assert(x[5], w); if (n > 1) say(w + ' note', x[7], 150); say(w + ' why', E.why(s, n, i, x[0]), 260); if (x[8]) say(w + ' later', x[8], 150); if (E.effect(x[4])?.risk > 0 && n > 1) assert(x[8], w + ' ' + x[1] + ' needs the sentence for the failure card'); });
      if (n > 1) say(w + ' result', E.fill(s, Array.isArray(j.result) ? j.result[flip] : j.result), 190);
    });
    if (n > 1) E.reports(s, n).forEach(r => { const w = `${no}/${n} ${r.name}`; [r.name, r.pitch, r.ask, r.joke, r.why, ...r.options, ...r.lines.map(l => Array.isArray(l) ? l[flip] : l)].forEach(x => say(w, E.fill(s, x), 220)); assert(r.lines[r.hit] && r.options.length === 3); });
  }
})))));
// Design rule for the first two decisions: the best supported option has the best evidence.
const total = o => o[6].reduce((x, y) => x + y[0], 0);
C.assets.forEach((a, k) => a.targets.forEach((_, t) => { const s = E.found({ name: 'Test Bio', face: 1, background: 0, city: 0, asset: 0 }, 0, 'x'); s.pick[2] = k; s.drug.tgt = t; for (const i of [0, 1]) { const o = E.options(s, 1, i), g = o.filter(x => E.sound(x[4])), b = o.filter(x => !E.sound(x[4])); assert(o.length === 3 && g.length && b.length && Math.min(...g.map(total)) > Math.max(...b.map(total)), a.tech + ' ' + o[0][1]); } }));
for (const m of C.crew) { [m.name, m.type, m.line, m.idle].forEach(x => say(m.id, x, 110)); if (m.id !== 'you') [m.cv, m.ref, m.joined, ...m.says].forEach(x => say(m.id, x, 120)); m.good.forEach(g => assert(+g.split('.')[1] <= B.stages[g.split('.')[0] - 1].seconds.length, m.id + g)); }
for (const n of [1, 2, 3, 4, 6, 7, 8, 9, 10]) { assert(C.rounds[n].length >= 5, 'round ' + n); C.rounds[n].forEach(i => { [i.line, i.ask, ...i.options, i.yes, i.no, i.why].forEach(x => say(i.name, x, 200)); assert(i.options.length === 3 && i.right >= 0 && i.right < 3); }); }
for (let n = 1; n <= 10; n++) { const own = C.asks.filter(q => String(q[0]).startsWith(n + (n === 1 ? '.' : '')) && (n === 1 || +q[0] === n)); assert(own.length >= 3, 'networking questions for stage ' + n); assert(C.drafts[n - 1], 'post for stage ' + n); }
for (const pos of [C.rounds]) { const c = [0, 0, 0]; Object.values(pos).flat().forEach(i => c[i.right]++); assert(Math.max(...c) / E.sum(c) < .5, 'no answer pattern to learn: ' + c); }
{ const c = [0, 0, 0]; C.cases.forEach(d => Object.values(d).flat().forEach(r => c[[r.right].flat()[0]]++)); assert(Math.max(...c) / E.sum(c) < .5, 'report answers ' + c); }
for (const t of [{}, { x: 'constructor' }]) assert.throws(() => E.run(E.found({ name: 'Test Bio', face: 1, background: 0, city: 0, asset: 0 }, 0, 'x'), 1, t.x || 'nothing'));
if (bad.length) { console.log([...new Set(bad)].slice(0, 60).join('\n')); console.log([...new Set(bad)].length, 'texts to fix'); process.exit(1); }

// Out of money: a grant pays exactly the steps left, takes longer in later stages, comes at most twice and never leaves anything to save.
// Grants are switched off in the game for now (maxPerCompany 0). The rules stay tested, so they can come back.
{ const max = B.grant.maxPerCompany; B.grant.maxPerCompany = 0; const s = E.found({ name: 'Test Bio', face: 1, background: 0, city: 0, asset: 0 }, 0, 'grant'), at = (n, t) => { s.st = { [n]: { ...structuredClone(s.st[1] || s.st[3]), i: 1 } }; s.rounds = { [n]: { seats: [], closed: true } }; s.books.push(['Spent', 1 - s.cash]); s.cash = 1; assert(E.broke(s)); return t; };
  let t = at(3, 0); assert(!E.canApply(s), 'switched off'); assert.throws(() => E.run(s, t, 'apply')); B.grant.maxPerCompany = 2; const first = E.grant(s); E.run(s, t, 'apply'); assert(!E.canApply(s) && s.cash === 1); E.tick(s, first.ms - 1); assert.equal(s.cash, 1); E.tick(s, first.ms); assert(!s.grant && s.cash >= E.reserve(s) && s.cash < E.reserve(s) + B.grant.roundTo + 1, 'pays the rest of the stage and no more');
  t = at(2, first.ms); assert(E.grant(s).ms < first.ms); E.run(s, t, 'apply'); E.tick(s, t + first.ms); at(3, t); assert(!E.canApply(s), 'two per company'); s.grants = 0; at(7, t); assert(!E.canApply(s), 'not for late stages'); B.grant.maxPerCompany = max; }
// The grant for signing up: from stage 2 on, only when the next step is too expensive, once per company, less than a third of a round.
{ const s = E.found({ name: 'Test Bio', face: 1, background: 0, city: 0, asset: 0 }, 0, 'signup'), poor = n => { s.st = { [n]: { ...structuredClone(Object.values(s.st)[0]), i: 0 } }; s.books.push(['Spent', 1000 - s.cash]); s.cash = 1000; }; { const g = E.foundation(s); assert(g.cash === 200000 && !g.short && g.left === null, 'also for somebody with money, in stage 1'); } for (let n = 1; n < 11; n++) { poor(n); const g = E.foundation(s); assert(g.cash === 200000 && g.n === n && g.short === E.study(s, n, 0) > 1000 && (n > 2 || !g.short || g.left > 0), 'the same in every stage'); } poor(2); const g = E.foundation(s);
  E.run(s, 1, 'signup'); assert(s.cash === 1000 + g.cash && Math.round(E.sum(s.books.map(b => b[1]))) === s.cash, 'the books add up'); assert(s.feed[0].key === 'signup'); poor(2); assert(!E.foundation(s)); assert.throws(() => E.run(s, 2, 'signup')); }
// One fee for a whole stage. An expert always costs money, more than twice anybody but AGI, and more in every stage.
{ const at = (n, city, asset, hype) => { const s = E.found({ name: 'Test Bio', face: 1, background: 0, city: 0, asset: 0 }, 0, 'fees'); s.pick = [0, city, asset]; s.hype = hype; s.peak = n; s.st = { [n]: s.st[1] }; s.desks = 3; return s; };
  let prices = 0; for (const hype of [0, 25, 50, 75]) for (let city = 0; city < 6; city++) for (let asset = 0; asset < 7; asset++) { let last = 0; for (let n = 1; n <= 10; n++) {
    const s = at(n, city, asset, hype), P = C.crew.filter(m => m.id !== 'you' && (m.from || 1) <= n), of = f => P.filter(f).map(m => E.fee(s, m.id)), X = P.filter(m => m.kind === 'expert'), others = of(m => m.kind === 'team' || m.kind === 'agent'), work = E.sum(E.ST(n).studyCost); prices++;
    assert(X.length && Math.min(...others) > 0, 'nobody works for nothing'); assert(Math.min(...X.map(m => E.fee(s, m.id))) >= 2 * Math.max(...others) - 200, 'an expert costs twice anybody else'); assert(Math.max(...X.map(m => E.fee(s, m.id))) < work, 'an expert never costs more than the studies');
    assert(of(m => m.hire).every(f => f < Math.max(...others))); assert(of(m => m.kind === 'agi').every(f => f > E.fee(s, X[0].id)), 'AGI stays the most expensive'); const share = E.fee(s, X[0].id) / work; assert(share > last, 'experts get more expensive in every stage'); last = share; } }
  const f = (n, c, a, h) => E.fee(at(n, c, a, h), 'weiss'); assert(f(5, 5, 0, 0) > f(5, 0, 0, 0) && f(5, 0, 6, 0) > f(5, 0, 0, 0) && f(5, 0, 0, 50) < f(5, 0, 0, 0)); assert.equal(prices, 1680);
  // Between two drugs the fee is that of the stage the next one starts in, and the money for that stage is safe.
  { const s = at(8, 0, 0, 0); s.st = {}; s.limbo = { how: 'dead', stage: 8, restart: 3 }; assert.equal(E.fee(s, 'weiss'), E.fee(s, 'weiss', 3)); s.best = 8; s.books.push(['x', 8e5 - s.cash]); s.cash = 8e5; assert(E.free(s) < s.cash); }
  // Paid once, then every step of the stage is included, also a repeated one. Time costs nothing.
  const rich = (n, i = 0) => { const s = at(n, 0, 0, 40); s.st[n].i = i; s.slots = 5; s.rounds = { [n]: { seats: [], closed: true } }; s.books.push(['x', 5e8 - s.cash]); s.cash = 5e8; return s; }, spend = (s, f) => { const c = s.cash; f(); return c - s.cash; }, H = 36e5;
  const s = rich(4), whole = E.fee(s, 'weiss', 4); assert.equal(spend(s, () => E.run(s, 0, 'hire', { who: 'weiss' })), whole); let t = 0; assert(E.fee(rich(4, 2), 'weiss', 4) < whole / 2, 'joining later costs less');
  for (let i = 0; i < 3; i++) { const q = E.quote(s, 4, 'weiss', [], 'A'); assert.equal(q.fee, 0); assert.equal(spend(s, () => E.run(s, t, 'book', { n: 4, choice: 'A', who: 'weiss' })), q.study); assert.equal(E.quote({ ...s, jobs: {} }, 4, 'you', [], 'A').fee, 0, 'the founder never costs anything'); t = s.jobs[4].due + 9 * H; const c = s.cash; E.tick(s, t); if (s.jobs[4]) { t = s.jobs[4].due; E.tick(s, t); } assert.equal(s.cash, c, 'waiting is free'); }
  s.st[4].ready = 0; s.st[4].redo = s.st[4].rep = true; assert.equal(E.quote(s, 4, 'weiss', [], 'A').fee, 0, 'a repeat is included'); assert.equal(E.quote(s, 4, 'weiss', [], 'A').study, E.study(s, 4, 2), 'a repeat costs the plain study');
  // The contract ends with the stage. Working in the next one costs the new fee, and the total on the button is what is charged.
  const w = rich(7); w.crew.weiss = { paid: 0, cut: 0, deal: { 6: 1 } }; w.crew.kevin = { paid: 0, cut: 0 }; { const q = E.quote(w, 7, 'weiss', ['kevin'], 'A'); assert.equal(q.fee, E.fee(w, 'weiss', 7) + E.fee(w, 'kevin', 7)); assert.equal(spend(w, () => E.run(w, 0, 'book', { n: 7, choice: 'A', who: 'weiss', help: ['kevin'] })), q.study + q.fee); assert(E.hasDeal(w, 'weiss', 7) && E.hasDeal(w, 'kevin', 7)); }
  // Letting somebody go: hype falls, risk rises if the next steps were theirs, no money comes back, nobody comes back.
  { const s = rich(4); for (const who of ['weiss', 'kevin']) E.run(s, 0, 'hire', { who }); const r0 = E.risk(s, 4), h0 = s.hype; assert(E.needed(s, 'weiss')); assert.throws(() => E.run(s, 0, 'fire', { who: 'you' })); assert.equal(spend(s, () => E.run(s, 0, 'fire', { who: 'weiss' })), 0); assert.equal(E.risk(s, 4), r0 + B.firing.risk[3]); assert.equal(s.hype, h0 - B.firing.hype); assert(s.gone.weiss && !E.pool(s).some(m => m.id === 'weiss')); E.run(s, 0, 'fire', { who: 'kevin' }); assert.equal(s.hype, h0 - B.firing.hype - B.firing.machineHype); }
  // Companies from the day of hourly pay: whoever was on the payroll works on without paying again, and the debt is gone.
  { const s = rich(4); s.st[5] = structuredClone(s.st[4]); delete s.deals; s.owe = 1234.5; s.crew.enzo = { paid: 99.7, cut: 0 }; const n = E.load(JSON.stringify(s)); assert(n.owe === undefined && n.crew.enzo.paid === 100 && E.due(n, 'enzo', 4) === 0 && E.due(n, 'enzo', 5) === 0 && E.purse(n) === n.cash); assert.deepEqual(E.load(JSON.stringify(n)), n); }
  // No surprise costs. In every opening and every step: hiring anybody who can be hired never stops the founder from doing the next step alone, and every price shown is the price charged.
  { let tried = 0; for (let b = 0; b < 5; b++) for (let city = 0; city < 6; city++) for (let asset = 0; asset < 7; asset++) { let base; try { base = E.found({ name: 'Test Bio', face: 1, background: b, city, asset }, 0, 'late' + b); } catch (e) { continue; } base.tests = [[0], [0], [0]]; base.seen = [[0], [0], [0]]; base.slots = 5; base.drug.tgt = base.drug.ind = 0;
      for (let n = 1; n <= 10; n++) for (let i = 0; i < E.steps(base, n).length; i++) for (const extra of [0, .3, 1]) { const s = structuredClone(base), left = E.sum(E.ST(n).studyCost.slice(i).map(c => Math.ceil(c * s.city))); s.peak = n; s.desks = 3; s.st = { [n]: { ...s.st[1], i } }; s.rounds = { [E.roundAt(n)]: { seats: [], closed: true } }; s.cash = Math.ceil(left * (1 + extra)); for (let k = 0; k < i; k++) s.st[n].choices[k] = { choice: 'A' };
        for (const m of E.pool(s)) { const cost = E.fee(s, m.id, n), c = s.cash; try { E.run(s, 0, 'hire', { who: m.id, n }); } catch (e) { continue; } assert.equal(c - s.cash, cost, 'the fee shown is the fee paid'); tried++; }
        const o = E.options(s, n, i).find(o => o[4] !== 'short' && !E.funded(s, n, i, o[0])) || E.options(s, n, i).find(o => o[4] !== 'short'); if (E.funded(s, n, i, o[0])) continue; const q = E.quote(s, n, 'you', [], o[0]), c = s.cash; E.run(s, 0, 'book', { n, choice: o[0], who: 'you' }); assert.equal(c - s.cash, q.study, 'the price shown is the price charged'); } } assert(tried > 5000); }
  // Marketing and networking are there at any time, and cost twice as much each time in the same stage.
  const m = E.found({ name: 'Test Bio', face: 1, background: 0, city: 0, asset: 0 }, 0, 'ads'); m.books.push(['x', 1e6]); m.cash += 1e6; const pay = f => { const c = m.cash; f(); return c - m.cash; };
  assert.deepEqual([1, 2, 3].map(() => pay(() => E.run(m, 0, 'post', { n: 1, words: [2, 2, 2], wrong: 0 }))), [1, 2, 4].map(k => k * B.marketing.cost[0])); assert.deepEqual([1, 2, 3].map(() => pay(() => E.run(m, 0, 'network', { n: 1, score: 0, last: 0 }))), [1, 2, 4].map(k => k * B.networking.ticket[0])); assert(m.hype >= 6); }
// Heavy help: signed once for a stage at the price shown, much faster in every step, and never the end of the founder's own work.
{ const cash = s => { s.cash = 5e8; s.books = [['x', 5e8]]; return s; }, at = n => { const s = cash(E.found({ name: 'Test Bio', face: 1, background: 0, city: 3, asset: 0 }, 0, 'heavy' + n)); s.tests = s.seen = [[0], [0], [0]]; s.drug.tgt = s.drug.ind = 0; s.peak = n; s.st = { [n]: { ...s.st[1], choices: [], played: [], reports: {}, notes: {} } }; return s; };
  assert.equal(C.heavy.length, 10); for (let n = 1; n <= 10; n++) { const s = at(n), sec = E.ST(n).seconds, slow = E.quote(s, n, 'you', 0, 'A').seconds, q = E.quote(s, n, 'you', [], 'A', true), was = s.cash; assert(q.seconds <= Math.max(3, slow * .21) && q.seconds >= 3, 'heavy help is fast in stage ' + n);
    assert(E.heavyFee(s, n) > E.fee(s, 'enzo', n) * 1.5 && E.heavyFee(s, n) < E.sum(E.ST(n).studyCost) * .8); E.run(s, 0, 'book', { n, choice: 'A', who: 'you', heavy: true }); assert.equal(was - s.cash, q.study + q.fee); assert.equal(s.jobs[n].total, q.seconds); assert.equal(E.heavyFee(s, n), 0);
    E.tick(s, s.jobs[n].due + s.jobs[n].total * 300 + 1); const q2 = E.quote(s, n, 'you', [], 'A'); assert(q2.seconds <= Math.max(3, sec[1] * .21), 'signed for the whole stage'); assert.equal(q2.fee, 0);
    const l = at(n), b = E.run(l, 0, 'book', { n, choice: 'A', who: 'you' }).got, half = b.total * 500; const jq = E.joinQuote(l, half, n, 'heavy'), c = l.cash; E.run(l, half, 'join', { n, who: 'heavy' }); assert.equal(c - l.cash, jq.cost); assert(l.jobs[n].due <= half + b.total * 1000 * (n > 1 ? .13 : .2) * 1.3 + 3000); assert.equal(E.joinQuote(l, half, n, 'heavy'), null); assert.throws(() => E.run(l, half, 'join', { n, who: 'heavy' })); } }
// The other big ones: only at the steps they fit, at the price shown, each takes a part of what is left. What is bought for good stays, also for the next drug.
{ const at = (n, i = 0) => { const s = E.found({ name: 'Test Bio', face: 1, background: 0, city: 3, asset: 0 }, 0, 'big' + n); s.cash = 9e9; s.books = [['x', 9e9]]; s.drug.tgt = s.drug.ind = 0; s.peak = n; s.st = { [n]: { ...s.st[1], i, choices: Array(i).fill({ choice: 'A', ok: true }), played: [], reports: {}, notes: {} } }; s.rounds = { [E.roundAt(n)]: { seats: [{ good: true, amount: 1 }], closed: true, k: 1 } }; return s; }, book = (s, n, big, t = 0) => E.run(s, t, 'book', { n, choice: E.options(s, n, s.st[n].i).find(o => o[4] !== 'short')[0], who: 'you', big }).got;
  for (const b of C.big) { assert(b.name && b.tag && b.type && b.does && b.line && b.real && b.steps.length && !E.member(b.id)); for (const x of b.steps) { const [n, i] = x.split('.').map(Number), s = at(n, i - 1), fee = E.bigFee(s, n, b.id), cost = E.sum(E.ST(n).studyCost), solo = E.quote(s, n, 'you', [], 'A').seconds, q = E.quote(s, n, 'you', [], 'A', [b.id]), both = E.quote(s, n, 'you', [], 'A', ['heavy', b.id]), was = s.cash;
      assert(E.bigsAt(s, n).includes(b.id) && fee >= cost * .5 && (!b.own || fee > cost), b.id + ' is expensive'); assert(q.fee === fee && q.seconds < solo * .21 && both.seconds < q.seconds && both.seconds >= 3, b.id + ' is fast, never instant'); assert.equal(q.risk, E.quote(s, n, 'you', [], 'A').risk);
      const l = structuredClone(s), j = book(s, n, ['heavy', b.id]); assert.equal(was - s.cash, j.spent); assert.equal(j.total, both.seconds); assert.deepEqual(j.big, ['heavy', b.id]); assert.equal(E.bigFee(s, n, b.id), 0); assert.equal(!!s.own?.[b.id], !!b.own);
      book(l, n); const c = l.cash, jq = E.joinQuote(l, 1000, n, b.id); E.run(l, 1000, 'join', { n, who: b.id }); assert.equal(c - l.cash, jq.cost); assert.equal(l.jobs[n].due, 1000 + jq.left); assert.throws(() => E.run(l, 1000, 'join', { n, who: b.id })); } }
  const wrong = at(2, 3); assert.throws(() => book(wrong, 2, ['lab']), /can’t help/); assert.throws(() => book(at(2), 2, ['constructor']), /can’t help/); assert.throws(() => book(at(2), 2, [{}]), /can’t help/); const own = at(3); own.own = { lab: { n: 2, x: 1 } }; assert(book(own, 3).big.includes('lab') && !own.st[3].big, 'what is owned works by itself');
  const poor = at(8); poor.cash = 2e7; poor.books = [['x', 2e7]]; assert.throws(() => book(poor, 8, ['cro']), /cash|unpaid/); }
// Free things to do: open again after a rest, small rewards with a ceiling, and lucky finds that never cost anything.
{ const s = E.found({ name: 'Test Bio', face: 1, background: 0, city: 0, asset: 0 }, 0, 'side'); assert.throws(() => E.run(structuredClone(s), 0, 'side', { n: 1, k: 'coffee', stars: 3 }), /Not now/); s.st = { 2: { ...s.st[1], choices: [], played: [], reports: {}, notes: {} } }; s.peak = 2; const cash = s.cash; let t = 0, finds = 0;
  for (let i = 0; i < 40; i++) { t += B.side.waitSeconds * 1000; for (const k of Object.keys(C.side)) { const r = E.run(s, t, 'side', { n: 2, k, stars: 3 }).got; finds += r.find; assert.throws(() => E.run(structuredClone(s), t + 1000, 'side', { n: 2, k, stars: 3 }), /moment/); } }
  assert.equal(finds, B.side.findsPerStage); assert.equal(s.cash, cash); assert(s.hype <= 0 + 40); assert(s.wilds.length); assert.throws(() => E.run(s, t * 2, 'side', { n: 2, k: 'constructor', stars: 3 })); }
// A small game that is still open when the last job of stage 1 ends counts, at the price that was shown. Later it does not.
{ const at = 29000, base = E.found({ name: 'Test Bio', face: 1, background: 0, city: 0, asset: 0 }, 0, 'late'); base.tests = base.seen = [[0], [0], [0]]; base.cash += 5e5; base.books.push(['x', 5e5]); let t = 0; E.run(base, 0, 'pitch', { n: 1, seat: 0, answer: 0 }); E.run(base, 0, 'buy', { n: 1, i: 0 });
  while (base.st[1].i < 4) { E.run(base, t, 'book', { n: 1, choice: 'A', who: 'you' }); t = base.jobs[1].due + 60000; E.tick(base, t); } E.run(base, t, 'book', { n: 1, choice: 'A', who: 'you' });
  const end = Math.max(base.jobs[1].due, base.jobs[1].hit) + 60000, after = f => { const s = structuredClone(base), c = structuredClone(base); E.tick(c, end + at); assert(c.st[1].done && c.st[2]); const got = f(s); return [s, c, got]; };
  { const price = E.adCost(base, 1), [s, c] = after(s => E.run(s, end + at, 'post', { n: 1, words: [2, 2, 2], wrong: 0 })); assert.equal(c.cash - s.cash, price); assert(s.feed.some(f => f.kind === 'post')); }
  { const price = E.ticket(base, 1), [s, c, r] = after(s => E.run(s, end + at, 'network', { n: 1, score: 2, last: 0 })); assert.equal(c.cash - s.cash, price); assert(r.got.good && s.wilds.includes('intro')); }
  { const [s, c, r] = after(s => E.run(s, end + at, 'game', { n: 1, i: 4, stars: 3 })); assert(r.got.wild && r.got.saved === 0 && s.st[1].played[4] === 3 && s.cash === c.cash); }
  { const [s] = after(s => E.run(s, end + at, 'file', { n: 1, i: 0, ok: true })); assert(s.st[1].reports[0].ok); }
  for (const [k, a] of [['post', { n: 1, words: [], wrong: 0 }], ['network', { n: 1, score: 3, last: 0 }], ['game', { n: 1, i: 4, stars: 3 }]]) assert.throws(() => E.run(structuredClone(base), end + 36e5, k, a), /Not now|over/); }
// Drug names come from the company name
for (const [n, c] of [['Placebo & Sons', 'PLS'], ['Burn Rate Bio', 'BUR'], ['Fast Track To Nowhere', 'FTN'], ['Moderately', 'MDR'], ['Łódź Labs', 'LDZ'], ['東京', 'BVX']]) assert.equal(E.drugCode(n), c, n);
// Drug names: the ending fits the technology, asking again gives another one, and a company from before gets its name once.
{ const mk = (asset, k) => { const s = E.found({ name: C.names[k % C.names.length], face: 1, background: 0, city: 0, asset }, 0, 'nm' + k); s.drug.tgt = 0; s.drug.ind = 0; return s; }, end = ['stat', 'ant', 'tug', 'tug vedotin', 'siran', 'cel', 'avec'], all = new Set();
  for (let k = 0; k < 2100; k++) { const s = mk(k % 7, k), n = E.generic(s); assert(n.endsWith(end[k % 7]) && n === E.generic(s), n); all.add(n); } assert(all.size > 1990, 'drug names repeat too often: ' + all.size);
  const s = mk(0, 1); assert.equal(s.drug.name, s.drug.code); assert.equal(E.nextName(s, true), s.drug.code.replace('101', '102')); assert.equal(E.nextName(s, false), s.drug.code.replace('101', '201'));
  // The code stays until Phase I is done. A name from the two hours when it came earlier goes away again, with its line in the news.
  const early = mk(2, 5); early.st = { 6: { ...early.st[1] } }; early.drug.name = E.generic(early); early.feed.unshift({ id: 99, kind: 'named', key: 'drug', no: 1 }); const back = E.load(JSON.stringify(early)); assert(back.drug.name === back.drug.code && !back.feed.some(f => f.kind === 'named'), 'back to the code');
  const late = mk(2, 5); delete late.prefix; delete late.drug.code; late.drug.name = 'PLS-201'; late.drug.no = 2; late.st = { 8: { ...late.st[1] } }; const up = E.load(JSON.stringify(late)); assert(up.prefix === 'PLS' && up.drug.code === 'PLS-201' && up.drug.name === 'PLS-201' && E.nameless(up), 'a drug past Phase I can be named'); assert.equal(E.digest(E.load(JSON.stringify(up))), E.digest(up));
  up.hype = 30; const I = E.nameIdeas(up), h0 = up.hype, { got } = E.run(up, up.clock, 'christen', { roll: I[1].roll }); assert(I.length === 3 && up.drug.name === I[1].name && got.h === B.naming.hype[E.mouthful(I[1].name)] && up.hype === Math.min(100, h0 + got.h)); assert(require('./say.js').card(up, up.feed[0]).title === `PLS-201 is now ${I[1].name}`); assert.throws(() => E.run(up, up.clock, 'christen', { roll: 0 }), /name now/);
  for (let k = 0; k < 400; k++) { const t = mk(k % 7, k), L = E.nameIdeas(t); assert(L.length === 3 && new Set(L.map(o => o.name.split(' ')[0])).size === 3, 'three names ' + L.map(o => o.name)); } assert.throws(() => E.run(mk(0, 1), 0, 'christen', { roll: 0 }), /name now/);
  let past = 0; for (let k = 0; k < 40; k++) { const w = play('careful', 'code' + k).s; for (const o of [...w.old, { ...w.drug, stage: Math.max(...Object.keys(w.st).map(Number)) }]) { const own = o.no === w.drug.no; if (own && !w.limbo ? E.christened(w) : o.stage > 7) past += !/\d/.test(o.name); else assert(/^[A-Z]{3}-\d+$/.test(o.name), 'a code before: ' + o.name); } } assert(past > 5); }
for (const n of ['As Sad', 'Fat Gut', 'Sexton', 'Dick Kane', '1 2 3', '& Co']) assert(/^[A-Z]{3}$/.test(E.drugCode(n)) && !/^(ASS|FAG|SEX|DIK)$/.test(E.drugCode(n)), n + ' ' + E.drugCode(n));
// Stage 1 with random taps: nobody goes broke or gets stuck before the first readout.
const pick = a => a[Math.floor(Math.random() * a.length)], secs = []; let sure = 0;
for (let r = 0; r < 4000; r++) {
  let s, t = 0, guard = 0; while (!s) try { s = E.found({ name: 'Test', face: 1, background: pick([0, 1, 2, 3, 4]), city: pick([0, 1, 2, 3, 4, 5]), asset: pick([0, 1, 2, 3, 4, 5, 6]) }, 0, 'r' + r); } catch (e) { if (!/backstory/.test(e.message)) throw e; }
  const go = (name, args) => { try { return E.run(s, t, name, args); } catch (e) { if (e.name !== 'Error') throw e; } };
  while (!s.st[1].done && guard++ < 400) {
    for (let k = 0; k < 3; k++) { const x = pick([['pitch', { n: 1, seat: pick([0, 1, 2, 3, 4, 5, 6, 7]), answer: pick([0, 1, 2]), hits: pick([0, 1, 3]) }], ['buy', { n: 1, i: pick([0, 1, 2]) }], ['file', { n: 1, i: pick([0, 1, 2]), ok: pick([true, false]) }], ['hire', { who: pick(E.pool(s))?.id }], ['network', { n: 1, score: pick([0, 1, 2, 3]), last: 0 }], ['post', { n: 1, words: [0, 1, 2], wrong: pick([0, 1, 2, 3]) }], ['join', { n: 1, who: pick(Object.keys(s.crew)) }], ['fire', { who: Math.random() < .1 ? pick(Object.keys(s.crew)) : '' }], ['fix', { n: 1 }], ['game', { n: 1, i: s.st[1].i, stars: pick([0, 1, 2, 3]) }], ['wild', { n: 1, k: pick(['night', 'press', 'second']) }]]); if (x[0] !== 'hire' || x[1].who) go(...x); }
    go('test', { seen: [[0, 1], [0], [2]], stars: 1 });
    if (!s.jobs[1]) go('book', { n: 1, choice: pick(E.options(s, 1, s.st[1].i))[0], who: pick(E.people(s)), help: pick([[], E.agents(s).slice(0, s.slots)]) });
    if (!s.jobs[1]) go('book', { n: 1, choice: 'A', who: 'you', help: [] }); if (!s.jobs[1]) go('pitch', { n: 1, seat: 0, answer: 1 });
    t += 4000; E.tick(s, t);
  }
  assert(s.st[1].done, `stuck in stage 1 with $${s.cash}`); sure++; secs.push(t / 1000); assert.equal(s.cash, E.sum(s.books.map(b => b[1])));
}
secs.sort((a, b) => a - b);
const N = 400, parts = 4;
Promise.all([...Array(parts).keys()].map(p => new Promise((ok, no) => new Worker(__filename, { workerData: { from: p * N / parts, to: (p + 1) * N / parts } }).on('message', ok).on('error', no)))).then(all => {
  const ends = {}, seen = {}; for (const r of all) { Object.assign(seen, r.seen); for (const k in r.ends) ends[k] = (ends[k] || 0) + r.ends[k]; }
  const share = k => (ends[k] || 0) / N; assert(share('careful approved') > .42 && share('careful approved') < .64, JSON.stringify(ends)); assert(share('average approved') > .25 && share('average approved') < .46, JSON.stringify(ends)); assert(share('cheat theranope') > .85);
  // Always buying the fastest team has to be a worse plan than doing the work: speed costs money, and money ends.
  const rush = k => { let w = 0; for (let i = 0; i < 80; i++) w += require('./bot.js').play(k, i, { rush: 1, act: 29000, lag: 0 }).s.end.kind === 'approved'; return w / 80; }; assert(rush('careful') < share('careful approved') - .12, 'rushing must not be free');
  let again = 0; const bot = require('./bot.js'); for (let k = 0; k < 210; k++) bot.play(['careful', 'average', 'cheat'][k % 3], 'idea' + k, { start: { background: 0, city: 0, asset: k % 7, name: 'Test Bio', face: 1 }, step: s => { const N = [...s.old, ...(s.limbo ? [] : [s.drug])].map(o => o.name); assert(new Set(N).size === N.length && N.every(x => /^[a-z]{6,20}( [a-z]+)?$/.test(x) || /^[A-Z]{3}-[1-9]0[1-9]$/.test(x)), 'drug names ' + N); if (!s.limbo) return; const I = E.ideas(s).filter(x => !x.backup), good = I.filter(x => E.sound(x.style)).length; again++; assert(I.length === 3 && new Set(I.map(x => x.tgt + '.' + x.ind)).size === 3 && good > 0 && good < 3, 'ideas after ' + JSON.stringify(s.drug)); } }); assert(again > 30);
  const never = EV.filter(e => !seen[e.id] && !seen[e.id.replace(/^(achievement|ending)\./, '')]).map(e => e.id);
  console.log(`Texts: ${companies} drugs with ${choices} decisions checked for every technology, target and disease.`);
  console.log(`Stage 1: ${sure} random companies finished. Median running time ${secs[2000]} s.`);
  console.log(`Whole games: ${N * 3} companies played to an ending. Careful ${Math.round(share('careful approved') * 100)}% approved, average ${Math.round(share('average approved') * 100)}%. ${EV.length - never.length} of ${EV.length} cards came up. Not seen: ${never.join(', ') || 'none'}.`);
}).catch(e => { console.error(e); process.exit(1); });
