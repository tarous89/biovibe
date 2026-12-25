// What people cost, in the browser: signs an expert through the real buttons and compares the books with the rules. node tools/play/hiring.js [width] [height]
const Say = require('../../app/say.js'), L = require('./lib.js'), E = L.E, [w = 390, h = 800] = process.argv.slice(2).map(Number);
(async () => {
  const F = await L.files(), browser = await L.chromium.launch(); let bad = 0; const ok = (v, t) => { if (!v) { bad++; console.log('FAIL', t); } };
  for (const [stage, city, asset] of [[2, 0, 0], [3, 4, 6], [8, 5, 0]]) {
    const s = L.savedAt(stage, 'careful', { early: 1 }); s.pick = [0, city, asset]; s.cash += 5e7; s.books.push(['Test', 5e7]); s.feed.forEach(f => { f.seen = 1; });
    const R = await L.open(F.url, { browser, w, h, save: s, rate: 4, tag: `hiring${stage}_${w}` }); await L.wait(R, 400);
    let name = null; for (let k = 0; k < 8 && !name; k++) { // open the real list of candidates until an expert is on it
      await R.p.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'hiring'; document.body.append(b); b.click(); b.remove(); }); await L.wait(R, 200); await L.game(R); await L.wait(R, 400);
      name = await R.p.evaluate(ids => [...document.querySelectorAll('[data-act=hire]')].map(b => b.dataset.id).find(id => ids.includes(id)), E.pool(await L.state(R)).filter(m => m.kind === 'expert').map(m => m.id)); if (!name) { await L.click(R, '#page [data-act=close]'); await L.wait(R, 200); } } ok(name, 'an expert among the candidates'); if (!name) continue;
    const text = await R.p.evaluate(() => document.querySelector('#page').innerText), was = await L.state(R), n = E.focus(was), sign = E.fee(was, name, n); ok(/One fee covers every step left/.test(text) && text.includes(Say.usd(sign)) && !/an hour|to sign/.test(text), 'the price of an expert is explained: ' + text.slice(0, 300)); await L.shot(R, 'refs', true); await L.fits(R, 'refs');
    await L.click(R, `[data-act=hire][data-id=${name}]`); await L.wait(R, 400); const now = await L.state(R); ok(now.crew[name] && now.cash === was.cash - sign && sign > 0, `the fee shown is ${sign}, paid ${was.cash - now.cash}`); // On the payroll: the team list shows the pay, and letting somebody go takes two taps, costs hype and ends the pay.
    await L.click(R, '[data-act=close]'); await L.wait(R, 200); for (let k = 0; k < 6 && await L.where(R) === 'card'; k++) { await L.click(R, '[data-act=uncard]'); await L.wait(R, 300); }
    await R.p.evaluate(id => { const b = document.createElement('button'); b.dataset.act = 'person'; b.dataset.id = id; document.body.append(b); b.click(); b.remove(); }, name); await L.wait(R, 300); const page = await R.p.evaluate(() => document.querySelector('#page').innerText); ok(/Paid until the end of/.test(page) && /Let go/.test(page), 'the person page shows the pay and a way out: ' + page.slice(0, 200)); await L.shot(R, 'person', true); await L.fits(R, 'person');
    await L.click(R, '[data-act=fire]'); await L.wait(R, 250); ok((await L.state(R)).crew[name], 'one tap does not fire anybody'); await L.shot(R, 'sure', true); await L.fits(R, 'sure'); await L.click(R, '[data-act=fire][data-sure]'); await L.wait(R, 500); const end = await L.state(R); ok(!end.crew[name] && end.gone[name] && end.hype < now.hype, 'gone, and hype fell'); await L.shot(R, 'fired', true); await L.fits(R, 'fired');
    for (const x of R.problems) { bad++; console.log(' ', x); }
    console.log(`stage ${stage}: ${name} signed for ${sign}`);
  }
  console.log(`hiring ${w}x${h}: ${bad ? bad + ' problems' : 'no problems'}`); await browser.close(); F.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
