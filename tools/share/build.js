// Draws docs/brand/share.png, the picture that shows when somebody shares biovibe.fun. The hook is the first picture of the X carousel (8%).
// node tools/share/build.js   After a change raise the number in SHARE in server/index.js, because X and chat apps keep the old picture.
const fs = require('fs'), path = require('path'), vm = require('vm'), { createCanvas, loadImage } = require('@napi-rs/canvas'), root = path.join(__dirname, '../..');
require(path.join(root, 'server/cards.js')); // registers the fonts
const INK = '#172e47', SUN = '#ffcf47', W = 1200, H = 628, cv = createCanvas(W, H), c = cv.getContext('2d'), F = z => `400 ${z}px "Jersey 15"`;
const box = { document: { createElement: () => createCanvas(1, 1), querySelectorAll: () => [], body: { classList: { contains: () => false } } } }; box.window = box;
vm.createContext(box); vm.runInContext(fs.readFileSync(path.join(root, 'app/art.js'), 'utf8') + '\n;window.Art = Art;', box); const Art = box.Art;
const icon = (n, x, y, k) => c.drawImage(Art.grid(Art.raw[n][0].trim().split('\n').map(r => r.padEnd(16, '.')), Art.P), x, y, 16 * k, 16 * k);
const card = (x, y, w, h, f, r = 26, drop = 10) => { for (const [dy, col] of [[drop, INK], [0, f]]) { c.beginPath(); c.roundRect(x, y + dy, w, h, r); c.fillStyle = col; c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); } };
const text = (s, x, y, w, max, col, al = 'left') => { let z = max; for (c.font = F(z); c.measureText(s).width > w; c.font = F(z)) z -= 2; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(s, x, y); };
const thick = (s, x, y, z, edge) => { c.font = F(z); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = z * edge; c.strokeStyle = INK; c.strokeText(s, x, y + z * .05); c.strokeText(s, x, y); c.fillStyle = SUN; c.fillText(s, x, y); };
(async () => {
  c.imageSmoothingEnabled = false; c.fillStyle = '#bfe3e3'; c.fillRect(0, 0, W, H); c.fillStyle = '#dcf4f4'; for (let y = 0; y < H; y += 48) for (let x = 0; x < W; x += 48) c.fillRect(x, y, 8, 8);
  card(36, 28, 1128, 104, '#fffdf5'); text('Drugs that enter trials and get approved:', 600, 82, 1070, 84, INK, 'center');
  const S = { x: 36, y: 164, w: 1128, h: 292 }; card(S.x, S.y, S.w, S.h, '#34455f'); c.save(); c.beginPath(); c.roundRect(S.x + 4, S.y + 4, S.w - 8, S.h - 8, 22); c.clip();
  c.save(); c.translate(270, 300); c.globalAlpha = .1; c.fillStyle = '#fff'; for (let r = 0; r < 12; r++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(1400, -90); c.lineTo(1400, 90); c.fill(); } c.restore();
  const N = 76, im = await loadImage(path.join(root, 'app/assets/actors.webp')); c.drawImage(im, 2 * N, N, N, N, 868, S.y + S.h - 42 - 3 * N, 3 * N, 3 * N);
  c.fillStyle = INK; c.fillRect(S.x, S.y + S.h - 42, S.w, 42); text('BIO, 2011 to 2020, Phase I to approval', 600, S.y + S.h - 20, 900, 32, '#fff', 'center'); c.restore();
  thick('8%', 262, 278, 300, .13);
  // The three numbers the player runs the company by, as in the header of the game.
  [['coin', '$300K'], ['flame', 'Hype', '#ff9a2e', 5], ['bolt', 'Risk', '#f4573f', 3]].forEach(([i, t, col, on], k) => {
    const y = 184 + k * 74; card(502, y, 330, 50, '#fffdf5', 14, 5); icon(i, 516, y + 1, 3); text(t, 578, y + 27, 150, 48, INK);
    if (col) for (let b = 0; b < 7; b++) { c.fillStyle = b < on ? col : '#d3dbe3'; c.fillRect(680 + b * 20, y + 14, 14, 24); }
  });
  card(36, 490, 1128, 100, SUN); text('The biotech simulation game', 66, 543, 760, 82, INK); c.save(); c.translate(1004, 538); c.rotate(-.04); thick('BioVibe', 0, 0, 90, .2); c.restore();
  const flat = createCanvas(W, H), g = flat.getContext('2d', { alpha: false }); g.drawImage(cv, 0, 0); fs.writeFileSync(path.join(root, 'docs/brand/share.png'), await flat.encode('png')); console.log('docs/brand/share.png');
})();
