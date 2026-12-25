// Renders the pictures of the 3D styles: app/assets/3d-icons.webp, 3d-people.webp, 3d-act<n>.webp (the actors of the scenes) and 3d-<room>.webp (and -n for the night).
//   npm install --no-save three@0.188 esbuild playwright && node tools/look3d/build.js [icons] [people] [acts] [attic…]
// The order of the icons is NAMES3D in app/art.js. The tool reads it from there.
const path = require('path'), fs = require('fs'), os = require('os'), { chromium } = require('playwright'), { createCanvas, loadImage } = require('@napi-rs/canvas'), app = path.join(__dirname, '../../app');
const names = /NAMES3D = '([^']+)'/.exec(fs.readFileSync(app + '/art.js', 'utf8'))[1].split(' '), want = process.argv.slice(2), on = k => !want.length || want.includes(k);
(async () => {
  const dir = fs.mkdtempSync(os.tmpdir() + '/look3d-'); await require('esbuild').build({ entryPoints: [path.join(__dirname, 'art3d.js')], bundle: true, nodePaths: (process.env.NODE_PATH || '').split(':').filter(Boolean), format: 'iife', outfile: dir + '/a.js' }); fs.writeFileSync(dir + '/a.html', '<!doctype html><meta charset=utf-8><body><script src="a.js"></script>');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] });
  const save = async (url, name, q = 88, quiet) => { const im = await loadImage(Buffer.from(url.split(',')[1], 'base64')), c = createCanvas(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); const d = c.toBuffer('image/webp', q); fs.writeFileSync(`${app}/assets/${name}.webp`, d); if (!quiet) console.log(name, im.width + 'x' + im.height, Math.round(d.length / 1024) + ' KB'); return d.length; };
  for (const night of [0, 1]) { const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto(`file://${dir}/a.html${night ? '?n' : ''}`); await p.waitForSelector('body[data-ok]', { state: 'attached' });
    if (!night && on('icons')) await save(await p.evaluate(n => icons(n), names), '3d-icons', 90); if (!night && on('people')) await save(await p.evaluate(() => people()), '3d-people', 90);
    if (!night && on('acts')) { let sum = 0; for (let i = 0; i < 86; i++) sum += await save(await p.evaluate(i => act(i), i), `3d-act${i}`, 84, 1); console.log('3d-act0 to 85', Math.round(sum / 1024) + ' KB'); }
    for (const r of ['attic', 'pitch', 'conference', 'lab']) if (on(r)) await save(await p.evaluate(r => room(r), r), `3d-${r}${night ? '-n' : ''}`, 82); await p.close(); }
  await b.close();
})();
