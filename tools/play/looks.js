// node tools/play/looks.js [width] [height] [game…] — every small game, light and dark:
// the instruction card, the game while it is played, and the end. Pictures go to $OUT/looks. PHASE=card stops after the card.
const L = require('./lib.js'), fs = require('fs'), OUT = L.OUT + '/looks';
const [w = 390, h = 800, ...only] = process.argv.slice(2), LOOKS = (process.env.LOOKS || 'pixel-light,pixel-dark').split(',');
const FILES = ['data', 'content', 'people', 'staff', 'story1', 'story2', 'story3', 'engine', 'say', 'art', 'stage', 'gags', 'places', 'sound', 'howto', 'games', 'games2', 'games3'];
const html = look => `<!DOCTYPE html><meta charset=utf-8><link rel=stylesheet href=style.css><link rel=stylesheet href=themes.css><body class="${look.endsWith('dark') ? 'night' : ''}"><div id=app><main id=root></main><section id=page hidden></section><section id=game hidden></section></div>`;
// What a game gets from a real company, for one that does not exist
const demo = n => {
  const C = CONTENT, s = x => Array.isArray(x) ? x[0] : x, A = C.assets[0], T = A.targets || [], fill = t => String(t).replace(/\{target\}/g, 'NLRP3').replace(/\{[a-z]+\}/g, 'gout'), D = (A.diseases || A.inds || []).slice(0, 3), c = C.cases[0][3][0];
  const o = { me: 1, name: 'Zelofimab', target: 'NLRP3', illness: 'gout', icon: 'pill', skin: 1, prize: 'Up to 15% faster. Three stars win a wildcard.', noise: C.noise, need: C.needs[0], needs: C.needs.slice(0, 5), tech: 'a small molecule' };
  const three = [0, 1, 2].map(k => [0, 1, 2].map(q => [(k + q) % 3 + 1, 'Four papers, three labs, one of them in a hurry.']));
  if (n === 'torch') Object.assign(o, { names: ['NLRP3', 'GLP-1R', 'KRAS'], ratings: three, tests: C.tests });
  if (n === 'dates') Object.assign(o, { inds: ['Gout', 'Migraine', 'Eczema'].map((s, k) => ({ s, r: three[k] })), criteria: C.criteria });
  if (n === 'mark') Object.assign(o, { claims: C.claims.map(c => [c[0], fill(c[1])]), plan: 'A small molecule, aimed at NLRP3, for gout.' });
{ const V = C.investors.find(v => v.game === n) || n === 'again' && C.investors[4]; if (V) o.inv = { ...V, ask: 'What happens if it does not work?', options: ['We stop early and tell you why', 'It will work', 'We change the disease'], right: 0 }, o.prize = 'Worth +$1.1M'; }
  if (n === 'badges') Object.assign(o, { asks: C.asks.slice(0, 3), bystanders: C.bystanders, fill });
  if (n === 'swipe') o.cvs = C.duds.slice(0, 5).map((d, i) => ({ ...d, id: i % 2 ? 'x' + i : null }));
  if (n === 'legal') Object.assign(o, { name: 'Placebo & Sons', draft: C.drafts[0].map(x => Array.isArray(x) ? x.map(fill) : fill(x)), readers: C.readers, bots: C.bots, have: 'an idea and a garage' });
  if (n === 'report') Object.assign(o, { name: c.name, c: { ...c, lines: c.lines.map(x => s(x).else || s(x)), right: s(c.right), joke: s(c.joke), why: s(c.why), pitch: s(c.pitch), ask: s(c.ask), options: c.options.map(s) } });
  return o;
};
const ALL = ['torch', 'dates', 'listen', 'claims', 'pipette', 'twins', 'stamp', 'mark', 'badges', 'swipe', 'legal', 'impostor', 'plates', 'lock', 'repeat', 'balance', 'sliders', 'shells', 'runner', 'slides', 'wires', 'corridor', 'conveyor', 'cold', 'pallets', 'sort', 'door', 'words', 'memory', 'climb', 'monitor', 'tune', 'arms', 'noise', 'route', 'peek', 'defend', 'pages', 'sums', 'price', 'report', 'vcall', 'goop', 'dips', 'hodl', 'jargon', 'offers', 'sling', 'eats', 'twojobs', 'papers', 'contrary', 'bake', 'align', 'change', 'megaplan', 'bells', 'again'];
module.exports = { html, demo, ALL, FILES, LOOKS };
if (require.main === module) (async () => {
  fs.mkdirSync(OUT, { recursive: true }); const srv = await L.files(), b = await L.chromium.launch(); let bad = 0; const names = only.length ? only : ALL, jobs = LOOKS.flatMap(k => names.map(n => [k, n]));
  const one = async ([look, n]) => {
    const p = await b.newPage({ viewport: { width: +w, height: +h }, hasTouch: true }); p.on('pageerror', e => { bad++; console.log('ERR', look, n, e.message); });
    await p.route('**/blank.html', r => r.fulfill({ contentType: 'text/html', body: html(look) })); await p.goto(srv.url + 'blank.html'); for (const f of FILES) await p.addScriptTag({ url: f + '.js' });
    const shot = k => p.screenshot({ path: `${OUT}/${w}_${n}_${k}_${look}.png` });
    await p.evaluate(([n, d]) => { const o = (0, eval)('(' + d + ')')(n); window.__game = { name: n, o }; document.fonts.load('20px "Jersey 15"'); Games[n](o); }, [n, demo.toString()]).catch(e => { bad++; console.log('START', n, e.message); });
    await p.waitForTimeout(700); await shot('1card');
    if (process.env.PHASE !== 'card') { await p.click('.howto .btn', { timeout: 400 }).catch(() => {}); await p.click('.count', { timeout: 400 }).catch(() => {}); await p.waitForTimeout(['repeat', 'memory', 'shells'].includes(n) ? 1500 : ['listen', 'claims', 'runner', 'conveyor', 'arms', 'monitor', 'defend', 'plates'].includes(n) ? 5200 : 2600); await shot('2play'); }
    await p.close();
  };
  await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await one(jobs.shift()); })); await b.close(); srv.close(); console.log(bad ? bad + ' problems' : 'pictures in ' + OUT); process.exitCode = bad ? 1 : 0;
})();
