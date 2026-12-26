// Films three moments of the real game for the start page “play” (app/start.js): app/assets/start-<name>[-dark].webp is the still, …-clip.webp the clip.
// Run it after a change to the look of the hiring game, a decision or a setback card. Needs python3 with Pillow. Usage: node tools/build-clips.js
const L = require('./play/lib.js'), { html, demo, FILES } = require('./play/looks.js'), { EVENTS } = require('../app/data.js'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const VIEW = { width: 390, height: 650 }, STEP = 125, SECONDS = 4, OUT = path.join(__dirname, '../app/assets');
(async () => {
  const srv = await L.files(), b = await L.chromium.launch(), dir = fs.mkdtempSync('/tmp/clips-');
  // Takes a picture every STEP ms and does what the script says on the way. The first picture is the still.
  const film = async (p, name, script) => { const t0 = Date.now(); for (let i = 0; i < SECONDS * 1000 / STEP; i++) { const late = t0 + i * STEP - Date.now(); if (late > 0) await p.waitForTimeout(late); await script[i]?.(); await p.screenshot({ path: `${dir}/${name}-${String(i).padStart(2, '0')}.png` }); } await p.context().close(); };
  const clips = {
    async hire(dark) { // two CVs: one is kept, one goes through the shredder
      const p = await (await b.newContext({ viewport: VIEW, hasTouch: true })).newPage(); await p.route('**/blank.html', r => r.fulfill({ contentType: 'text/html', body: html(dark ? 'pixel-dark' : 'pixel-light') })); await p.goto(srv.url + 'blank.html'); for (const f of FILES) await p.addScriptTag({ url: f + '.js' });
      await p.evaluate(d => { const o = (0, eval)('(' + d + ')')('swipe'); document.fonts.load('20px "Jersey 15"'); Games.swipe(o); }, demo.toString()); await p.click('.howto .btn'); await p.click('.count', { timeout: 500 }).catch(() => {}); await p.waitForSelector('.cv.on'); await p.waitForTimeout(700);
      const tap = s => () => p.click(`[data-s="${s}"]`); await film(p, 'hire' + dark, { 9: tap(1), 22: tap(0) });
    },
    async decide(dark) { // the picture above follows the choice
      const s = L.savedAt(2); s.cash += 4e6; const R = await L.open(srv.url, { browser: b, w: VIEW.width, h: VIEW.height, save: s, opts: { sound: false, dark: !!dark, chose: 1, tour: 1 } }); await L.wait(R, 500); for (let i = 0; i < 9 && await L.where(R) !== 'root'; i++) { await L.click(R, '[data-act=uncard]') || await L.click(R, '#page .x'); await L.wait(R, 250); }
      await L.click(R, '[data-act=decide]'); await L.wait(R, 700); const pick = n => () => R.p.evaluate(n => document.querySelectorAll('[data-act=choose]')[n].click(), n); await film(R.p, 'decide' + dark, { 5: pick(0), 14: pick(1), 23: pick(2) });
    },
    async regret(dark) { // a setback from the list of events, as the player sees it
      const e = EVENTS.find(x => x.id === 'medium.09'), s = L.savedAt(5); s.feed.unshift({ id: 9000, no: 1, at: s.clock, month: 20, h: -1, sev: e.kind, cause: 'biology', step: '5.1', kind: e.kind, key: e.id, stage: 5, seen: true }); const R = await L.open(srv.url, { browser: b, w: VIEW.width, h: VIEW.height, save: s, opts: { sound: false, dark: !!dark, chose: 1, tour: 1 } }); await L.click(R, 'nav [data-act=feed]'); await L.wait(R, 150); await L.click(R, '#page [data-act=story][data-id="9000"]'); await R.p.waitForSelector('#card:not([hidden])'); await L.wait(R, 500); await film(R.p, 'regret' + dark, {});
    }
  };
  for (const d of ['', '-dark']) await Promise.all(Object.values(clips).map(f => f(d))); await b.close(); srv.close();
  execFileSync('python3', ['-c', `
import glob,os,sys
from PIL import Image
d,out=sys.argv[1:3]
for k in ('hire','decide','regret'):
  for n in ('','-dark'):
    f=[Image.open(x).convert('RGB').resize((240,400),Image.LANCZOS) for x in sorted(glob.glob(f'{d}/{k}{n}-[0-9]*.png'))]
    f[0].save(f'{out}/start-{k}{n}.webp',quality=70,method=6)
    f[0].save(f'{out}/start-{k}{n}-clip.webp',save_all=True,append_images=f[1:],duration=${STEP},loop=0,quality=45,method=6)
    print(k+n,*(os.path.getsize(f'{out}/start-{k}{n}{x}.webp') for x in ('','-clip')))
`, dir, OUT], { stdio: 'inherit' }); fs.rmSync(dir, { recursive: true });
})().catch(e => { console.error(e); process.exit(1); });
