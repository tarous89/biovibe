// Plays whole companies in the browser through the real buttons. node tools/play/play.js <story> [width] [height]
// PICS=0 plays without pictures and much faster. FROM=4 starts at stage 4 with a prepared company and stops when that stage is done.
// Stories: win, dead, broke, theranope. The last one takes every shortcut. Dead, broke and theranope pick a seed where that happens.
const L = require('./lib.js'), { E } = L, [kind = 'win', w = 390, h = 800] = process.argv.slice(2);
// Looks for a seed that leads to the wanted result and writes it into the save. Works only without a server.
const want = pick => async R => { const s = await L.state(R), n = E.active(s).find(k => s.st[k].ready); if (!n) return; for (let i = 0; i < 4000; i++) { const c = structuredClone(s); c.seed = i ? 't' + i : s.seed; let r; try { r = E.run(c, Math.max(Date.now(), s.clock), 'open', { n }).got; } catch (e) { return; } if (pick(r, c, n)) { if (i) R.seed = c.seed; break; } } };
(async () => {
  const from = +process.env.FROM || 0, srv = await L.files(), R = await L.open(srv.url, { w: +w, h: +h, rate: +process.env.PICS === 0 ? 12 : 8, noshot: process.env.PICS === '0', save: from ? L.savedAt(from) : null, deadline: Date.now() + (+process.env.SECS || 1e5) * 1000, tag: `${kind}${from || ''}_${w}` }), t0 = Date.now(); let s, err;
  const patch = async R => { if (!R.seed) return; const seed = R.seed; R.seed = null; await R.p.evaluate(seed => { const d = JSON.parse(localStorage['biovibe.v4']); d.S.seed = seed; sessionStorage.patch = JSON.stringify(d); }, seed); await R.p.reload(); await R.p.waitForSelector('body[data-ready]'); await L.wait(R, 200); };
  await R.p.addInitScript(() => { if (sessionStorage.patch) { const d = JSON.parse(sessionStorage.patch); d.at = Date.now(); localStorage['biovibe.v4'] = JSON.stringify(d); delete sessionStorage.patch; } });
  const seeded = pick => async (R, s) => { await want(pick)(R); if (R.seed) { await patch(R); for (let i = 0; i < 20 && await L.where(R) !== 'envelope'; i++) { await L.click(R, '[data-act=envelope]'); await L.wait(R, 100); } } };
  try {
    if (!from) await L.found(R, { name: { win: 'Placebo & Sons', dead: 'Molecule Pending', broke: 'Burn Rate Bio', theranope: 'Trust Me Bio' }[kind], asset: { win: 0, dead: 2, broke: 0, theranope: 1 }[kind], face: { win: 2, dead: 1, broke: 4, theranope: 5 }[kind] });
    const over = s => !!s.end, ok = r => r.result === 'cleared' || r.ok;
    if (kind === 'win') { let once = 0; s = await L.play(R, 'careful', (s, w) => from && w === 'root' && (from === 4 || from === 5 ? s.st[6] : from < 10 && s.st[from + 1]) && !Object.keys(s.jobs).length, { fix: seeded(r => r.out.every(f => !['bad', 'kill', 'medium', 'bite'].includes(f.kind))) }); }
    if (kind === 'dead') { s = await L.play(R, 'plain', s => s.old.length > 0 && !s.limbo && Object.keys(s.st).length, { fix: seeded((r, c, n) => c.limbo ? true : r.out.every(f => !['bad', 'medium'].includes(f.kind)) && n < 7) }); await L.wait(R, 500); await L.look(R, 'afterdeath', 500); }
    if (kind === 'broke') s = await L.play(R, 'fool', () => false, {});
    if (kind === 'theranope') s = await L.play(R, 'cheat', () => false, { sell: 1, fix: seeded((r, c) => r.out.some(f => f.kind === 'bite') || !c.closet.length) });
  } catch (e) { err = e; await L.shot(R, 'FAIL', true); }
  s = await L.state(R); const last = s && { end: s.end?.kind, drug: s.drug.no, stages: Object.keys(s.st).join(), cash: s.cash, hype: Math.round(s.hype), month: s.month, cards: s.feed.length, bites: s.bites };
  const wanted = { win: 'approved', broke: 'folded', theranope: 'theranope' }[kind]; if (!err && !from && wanted && s.end?.kind !== wanted) err = Error('wanted ' + wanted);
  console.log(`${kind} ${w}x${h}`, JSON.stringify(last), `${R.games || 0} games, ${R.n} pictures, ${Math.round((Date.now() - t0) / 1000)} s`); if (err) console.log('FAIL', err.message.split('\n')[0]); for (const x of R.problems.slice(0, 40)) console.log(' ', x);
  process.exitCode = err || R.problems.length ? 1 : 0; await R.close(); srv.close();
})();
