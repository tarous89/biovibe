// Plays whole companies through the engine, without a screen. Used by app/check.js and tools/play.
const E = require('./engine.js'), C = require('./content.js'), { BALANCE: B } = require('./data.js');
const PLAYER = { // chances: right choice, right answer, pitch, buys a report, takes a shortcut
  careful: { fit: .92, quiz: .9, pitch: .9, reports: 1, cut: 0, sell: 0 }, average: { fit: .72, quiz: .7, pitch: .7, reports: .6, cut: .15, sell: 0 }, reckless: { fit: .5, quiz: .45, pitch: .55, reports: .1, cut: .75, sell: 0 },
  seller: { fit: .92, quiz: .9, pitch: .9, reports: 1, cut: 0, sell: 2 }, cheat: { fit: .6, quiz: .5, pitch: .6, reports: .2, cut: 1, sell: 2 }, fool: { fit: 0, quiz: 0, pitch: .3, reports: 0, cut: 0, sell: 0 }
};
function play(kind, seed, o = {}) {
  const p = PLAYER[kind]; let x = E.hash('bot' + seed) % 4294967296; const rnd = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; }, roll = k => E.chance('server' + seed, k);
  let t = 1e12, log = [], n = 0, dry = 0, slept = 0; const s = E.found({ background: 0, city: 0, asset: 0, name: 'Bot Bio', face: 0, ...(o.start || {}) }, t, 'seed' + seed);
  const go = (name, args) => { t += o.act || 0; const r = E.run(s, t, name, args, roll); log.push([t, name, args]); o.step?.(s, name, args, r); return r; }, may = (name, args) => { try { return go(name, args); } catch (e) { if (!/cash|unpaid|open|desk|closed|Nobody|starving|Not enough|spare|speed|step needs|can run|right now|another job|Late|late/.test(e.message)) throw e; return null; } };
  if (!o.start) { const a = E.hash('a' + seed) % 7; if (B.start.asset[a][1] <= 140000) s.pick[2] = a; }
  while (!s.end && ++n < 900) {
    if (s.limbo) { const l = E.ideas(s), good = l.filter(i => E.sound(i.style)); go('next', { k: ((rnd() < p.fit && good[0]) || l[Math.floor(rnd() * l.length)]).key }); continue; }
    const ready = E.active(s).find(k => s.st[k].ready); if (ready) { go('open', { n: ready }); continue; }
    let acted = false;
    if (o.signup !== false && E.foundation(s)?.n >= (o.signup || 1)) go('signup'); // signup: the first stage in which they take the grant
    if (E.nameless(s) && rnd() < p.pitch) go('christen', { roll: E.nameIdeas(s)[0].roll });
    for (const k of E.active(s)) {
      const st = s.st[k]; if (s.jobs[k] || st.ready) continue; const i = st.i;
      // Everybody who would invest, the biggest check first. Every yes can unlock somebody else.
      const raise = () => { if (E.gift(s)) go('gift'); for (let g = 0; g < 9; g++) { const q = E.table(s, k)[0]; if (q === undefined) break; const ok = rnd() < p.pitch, Q = E.question(s, k, q); if (!may('pitch', { n: k, seat: q, answer: ok ? Q.right : (Q.right + 1) % 3, hits: 3 })) break; } };
      if (E.canList(s) && k === E.focus(s) && (o.ipo ?? 'broke') !== 'never' && (o.ipo === 'asap' || k >= +o.ipo || !E.seatLeft(s, k) && E.study(s, k, i) > E.purse(s))) go('ipo');
      if (i === 0 && !st.redo) { if (k === 1) { may('test', { seen: [[0, 1, 2], [0, 1, 2], [0, 1, 2]], stars: 3 }); } if (st.post === null) may('post', { n: k, words: [2, 2, 2], wrong: 0 });
        E.ST(k).reports.forEach((r, q) => { if (!st.reports[q] && rnd() < p.reports) { if (s.cash < r[0] * 1.5) raise(); if (may('buy', { n: k, i: q })) go('file', { n: k, i: q, ok: rnd() < p.quiz }); } }); }
      if (k === 1 && i === 1 && !s.seen) go('test', { seen: [[0], [0], [0]], stars: 2 });
      const all = E.options(s, k, i), cut = all.find(q => q[4] === 'short'), fit = all.filter(q => E.sound(q[4])), bad = all.filter(q => !E.sound(q[4]) && q[4] !== 'short');
      const any = a => a[Math.floor(rnd() * a.length)][0], c = st.redo ? st.choices[i].choice : cut && rnd() < p.cut ? cut[0] : any(rnd() < p.fit || !bad.length ? fit : bad);
      if (k > 1 && st.played[i] === undefined) go('game', { n: k, i, stars: o.stars ?? 0 });
      // The company at work. team: how much of the free money half a day of salaries may cost. task: how much of it one contract may cost, freelancers first. big: the same for big tickets.
      const T = { team: .05, task: .04, ...o }, staffUp = () => { if (!T.team || !E.canHire(s)) return; for (const m of E.pool(s).sort((a, b) => (E.fitsStep(k, i, b.id) - E.fitsStep(k, i, a.id)) || a.wage / a.pts - b.wage / b.pts)) { if (E.inHouse(s, k, i) >= B.team.need[k - 1]) break; const more = E.officeFor(E.staff(s).length + 1).lease + E.pay(s) + E.wage(s, m.id); if (more * 12 < T.team * E.free(s)) may('hire', { ids: [m.id] }); } };
      // In-house with AI agents, or outsourced to whoever the budget allows: whichever is faster.
      const crew = c2 => { const free = E.free(s) - E.study(s, k, i, E.funded(s, k, i, c2)), need = B.team.need[k - 1], pick = ids => { let left = free, out = []; for (const id of ids) { const x = E.price(s, k, i, id), big = ['house', 'big'].includes(E.kindOf(id)), lim = big ? T.big ?? T.task : T.task; if (x && x <= lim * left && (E.power(s, k, i, out, E.outside(out)) < need * 1.5 || T.big)) { out.push(id); left -= x; } } return out; }, all = E.offers(s, k, i), ours = pick(all.filter(id => E.kindOf(id) === 'agent')), theirs = pick(E.bringers(s, k, i)); return theirs.length && (E.lacks(s, k) || E.power(s, k, i, theirs, true) > E.power(s, k, i, ours)) ? theirs : ours; };
      if (!st.redo || !s.jobs[k]) staffUp();
      // The step needs equipment: buy it, hire somebody who can run it first, or outsource the step.
      const t = E.lacks(s, k); if (t) { if (E.least(s, k) > s.cash) raise(); if (!E.runner(s, t) && E.canHire(s)) for (const m of E.pool(s).filter(m => E.crewOf(t).includes(m.id)).sort((a, b) => a.wage - b.wage)) { if (T.team && (E.pay(s) + E.wage(s, m.id)) * 12 > 2 * T.team * s.cash) break; may('hire', { ids: [m.id] }); if (E.runner(s, t)) break; } if (E.runner(s, t)) may('equip', { id: t.id }); if (!T.team && !t.easy && s.crew[E.runner(s, t)] && !E.lacks(s, k)) go('fire', { who: E.runner(s, t) }); } // whoever works alone lets them go again
      const tool = E.lacks(s, k) && E.bringers(s, k, i).sort((a, b) => E.price(s, k, i, a) - E.price(s, k, i, b))[0];
      const tries = [c, ...all.map(q => q[0])], booked = () => tries.some(c2 => { const w = crew(c2); if (tool && !E.outside(w)) w.splice(0, 9, tool); if (w.length && may('book', { n: k, choice: c2, with: w })) return true; const lone = tool ? [tool] : [], q = E.quote(s, k, c2, lone); return q.study + q.fee <= s.cash && may('book', { n: k, choice: c2, with: lone }); });
      { if (E.isLast(s, k)) raise(); let ok = booked(); if (!ok) { raise(); ok = booked(); } if (ok) acted = true; }
      if (s.end) break;
    }
    if (acted) { dry = 0; continue; }
    const next = Object.values(s.jobs).sort((a, b) => a.due - b.due)[0];
    if (next) { dry = 0; t = Math.max(t, next.due) + 1000 * 60 * rnd() * (o.lag ?? 20); E.tick(s, t); n > 899 && 0; continue; }
    if (s.grant) { t = Math.max(t, s.grant.due) + 1000; E.tick(s, t); continue; }
    if (o.pack && E.broke(s) && !s.paidR && !s.paidUsed) { const p = E.packs(s).find(p => p.sku === o.pack); E.credit(s, t, p.sku, p.cash, p.rounds); continue; } // buys one pack when nothing else is left
    if (E.broke(s)) { if (E.canApply(s) && o.grant !== false && kind !== 'fool') { go('apply'); continue; } if (E.canSell(s) && s.sold < p.sell) go('sell'); else go('fold'); continue; }
    if (E.active(s).some(k => s.st[k].ready)) continue;
    if (o.ipo === 'never' && dry > 1 && E.canList(s)) { go('fold'); continue; }
    if (++dry < 3) continue; // a job of the other stage can end while the bot is still trying things
    throw Error(`Stuck at ${JSON.stringify({ at: E.active(s), cash: s.cash, st: s.st[E.focus(s)] })}`);
  }
  return { s, log, t, roll };
}
module.exports = { play, PLAYER };
if (require.main === module) for (const k of Object.keys(PLAYER)) { const N = +process.argv[2] || 500, c = {}, f = {}; let h = 0, w = 0; for (let i = 0; i < N; i++) { const { s, t } = play(k, i); c[s.end?.kind] = (c[s.end?.kind] || 0) + 1; s.feed.forEach(e => e.sev && (f[e.sev] = (f[e.sev] || 0) + 1 / N)); if (s.end?.kind === 'approved') { w++; h += (t - 1e12) / 36e5; } } console.log(k.padEnd(9), Object.entries(c).map(([a, b]) => `${a} ${(b / N * 100).toFixed(1)}%`).join('  '), 'hours', (h / w).toFixed(1), JSON.stringify(f)); }
