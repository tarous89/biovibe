// node app/check.js — compares stage 1 with the approved balance and plays 4,000 random companies.
const C = require('./content.js'), G = require('./engine.js'), fs = require('fs'), path = require('path'), assert = require('assert');
const read = f => JSON.parse(fs.readFileSync(path.join(__dirname, '../docs/v1', f))), B = read('balance.json'), D = read('decisions.json').decisions, E = read('events.json').events;
const one = B.stages[0];
assert.deepEqual([C.seconds, C.study, C.months, C.labor, C.grant], [one.seconds, one.studyCost, one.months, one.labor, B.openingGrant]);
assert.deepEqual([C.round.min, C.round.max, C.round.seats, C.round.seatCost, C.round.missed], [one.round.min, one.round.max, B.hype.seatThresholds, B.hype.seatCost, B.rounds.missedPitch]);
assert.deepEqual([C.background, C.city, C.asset], [B.start.background, B.start.city, B.start.asset]);
assert.deepEqual(C.reports.map(r => [r.cost, r.hype]), one.reports);
assert.deepEqual([C.agents.mult, C.agents.fee, C.agents.risk, C.mishap.delay, C.minTime, C.misfit, C.fundedShare], [B.agents.timeMultiplier, B.agents.feeEach, B.agents.mishapEach, B.mishap.delayShare, B.minTimeFactor, B.decisions.misfitRisk, B.decisions.fundedShare]);
for (const k of ['founder', 'team', 'expert']) { const a = C.leads[k], b = B.leads[k]; assert.deepEqual([a.time, a.fee, a.risk, a.sup], [b.time, b.fee, b.mishap, b.supervises]); }
assert.deepEqual([C.hire.fee, C.hire.retainer, C.network.cost, C.network.intro], [B.hires.feeFactor, B.hires.retainerShareOfLabor, B.networking.costShareOfLabor, B.networking.introChance]);
for (const e of [...C.everyday, ...Object.values(C.mishaps)]) assert(E.some(x => x.id === e.id && x.title === e.title && x.copy === e.copy), 'differs from events.json: ' + e.id);
C.jobs.forEach((j, i) => {
  const d = D[i]; assert.equal(d.id, j.id); assert.equal(!!d.third, i === 1 || j.options.length === 3, j.id);
  for (const k of 'ABC'.slice(0, d.third ? 3 : 2)) for (const fact of [true, false])
    assert.equal(G.sound({ fact }, i, k), k === 'C' ? d.third.sound : d.sound === 'depends' ? k === (fact ? 'B' : 'A') : k === d.sound, j.id + k);
});
const total = C.assets.map(a => a.inds.map(d => d.r.reduce((s, x) => s + x[0], 0)));
total.forEach((t, i) => assert(t[0] > t[1] && t[0] > t[2], C.assets[i].tech + ': the best fit must have the best ratings'));
const pick = a => a[Math.floor(Math.random() * a.length)], attempt = f => { try { f(); } catch (e) { if (e.name === 'TypeError' && !/undefined \(reading 'id'\)/.test(e.message)) throw e; } };
let done = 0, secs = [], runs = 4000;
for (let r = 0; r < runs; r++) {
  let s; while (!s) attempt(() => { s = G.found({ name: 'Test', face: 1, background: pick([0, 1, 2, 3, 4]), city: pick([0, 1, 2, 3, 4, 5]), asset: pick([0, 1, 2, 3, 4, 5, 6]) }, 0); });
  let t = 0, guard = 0;
  while (s.next < 5 && guard++ < 400) {
    for (let k = 0; k < 3; k++) attempt(pick([
      () => G.pitch(s, t, pick([0, 1, 2, 3, 4]), pick([0, 1, 2]), pick([0, 1, 2, 3])), () => { const i = pick([0, 1, 2]); G.buyReport(s, i); G.report(s, t, i, pick([true, false])); },
      () => G.hire(s, t, pick(G.pool(s)).id), () => G.network(s, t, pick([0, 1, 2, 3]), ''), () => G.post(s, t, '', pick([true, false])), () => G.addHelp(s, t, 'kevin'), () => G.fix(s, t),
      () => G.play(s, t, s.next, pick([0, 1, 2, 3])), () => G.useWild(s, t, pick(['night', 'press', 'second']))]));
    if (!s.job) attempt(() => G.book(s, t, pick(G.options(s, s.next))[0], pick(G.people(s)), pick([[], G.agents(s)])));
    if (!s.job) attempt(() => G.book(s, t, 'A', 'you', []));
    if (!s.job) attempt(() => G.pitch(s, t, 0, pick([0, 1, 2])));
    t += 4000; G.tick(s, t); assert(s.cash >= 0 && s.hype >= 0 && s.hype <= 100 && s.wilds.length <= 5);
  }
  assert.equal(s.next, 5, 'stuck at ' + s.next + ' with $' + s.cash + ' ' + JSON.stringify(s.books)); done++; secs.push(t / 1000);
  assert.equal(s.cash, G.sum(s.books.map(b => b[1])));
  assert(!/[{}]/.test(JSON.stringify(s.feed.map(f => f.title + f.copy))) && s.ind !== null);
}
secs.sort((a, b) => a - b);
console.log(`Stage 1 matches the approved scope. ${done} of ${runs} random companies finished, none went broke or got stuck. Median running time ${secs[runs / 2]} s.`);
