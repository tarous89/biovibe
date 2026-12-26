// node app/journeys.js [companies per player] — plays whole companies to an ending and looks for dead ends.
// bot.js plays sensibly. The players here do not: they tap everything, spend everything, or refuse everything.
// A dead end is a company that has not ended, has nothing running, and gives the player no way forward. There must be none.
const E = require('./engine.js'), C = require('./content.js'), { BALANCE: B } = require('./data.js'), assert = require('assert');
const STARTS = B.start.background.flatMap((b, i) => B.start.city.flatMap((c, j) => B.start.asset.map((a, k) => [i, j, k, b[1] + c[1] + a[1]]))).filter(x => x[3] <= B.openingGrant);
// taps: extra taps between two bookings. crew: whom they pay. pays: buys packs when broke. sells: sells the drug when broke.
const PLAYERS = {
  'taps everything': { taps: 14, crew: 'any', fit: .4, sells: .5, pays: 0 },
  'taps everything, buys packs': { taps: 14, crew: 'any', fit: .4, sells: .5, pays: .8 },
  'spends all money on experts': { taps: 8, crew: 'expert', fit: .8, sells: .5, pays: 0 },
  'never pays anybody': { taps: 0, crew: 'you', fit: .8, sells: 1, pays: 0 },
  'never raises, never posts': { taps: 0, crew: 'you', fit: .5, sells: 0, pays: 0, shy: 1 },
  'always brings in the big ones': { taps: 6, crew: 'you', fit: .8, sells: .5, pays: 0, heavy: 1 },
  'big tickets and packs': { taps: 6, crew: 'big', fit: .7, sells: 0, pays: 1 }
};
function journey(kind, seed, start = STARTS[seed % STARTS.length]) {
  const p = PLAYERS[kind]; let x = E.hash(kind + seed) % 4294967296, t = 1e12, n = 0, packs = 0, first = {}; const rnd = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; }, pick = a => a[Math.floor(rnd() * a.length)], roll = k => E.chance('srv' + kind + seed, k);
  const s = E.found({ background: start[0], city: start[1], asset: start[2], name: 'Trip Bio', face: 0 }, t, kind + seed), seen = { waits: [], hires: [], books: [] };
  const go = (name, args = {}) => { const was = JSON.stringify(s); try { E.run(s, t, name, args, roll); } catch (e) { if (e.name !== 'Error') throw e; assert.equal(JSON.stringify(s), was, `${name} was refused and still changed the company`); return false; } assert(s.cash >= 0 && s.hype >= 0 && s.hype <= 100, 'out of range after ' + name); assert.equal(s.cash, E.sum(s.books.map(b => b[1]))); return true; };
  const tap = () => { const k = pick(E.active(s)); if (!k) return; const st = s.st[k]; const [name, args] = pick([
    ['pitch', { n: k, seat: Math.floor(rnd() * 16), answer: Math.floor(rnd() * 3), hits: Math.floor(rnd() * 4) }], ['buy', { n: k, i: Math.floor(rnd() * 3) }], ['file', { n: k, i: Math.floor(rnd() * 3), ok: rnd() < .5 }], ['network', { n: k, score: Math.floor(rnd() * 4), last: 0 }], ['post', { n: k, words: [0, 1, 2], wrong: Math.floor(rnd() * 4) }],
    ['hire', { ids: E.pool(s).filter(() => rnd() < .3).map(m => m.id) }], ['fire', { who: rnd() < .15 ? pick(Object.keys(s.crew)) : 'nobody' }], ['join', { n: k, who: pick([...E.offers(s, k), 'enzo', 'mice']) }], ['side', { n: k, k: pick(['coffee', 'bench', 'paper', 'nothing']), stars: Math.floor(rnd() * 4) }], ['fix', { n: k }], ['game', { n: k, i: st.i, stars: Math.floor(rnd() * 4) }], ['wild', { n: k, k: pick(['night', 'press', 'second', 'intro']) }], ['close', { n: k }], ['clean', { id: pick(s.closet)?.id }], ['note', { n: k, k: pick(['A', 'B', 'C']) }], ['keep', { on: rnd() < .2 }]]);
    go(name, args); };
  const with_ = k => p.crew === 'you' && !p.heavy ? [] : E.offers(s, k).filter(id => p.heavy || (p.crew === 'big' ? E.kindOf(id) === 'big' : rnd() < .4));
  while (!s.end) {
    assert(++n < 6000, `${kind} ${seed} goes on for ever in stage ${E.focus(s)}`); E.tick(s, t); if (s.end) break; const f = E.focus(s); if (f && first[f] === undefined) first[f] = (t - s.born) / 36e5;
    if (s.limbo) { if (p.taps) go('hire', { ids: [pick(E.pool(s))?.id || 'enzo'] }); assert(E.ideas(s).length, 'no idea left'); assert(go('next', { k: pick(E.ideas(s)).key }), 'could not start the next drug'); continue; }
    const ready = E.active(s).find(k => s.st[k].ready); if (ready) { assert(go('open', { n: ready }), 'a result that does not open'); continue; }
    if (p.crew === 'expert') for (const m of E.pool(s).sort((a, b) => b.wage - a.wage)) if (rnd() < .3) go('hire', { ids: [m.id] });
    for (let q = Math.floor(rnd() * p.taps); q > 0 && !s.limbo && !s.end; q--) tap();
    if (s.st[1] && !s.st[1].done && s.st[1].i < 2 && !s.jobs[1]) go('test', { seen: [[0], [1], [2]], stars: 1 });
    let richer = false; // somebody invested for one stage, and that can pay for the other one
    for (const k of E.active(s)) { if (s.jobs[k] || s.st[k].ready) continue;
      const all = E.options(s, k, s.st[k].i), good = all.filter(o => E.sound(o[4])), o = pick(rnd() < p.fit ? good : all)[0], w = with_(k);
      // The step needs an instrument: buy it, hire somebody who can run it first, or let the cheapest contractor bring one
      const gear = () => { const t_ = E.lacks(s, k); if (t_) { if (!E.runner(s, t_)) for (const m of E.pool(s).filter(m => E.crewOf(t_).includes(m.id)).sort((a, b) => a.wage - b.wage)) if (go('hire', { ids: [m.id] }) && E.runner(s, t_)) break; if (E.runner(s, t_)) go('equip', { id: t_.id }); if (p.crew === 'you' && s.crew[E.runner(s, t_)] && !t_.easy) go('fire', { who: E.runner(s, t_) }); } }; gear();
      const alone = () => { const tool = E.lacks(s, k) && E.bringers(s, k, s.st[k].i).sort((a, b) => E.price(s, k, s.st[k].i, a) - E.price(s, k, s.st[k].i, b))[0]; return tool ? [tool] : []; };
      if (go('book', { n: k, choice: o, with: w }) || go('book', { n: k, choice: o, with: w.slice(0, 1) }) || go('book', { n: k, choice: o, with: alone() })) continue; if (!pick([0, 1, 2]) && !p.shy) for (const q of E.table(s, k)) richer = go('pitch', { n: k, seat: q, answer: Math.floor(rnd() * 3), hits: 2 }) || richer;
      gear(); for (const c of all.map(a => a[0])) if (go('book', { n: k, choice: c, with: alone() })) break;
    }
    const next = Object.values(s.jobs).sort((a, b) => a.due - b.due)[0]; if (next) { seen.waits.push([next.n, next.total]); t = Math.max(t, next.due) + 1000 * 60 * rnd() * 20; continue; } if (s.limbo || s.end || E.active(s).some(k => s.st[k].ready)) continue;
    if (richer) continue;
    // Nothing runs and nothing can be booked. Now the game has to offer a way on.
    if (E.active(s).some(k => E.seatLeft(s, k))) { let got = false; for (const k of E.active(s)) for (const q of E.table(s, k)) got = go('pitch', { n: k, seat: q, answer: 1, hits: 3 }) || got; assert(got, 'an open seat that takes no pitch'); continue; }
    if (s.keep) { go('keep', { on: 0 }); continue; }
    if (E.gift(s)) { assert(go('gift'), 'the wedding gift'); continue; } if (E.canList(s)) { assert(go('ipo'), 'going public'); continue; }
    assert(E.broke(s), `DEAD END: ${kind} ${seed}, stage ${E.active(s)}, cash ${s.cash}, ${JSON.stringify(s.st)}`);
    if (packs < 12 && rnd() < p.pays) { packs++; const P = E.packs(s)[1]; E.credit(s, t, P.sku, P.cash, P.rounds); continue; }
    if (E.canSell(s) && rnd() < p.sells) { assert(go('sell')); continue; } assert(go('fold'), 'could not even close the company');
  }
  return { s, t, first, waits: seen.waits, packs };
}
module.exports = { journey, PLAYERS, STARTS };
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), PARTS = 4;
if (require.main === module && isMainThread) { // the work is shared by four threads
  const N = +process.argv[2] || STARTS.length * 4, all = {};
  Promise.all([...Array(PARTS).keys()].map(part => new Promise((ok, no) => new Worker(__filename, { workerData: { N, part } }).on('message', ok).on('error', no)))).then(rows => {
    for (const r of rows) for (const k in r) for (const w of ['ends', 'far']) for (const x in r[k][w]) { all[k] ||= { ends: {}, far: {} }; all[k][w][x] = (all[k][w][x] || 0) + r[k][w][x]; }
    for (const k in all) console.log(k.padEnd(30), Object.entries(all[k].ends).map(([a, b]) => `${a} ${b}`).join(', ').padEnd(44), '| furthest stage', JSON.stringify(all[k].far));
    console.log(`${N * Object.keys(PLAYERS).length} companies from all ${STARTS.length} openings played to an ending. No dead end.`);
  }).catch(e => { console.error(e.message.slice(0, 2000)); process.exit(1); });
} else if (!isMainThread && workerData?.N) {
  const out = {}; for (const k of Object.keys(PLAYERS)) { const o = out[k] = { ends: {}, far: {} }; for (let i = workerData.part; i < workerData.N; i += PARTS) { const { s } = journey(k, i); o.ends[s.end.kind] = (o.ends[s.end.kind] || 0) + 1; o.far[s.peak] = (o.far[s.peak] || 0) + 1; } } parentPort.postMessage(out);
}
