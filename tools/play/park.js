// The draggable park: every screen of it, every place in it and the way back. node tools/play/park.js 390 800
const L = require('./lib.js'), E = L.E, [w = 390, h = 800] = process.argv.slice(2).map(Number);
(async () => {
  const F = await L.files(), browser = await L.chromium.launch(), bad = []; let checks = 0;
  const ok = (v, what) => { checks++; if (!v) bad.push(what); };
  await Promise.all([[3, 2], [5, 18], [9, 45]].map(async ([st, crew]) => {
    const s = L.savedAt(st); s.cash += 9e8; s.books.push(['Test', 9e8]); s.crew = { you: {} }; s.nope = {}; s.gone = {};
    for (const m of E.pool(s).slice(0, crew)) s.crew[m.id] = { wage: E.wage(s, m.id), at: Date.now() };
    const R = await L.open(F.url, { browser, w, h, save: s, tag: `park${st}_${w}` });
    const clear = async () => { for (let q = 0; q < 20 && await L.where(R) !== 'root'; q++) { await L.click(R, await L.where(R) === 'card' ? '[data-act=uncard]' : '#page .x, #page .foot [data-act=close]'); await L.wait(R, 200); } };
    await L.wait(R, 3500); await clear();
    const zones = await R.p.evaluate(() => [...document.querySelectorAll('.pan .yz')].map(z => z.className));
    ok(zones.some(z => /z-money/.test(z)), `stage ${st}: no investors in the park`);
    ok(st < 5 === !zones.some(z => /z-world/.test(z)), `stage ${st}: factory and clinics at the wrong time`);
    for (let z = 0; z < zones.length; z++) {
      const go = () => R.p.evaluate(z => { const p = document.querySelector('.pan'); p.scrollTo({ left: z * p.clientWidth, behavior: 'instant' }); }, z);
      await go(); await L.wait(R, 400); await clear(); await L.fits(R, `stage ${st} park ${z}`);
      const n = await R.p.evaluate(z => document.querySelectorAll('.pan .yz')[z].querySelectorAll('[data-act=place]').length, z);
      for (let i = 0; i < n; i++) {
        await clear(); await go();
        const name = await R.p.evaluate(([z, i]) => { const b = document.querySelectorAll('.pan .yz')[z].querySelectorAll('[data-act=place]')[i]; b?.click(); return b?.getAttribute('aria-label') || ''; }, [z, i]);
        await L.wait(R, 250); const text = await R.p.evaluate(() => document.querySelector('#page')?.innerText || '');
        ok(/In real life/.test(text), `stage ${st}: ${name || i} does not say what it is`); await L.fits(R, `stage ${st} ${name}`);
      }
      await clear(); await L.wait(R, 200);
      if (n) ok(await R.p.evaluate(z => { const p = document.querySelector('.pan'); return Math.round(p.scrollLeft / p.clientWidth) === z; }, z), `stage ${st}: the park lost its place at screen ${z}`);
    }
    for (const x of R.problems) bad.push(`stage ${st}: ${x}`); await R.close();
  }));
  await browser.close(); F.close(); bad.forEach(b => console.log('FAIL ' + b));
  console.log(`park ${w}x${h}: ${checks} checks, ${bad.length ? bad.length + ' problems' : 'no problems'}`); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
