// Draws the still pictures of the start page from the game's own scenes: app/assets/start-*.webp.
// Run it after changing one of these scenes, the first founders or the messages in app/start.js. Usage: node tools/build-start.js
const L = require('./play/lib.js'), { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const srv = await L.files(), b = await chromium.launch(), p = await b.newPage(); await p.goto(srv.url); await p.waitForSelector('body[data-ready]');
  const out = await p.evaluate(async () => {
    await document.fonts.load('15px "Jersey 15"'); const o = {}, png = c => c.toDataURL('image/webp', 1).split(',')[1];
    for (const m of [...Object.values(Start.JOKES), ...Object.values(Start.MESSAGES)]) if (m.scene) o[m.scene.split(':')[0]] = png(await Stage.still(m.scene, {}));
    const calm = document.body.classList; calm.add('calm'); for (const i of [1, 5, 3]) { const d = document.createElement('div'); d.innerHTML = Stage.pawn(i, 0, 84); document.body.append(d); Stage.flush(); o['p' + i] = png(d.firstChild); d.remove(); } return o;
  });
  for (const [n, d] of Object.entries(out)) { const f = path.join(__dirname, '../app/assets', `start-${n}.webp`), v = Buffer.from(d, 'base64'); fs.writeFileSync(f, v); console.log(path.basename(f), v.length); }
  await b.close(); srv.close();
})();
