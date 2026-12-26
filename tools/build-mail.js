// Draws the moving pictures of the emails with the game's own kit: server/mail/*.gif, 392 x 224 pixels.
// Mail programs keep a picture by its address, so a changed one needs a new number in server/remind.js (PICS).
// The first frame has to tell the joke alone, because Outlook shows nothing else. Usage: node tools/build-mail.js [name]. Needs ffmpeg.
const L = require('./play/lib.js'), { chromium } = require('playwright'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const FPS = 10, SECS = 4, out = path.join(__dirname, '../server/mail');
// Runs in the page. Every scene repeats after four seconds without a jump. p runs from 0 to 1.
const scenes = () => {
  const c = document.createElement('canvas'); c.width = 196; c.height = 112; const g = c.getContext('2d'), TAU = Math.PI * 2; let S; window.Mail = {};
  Stage.add(k => {
    const { R, B, O, L, at, T, tag, A, icon, mug, paper, ph, soft, INK, sin } = k, W = 196, H = 112, wave = (p, n = 1, s = 0) => sin((p * n + s) * TAU), blink = (p, s = 0) => (p + s) % 1 < .04 ? 1 : 0, talk = (p, a, b) => p > a && p < b && Math.floor(p * 28) % 2 ? 2 : 0;
    const wall = (a, b, f) => { R(0, 0, W, H, a); R(0, 88, W, 24, f); R(0, 86, W, 2, b); };
    const garage = () => { R(0, 0, W, H, '#f2cf94'); for (let y = 0; y < 88; y += 14) { R(0, y, W, 1, '#d9ab69'); for (let x = y * 3.7 % 50; x < W; x += 58) R(x, y, 1, 14, '#d9ab69'); } R(0, 88, W, 24, '#a9b3bd'); R(0, 88, W, 2, '#7c8894'); };
    const desk = (x, y, w) => { B(x + 6, y + 6, 6, 30, '#9a6236'); B(x + w - 12, y + 6, 6, 30, '#9a6236'); B(x, y, w, 7, '#c98a52'); R(x, y, w, 2, '#ffffff55'); };
    const sky = p => { R(0, 0, W, H, '#9ad7ff'); for (let i = 0; i < 4; i++) { const x = (i * 56 + p * 56) % 224 - 28; R(x, 12 + i % 2 * 14, 24, 6, '#fff'); R(x + 6, 8 + i % 2 * 14, 11, 5, '#fff'); } };
    return { mail(t, o, [name]) { const p = t / 4 % 1; ({
      job() { // nobody dares to open it
        garage(); const poke = p > .3 && p < .7 ? Math.max(0, wave(p, 5)) : 0, jump = p > .3 && p < .7 ? Math.max(0, wave(p, 5, -.1)) * 4 : 0;
        A(3, 33, 112, { s: .9, f: blink(p, .2), r: -.05 }); A(4, 163, 112 - jump * .5, { s: .9, f: p > .3 && p < .74 ? 2 : blink(p, .5), r: .06 }); A(19, 98, 112, { s: .3, f: blink(p, .7) });
        desk(58, 78, 80); L(60, 66 - poke * 2, 80 + poke * 4, 68 - jump, '#8a5a30', 3); at(98, 64 - jump, jump ? wave(p, 9) * .06 : 0, () => { B(-20, -13, 40, 26, '#fff8e4'); L(-20, -13, 0, 3, INK); L(20, -13, 0, 3, INK); O(0, 3, 6, INK); O(0, 3, 5, '#f4573f'); });
        tag('RESULT', 98, 34 + wave(p, 2) * 1.5, '#ffcf47', 15); T('?', 66, 38 - wave(p, 1) * 2, INK, 20); T('?', 131, 38 + wave(p, 1) * 2, INK, 20);
      },
      runway() { // the runway is not a figure of speech
        sky(p); R(0, 78, 150, 34, '#5e6b86'); R(0, 78, 150, 2, '#8c99be'); for (let i = 0; i < 6; i++) { const x = i * 32 - p * 64 % 32; if (x < 146) R(x, 94, Math.min(18, 150 - x), 3, '#fff'); } R(150, 78, 3, 34, INK); for (let y = 80; y < 112; y += 6) R(153, y, 3 + y % 4, 3, '#8a5a30');
        B(131, 60, 3, 18, '#8c99be'); tag('END', 133, 54, '#f4573f', 15, '#fff'); const y = 72 + wave(p, 6) * 1, x = 62 + wave(p) * 5;
        A(0, x + 8, y - 6, { s: .5, f: p > .45 && p < .8 ? 2 : blink(p) }); g_(() => { B(x - 34, y - 14, 68, 15, '#fff'); R(x - 34, y - 5, 68, 3, '#f4573f'); B(x - 40, y - 28, 10, 18, '#f4573f'); B(x + 34, y - 11, 7, 10, '#ffcf47'); B(x - 12, y - 4, 26, 5, '#8fd3ff'); O(x - 18, y + 5, 5, INK); O(x + 20, y + 5, 5, INK); O(x - 18, y + 5, 2, '#c4cadc'); O(x + 20, y + 5, 2, '#c4cadc'); }); { const a = wave(p, 12) * 13; R(x + 42, y - 6 - Math.abs(a), 2, Math.abs(a) * 2 + 1, INK); }
        for (let i = 0; i < 3; i++) { const q = (p * 3 + i / 3) % 1; O(x - 44 - q * 16, y + 2 - q * 6, 4 * (1 - q) + 1, '#ffffffcc'); } at(172, 30 + wave(p, 2) * 2, .1 * wave(p), () => { icon('coin', 0, 0, 28); }); T('last one', 172, 50, INK, 12);
      },
      rival() { // a building that was not there yesterday
        sky(p); R(0, 84, W, 28, '#8fd16a'); for (let i = 0; i < 24; i++) R(i * 43 % 196, 88 + i * 17 % 22, 2, 1, '#6fb84f'); R(88, 84, 20, 28, '#a9b3bd');
        { B(8, 46, 62, 40, '#ffe7ad'); const x = 39; g_(() => { for (let i = 0; i < 22; i++) R(x - 38 + i * 1.73, 46 - i, 76 - i * 3.46, 1, i > 19 ? INK : '#2f6fd6'); }); B(20, 58, 38, 28, '#4a3a52'); A(0, 39, 87, { s: .42, f: p > .5 && p < .85 ? 2 : blink(p) }); B(28, 68, 9, 7, INK); B(40, 68, 9, 7, INK); R(37, 70, 4, 3, INK); R(29, 69, 4, 3, '#8fe6ff'); R(41, 69, 4, 3, '#8fe6ff'); }
        const up = 1 - Math.max(0, wave(p, 3)) * .03; at(150, 85, 0, () => { g_(() => { B(-34, -70 * up, 68, 70 * up, '#e8dcf7'); for (let y = 0; y < 3; y++) for (let i = 0; i < 4; i++) B(-28 + i * 15, -44 * up + y * 14, 9, 8, (i + y * 3 + Math.floor(p * 4)) % 5 ? '#8fd8ff' : '#ffe58a'); }); tag('LOGO', 0, -60 * up, '#8062d6', 15, '#fff'); });
        icon('star', 97, 24 + wave(p, 2) * 2, 18, wave(p) * .2); tag('NEW', 97, 42 + wave(p, 2, .2) * 1.5, '#ffcf47', 14); for (let i = 0; i < 6; i++) { const q = (p * 2 + i / 6) % 1; R(120 + i * 12, 84 - q * 10, 3, 3, `rgba(255,255,255,${1 - q})`); }
      },
      poach() { // somebody is fishing in the lab
        wall('#d5f3ea', '#7fc9b4', '#c7d8df'); B(8, 20, 48, 3, '#f7fbff'); [['#ff9a85', 9], ['#7fe6bb', 12], ['#8fc7ff', 8], ['#ffcf47', 11]].forEach((q, i) => { B(12 + i * 11, 19 - q[1], 6, q[1], '#fff'); R(12 + i * 11, 19 - q[1] / 2, 6, q[1] / 2, q[0]); });
        const x = 142 + wave(p) * 5, y = 40 + wave(p, 2) * 3; A(17, 82, 100, { f: blink(p, .3), r: wave(p) * .035, flip: 1 }); desk(34, 92, 116); R(44, 88, 20, 2, '#fff'); for (let i = 0; i < 3; i++) { const q = (p * 2 + i / 3) % 1, z = Math.round(sin(q * Math.PI) * 4), sx = 54 + i * 34; R(sx - z, 85, z * 2 + 1, 1, '#fff'); R(sx, 85 - z, 1, z * 2 + 1, '#fff'); }
        L(196, 2, x, y - 16, INK); L(x, y - 16, x, y - 6, INK); O(x, y - 4, 3, '#8c99be'); at(x, y + 9, wave(p, 1, .1) * .12, () => { B(-17, -11, 34, 22, '#fff8e4'); L(-17, -11, 0, 2, INK); L(17, -11, 0, 2, INK); }); tag('OFFER', x, y + 31, '#ffcf47', 14); tag('So clean', 34, 52, '#fff', 13);
      },
      call() { // four minutes, three of them about himself
        wall('#dfd3ff', '#a995e6', '#c9b6f0'); const ring = p < .3 || p > .5 && p < .8 ? wave(p, 20) * .07 : 0; A(12, 152, 106, { s: 1, f: talk(p, .1, .92), flip: 1 }); tag('ME', 106 + wave(p) * 2, 22, '#fff', 15); tag('ME', 176, 14 - wave(p) * 2, '#fff', 13); tag('and me', 141, 14 + wave(p, 1, .3) * 2, '#fff', 12);
        at(50, 58, ring, () => { B(-26, -44, 52, 88, INK); R(-22, -38, 44, 74, '#8fe6ff'); T('Voicemail', 0, -28, INK, 11); T('4:00', 0, -12, INK, 21); for (let i = 0; i < 9; i++) { const h = 3 + Math.abs(wave(p, 4 + i % 3, i * .13)) * 12; R(-19 + i * 4.4, 10 - h / 2, 3, h, i < 7 ? '#f4573f' : '#2f9a4f'); } O(0, 27, 6, '#2f9a4f'); R(-1, 24, 2, 6, '#fff'); R(1, 25, 2, 4, '#fff'); });
        if (ring) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) R(50 + s * (33 + i * 6) - 1, 32 - i * 3, 3, 14 + i * 6, INK);
      },
      dry() { // everybody is out, the plant too
        garage(); B(12, 14, 40, 30, '#9fdcf7'); R(31, 14, 2, 30, INK); const walk = Math.abs(wave(p, 4)) * 3; desk(16, 76, 62); T('0', 48, 60, INK, 26); tag('$', 32, 61, '#8fe08a', 17); A(0, 92, 112, { s: .74, f: p > .5 ? 2 : blink(p) });
        [[17, 134, 0], [9, 158, .4], [18, 182, .7]].forEach(([i, x, s], k) => A(i, x, 112 - Math.abs(wave(p, 4, s)) * 3, { s: .6, f: blink(p, s), r: wave(p, 4, s) * .05 })); B(136, 92 - walk, 17, 13, '#a8713f'); icon('cup', 144, 86 - walk, 14); tag('Bye', 160, 40 + wave(p, 2) * 1.5, '#fff', 15);
      },
      idle() { // the mouse has taken over
        garage(); B(138, 12, 40, 30, '#9fdcf7'); R(157, 12, 2, 30, INK); for (const [a, b, c, d] of [[0, 0, 34, 0], [0, 0, 26, 20], [0, 0, 0, 30], [12, 0, 9, 7], [9, 7, 0, 10], [24, 0, 18, 14], [18, 14, 0, 21]]) L(a, b, c, d, '#ffffffcc');
        at(98, 0, 0, () => { B(-24, 26, 48, 56, '#5b9cf0'); R(-20, 30, 40, 3, '#8fc0ff'); }); A(19, 98, 86, { s: .78, f: talk(p, .1, .42) || blink(p, .6), r: wave(p) * .03 }); at(98, 80, 0, () => { B(-3, 0, 6, 4, '#f4573f'); B(-3, 5, 6, 8, '#f4573f'); }); desk(46, 90, 104); mug(66, 84); B(118, 81, 22, 8, '#fff8e4'); T('BOSS', 129, 85, INK, 10); tag(p < .5 ? 'Where is my cheese?' : 'Next step. Anybody?', 98, 14, '#fff', 14);
        at(172, 88, .5 + wave(p) * .08, () => { R(-1, -24, 2, 24, '#6b8f3a'); O(-6, -22, 6, '#8aa84a', 3); O(6, -16, 6, '#a59a4a', 3); }); B(164, 84, 16, 14, '#c46a3a');
      }
    })[name](); } };
    function g_(f) { f(); }
  }, {});
  window.Mail.frame = (n, t) => { g.clearRect(0, 0, 196, 112); Stage.draw(g, 'mail:' + n, t, {}); const z = document.createElement('canvas'); z.width = 392; z.height = 224; const q = z.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(c, 0, 0, 392, 224); return z.toDataURL('image/png').split(',')[1]; };
};
const NAMES = ['job', 'runway', 'rival', 'poach', 'call', 'dry', 'idle'], FIRST = { runway: .55, poach: .1, rival: .6, dry: .6, job: .45 }; // where the loop starts, so that the first frame is a good one
(async () => {
  const srv = await L.files(), b = await chromium.launch(), p = await b.newPage(); await p.goto(srv.url); await p.waitForSelector('body[data-ready]'); await p.evaluate(() => document.fonts.load('15px "Jersey 15"')); await p.waitForTimeout(500); await p.evaluate(scenes); fs.mkdirSync(out, { recursive: true });
  for (const n of NAMES.filter(n => !process.argv[2] || n === process.argv[2])) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mail-')), all = await p.evaluate(([n, k, fps, s, from]) => Array.from({ length: k }, (_, i) => Mail.frame(n, (from * s + i / fps) % s)), [n, FPS * SECS, FPS, SECS, FIRST[n] || 0]); all.forEach((d, i) => fs.writeFileSync(path.join(dir, String(i).padStart(3, '0') + '.png'), Buffer.from(d, 'base64')));
    const f = path.join(out, n + '.gif'); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, '%03d.png'), '-vf', 'split[a][b];[a]palettegen=max_colors=64:stats_mode=full:reserve_transparent=0[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', '-loop', '0', f]); fs.rmSync(dir, { recursive: true }); console.log(path.basename(f), Math.round(fs.statSync(f).size / 1024) + ' KB');
  }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
