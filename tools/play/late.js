// A small game that is still open when the last job of stage 1 ends: its result counts and HQ shows the next stage. node tools/play/late.js [width] [height]
const L = require('./lib.js'), E = L.E, [w = 390, h = 800] = process.argv.slice(2).map(Number);
(async () => {
  const F = await L.files(), browser = await L.chromium.launch(); let bad = 0; const ok = (v, t) => { if (!v) { bad++; console.log('FAIL', t); } };
  const base = L.wanted('average', s => s.st[1] && !s.st[1].done && s.st[1].i === 4 && s.jobs[1] && !s.st[1].reports[2] && s.st[1].played[4] === undefined, true, { signup: false }); base.cash += 4e5; base.books.push(['Test', 4e5]);
  for (const [act, kind, data] of [['market', 'post', {}], ['network', 'network', {}], ['study', 'report', { n: 1, i: 2 }], ['playjob', 'wild', {}]]) {
    const s = structuredClone(base), now = Date.now(), j = s.jobs[1]; j.start = now - 30000; j.due = now + 9000; j.total = 39; j.hit = j.card = 0; s.wilds = [];
    const R = await L.open(F.url, { browser, w, h, save: s, tag: `late_${act}_${w}` }), tap = (a, d = {}) => R.p.evaluate(([a, d]) => { const b = document.createElement('button'); b.dataset.act = a; Object.assign(b.dataset, d); document.body.append(b); b.click(); b.remove(); }, [a, d]); await L.wait(R, 400);
    if (act === 'playjob') { await tap('run', { n: 1 }); await L.wait(R, 200); } await tap(act, data); await L.wait(R, 300); ok(await L.where(R) === 'game', act + ' opens its game');
    await R.p.evaluate(() => __warp.jump(60000)); await L.wait(R, 1500); await L.game(R); await L.wait(R, 700);
    for (let k = 0; k < 60 && await L.where(R) !== 'root'; k++) { const at = await L.where(R); await L.click(R, at === 'card' ? '[data-act=uncard]' : '#page [data-act=signlater], #page .foot [data-act=close], #page .x'); await L.wait(R, 250); } await L.wait(R, 3500);
    for (let k = 0; k < 60 && await L.where(R) !== 'root'; k++) { const at = await L.where(R); await L.click(R, at === 'card' ? '[data-act=uncard]' : '#page [data-act=signlater], #page .foot [data-act=close], #page .x'); await L.wait(R, 250); }
    const e = await L.state(R); ok(e.st[1].done && e.st[2], act + ': stage 1 is done'); ok(kind === 'wild' ? e.st[1].played[4] !== undefined : e.feed.some(f => f.kind === kind && f.id > s.n), act + ': the result counts');
    ok(await R.p.evaluate(() => !!document.querySelector('.hq [data-act=decide][data-n="2"]')), act + ': HQ offers stage 2'); for (const x of R.problems) { bad++; console.log(' ', act, x); } await R.close();
  }
  console.log(`late ${w}x${h}: ${bad ? bad + ' problems' : 'no problems'}`); await browser.close(); F.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
