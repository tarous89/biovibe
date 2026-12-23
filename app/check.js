// node app/check.js — compares stage 1 with the approved balance and plays 4,000 random companies.
const C = require('./content.js'), G = require('./engine.js'), fs = require('fs'), path = require('path'), assert = require('assert');
const read = f => JSON.parse(fs.readFileSync(path.join(__dirname, '../docs/v1', f))), B = read('balance.json'), D = read('decisions.json').decisions, E = read('events.json').events;
const one = B.stages[0];
assert.deepEqual([C.seconds, C.study, C.months, C.labor, C.grant], [one.seconds, one.studyCost, one.months, one.labor, B.openingGrant]);
assert.deepEqual([C.round.min, C.round.max, C.round.seats, C.round.seatCost, C.round.missed], [one.round.min, one.round.max, B.hype.seatThresholds, B.hype.seatCost, B.rounds.missedPitch]);
assert.deepEqual([C.background, C.city, C.asset], [B.start.background, B.start.city, B.start.asset]);
assert.deepEqual(C.reports.map(r => [r.cost, C.moves.reportOk[0]]), one.reports);
assert.deepEqual([C.agents.mult, C.agents.fee, C.agents.risk, C.mishap.delay, C.minTime, C.fundedShare], [B.agents.timeMultiplier, B.agents.feeEach, B.agents.mishapEach, B.mishap.delayShare, B.minTimeFactor, B.decisions.fundedShare]);
assert.deepEqual([C.moves, C.early, C.risk], [B.moves, B.earlyInvestors.seats, { base: B.stages[1].odds.medium, min: B.stages[1].odds.medium * B.risk.floorShare, max: B.risk.max }]);
for (const [k, e] of Object.entries(B.decisions.effects)) assert.deepEqual(C.effects[k], [e.hype, e.risk, +e.sound]);
for (const k of ['founder', 'team', 'expert']) { const a = C.leads[k], b = B.leads[k]; assert.deepEqual([a.time, a.fee, a.risk, a.sup], [b.time, b.fee, b.mishap, b.supervises]); }
assert.deepEqual(C.hire.hype, B.hires.hypeDiscount);
assert.deepEqual(C.steps, B.stages.map(s => s.seconds.length));
assert(C.stages.length === 10 && C.stages.every(s => s[5] && s[6] && !/\b(min|h|s)$/.test(s[1])), 'the roadmap shows real-life time');
assert.deepEqual([C.hire.fee, C.hire.retainer, C.network.cost, C.network.intro], [B.hires.feeFactor, B.hires.retainerShareOfLabor, B.networking.costShareOfLabor, B.networking.introChance]);
const same = (id, title, copy) => assert(E.some(x => x.id === id && x.title === title && x.copy === copy), 'differs from events.json: ' + id);
for (const e of [...C.everyday, ...Object.values(C.mishaps)]) same(e.id, e.title, e.copy);
for (const [k, b] of Object.entries(C.badges)) same('achievement.' + k, b[0], b[1]);
C.jobs.forEach((j, i) => {
  const d = D[i]; assert.equal(d.id, j.id);
  if (d.styles) for (const [k, st] of Object.entries(d.styles)) for (const fact of [false, true]) assert.equal(G.style({ fact }, i, k), Array.isArray(st) ? st[+fact] : st, j.id + k);
});
// Design rules: every option in the first two decisions carries evidence, the supported one is findable, and nothing is a joke answer.
const total = o => o[6].reduce((s, x) => s + x[0], 0);
C.assets.forEach((a, k) => a.targets.forEach((_, t) => {
  const s = { pick: [0, 0, k], tgt: t, ind: null };
  for (const i of [0, 1]) { const o = G.options(s, i), good = o.filter(x => C.effects[x[4]][2]), bad = o.filter(x => !C.effects[x[4]][2]); assert(o.length === 3 && good.length && bad.length && C.effects[o[0][4]][2]); assert(Math.min(...good.map(total)) > Math.max(...bad.map(total)), a.tech + ' ' + o[0][1]); }
}));
assert(C.names.length >= 100 && new Set(C.names).size === C.names.length);
for (const x of [...C.everyday, ...Object.values(C.mishaps), C.opening, ...C.jobs]) assert(x.fact, 'every card and decision needs its real-life fact');
const pick = a => a[Math.floor(Math.random() * a.length)], attempt = f => { try { f(); } catch (e) { if (e.name === 'TypeError' && !/undefined \(reading 'id'\)/.test(e.message)) throw e; } };
let done = 0, secs = [], runs = 4000;
for (let r = 0; r < runs; r++) {
  let s; while (!s) attempt(() => { s = G.found({ name: 'Test', face: 1, background: pick([0, 1, 2, 3, 4]), city: pick([0, 1, 2, 3, 4, 5]), asset: pick([0, 1, 2, 3, 4, 5, 6]) }, 0); });
  let t = 0, guard = 0;
  while (s.next < 5 && guard++ < 400) {
    for (let k = 0; k < 3; k++) attempt(pick([
      () => G.pitch(s, t, pick([0, 1, 2, 3, 4, 5, 6, 7]), pick([0, 1, 2]), pick([0, 1, 2, 3])), () => { const i = pick([0, 1, 2]); G.buyReport(s, i); G.report(s, t, i, pick([true, false])); },
      () => G.hire(s, t, pick(G.pool(s)).id), () => G.network(s, t, pick([0, 1, 2, 3]), ''), () => G.post(s, t, '', pick([0, 1, 2, 3])), () => G.join(s, t, pick(Object.keys(s.crew))), () => G.fix(s, t),
      () => G.play(s, t, s.next, pick([0, 1, 2, 3])), () => G.useWild(s, t, pick(['night', 'press', 'second']))]));
    if (!s.job) attempt(() => G.book(s, t, pick(G.options(s, s.next))[0], pick(G.people(s)), pick([[], G.agents(s).slice(0, G.slots(s))])));
    if (!s.job) attempt(() => G.book(s, t, 'A', 'you', []));
    if (!s.job) attempt(() => G.pitch(s, t, 0, pick([0, 1, 2])));
    t += 4000; G.tick(s, t); assert(s.cash >= 0 && s.hype >= 0 && s.hype <= 100 && s.wilds.length <= 5 && G.risk(s) >= C.risk.min && G.risk(s) <= C.risk.max);
  }
  assert.equal(s.next, 5, 'stuck at ' + s.next + ' with $' + s.cash + ' ' + JSON.stringify(s.books)); done++; secs.push(t / 1000);
  assert.equal(s.cash, G.sum(s.books.map(b => b[1])));
  assert(!/[{}]/.test(JSON.stringify(s.feed.map(f => f.title + f.copy))) && s.ind !== null && s.tgt !== null);
  assert(s.feed.filter(f => f.kind !== 'round' || f.fact).every(f => f.fact && f.scene), 'card without a fact or a scene: ' + JSON.stringify(s.feed.find(f => !f.fact || !f.scene)));
  assert.equal(new Set(s.choices.map(c => typeof c.h + typeof c.r)).size, 1);
}
secs.sort((a, b) => a - b);
console.log(`Stage 1 matches the approved scope. ${done} of ${runs} random companies finished, none went broke or got stuck. Median running time ${secs[runs / 2]} s.`);
