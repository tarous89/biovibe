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
// Everybody who signed is paid by the hour while work runs. An expert is also paid to sign and costs more than anybody but AGI, more in every stage.
{ const at = (n, city, asset, hype) => { const s = E.found({ name: 'Test Bio', face: 1, background: 0, city: 0, asset: 0 }, 0, 'fees'); s.pick = [0, city, asset]; s.hype = hype; s.peak = n; s.st = { [n]: s.st[1] }; s.desks = 3; return s; };
  let prices = 0; for (const hype of [0, 25, 50, 75]) for (let city = 0; city < 6; city++) for (let asset = 0; asset < 7; asset++) { let last = 0; for (let n = 1; n <= 10; n++) {
    const s = at(n, city, asset, hype), P = C.crew.filter(m => m.id !== 'you' && (m.from || 1) <= n), of = f => P.filter(f).map(m => E.rate(s, m.id)), X = P.filter(m => m.kind === 'expert'), others = of(m => m.kind === 'team' || m.kind === 'agent'); prices++;
    assert(X.length && X.every(m => E.signing(s, m.id) > 0 && E.rate(s, m.id) > 0), 'every expert is paid to sign and by the hour'); assert(Math.min(...X.map(m => E.rate(s, m.id))) > 2 * Math.max(...others), 'an expert costs more than twice anybody else'); assert(Math.min(...others) > 0, 'nobody works for nothing');
    assert(P.filter(m => m.hire).every(m => E.signing(s, m.id) > 0 && E.signing(s, m.id) < E.signing(s, X[0].id))); assert(P.filter(m => !m.hire && m.kind !== 'expert').every(m => E.signing(s, m.id) === 0)); assert(of(m => m.kind === 'agi').every(f => f > E.rate(s, X[0].id)), 'AGI stays the most expensive');
    assert(E.rate(s, X[0].id) > last, 'experts get more expensive in every stage'); last = E.rate(s, X[0].id); } }
  const f = (n, c, a, h) => E.rate(at(n, c, a, h), 'weiss'); assert(f(5, 5, 0, 0) > f(5, 0, 0, 0) && f(5, 0, 6, 0) > f(5, 0, 0, 0) && f(5, 0, 0, 50) < f(5, 0, 0, 0)); assert.equal(prices, 1680);
  // Between two drugs the price is that of the stage the next one starts in, and the money for that stage is safe.
  { const s = at(8, 0, 0, 0); s.st = {}; s.limbo = { how: 'dead', stage: 8, restart: 3 }; assert.equal(E.rate(s, 'weiss'), E.rate(s, 'weiss', 3)); s.best = 8; s.books.push(['x', 8e5 - s.cash]); s.cash = 8e5; assert(E.free(s) < s.cash); }
  // Pay runs only while work runs, for everybody who signed, and stops for somebody who is let go.
  const s = E.found({ name: 'Test Bio', face: 1, background: 0, city: 0, asset: 0 }, 0, 'pay'), H = 36e5; s.st = { 4: { ...s.st[1], i: 1 } }; s.peak = 4; s.slots = 5; s.hype = 40; s.rounds = { 4: { seats: [], closed: true } }; s.books.push(['x', 5e7 - s.cash]); s.cash = 5e7;
  for (const id of ['weiss', 'enzo', 'kevin']) E.run(s, 0, 'hire', { who: id }); const hour = E.payroll(s), c0 = s.cash; assert.equal(hour, E.rate(s, 'weiss') + E.rate(s, 'enzo') + E.rate(s, 'kevin')); E.tick(s, 5 * H); assert.equal(s.cash, c0, 'nothing is paid while nothing runs');
  const q = E.quote(s, 4, 'you', 0, 'A'); E.run(s, 5 * H, 'book', { n: 4, choice: 'A', who: 'you', help: [] }); const c1 = s.cash, j = s.jobs[4], half = Math.round((j.due - j.start) / 2); j.hit = j.card = 0; assert.equal(c1, c0 - q.study, 'the study is paid at once, people by the hour');
  E.tick(s, 5 * H + half); assert(Math.abs(c1 - s.cash - hour * half / H) < 2, 'half the job, half the pay'); assert.throws(() => E.run(s, 5 * H + half, 'fire', { who: 'you' })); const h0 = s.hype; E.run(s, 5 * H + half, 'fire', { who: 'enzo' }); assert(!s.crew.enzo && s.gone.enzo && s.hype === h0 - B.firing.hype && !E.pool(s).some(m => m.id === 'enzo'), 'gone for good, and people talk');
  assert.equal(E.payroll(s), hour - E.rate(s, 'enzo') ); const c2 = s.cash; E.tick(s, j.due); assert(Math.abs(c2 - s.cash - E.payroll(s) * (j.due - 5 * H - half) / H) < 2 && !s.jobs[4]); const c3 = s.cash; E.tick(s, j.due + 9 * H); assert.equal(s.cash, c3); assert.equal(s.books.filter(b => b[0] === 'Payroll').length, 1, 'one line in the books');
  // Whoever knows the next steps takes that knowledge along: letting them go adds risk. A machine is only switched off.
  s.st = { 4: { ...s.st[4], i: 0 } }; const r0 = E.risk(s, 4); assert(E.needed(s, 'weiss')); E.run(s, j.due + 9 * H, 'fire', { who: 'weiss' }); assert.equal(E.risk(s, 4), r0 + B.firing.risk[3]); const h1 = s.hype; E.run(s, j.due + 9 * H, 'fire', { who: 'kevin' }); assert(s.hype === h1 - B.firing.machineHype && E.payroll(s) === 0);
  // Pay that can't be paid is a debt, taken from the next money. It never takes cash below zero.
  E.run(s, j.due + 9 * H, 'hire', { who: 'jan' }); s.owe = s.cash + 500; E.tick(s, j.due + 10 * H); E.run(s, j.due + 10 * H, 'seen', {}); assert(s.cash === 0 && Math.floor(s.owe) === 500 && E.purse(s) === -500 && E.broke(s));
  // Marketing and networking are there at any time, and cost twice as much each time in the same stage.
  const m = E.found({ name: 'Test Bio', face: 1, background: 0, city: 0, asset: 0 }, 0, 'ads'); m.books.push(['x', 1e6]); m.cash += 1e6; const pay = f => { const c = m.cash; f(); return c - m.cash; };
  assert.deepEqual([1, 2, 3].map(() => pay(() => E.run(m, 0, 'post', { n: 1, words: [2, 2, 2], wrong: 0 }))), [1, 2, 4].map(k => k * B.marketing.cost[0])); assert.deepEqual([1, 2, 3].map(() => pay(() => E.run(m, 0, 'network', { n: 1, score: 0, last: 0 }))), [1, 2, 4].map(k => k * B.networking.ticket[0])); assert(m.hype >= 6); }
