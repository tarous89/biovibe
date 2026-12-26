// node app/scenes.js — draws every scene and picture through its whole length on a fake canvas. Catches typing errors and bad numbers.
const fs = require('fs'), vm = require('vm'), assert = require('assert'), dir = __dirname + '/', C = require('./content.js');
const g = new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'measureText' ? s => ({ width: String(s).length * 6 }) : (...a) => {
  for (const x of a) if (typeof x === 'number' && !Number.isFinite(x)) throw Error(`${k} got ${x}`);
  if (k === 'arc' && a[2] < 0 || k === 'ellipse' && (a[2] < 0 || a[3] < 0)) throw Error('negative radius');
  if (k === 'fillText' && /undefined|NaN|\[object|\{/.test(a[0])) throw Error('text “' + a[0] + '”');
  return k.startsWith('create') ? { addColorStop() {} } : undefined;
}, set: (o, k, v) => { o[k] = v; if (k === 'fillStyle' && v === undefined) throw Error('no color'); return true; } });
const box = { console, Image: function () { this.width = 228; this.height = 2204; }, document: { createElement: () => ({ getContext: () => g, toDataURL: () => '' }), body: { classList: { contains: () => false } }, querySelectorAll: () => [] }, matchMedia: () => ({}), requestAnimationFrame() {}, setTimeout, performance };
box.SHEETS = require('./data.js').SHEETS; vm.createContext(box); vm.runInContext(['art.js', 'stage.js', 'gags.js', 'places.js'].map(f => fs.readFileSync(dir + f, 'utf8')).join('\n') + '\nthis.S = Stage; this.A = Art;', box);
const { EVENTS } = require('./data.js'), E = require('./engine.js'), used = new Set(['desk']), flat = x => { if (x && typeof x === 'object') Object.values(x).forEach(flat); else if (x) used.add(x); };
for (const e of EVENTS) { flat(e.scene); flat(e.bite?.scene); } C.jobs.forEach(j => { flat(j.scene); (j.options || []).forEach(o => flat(o[4])); }); C.stories.forEach(S => Object.values(S).flat().forEach(j => { flat(j.scene); j.options.forEach(o => flat(o[4])); }));
const demo = E.found({ background: 0, city: 0, asset: 0, name: 'Test Bio', face: 0 }, 0, 'x'); demo.drug.tgt = 0; demo.drug.ind = 0;
const words = [...used].filter(n => n.includes(':')).map(n => E.fill(demo, n));
for (const n of [...used, 'dock', 'date', 'think', 'work', 'creator', 'check', 'phonecheck', 'closed', 'detective', 'chair', 'cards', 'horn', 'trophy']) assert(box.S.names.includes(n.split(':')[0]), 'missing scene ' + n);
let frames = 0; const gag = new Set([...used].filter(n => n.includes(':')).map(n => n.split(':')[0]));
for (const n of box.S.names.filter(n => !gag.has(n))) for (const o of [{ who: 0 }, { who: 4, face: 17, sum: '$375', hit: 3, job: 0, lead: 6, help: [18], place: 'in', label: 'NLRP3', tech: 3, city: 2, school: 1, step: 2, icons: ['pill'] }, { who: 2, face: 11, hit: 8, job: 4, lead: 2, help: [], place: 'far', label: 'x', tech: 6, city: 5, school: 4, step: 4 }, { who: 5, place: 'hidden', job: 2, lead: 0, help: [], tech: 0, city: 0, school: 0, step: 0, label: 'A' }])
  if (!(Object.keys(o).length === 1 && ['dock', 'date', 'work', 'creator'].includes(n))) for (let t = 0; t < 12; t += .07) { try { box.S.draw(g, n, t, o); frames++; } catch (e) { console.log('FAIL', n, t.toFixed(2), JSON.stringify(o), e.message); process.exitCode = 1; break; } }
for (const n of words) for (let t = 0; t < 8; t += .11) { try { box.S.draw(g, n, t, { who: 3 }); frames++; } catch (e) { console.log('FAIL', n, t.toFixed(2), e.message); process.exitCode = 1; break; } }
for (const n of box.S.pics.filter(n => n !== 'mini')) for (let t = 0; t < 6; t += .1) { try { box.S.pic1(g, n, t); frames++; } catch (e) { console.log('FAIL picture', n, t, e.message); process.exitCode = 1; break; } }
for (const n of box.S.views) for (const o of [{}, { k: .1 }]) for (let t = 0; t < 6; t += .1) { try { box.S.view1(g, n, t, 176, 104, o); frames++; } catch (e) { console.log('FAIL view', n, t, e.message); process.exitCode = 1; break; } }
const R_ = require('./content.js').rooms || (require('./staff.js'), C.rooms); for (const n of ['office', 'house', 'campus', 'wall_open', ...R_.map(r => 'wall_' + r.id)]) assert(box.S.views.includes(n), 'missing picture ' + n);
// The graphics standards (docs/v1/GRAPHICS.md): every small game has its instruction card.
const HOW = require('./howto.js'), shell = ['games.js', 'games2.js', 'games3.js'].map(f => fs.readFileSync(dir + f, 'utf8')).join(''), keys = [...shell.matchAll(/open\(\{ \.\.\.o, key: '(\w+)'/g)].map(m => m[1]); assert(keys.length === 58);
for (const k of [...keys, 'legal2']) { const h = HOW[k]; assert(h, 'no instruction card for ' + k); assert(h.do.length <= 24, 'too long for the top of the screen: ' + h.do); if (k === 'again') continue; /* only a question */ assert(h.rows.length > 1 && h.rows.length < 4, 'two or three lines: ' + k); for (const r of h.rows) assert(r[2].length <= 90 && r[2].split(' ').length <= 18, 'too long: ' + r[2]); assert((h.win || '').length <= 34, 'too long: ' + h.win); }
if (!process.exitCode) console.log(`${box.S.names.length} scenes and ${box.S.pics.length} pictures drawn, ${frames} frames for ${used.size} pictures in the game, no errors.`);
