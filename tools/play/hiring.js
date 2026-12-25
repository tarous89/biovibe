// What people cost, in the browser: signs an expert through the real buttons and compares the books with the rules. node tools/play/hiring.js [width] [height]
const L = require('./lib.js'), E = L.E, [w = 390, h = 800] = process.argv.slice(2).map(Number);
(async () => {
  const F = await L.files(), browser = await L.chromium.launch(); let bad = 0; const ok = (v, t) => { if (!v) { bad++; console.log('FAIL', t); } };
  for (const [stage, city, asset] of [[2, 0, 0], [3, 4, 6], [8, 5, 0]]) {
    const s = L.savedAt(stage, 'careful', { early: 1 }); s.pick = [0, city, asset]; s.cash += 5e7; s.books.push(['Test', 5e7]); s.feed.forEach(f => { f.seen = 1; });
    const R = await L.open(F.url, { browser, w, h, save: s, rate: 4, tag: `hiring${stage}_${w}` }); await L.wait(R, 400);
    let name = null; for (let k = 0; k < 8 && !name; k++) { // open the real list of candidates until an expert is on it
      await R.p.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'hiring'; document.body.append(b); b.click(); b.remove(); }); await L.wait(R, 200); await L.game(R); await L.wait(R, 400);
      name = await R.p.evaluate(ids => [...document.querySelectorAll('[data-act=hire]')].map(b => b.dataset.id).find(id => ids.includes(id)), E.pool(await L.state(R)).filter(m => m.kind === 'expert').map(m => m.id)); if (!name) { await L.click(R, '#page [data-act=close]'); await L.wait(R, 200); } } ok(name, 'an expert among the candidates'); if (!name) continue;
    const text = await R.p.evaluate(() => document.querySelector('#page').innerText), was = await L.state(R), sign = E.signing(was, name); ok(/to sign/.test(text) && /Their price today|paid to sign/.test(text), 'the price of an expert is explained: ' + text.slice(0, 300)); await L.shot(R, 'refs', true); await L.fits(R, 'refs');
    await L.click(R, `[data-act=hire][data-id=${name}]`); await L.wait(R, 400); const now = await L.state(R); ok(now.crew[name] && now.cash === was.cash - sign && sign > 0, `signing costs ${sign}, paid ${was.cash - now.cash}`); for (const x of R.problems) { bad++; console.log(' ', x); }
    console.log(`stage ${stage}: ${name} signed for ${sign}`);
  }
  console.log(`hiring ${w}x${h}: ${bad ? bad + ' problems' : 'no problems'}`); await browser.close(); F.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