// Drug names come from the company name
for (const [n, c] of [['Placebo & Sons', 'PLS'], ['Burn Rate Bio', 'BUR'], ['Fast Track To Nowhere', 'FTN'], ['Moderately', 'MDR'], ['Łódź Labs', 'LDZ'], ['東京', 'BVX']]) assert.equal(E.drugCode(n), c, n);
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
    if (!s.jobs[1]) go('book', { n: 1, choice: 'A', who: 'you', help: [] }); if (!s.jobs[1]) go('pitch', { n: 1, seat: 0, answer: 1 }); if (!s.jobs[1] && !E.broke(s) && E.payroll(s) && guard % 3 === 0) go('fire', { who: Object.keys(s.crew).filter(id => id !== 'you').sort((x, y) => E.rate(s, y) - E.rate(s, x))[0] }); // the game says so when the payroll is in the way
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
  let again = 0; const bot = require('./bot.js'); for (let k = 0; k < 210; k++) bot.play(['careful', 'average', 'cheat'][k % 3], 'idea' + k, { start: { background: 0, city: 0, asset: k % 7, name: 'Test Bio', face: 1 }, step: s => { const N = [...s.old, ...(s.limbo ? [] : [s.drug])].map(o => o.name); assert(new Set(N).size === N.length && N.every(x => /^[A-Z]{3}-\d0\d$/.test(x)), 'drug names ' + N); if (!s.limbo) return; const I = E.ideas(s).filter(x => !x.backup), good = I.filter(x => E.sound(x.style)).length; again++; assert(I.length === 3 && new Set(I.map(x => x.tgt + '.' + x.ind)).size === 3 && good > 0 && good < 3, 'ideas after ' + JSON.stringify(s.drug)); } }); assert(again > 30);
  const never = EV.filter(e => !seen[e.id] && !seen[e.id.replace(/^(achievement|ending)\./, '')]).map(e => e.id);
  console.log(`Texts: ${companies} drugs with ${choices} decisions checked for every technology, target and disease.`);
  console.log(`Stage 1: ${sure} random companies finished. Median running time ${secs[2000]} s.`);
  console.log(`Whole games: ${N * 3} companies played to an ending. Careful ${Math.round(share('careful approved') * 100)}% approved, average ${Math.round(share('average approved') * 100)}%. ${EV.length - never.length} of ${EV.length} cards came up. Not seen: ${never.join(', ') || 'none'}.`);
}).catch(e => { console.error(e); process.exit(1); });
