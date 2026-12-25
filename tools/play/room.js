// The living room of the 3D styles, drawn for real (software drawing, slow): node tools/play/room.js
// Taps, dragging, changing the style in the middle of a game, and that the company stays exactly as it was.
const L = require('./lib.js'), { E } = L; let bad = 0, n = 0; const ok = (v, t) => { n++; if (!v) { bad++; console.log('FAIL', t); } };
(async () => {
  const srv = await L.files(), browser = await L.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const s = L.wanted('careful', s => s.st[4] && s.st[5] && [4, 5].every(n => !s.st[n].done && !s.st[n].ready) && !Object.keys(s.jobs).length && !s.end && !s.limbo, true); s.cash += 5e7; if (!s.crew.enzo) E.run(s, Date.now(), 'hire', { who: 'enzo' }); for (const [n, who] of [[4, 'you'], [5, 'enzo']]) E.run(s, Date.now(), 'book', { n, choice: E.options(s, n, s.st[n].i)[0][0], who, help: [] });
  for (const [style, w, h] of [['above', 390, 800], ['eyes', 320, 568]]) {
    const R = await L.open(srv.url + `?style=${style}&room=force`, { browser, w, h, save: s, tag: 'rt' }), p = R.p, live = () => p.evaluate(() => !!document.querySelector('.scene.live3d canvas.room3d')), clear = async () => { for (let i = 0; i < 12 && await L.where(R) !== 'root'; i++) { await L.click(R, '[data-act=uncard]') || await L.click(R, '#page .x'); await L.wait(R, 200); } };
    const core = async () => { return JSON.stringify(await L.state(R)); };
    try {
      await L.wait(R, 500); await clear(); await p.waitForFunction(() => document.querySelector('.scene.live3d'), null, { timeout: 30000 }); await L.wait(R, 2500); ok(await live(), style + ': the room is drawn'); const before = await core();
      const pos = await p.evaluate(() => [...document.querySelectorAll('.scene .mover[data-id]')].map(b => { const r = b.getBoundingClientRect(), s = document.querySelector('.scene').getBoundingClientRect(); return { id: b.dataset.id, in: r.left >= s.left - 40 && r.right <= s.right + 40 && r.bottom <= s.bottom + 30 && r.top >= s.top - 30, pawn: getComputedStyle(b.querySelector('.pawn')).opacity }; }));
      ok(pos.length === 2 && pos.every(m => m.in && m.pawn === '0'), style + ': each button sits on its figure ' + JSON.stringify(pos));
      await p.click('.scene .mover[data-id=enzo] .tag'); await L.wait(R, 300); ok(await L.where(R) === 'person', style + ': a tap on somebody opens them'); await clear();
      const b = await p.locator('.scene').boundingBox(); await p.mouse.click(b.x + b.width * .5, b.y + b.height * .62); await L.wait(R, 300); const wh = await L.where(R); ok(wh === 'garage' || wh === 'person', style + ': a tap on the room opens the garage (' + wh + ')'); await clear();
      await p.mouse.move(b.x + b.width * .3, b.y + b.height * .6); await p.mouse.down(); await p.mouse.move(b.x + b.width * .7, b.y + b.height * .6, { steps: 6 }); const turned = await p.evaluate(() => 1); await p.mouse.up(); await L.wait(R, 300); ok(await L.where(R) === 'root', style + ': dragging looks around and opens nothing');
      // change the style in the middle of the game, and back
      await L.click(R, 'header [data-act=settings]'); await L.wait(R, 200); await p.click('[data-act=look][data-k=pixel]'); await L.wait(R, 200); await clear(); await L.wait(R, 400); ok(!(await live()) && await p.evaluate(() => !document.querySelector('.scene canvas.room3d') && getComputedStyle(document.querySelector('.scene .mover .pawn')).opacity === '1'), style + ': Pixel has its own garage back');
      await L.click(R, 'header [data-act=settings]'); await L.wait(R, 200); await p.click(`[data-act=look][data-k=${style === 'above' ? 'eyes' : 'above'}]`); await p.click('[data-act=theme][data-k=dark]'); await L.wait(R, 200); await clear(); await L.wait(R, 1500); ok(await live() && (await p.evaluate(() => Room3D.state())).night === true, style + ': the other 3D style, at night, is drawn at once');
      { const a = JSON.parse(before), b2 = JSON.parse(await core()); E.tick(a, b2.clock); // pay runs by the hour, so the company of before is first brought to the same moment by the rules alone
        const near = v => JSON.stringify(v, (k, x) => typeof x === 'number' && !Number.isInteger(x) ? Math.round(x) : x), d = Object.keys({ ...a, ...b2 }).filter(k => k !== 'fade' && near(a[k]) !== near(b2[k])); ok(!d.length, style + ': the company is exactly what the rules alone make of it, but for ' + d.map(k => k + ' ' + near(a[k]).slice(0, 200) + ' > ' + near(b2[k]).slice(0, 200)).join('; ')); } ok(!R.problems.length, style + ': no errors ' + R.problems.slice(0, 3).join(' | '));
      await L.shot(R, 'room_' + style, true);
    } catch (e) { bad++; console.log('ERR', style, e.message.slice(0, 300), R.problems.slice(0, 3)); } await R.close();
  }
  console.log(bad ? `${bad} of ${n} failed` : `living room: ${n} checks passed`); await browser.close(); process.exit(bad ? 1 : 0);
})();
