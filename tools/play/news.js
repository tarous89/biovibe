// News: at most one card for a finished step, nothing twice, the party first, a result before the next decision. The line at HQ. node tools/play/news.js [width] [height]
const L = require('./lib.js'), E = L.E, [w = 390, h = 800] = process.argv.slice(2).map(Number);
(async () => {
  const F = await L.files(), browser = await L.chromium.launch(); let bad = 0; const ok = (v, t) => { if (!v) { bad++; console.log('FAIL', t); } };
  const start = async (s, tag, o = {}) => { const R = await L.open(F.url, { browser, w, h, save: s, tag: `news_${tag}_${w}`, ...o }); await L.wait(R, 300); return R; }, done = async R => { for (const x of R.problems) { bad++; console.log(' ', x); } await R.close(); }, pic = async (R, n) => { await L.shot(R, n, true); await L.fits(R, n); };
  const at = (n, i, ms, more = 0) => { const s = L.wanted('careful', s => s.jobs[n] && s.jobs[n].i === i && !s.jobs[n].redo, true), j = s.jobs[n], d = Date.now(); s.clock = d; j.start = d - 1000; j.due = d + ms; j.total = (ms + 1000) / 1000; j.hit = 0; j.card = more ? d + 50 : 0; s.feed.forEach(f => f.seen = 1); return s; };
  const cards = async (R, ms) => { let n = 0; const end = Date.now() + ms; while (Date.now() < end) { if (await L.where(R) === 'card') { n++; await L.click(R, '[data-act=uncard]'); } await L.wait(R, 150); } return n; }, kind = R => R.p.evaluate(() => document.querySelector('#card').className.trim().split(' ')[0]);
  { // a paper and a result: one card, with the paper as a line on it
    const R = await start(at(2, 1, 1500, 1), 'line'); await R.p.waitForSelector('#card:not([hidden])'); await L.wait(R, 500); ok(await kind(R) === 'k-job', 'the result has the card'); ok(await R.p.locator('#card .also').count() === 1, 'the memo is a line on it'); await pic(R, 'result'); await L.click(R, '#card .also'); await L.wait(R, 400); ok(await kind(R) === 'k-memo', 'the line opens'); await L.click(R, '[data-act=uncard]'); ok(await cards(R, 4500) === 0, 'no second card'); ok(!await R.p.locator('nav u').count(), 'nothing is left unread'); await pic(R, 'hint'); ok(await R.p.locator('.hq .hint').count() === 1, 'one line at HQ'); await done(R);
  }
  { // read in the notifications before its card opened
    const s = at(2, 1, 900), R = await start(s, 'bell'); await L.click(R, 'nav [data-act=feed]'); await L.wait(R, 1500); await L.click(R, '#page .x'); await L.wait(R, 100); await L.click(R, 'nav [data-act=feed]'); await L.wait(R, 200); await L.click(R, '#page .item.new'); await L.wait(R, 300); ok(await L.where(R) === 'card', 'it opens from the notifications'); await L.click(R, '[data-act=uncard]'); await L.wait(R, 300); await L.click(R, '#page .x'); ok(await cards(R, 4500) === 0, 'and not a second time by itself'); await done(R);
  }
  { // a result that waits comes before the next decision
    const R = await start(at(2, 1, 900), 'before'); await L.click(R, 'header [data-act=hype]'); await L.wait(R, 1400); await L.click(R, '#page .x'); await L.wait(R, 250); ok(await L.where(R) === 'root', 'a moment of quiet at HQ'); await L.click(R, '.hq [data-act=decide]'); await L.wait(R, 400); ok(await L.where(R) === 'card', 'the result comes first'); await L.click(R, '[data-act=uncard]'); await L.wait(R, 500); ok(await L.where(R) === 'decide', 'then the decision: ' + await L.where(R)); await done(R);
  }
  { // the same minutes lived through twice, as after signing in
    const s = at(2, 1, 900, 1), R = await start(s, 'twice'); await R.p.waitForSelector('#card:not([hidden])'); await L.click(R, '[data-act=uncard]'); await L.wait(R, 200);
    await R.p.evaluate(s => { const d = JSON.parse(localStorage['biovibe.v4']); sessionStorage.old = JSON.stringify({ ...d, S: s, at: Date.now() }); }, s); await R.p.addInitScript(() => { if (sessionStorage.old) { localStorage['biovibe.v4'] = sessionStorage.old; delete sessionStorage.old; } }); await R.p.reload(); await R.p.waitForSelector('body[data-ready]'); ok(await cards(R, 4500) === 0, 'old news is not told again'); ok((await L.state(R)).st[2].i === 2, 'but it happened'); await done(R);
  }
  { // the end of stage 1: the party at once, nothing before it and nothing after it
    const R = await start(at(1, 4, 900, 1), 'party'); await L.wait(R, 1900); ok(await L.where(R) === 'finale', 'the party is there at once: ' + await L.where(R)); await pic(R, 'party'); await L.click(R, '#page .foot [data-act=close]'); ok(await cards(R, 4500) === 0, 'no card after the party'); await done(R);
  }
  { // quiet news: hiring somebody is a note, not a card
    const s = L.savedAt(4); s.cash += 5e6; s.books.push(['Test', 5e6]); s.crew = { you: {} }; s.feed.forEach(f => f.seen = 1); const R = await start(s, 'quiet'); await L.click(R, 'nav [data-k=action]'); await L.click(R, '[data-act=hiring]'); await L.wait(R, 300); await L.game(R); await L.wait(R, 300); await L.click(R, '#page [data-act=want10]'); if (await L.click(R, '#page [data-act=want][aria-pressed=false]')) await L.wait(R, 100); if (await L.click(R, '#page [data-act=hire]')) { await L.wait(R, 500); ok(await L.where(R) === 'answers', 'a page says who joined'); await pic(R, 'note'); await L.click(R, '#page .foot [data-act=close]'); } else ok(false, 'nobody to hire'); ok(await cards(R, 3500) === 0, 'no card for it'); await done(R);
  }
  console.log(`news ${w}x${h}: ${bad ? bad + ' problems' : 'no problems'}`); await browser.close(); F.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
