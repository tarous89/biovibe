// Contrast of everything on the screen (docs/v1/GRAPHICS.md, standard 3). lib.js runs it on every screen of the browser tests.
//   node tools/play/contrast.js [width] [height]   every small game (card and field) in light and dark, and every icon on every surface
// Text needs 4.5 to 1, big text 3 to 1, switched off controls 3 to 1. A pixel icon needs an outline of 3 to 1 against the surface it stands on.
const weak = async () => {
  const out = [], num = c => { const k = /^color\(srgb ([^)]+)\)/.exec(c); if (k) { const p = k[1].split(/[ \/]+/).map(Number); return [p[0] * 255, p[1] * 255, p[2] * 255, p[3] ?? 1]; } const m = /^rgba?\(([^)]+)\)/.exec(c); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; };
  const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; }, ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  // The colors behind an element: one for a plain surface, several for a gradient, none for a picture.
  const behind = e => { const veil = []; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n), im = n.matches('.ico') ? 'none' : s.backgroundImage, c = num(s.backgroundColor); let set = null;
    if (im !== 'none') { const stops = (im.match(/rgba?\([^)]+\)/g) || []).map(num); if (stops.length && stops.every(q => q[3] > .85)) set = stops; else if (/url\(/.test(im) || n.tagName === 'CANVAS') return null; else if (stops.length && c && c[3] > .95) set = stops.map(q => over(q, c)); }
    if (!set && c && c[3] > .95) set = [c]; else if (!set && c && c[3] > 0) veil.unshift(c); if (set) return set.map(q => veil.reduceRight((b, v) => over(v, b), q)); if (n.previousElementSibling && getComputedStyle(n).position === 'absolute' && n.parentElement?.matches('.room,.hero,.scene,.art,.photo,.pict')) return null; } return [[255, 255, 255, 1]]; };
  // Something that is still fading in counts as if it were there already.
  const moving = new Set(document.getAnimations().filter(a => a.effect?.getComputedTiming().iterations !== Infinity && a.playState !== 'finished').map(a => a.effect.target)), clear = n => moving.has(n) ? 1 : +getComputedStyle(n).opacity;
  const top = ['#card', '#game', '#page', '#root'].map(q => document.querySelector(q)).find(e => e && !e.hidden && e.getBoundingClientRect().width); if (!top) return out;
  const w = document.createTreeWalker(top, NodeFilter.SHOW_TEXT), seen = new Set(); while (w.nextNode()) {
    const t = w.currentNode.textContent.trim(), e = w.currentNode.parentElement; if (!t || seen.has(e) || !/[\p{L}\p{N}]/u.test(t)) continue; seen.add(e); const r = e.getBoundingClientRect(); if (!r.width || e.closest('script,style,.mark,.strip')) continue;
    const s = getComputedStyle(e); if (s.visibility === 'hidden' || parseFloat(s.webkitTextStrokeWidth) > 2) continue; let dim = 1; for (let n = e; n && n !== top; n = n.parentElement) dim *= clear(n); if (dim < .2) continue;
    const bg = e.dataset.on ? [e.dataset.on.split(',').map(Number)] : behind(e); if (!bg) continue; const c = num(e.namespaceURI?.includes('svg') ? s.fill : s.color); if (!c) continue; const z = parseFloat(s.fontSize), off = e.closest(':disabled,[aria-disabled=true]') || dim < 1, need = off || z >= 24 || z >= 18.5 && +s.fontWeight >= 700 ? 3 : 4.5;
    const q = Math.min(...bg.map(b => ratio(over([c[0], c[1], c[2], c[3] * (dim < 1 ? dim : 1)], b), b))); if (q < need - .05) out.push(`contrast ${q.toFixed(1)} “${t.slice(0, 28)}” .${(e.className.baseVal ?? e.className) || e.tagName} rgb(${c.slice(0, 3)}) on rgb(${bg[0].slice(0, 3).map(Math.round)})`); }
  // icons
  for (const e of top.querySelectorAll('.ico')) {
    if (!e.getBoundingClientRect().width || getComputedStyle(e).visibility === 'hidden' || e.closest(':disabled,.stars span:not(.won)')) continue; const bg = behind(e.parentElement); if (!bg) continue; const s = getComputedStyle(e);
    const lit = s.backgroundImage.replace(/"/g, '') === s.getPropertyValue('--lit').trim().replace(/"/g, ''), q = Math.min(...bg.map(b => ratio(lit ? [195, 212, 242] : [23, 46, 71], b))); if (q < 3) out.push(`icon outline ${q.toFixed(1)} on .${e.parentElement.className} rgb(${bg[0].slice(0, 3)})`); }
  // letters painted on a canvas (games.js, paint)
  if (window.Games?.low || typeof Games !== 'undefined' && Games.low) for (const [t, [f, b]] of Object.entries(Games.low)) out.push(`canvas text “${t}” ${f} on ${b}`);
  return [...new Set(out)];
};
module.exports = { weak };
if (require.main === module) (async () => {
  const L = require('./lib.js'), K = require('./looks.js'), [w = 390, h = 800, ...only] = process.argv.slice(2), srv = await L.files(), b = await L.chromium.launch(), jobs = K.LOOKS.flatMap(k => (only.length ? only : K.ALL).map(n => [k, n])), all = {}; let bad = 0;
  const say = (where, list) => list.forEach(m => { bad++; (all[m] ||= []).push(where); });
  const page = async look => { const p = await b.newPage({ viewport: { width: +w, height: +h }, hasTouch: true }); p.on('pageerror', e => say(look, ['ERROR ' + e.message])); await p.route('**/blank.html', r => r.fulfill({ contentType: 'text/html', body: K.html(look) })); await p.goto(srv.url + 'blank.html'); for (const f of K.FILES) await p.addScriptTag({ url: f + '.js' }); return p; };
  const over = () => { const o = [], t = document.querySelector('#gdo'), n = document.querySelector('#gnote'), r = document.createRange(); if (t && n) { r.selectNodeContents(t); if (r.getBoundingClientRect().right > n.getBoundingClientRect().left - 2) o.push('title runs into the score'); } const c = document.querySelector('.hcard'); if (c && c.scrollHeight > c.clientHeight + 1) o.push(`card scrolls ${c.scrollHeight - c.clientHeight}px`); if (c && c.offsetHeight > innerHeight * .66) o.push(`card covers ${Math.round(c.offsetHeight / innerHeight * 100)}%`); document.querySelectorAll('.hcard li').forEach(l => { if (l.scrollWidth > l.clientWidth + 14) o.push('row too wide ' + l.innerText.slice(0, 20)); }); return o; };
  await Promise.all([0, 1, 2, 3, 4].map(async () => { const pages = {}; while (jobs.length) { const [look, n] = jobs.shift(), p = pages[look] ||= await page(look), at = `${n} ${look}`;
    await p.evaluate(([n, d]) => { document.querySelector('[data-g=quit]')?.click(); delete Games.low; const o = (0, eval)('(' + d + ')')(n); Games[n](o); }, [n, K.demo.toString()]); await p.waitForSelector('.howto .btn, .qa .opt'); await p.waitForTimeout(330); say(at + ' card', [...await p.evaluate(weak), ...await p.evaluate(over)]);
    await p.click('.howto .btn', { timeout: 400 }).catch(() => {}); await p.click('.count', { timeout: 250 }).catch(() => {}); await p.waitForTimeout(700); say(at, [...await p.evaluate(weak), ...await p.evaluate(over)]); } }));
  await b.close(); srv.close(); for (const [m, at] of Object.entries(all)) console.log(`${m}   (${at.length}: ${at.slice(0, +process.env.MANY || 3).join(', ')})`); console.log(bad ? `${Object.keys(all).length} problems` : 'contrast is fine in every look'); process.exitCode = bad ? 1 : 0;
})();
