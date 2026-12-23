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
for (const e of [...C.everyday, ...Object.values(C.mishaps)]) assert(E.find(x => x.id === e.id), 'missing in events.json: ' + e.id);
C.jobs.forEach((j, i) => {
  const d = D[i]; assert.equal(d.id, j.id); assert.equal(!!d.third, j.options.length === 3, j.id);
  for (const o of j.options) for (const flag of [true, false]) for (const cash of [500, 2500]) {
    const s = { cash, fact: flag }, want = o[0] === 'C' ? d.third.sound : d.sound === 'depends' ? o[0] === ((i ? flag : cash >= 2000) ? 'B' : 'A') : o[0] === d.sound;
    assert.equal(G.sound(s, i, o[0]), want, j.id + o[0]);
  }
});
const pick = a => a[Math.floor(Math.random() * a.length)], attempt = f => { try { f(); } catch (e) { if (e.name === 'TypeError') throw e; } };
let done = 0, low = 1e9, secs = [], runs = 4000, full = 0;
for (let r = 0; r < runs; r++) {
  let s; while (!s) attempt(() => { s = G.found({ name: 'Test', face: 1, background: pick([0, 1, 2, 3, 4]), city: pick([0, 1, 2, 3, 4, 5]), asset: pick([0, 1, 2, 3, 4, 5, 6]) }, 0); });
  let t = 0, guard = 0;
  while (s.next < 5 && guard++ < 400) {
    for (let k = 0; k < 3; k++) attempt(pick([
      () => G.pitch(s, t, pick([0, 1, 2, 3, 4]), pick([0, 1, 2])), () => { const i = pick([0, 1, 2]); G.buyReport(s, i); if (s.reports[i].ok === undefined) G.report(s, t, i, pick([0, 1, 2])); },
      () => G.hire(s, t, pick(['leo', 'amara', 'weiss'])), () => G.network(s, t, pick([0, 1, 2])), () => G.post(s, t, 0), () => G.addAgent(s, t), () => G.fix(s, t)]));
    if (!s.job) attempt(() => G.book(s, t, pick(C.jobs[s.next].options)[0], pick(G.leads(s))[0], pick([0, 1, 2])));
    if (!s.job) attempt(() => G.book(s, t, 'A', 'founder', 0));
    if (!s.job) attempt(() => G.pitch(s, t, 0, pick([0, 1, 2])));
    t += 4000; G.tick(s, t); assert(s.cash >= 0 && s.hype >= 0 && s.hype <= 100); low = Math.min(low, s.cash);
  }
  assert.equal(s.next, 5, 'stuck at ' + s.next + ' with $' + s.cash + ' ' + JSON.stringify(s.books)); done++; secs.push(t / 1000);
  assert.equal(s.cash, G.sum(s.books.map(b => b[1]))); full += s.seats.filter(Boolean).length > 1;
}
secs.sort((a, b) => a - b);
console.log(`Stage 1 matches the approved scope. ${done} of ${runs} random companies finished, none went broke or got stuck. Median running time ${secs[runs / 2]} s.`);
