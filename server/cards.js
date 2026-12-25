// Draws the share pictures with the same code as the browser: app/stage.js for the scene, app/cards.js for the layout.
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas'), fs = require('fs'), path = require('path'), vm = require('vm'), app = path.join(__dirname, '../app');
GlobalFonts.registerFromPath(path.join(__dirname, 'fonts/Jersey15-Regular.ttf'), 'Jersey 15'); GlobalFonts.registerFromPath(path.join(__dirname, 'fonts/DMSans.ttf'), 'DM Sans');
let ready;
function load() {
  return ready ||= (async () => {
    const images = {}; for (const f of fs.readdirSync(path.join(app, 'assets'))) if (f.endsWith('.webp')) images['assets/' + f] = await loadImage(path.join(app, 'assets', f));
    class Picture { set src(s) { return images[s]; } } // replaced below, a canvas needs the real image object
    const document = { createElement: () => createCanvas(1, 1), querySelectorAll: () => [], body: { classList: { contains: () => false } }, hidden: true };
    const box = { SHEETS: require('../app/data.js').SHEETS, document, matchMedia: () => ({ matches: false }), requestAnimationFrame: () => 0, performance, console, setTimeout, clearTimeout, module: undefined }; box.window = box; void Picture;
    box.Image = function () { return new Proxy({}, { set: (o, k, v) => { if (k === 'src') o.im = images[v.split('?')[0]]; return true; }, get: (o, k) => k === 'im' ? o.im : k === 'decode' ? async () => {} : o.im?.[k] }); };
    const real = createCanvas(1, 1).getContext('2d').constructor.prototype; if (!real.__plain) { const draw = real.drawImage; real.drawImage = function (im, ...a) { return draw.call(this, im?.im || im, ...a); }; real.__plain = true; }
    vm.createContext(box); const src = f => fs.readFileSync(path.join(app, f), 'utf8'); vm.runInContext(['art.js', 'stage.js', 'gags.js', 'cards.js'].map(src).join('\n') + '\n;window.Cards = Cards; window.Stage = Stage;', box, { filename: 'cards' }); return box;
  })();
}
// One picture at a time, and the last ones stay in memory.
const kept = new Map(); let line = Promise.resolve();
function png(key, card, tall) {
  if (kept.has(key)) { const v = kept.get(key); kept.delete(key); kept.set(key, v); return v; }
  const job = line.then(async () => { const box = await load(), c = await box.Cards.draw(card, tall); return c.encode('png'); }); line = job.catch(() => {}); kept.set(key, job); job.catch(() => kept.delete(key)); if (kept.size > 60) kept.delete(kept.keys().next().value); return job;
}
module.exports = { png, load };
