// node app/scenes.js — draws every scene and picture through its whole length on a fake canvas. Catches typing errors and bad numbers.
const fs = require('fs'), vm = require('vm'), assert = require('assert'), dir = __dirname + '/', C = require('./content.js');
const g = new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'measureText' ? s => ({ width: String(s).length * 6 }) : (...a) => {
  for (const x of a) if (typeof x === 'number' && !Number.isFinite(x)) throw Error(`${k} got ${x}`);
  if (k === 'arc' && a[2] < 0 || k === 'ellipse' && (a[2] < 0 || a[3] < 0)) throw Error('negative radius');
  if (k === 'fillText' && /undefined|NaN|\[object|\{/.test(a[0])) throw Error('text “' + a[0] + '”');
  return k.startsWith('create') ? { addColorStop() {} } : undefined;
}, set: (o, k, v) => { o[k] = v; if (k === 'fillStyle' && v === undefined) throw Error('no color'); return true; } });
const box = { console, Image: function () { this.width = 228; this.height = 2204; }, document: { createElement: () => ({ getContext: () => g, toDataURL: () => '' }), body: { classList: { contains: () => false } }, querySelectorAll: () => [] }, matchMedia: () => ({}), requestAnimationFrame() {}, setTimeout, performance };
vm.createContext(box); vm.runInContext(['art.js', 'stage.js'].map(f => fs.readFileSync(dir + f, 'utf8')).join('\n') + '\nthis.S = Stage; this.A = Art;', box);
const used = [C.opening.scene, ...C.everyday.map(x => x.scene), ...Object.values(C.mishaps).map(x => x.scene), ...Object.values(C.badges).map(x => x[3]), ...C.jobs.flatMap(j => [j.scene, ...j.options.map(o => o[5])])].filter(Boolean);
for (const n of [...used, 'dock', 'date', 'think', 'work', 'creator', 'check', 'phonecheck', 'closed', 'detective', 'chair', 'cards', 'horn', 'trophy']) assert(box.S.names.includes(n), 'missing scene ' + n);
let frames = 0;
for (const n of box.S.names) for (const o of [{ who: 0 }, { who: 4, face: 17, sum: '$375', hit: 3, job: 0, lead: 6, help: [18], place: 'in', label: 'NLRP3', tech: 3, city: 2, school: 1, step: 2, icons: ['pill'] }, { who: 2, face: 11, hit: 8, job: 4, lead: 2, help: [], place: 'far', label: 'x', tech: 6, city: 5, school: 4, step: 4 }, { who: 5, place: 'hidden', job: 2, lead: 0, help: [], tech: 0, city: 0, school: 0, step: 0, label: 'A' }])
  if (!(Object.keys(o).length === 1 && ['dock', 'date', 'work', 'creator'].includes(n))) for (let t = 0; t < 12; t += .07) { try { box.S.draw(g, n, t, o); frames++; } catch (e) { console.log('FAIL', n, t.toFixed(2), JSON.stringify(o), e.message); process.exitCode = 1; break; } }
for (const n of box.S.pics.filter(n => n !== 'mini')) for (let t = 0; t < 6; t += .1) { try { box.S.pic1(g, n, t); frames++; } catch (e) { console.log('FAIL picture', n, t, e.message); process.exitCode = 1; break; } }
if (!process.exitCode) console.log(`${box.S.names.length} scenes and ${box.S.pics.length} pictures drawn, ${frames} frames, no errors.`);
