// The shell of all small games and the first twelve. Each game shows its field, an instruction card over the lower half that
// waits for the player (texts in howto.js), counts down and starts.
// They resolve with a result, or null if the player leaves.
const Games = (() => {
  const $ = q => document.querySelector(q), esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mix = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]), pick = a => a[Math.floor(Math.random() * a.length)], clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const el = (cls, html = '', tag = 'div') => { const d = document.createElement(tag); d.className = cls; d.innerHTML = html; return d; };
  let box, quit, frame, beep = () => {}, run = 0, begun = false, held = null, won = null, asked = () => {}, told = () => {};
  const starRow = n => `<div class="stars" aria-label="${n} of 3 stars">${[0, 1, 2].map(i => `<span class="${i < n ? 'won' : ''}" style="--i:${i}">${Art.icon('star', 54)}</span>`).join('')}</div>`;

  /* shell: field, countdown, play, end */
  function open(o, start) {
    box = $('#game'); const me = ++run, t0 = Date.now(); let t1 = 0; cancelAnimationFrame(frame); begun = false; held = won = null; told('game_shown', { game: o.key });
    return new Promise(done => {
      const finish = r => { if (me !== run) return; run++; told('game_closed', { game: o.key, end: r ? 'done' : begun ? 'left' : 'card', ms: Date.now() - (t1 || t0), stars: r?.stars }); games.bot = null; cancelAnimationFrame(frame); box.hidden = true; box.innerHTML = ''; $('#root').inert = false; $('#page').inert = false; done(r); };
      // Leaving. Before Start nothing is lost, and on the last page the result counts. In between the game waits while the player is asked.
      const stay = () => { held.remove(); held = null; $('#play').inert = false; box.classList.remove('held'); };
      quit = () => {
        if (won) return finish(won); if (!begun) return finish(null); if (held) { asked(o.key, 1); return stay(); }
        held = el('howto', `<div class="hcard ask" role="dialog" aria-modal="true" aria-labelledby="askh"><h2 id="askh">Leave this game?</h2><p>It is waiting for you. If you leave, you start again from the beginning.</p><button class="btn go" data-g="stay">Keep playing</button><button class="btn" data-g="leave">Leave</button></div>`);
        $('#play').inert = true; box.classList.add('held'); box.append(held); held.querySelector('.btn').focus({ preventScroll: true });
      };
      box.hidden = false; $('#root').inert = true; $('#page').inert = true;
      const H = HOWTO[o.key];
      box.innerHTML = `<div class="gtop"><button class="x" data-g="quit" aria-label="Leave game">×</button><span class="gt"><b id="gdo">${H.do}</b><small>${o.title}</small></span><span class="gnote" id="gnote"></span></div><div class="gtime ${o.limit ? '' : 'free'}"><i id="gtime"></i></div><div class="play" id="play"></div>`;
      const play = $('#play');
      const api = {
        play, bot: f => { games.bot = f; }, note: t => { const n = $('#gnote'); if (n) n.innerHTML = t; }, alive: () => me === run, finish,
        // The instruction card covers the lower half until the player presses Start. The field stays in view above it.
        card(H, limit, go = 'Start') {
          const c = el('howto', `<div class="hcard" role="dialog" aria-modal="true" aria-labelledby="howh"><h2 id="howh">${H.do}</h2><ul>${H.rows.map(([k, pic, text]) => `<li class="${k}"><span class="hp">${{ y: '', n: '', i: '' }[k] ?? `<i class="g-${k}">${Art.icon('hand', 34)}</i>`}${pic ? pic() : ''}</span><span>${text}</span></li>`).join('')}</ul><p class="hmeta">${limit ? `<b>${limit} seconds</b>` : limit === 0 ? '<b>No time limit</b>' : ''}${H.win ? `<span>${Art.icon('star', 20)}${Art.icon('star', 20)}${Art.icon('star', 20)} ${H.win}</span>` : ''}</p>${o.prize && H === HOWTO[o.key] ? `<p class="hprize">${o.prize}</p>` : ''}<button class="btn go" data-g="start">${go}</button></div>`); box.append(c); play.inert = true; $('#gdo').textContent = H.do; c.querySelector('.btn').focus({ preventScroll: true });
          return new Promise(ok => { c.querySelector('.btn').onclick = () => { c.remove(); play.inert = false; begun = true; if (!t1) { t1 = Date.now(); told('game_started', { game: o.key, ms: t1 - t0 }); } ok(); }; });
        },
        // The card, then a quick 3, 2, 1 over the open field when there is a clock. A tap skips the count.
        async ready() {
          await api.card(H, o.limit || 0); if (!o.limit) return beep(660, 990); play.inert = true;
          const r = el('count', '<strong id="cnt">3</strong>', 'button'); r.setAttribute('aria-label', 'Start now'); box.append(r);
          return new Promise(ok => {
            const all = [], go = () => { all.forEach(clearTimeout); if (me !== run) return; r.remove(); play.inert = false; beep(660, 990); ok(); };
            beep(330); [[600, 2], [1200, 1]].forEach(([ms, n]) => all.push(setTimeout(() => { if (me !== run) return; const c = $('#cnt'); c.textContent = n; c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; beep(330); }, ms))); all.push(setTimeout(go, 1800)); r.onclick = go; r.focus({ preventScroll: true });
          });
        },
        // Calls step(dt, elapsed, share) each frame until the time is up or it returns true.
        clock(secs, step) {
          return new Promise(ok => {
            let last = performance.now(), t = 0; const bar = $('#gtime');
            const f = n => { if (me !== run) return; const dt = Math.min(0.05, (n - last) / 1000); last = n; if (held) { frame = requestAnimationFrame(f); return; } t += dt; if (bar) bar.style.width = clamp(100 - t / secs * 100, 0, 100) + '%'; if (step(dt, t, t / secs) === true || t >= secs) { ok(t); return; } frame = requestAnimationFrame(f); };
            frame = requestAnimationFrame(f);
          });
        },
        wait: ms => new Promise(ok => { const f = () => { if (me !== run) return; held ? setTimeout(f, 100) : ok(); }; setTimeout(f, ms); }),
        tap: sel => new Promise(ok => { const h = e => { const b = e.target.closest(sel); if (b && !b.disabled) { play.removeEventListener('click', h); ok(b); } }; play.addEventListener('click', h); }),
        async flash(text) { const f = el('count flash', `<h2>${text}</h2>`); box.append(f); await api.wait(1150); f.remove(); },
        async end(r, line, more = '') {
          cancelAnimationFrame(frame); games.bot = null; won = r; r.stars === 3 ? beep(523, 659, 784, 1046) : beep(440, 554);
          play.innerHTML = `<div class="gend">${Stage.face(o.me || 0, 108, 'live')}${r.stars === undefined ? '' : starRow(r.stars)}<h2>${line[0]}</h2><p>${line[1]}</p>${more}<div class="vote"><span>Was that fun?</span><button data-g="fun" data-v="1" aria-pressed="false">Yes</button><button data-g="fun" data-v="0" aria-pressed="false">No</button></div><button class="btn go" data-g="ok">Continue</button></div>`;
          await api.tap('[data-g=ok]'); finish(r);
        }
      };
      box.onclick = e => { const g = e.target.closest('[data-g]')?.dataset.g; if (g === 'fun') { const b = e.target.closest('[data-g]'); box.querySelectorAll('[data-g=fun]').forEach(x => x.setAttribute('aria-pressed', x === b)); beep(520); told('game_vote', { game: o.key, fun: +b.dataset.v }); } else if (g === 'quit' || g === 'stay') quit(); else if (g === 'leave') { asked(o.key, 0); finish(null); } };
      // a canvas cannot wait for its letters, so the game does (and for its 3D things, 0.6 seconds at most)
      Promise.race([document.fonts.load('20px "Jersey 15"').catch(() => {}), new Promise(ok => setTimeout(ok, 600))]).then(() => { if (me === run) start(api); });
    });
  }
  // The room behind a game. A veil keeps the things in front of it readable: pale by day, dark at night.
  const night = () => document.body.classList.contains('night'), room = (n, day, dark) => { const v = night() ? dark : day; return `${v ? `linear-gradient(${v},${v}),` : ''}url(${Stage.room(n)})`; };
  const pt = (e, node) => { const r = node.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

  // A canvas that fills the field, with tools that follow the look. Pixel: hard edges, pixel letters. 3D: round, shaded blocks and 3D things.
  // At night sh() darkens the surroundings. Things to tap or to avoid keep their colors. text() takes dark or light letters, whichever reads better where it stands.
  const INK = '#172e47', PALE = '#eaf2ff', RGB = h => { h = h.slice(1); if (h.length < 5) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
  const lum = h => { const [r, g, b] = RGB(h).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; }, ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const dusk = { '#ffffff': '#3f5480', '#fff': '#3f5480', '#fff6de': '#1b2941' }, sh = h => { if (!night()) return h; if (dusk[h]) return dusk[h]; const [r, g, b] = RGB(h).map(v => v / 255), hi = Math.max(r, g, b), lo = Math.min(r, g, b), l = (hi + lo) / 2, d = hi - lo, a = d ? Math.min(.7, d / (1 - Math.abs(2 * l - 1))) * .5 : 0, H = !d ? 215 : 60 * (hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4), L = clamp(l * .5 - .16, .13, .36), k = n => { const q = (n + H / 30) % 12; return Math.round(255 * (L - a * Math.min(L, 1 - L) * Math.max(-1, Math.min(q - 3, 9 - q, 1)))).toString(16).padStart(2, '0'); }; return dusk[h] = '#' + k(0) + k(8) + k(4); };
  const paint = a => { const c = el('field', '', 'canvas'); a.play.append(c); const W = c.clientWidth, H = c.clientHeight, d = Math.min(2, devicePixelRatio || 1), g = c.getContext('2d'); c.width = W * d; c.height = H * d; g.scale(d, d); g.imageSmoothingEnabled = false; c.style.touchAction = 'none'; c.tabIndex = 0;
    let on = []; const lay = (x, y, w, h, f) => { on.push({ m: g.getTransform().inverse(), x, y, w, h, f: f.slice(0, 7) }); };
    const font = z => `400 ${z}px "Jersey 15",monospace`;
    const box = (x, y, w, h, f) => { lay(x, y, w, h, f); g.fillStyle = INK; g.fillRect(x - 2.5, y - 2.5, w + 5, h + 5); g.fillStyle = f; g.fillRect(x, y, w, h); };
    const under = (x, y) => { const p = g.getTransform().transformPoint({ x, y }); for (let i = on.length; i--;) { const o = on[i], q = o.m.transformPoint(p); if (q.x >= o.x && q.x <= o.x + o.w && q.y >= o.y && q.y <= o.y + o.h) return o.f; } return '#ffffff'; };
    const text = (s, x, y, z = 20, f = INK, al = 'center', max = 0) => { g.font = font(z); if (max) while (z > 10 && g.measureText(s).width > max) g.font = font(--z); const b = under(x, y); if (ratio(f, b) < 4.5) f = ratio(INK, b) > ratio(PALE, b) ? INK : PALE; if (ratio(f, b) < 4.5) (games.low ||= {})[s] = [f, b]; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = f; g.fillText(s, x, y); };
    const pics = {}, pic = (n, x, y, z, r = 0) => { const p = pics[n] ||= Art.strip([Art.grid(Art.raw[n][0].trim().split('\n').map(q => q.padEnd(16, '.')), Art.P)], 'g2' + n).canvas; g.save(); g.translate(x, y); g.rotate(r); g.drawImage(p, -z / 2, -z / 2, z, z); g.restore(); };
    const face = (i, x, y, z, f = 0, flip) => { g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); Stage.head(g, i, f, -z / 2, -z / 2, z); g.restore(); }, ball = (x, y, r, f) => { lay(x - r, y - r, r * 2, r * 2, f); g.fillStyle = INK; g.beginPath(); g.arc(x, y, r + 2.5, 0, 7); g.fill(); g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    // the ground of the whole field: f is its color by day
    const fill = f => { f = sh(f); on = []; lay(0, 0, W, H, f); g.fillStyle = f; g.fillRect(0, 0, W, H); }; return { c, g, W, H, box, text, pic, face, ball, fill, lay, sh, font, line: () => night() ? PALE : INK }; };

  const pips = n => `<span class="pips p${n}" aria-label="${n} of 3">${'<i></i>'.repeat(n)}${'<i class="off"></i>'.repeat(3 - n)}</span>`;
  // Scores of up to three options side by side. get(k, q) gives a score or nothing if the player never found it.
  const board = (heads, rows, get, tag = 'div', more = () => '') => `<div class="dates"><div class="dhead"></div>${heads.map((h, k) => `<div class="dhead" data-c="${k}"><b>${esc(h)}</b></div>`).join('')}${rows.map((c, q) => `<div class="crit">${c}</div>${heads.map((h, k) => { const s = get(k, q); return `<${tag} class="tile ${s ? `flip v${s}` : ''}" data-c="${k}" data-q="${q}" ${more(k, q)}>${s ? pips(s) : '?'}</${tag}>`; }).join('')}`).join('')}</div>`;

  /* 1. Flashlight: find the test results before the bulb dies */
  const torch = o => open({ ...o, key: 'torch', title: 'Lights out', limit: 30 }, async a => {
    const N = 9, field = el('room'), dark = el('dark'), list = el('results'), seen = [[], [], []]; field.style.backgroundImage = room('attic'); a.play.append(field, list); a.play.classList.add('col');
    const show = () => { list.innerHTML = board(o.names, o.tests, (k, q) => seen[k].includes(q) && o.ratings[k][q][0]) + `<p class="say" id="said">${o.names.length} targets, three questions each. Nine folders.</p>`; }; show();
    const W = field.clientWidth, H = field.clientHeight, spots = [], gap = Math.min(78, Math.sqrt(W * H / N) * .8);
    for (const [k, q] of mix([0, 1, 2].flatMap(k => [0, 1, 2].map(q => [k, q])))) { let x, y, n = 0; do { x = 28 + Math.random() * (W - 56); y = 30 + Math.random() * (H - 60); } while (spots.some(s => Math.hypot(s.x - x, s.y - y) < gap * (1 - n / 500)) && n++ < 400); const b = el('hid', Art.icon('folder', 44), 'button'); b.style.cssText = `left:${x}px;top:${y}px`; b.setAttribute('aria-label', 'Something in the dark'); spots.push({ x, y, b, k, q }); field.append(b); }
    field.append(dark); let p = [W / 2, H / 2], n = 0;
    const find = s => { if (s.got) return; s.got = 1; n++; s.b.classList.add('got'); beep(440 + n * 60); seen[s.k].push(s.q); show(); $('#said').innerHTML = `<b>${esc(o.names[s.k])}</b>: ${esc(o.ratings[s.k][s.q][1])}`; a.note(`${n} of ${N}`); };
    spots.forEach(s => s.b.onclick = () => find(s)); field.onpointermove = field.onpointerdown = e => { p = pt(e, field); }; field.style.touchAction = 'none'; a.note(`0 of ${N}`);
    const light = (dt, t = 0) => { const z = 78 - t * .7, weak = t > 25 && Math.sin(t * 30) > .4; dark.style.background = weak ? '#0b1230ee' : `radial-gradient(circle ${z}px at ${p[0]}px ${p[1]}px,transparent 0 45%,#0b1230ee 100%)`; spots.forEach(s => { const d = Math.hypot(s.x - p[0], s.y - p[1]); s.b.style.opacity = s.got ? 1 : weak ? 0 : clamp(1.25 - d / 66, 0, 1); if (!s.got && dt && d < 36) { s.t = (s.t || 0) + dt; if (s.t > .2) find(s); } }); };
    light(0); await a.ready(); await a.clock(30, (dt, t) => { light(dt, t); return n === N; });
    if (n < N) dark.style.background = '#0b1230f2'; beep(n === N ? 'yes' : 'no'); await a.flash(n === N ? 'You read all of it' : `The bulb died. You found ${n} of ${N}`);
    a.finish({ stars: n >= 8 ? 3 : n >= 5 ? 2 : n ? 1 : 0, seen });
  });

  /* 2. Speed dating with diseases: reveal 7 of 12 tiles */
  const dates = o => open({ ...o, key: 'dates', title: 'Disease dating' }, async a => {
    let left = 7; const seen = [[], [], []], order = mix([0, 1, 2]);
    a.play.classList.add('col');
    a.play.innerHTML = `<div class="datewrap">${Stage.scene('date', { who: o.me, label: '3 profiles' })}</div>${board(order.map(k => o.inds[k].s), o.criteria, () => 0, 'button', (k, q) => `aria-label="Ask ${esc(o.inds[order[k]].s)}: ${o.criteria[q]}"`)}<p class="say" id="said">“Hi. I heard you have ${o.tech}. Go on, ask.”</p><button class="btn go" id="enough" disabled>I have seen enough</button>`;
    a.note(`${left} left`);
    a.play.addEventListener('click', e => {
      const b = e.target.closest('.tile'); if (!b) return; const k = order[+b.dataset.c], q = +b.dataset.q, d = o.inds[k], r = d.r[q];
      if (!seen[k].includes(q)) { if (!left) return; left--; seen[k].push(q); b.innerHTML = pips(r[0]); b.classList.add('flip', 'v' + r[0]); beep(300 + r[0] * 150); a.note(`${left} left`); }
      Stage.set(a.play.querySelector('.scenec'), 'date', { who: o.me, label: d.s }); $('#said').innerHTML = `<b>${esc(d.s)}</b>: ${esc(r[1])}`; if (left <= 4) $('#enough').disabled = false; if (!left) a.play.querySelectorAll('.tile:not(.flip)').forEach(x => x.classList.add('shut'));
    });
    await a.ready(); await a.tap('#enough'); const bio = seen.filter(s => s.includes(0)).length; beep(bio === 3 ? 'yes' : 'no'); await a.flash(bio === 3 ? `You asked all three: “${esc(o.criteria[0])}”` : `${3 - bio} never got the key question: “${esc(o.criteria[0])}”`);
    a.finish({ stars: bio === 3 ? 3 : bio === 2 ? 2 : 1, seen });
  });

  /* 3. Listen: tap what a drug could fix */
  const listen = o => open({ ...o, key: 'listen', title: 'The waiting room', limit: 18 }, async a => {
    const field = el('room full'); field.style.backgroundImage = room('conference', '#fff6dea8', '#0d1730b8'); a.play.append(field);
    const needs = [o.needs[0], ...mix(o.needs.slice(1)).slice(0, 3)], all = mix([...needs.map(t => [1, t]), ...mix(o.noise).slice(0, 4).map(t => [0, t])]), W = field.clientWidth, H = field.clientHeight, live = []; let next = 0, at = 0, hit = 0, bad = 0;
    const bub = q => { const b = el('talk', esc(q[1]), 'button'); b.dataset.ok = q[0]; const w = Math.min(230, W - 40); b.style.width = w + 'px'; b.style.left = (at % 2 ? 14 : W - w - 14) + 'px'; field.append(b); const o2 = { b, y: H, q }; live.push(o2);
      b.onclick = () => { if (o2.done) return; o2.done = 1; if (q[0]) { hit++; beep('yes'); b.classList.add('yes'); } else { bad++; beep('no'); b.classList.add('no'); } a.note(`${hit} heard`); setTimeout(() => b.remove(), 420); }; };
    a.note('0 heard'); const speed = H / 5.6; await a.ready();
    await a.clock(all.length * 1.6 + 5, (dt, t) => { if (t > next && at < all.length) { bub(all[at++]); next += 1.6; } live.forEach(x => { if (!x.done) { x.y -= speed * dt; x.b.style.transform = `translateY(${x.y}px)`; } }); return at === all.length && live.every(x => x.done || x.y < -90); });
    const n = needs.length; a.end({ stars: hit >= n - 1 && bad < 1 ? 3 : hit >= n - 2 && bad < 3 ? 2 : hit ? 1 : 0 }, hit >= n - 1 && !bad ? ['You listened', 'It is rarer than a kinase.'] : [hit >= n - 2 ? 'You heard most of it' : 'It was loud in there', `${hit} of ${n} real needs${bad ? `, plus ${bad} about ${pick(['parking', 'celery', 'sandwiches'])}` : ''}.`], `<div class="quote">“${esc(o.need)}”</div>`);
  });

  /* 4. Freedom to operate: steer between patent claims */
  const claims = o => open({ ...o, key: 'claims', title: 'Freedom to operate', limit: 16 }, async a => {
    const { c, g, W, H, box, text, pic, fill, sh } = paint(a); let x = W / 2, tx = x, hits = 0, safe = 0, gone = 0, n = 0, bars = [], made = -1;
    c.onpointermove = c.onpointerdown = e => { tx = pt(e, c)[0]; }; c.onkeydown = e => { if (e.key === 'ArrowLeft') tx = x - 60; if (e.key === 'ArrowRight') tx = x + 60; };
    const py = H - 92; a.note('0 touched'); const net = v => { fill('#e8f6f4'); g.fillStyle = sh('#c5e4e2'); for (let y = v % 28; y < H; y += 28) g.fillRect(0, y, W, 1); for (let q = 14; q < W; q += 28) g.fillRect(q, 0, 1, H); }; net(0); for (const [y, l] of [[60, .3], [190, .52]]) { box(-4, y, W * l, 30, '#f4573f'); box(W * l + 130, y, W, 30, '#f4573f'); } pic('pill', x, py, 52); await a.ready(); c.focus();
    await a.clock(16, (dt, t, s) => {
      const v = H * (.30 + s * .16); if (t > made + 1.45 - s * .3 && t < 13) { made = t; const w = clamp(W * .36 - s * 26, 96, 170); bars.push({ y: -34, gx: 10 + Math.random() * (W - w - 20), w, n: ++n * 3 + Math.floor(Math.random() * 3) }); }
      x += clamp(tx - x, -W * 1.7 * dt, W * 1.7 * dt); x = clamp(x, 22, W - 22); safe -= dt;
      net(t * v);
      for (const b of bars) { b.y += v * dt; const part = (l, w) => { if (w < 2) return; const f = b.hit ? '#ffb3a3' : '#cf3a22'; l ? box(l, b.y, w + 20, 30, f) : box(-20, b.y, w + 20, 30, f); if (w > 78) text(`Claim ${b.n}`, l ? l + 12 : w - 12, b.y + 16, 18, '#ffffff', l ? 'left' : 'right'); }; part(0, b.gx); part(b.gx + b.w, W - b.gx - b.w);
        if (!b.hit && b.y + 30 > py - 20 && b.y < py + 18 && (x - 15 < b.gx || x + 15 > b.gx + b.w) && safe <= 0) { b.hit = 1; hits++; safe = .7; beep('no'); a.note(`${hits} touched`); } }
      bars = bars.filter(b => b.y < H + 40);
      g.save(); if (safe > 0 && Math.floor(t * 14) % 2) g.globalAlpha = .35; pic('pill', x, py, 52, (tx - x) / 400); g.restore();
      if (t > 13.5) { text('Free to operate*', W / 2, 70, 34, '#13783f'); text('*this is not legal advice', W / 2, 98, 16); }
    });
    a.end({ stars: hits === 0 ? 3 : hits < 3 ? 2 : 1 }, hits === 0 ? ['Not a scratch', 'Your lawyer is almost disappointed.'] : [`${hits} ${hits === 1 ? 'claim' : 'claims'} touched`, 'They call it “a basis for discussion.” The discussion has an hourly rate.']);
  });

  /* 5. Pipette: hold and release at the line */
  const pipette = o => open({ ...o, key: 'pipette', title: 'Steady hands' }, async a => {
    const doses = [1, 3, 10, 30, 100], marks = mix([34, 48, 60, 72, 86]); let err = [];
    a.play.classList.add('col');
    a.play.innerHTML = `<div class="bench" style="background-image:${room('lab', '#dcf4f4a8', '#0d1730a8')}"><div class="pip"><div class="bulb"></div><div class="glass"><i id="liq"></i><u id="mark"></u></div><div class="tip"></div></div><div class="graph"><svg id="curve" viewBox="0 0 160 130" aria-label="Dose and effect"></svg></div></div><div class="wells">${doses.map(d => `<div class="well"><i></i><span>${d}</span></div>`).join('')}</div><p class="s" id="pmsg">Well 1. Hold, then let go at the line.</p><button class="btn go hold" id="hold">Hold to draw</button>`;
    const pts = [], sig = d => 1 / (1 + 10 / d) * 86, draw = () => { $('#curve').innerHTML = `<path d="M22 6V108H156" fill="none" stroke="currentColor" stroke-width="2.5"/><text x="88" y="126" text-anchor="middle" font-size="12" fill="currentColor">Dose</text><text x="11" y="58" transform="rotate(-90 11 58)" text-anchor="middle" font-size="12" fill="currentColor">Effect</text>${pts.length > 1 ? `<polyline points="${pts.map(q => q.join()).join(' ')}" fill="none" stroke="#2fae6e" stroke-width="3"/>` : ''}${pts.map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="5" fill="#ffcf47" stroke="#172e47" stroke-width="2"/>`).join('')}`; }; draw();
    const hold = $('#hold'), liq = $('#liq'); let on = false, lvl = 0, off;
    hold.onpointerdown = e => { hold.setPointerCapture?.(e.pointerId); on = true; }; hold.onpointerup = hold.onpointercancel = () => { if (on) { on = false; off?.(); } }; hold.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); on = true; } }; hold.onkeyup = () => { if (on) { on = false; off?.(); } }; hold.oncontextmenu = e => e.preventDefault();
    $('#mark').style.bottom = marks[0] + '%'; await a.ready();
    for (let i = 0; i < 5; i++) {
      lvl = 0; liq.style.height = '0'; $('#mark').style.bottom = marks[i] + '%'; a.note(`Well ${i + 1} of 5`); const speed = 38 + i * 9; let let2 = false; const released = new Promise(r => off = () => { let2 = true; r(); });
      await a.clock(40, dt => { if (on) lvl = Math.min(100, lvl + speed * dt); liq.style.height = lvl + '%'; return let2 && lvl > 3 || (let2 = false); });
      const e = Math.abs(lvl - marks[i]); err.push(e); beep(e < 10 ? 'drop' : 'no'); const w = a.play.querySelectorAll('.well')[i]; w.classList.add(e < 4 ? 'top' : e < 10 ? 'fine' : 'off'); w.firstChild.style.height = clamp(lvl, 12, 100) + '%';
      pts.push([34 + i * 28, 102 - clamp(sig(doses[i]) + (lvl - marks[i]) * .9, 0, 96)]); draw(); $('#pmsg').textContent = e < 4 ? pick(['Perfect. Do not celebrate near the plate.', 'Right on the line.']) : e < 10 ? 'Close. Acceptable in a garage.' : lvl > marks[i] ? 'Too much. That well has opinions now.' : 'Too little. The cells barely noticed.'; await a.wait(750);
    }
    const avg = err.reduce((x, y) => x + y) / 5; a.end({ stars: avg < 5 ? 3 : avg < 11 ? 2 : 1 }, avg < 5 ? ['A curve you can trust', 'More drug, more effect. It is one plate, so do it again before you tell anyone.'] : avg < 11 ? ['It goes up', 'Mostly. The reviewers will ask about the third point.'] : ['A brave curve', 'It looks like a mountain range. The effect is in there somewhere.'], `<div class="graph big">${$('#curve').outerHTML}</div>`);
  });

  /* 6. Twins: the same patient on two lists */
  const twins = o => open({ ...o, key: 'twins', title: 'Same patient, twice', limit: 32 }, async a => {
    const looks = []; while (looks.length < 12) { const l = { s: Math.floor(Math.random() * 5), h: Math.floor(Math.random() * 7), t: Math.floor(Math.random() * 8) }; if (Math.random() < .5) l.long = 1; if (!looks.some(k => k.h === l.h && k.t === l.t || k.t === l.t && k.s === l.s && !!k.long === !!l.long)) looks.push(l); if (looks.tries = (looks.tries || 0) + 1, looks.tries > 3000) looks.length = 0, looks.tries = 0; }
    const left = looks.slice(0, 8), same = mix(left).slice(0, 4), right = mix([...same, ...looks.slice(8)]); let got = 0, bad = 0;
    a.play.classList.add('col'); a.play.innerHTML = `<p class="s mid">Hair, face and shirt all have to match.</p><div class="lists"><div><h3>North clinic</h3><div class="crowd">${left.map(l => `<span>${Art.walker(l, 84, 1)}</span>`).join('')}</div></div><div><h3>South clinic</h3><div class="crowd">${right.map(l => `<button data-ok="${+same.includes(l)}" aria-label="Patient">${Art.walker(l, 84, 1)}</button>`).join('')}</div></div></div>`; a.note('0 of 4');
    a.play.addEventListener('click', e => { const b = e.target.closest('.crowd button'); if (!b || b.disabled) return; b.disabled = true; if (+b.dataset.ok) { got++; beep('yes'); b.className = 'yes'; } else { bad++; beep('no'); b.className = 'no'; } a.note(`${got} of 4`); });
    await a.ready(); await a.clock(32, () => got === 4 || got + bad >= 8); await a.wait(500); const ok = 4 - got + bad <= 1;
    a.end({ stars: ok ? 3 : got > 2 ? 2 : 1, ok }, ['16 names, 12 people', ok ? 'The North clinic called them “new.” The South clinic called them “ours.”' : 'You missed a few. So does everyone who wants a bigger number.']);
  });

  /* 7. Stamp the papers that share one source */
  const stamp = o => open({ ...o, key: 'stamp', title: 'Paper trail' }, async a => {
    const T = o.target[0].toUpperCase() + o.target.slice(1), titles = mix([`${T} is important`, `${T} is very important`, `A new role for ${o.target}`, `${T}: a review of our own work`, `Further thoughts on ${o.target}`, `${T}, revisited, again`]), src = o.fact ? mix(['Lyon samples', 'Osaka samples', 'Toronto samples', 'Gdańsk samples', 'Lyon samples', 'Osaka samples']) : Array(6).fill('Utrecht freezer 4');
    a.play.classList.add('col'); a.play.innerHTML = `<div class="papers">${titles.map((t, i) => `<button class="paper" data-i="${i}" style="--r:${(i * 37 % 7) - 3}deg"><b>${esc(t)}</b><span>Tap to open</span></button>`).join('')}</div><button class="btn go" id="sub" disabled>These are independent</button>`; const st = Array(6).fill(0);
    a.play.addEventListener('click', e => { const b = e.target.closest('.paper'); if (!b) return; const i = +b.dataset.i; st[i] = st[i] === 0 ? 1 : st[i] === 1 ? 2 : 1; b.className = 'paper s' + st[i]; b.lastChild.textContent = src[i]; beep(st[i] === 2 ? 'stamp' : 'paper'); const seen = st.filter(Boolean).length; a.note(`${seen} of 6 read`); $('#sub').disabled = seen < 6; });
    a.note('0 of 6 read'); await a.ready(); await a.tap('#sub'); const keep = src.filter((_, i) => st[i] === 1), n = new Set(src).size, ok = keep.length === n && new Set(keep).size === n;
    a.end({ stars: ok ? 3 : 1, ok }, [n === 1 ? 'One source' : `${n} independent sources`, ok ? (n === 1 ? 'Six papers, one freezer. The freezer has a better publication record than you.' : 'Different labs, different samples, same answer.') : n === 1 ? 'All six used the same freezer. Six papers can be one piece of evidence.' : `Six papers, but only ${n} sets of samples. Two of them met before.`]);
  });

  /* 8. Mark the claims that matter */
  const mark = o => open({ ...o, key: 'mark', title: 'The fine print', limit: 45 }, async a => {
    const list = mix(o.claims); a.play.classList.add('col'); a.play.innerHTML = `<p class="blurb"><b>Your plan:</b> ${esc(o.plan)}</p><div class="patent"><h3>What is claimed is:</h3>${list.map((c, i) => `<button class="claim" data-ok="${c[0]}" aria-pressed="false"><b>${i + 1}.</b> <span>${esc(c[1])}</span></button>`).join('')}</div><button class="btn go" id="sub">Send to the lawyer</button>`;
    a.play.addEventListener('click', e => { const b = e.target.closest('.claim'); if (b) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); beep(420); } });
    await a.ready(); await Promise.race([a.tap('#sub'), a.clock(45, () => false)]); let wrong = 0; a.play.querySelectorAll('.claim').forEach(b => { if ((b.getAttribute('aria-pressed') === 'true') !== (b.dataset.ok === '1')) wrong++; });
    a.end({ stars: wrong ? wrong < 3 && a.play.querySelector('.claim[aria-pressed="true"][data-ok="1"]') ? 2 : 1 : 3, ok: wrong === 0 }, wrong ? ['Close enough to worry', 'Two claims cover you: the one on your target and the one on your disease.'] : ['Two claims, exactly', 'The one on your target and the one on your disease. The horse is safe.']);
  });

  /* 9. Pitch: hold their attention, then answer */
  const pitch = o => open({ ...o, key: 'pitch', title: o.inv.name }, async a => {
    let hits = 0; a.play.classList.add('col');
    a.play.innerHTML = `<div class="room pitch" style="background-image:${room('pitch', '', '#0a124059')}"><div class="slide"><small id="sn"></small><b id="st"></b></div>${Stage.face(o.inv.face, 128, 'live')}<p class="react" id="re"></p></div><div class="att"><i class="zone" id="zone"></i><b id="ptr"></b></div><div class="ends"><span>Checking phone</span><span>Listening</span><span>Checking phone</span></div><button class="btn go" id="say">Say it</button>`; $('#re').textContent = `“${o.inv.line}”`; $('#st').textContent = o.slides[0]; await a.ready();
    for (let i = 0; i < 3; i++) {
      const w = 30 - i * 5, z = 12 + Math.random() * (76 - w); $('#zone').style.cssText = `left:${z}%;width:${w}%`; $('#sn').textContent = `Slide ${i + 1} of 3`; $('#st').textContent = o.slides[i]; $('#re').textContent = ''; a.note(`${hits} landed`); let x = 0, stop = false; const btn = $('#say'); btn.disabled = false; const h = () => { stop = true; }; btn.addEventListener('click', h, { once: true }); const sp = .55 + i * .16;
      await a.clock(12, (dt, t) => { const q = (t * sp) % 2; x = (q > 1 ? 2 - q : q) * 100; $('#ptr').style.left = x + '%'; return stop; }); btn.disabled = true; const hit = stop && x >= z - 1 && x <= z + w + 1; if (hit) hits++; beep(hit ? 'yes' : 'no'); $('#re').textContent = hit ? pick(['Nods.', 'Puts the phone down.', '“Go on.”']) : pick(['“Sorry, one second.”', 'Is typing. Not to you.', '“Can you repeat all of that?”']); a.note(`${hits} landed`); await a.wait(850);
    }
    const ord = mix([0, 1, 2]); a.play.innerHTML = `<div class="qa">${Stage.face(o.inv.face, 128, 'live')}<h2>“${o.inv.ask}”</h2><div class="stack">${ord.map(k => `<button class="opt" data-k="${k}">${o.inv.options[k]}</button>`).join('')}</div></div>`;
    const b = await a.tap('.opt'), k = +b.dataset.k; a.play.querySelectorAll('.opt').forEach(x => { x.disabled = true; x.classList.add(+x.dataset.k === o.inv.right ? 'right' : x === b ? 'wrong' : 'dim'); }); beep(k === o.inv.right ? 'yes' : 'no'); await a.wait(1100); a.finish({ answer: k, hits });
  });

  /* 10. Badge blackout: remember who is who */
  const badges = o => open({ ...o, key: 'badges', title: 'Badge blackout' }, async a => {
    let score = 0, last = ''; a.play.classList.add('col');
    for (let r = 0; r < 3; r++) {
      const q = o.asks[r], hs = mix([0, 1, 2, 3, 4, 5, 6]), ss = mix([0, 1, 2, 3, 4]), roles = mix([q[2], ...mix(o.bystanders).slice(0, 3)]), tops = mix([0, 1, 2, 3, 4, 5, 6, 7]);
      a.play.innerHTML = `<h2 class="q">Remember these four</h2><div class="guests">${roles.map((x, i) => `<button class="guest" data-ok="${+(x === q[2])}" disabled>${Art.walker({ s: ss[i], h: hs[i], t: tops[i], long: i % 2 || undefined }, 108)}<span class="tag"><b>${x}</b></span></button>`).join('')}</div><p class="s" id="gm">Round ${r + 1} of 3</p>`; a.note(`${score} found`); if (!r) await a.ready();
      await a.clock(4.6 - r * .6, () => false); const gs = [...a.play.querySelectorAll('.guest')]; gs.forEach(g => g.classList.add('back')); beep('paper');
      if (r) { await a.wait(450); const host = a.play.querySelector('.guests'), old = gs.map(g => g.getBoundingClientRect()); let i = 0, j = 3; if (r > 1) { i = Math.floor(Math.random() * 2); j = 2 + Math.floor(Math.random() * 2); } const kids = [...host.children]; const m = document.createComment(''); host.replaceChild(m, kids[i]); host.replaceChild(kids[i], kids[j]); host.replaceChild(kids[j], m); gs.forEach((g, n) => { const now = g.getBoundingClientRect(); g.animate([{ transform: `translate(${old[n].left - now.left}px,${old[n].top - now.top}px)` }, { transform: 'none' }], { duration: 650, easing: 'ease-in-out' }); }); await a.wait(680); }
      $('.q').textContent = o.fill(q[1]); gs.forEach(g => g.disabled = false); const b = await a.tap('.guest'), ok = +b.dataset.ok; gs.forEach(g => { g.disabled = true; g.classList.remove('back'); if (+g.dataset.ok) g.classList.add('yes'); else if (g === b) g.classList.add('no'); }); if (ok) { score++; last = q[3]; beep('yes'); } else beep('no'); $('#gm').textContent = ok ? q[3] : `That was the ${b.innerText.trim().toLowerCase()}. You talked for eleven minutes.`; a.note(`${score} found`); const n = el('btn go', r < 2 ? 'Next person' : 'Leave with dignity', 'button'); n.id = 'nx'; a.play.append(n); await a.tap('#nx');
    }
    a.finish({ stars: score, score, last });
  });

  /* 11. Swipe to hire: keepers jump, the rest goes through the shredder */
  const swipe = o => open({ ...o, key: 'swipe', title: 'Swipe to hire' }, async a => {
    const kept = []; let wrong = 0; a.play.classList.add('col');
    a.play.innerHTML = '<div class="deck" id="deck"></div><div class="row"><button class="btn no" data-s="0">Shred</button><button class="btn yes" data-s="1">Keep</button></div>'; const deck = $('#deck'), cards = o.cvs.map((c, i) => { const d = el('cv', `<div class="photo">${Stage.face(c.face, 200)}<span class="bub" hidden></span></div><h2>${esc(c.name)}</h2><small>${esc(c.type)}</small><p>${esc(c.cv)}</p><div class="ref"><small>Reference</small>${esc(c.ref)}</div><i class="mark keep">Keep</i><i class="mark pass">Shred</i>`); d.style.zIndex = 9 - i; d.style.setProperty('--n', i); d.dataset.ok = +!!c.id; deck.append(d); return d; });
    cards[0].classList.add('live'); await a.ready();
    for (let i = 0; i < cards.length; i++) {
      a.note(`${i + 1} of ${cards.length}`); const d = cards[i], c = o.cvs[i]; d.classList.add('on', 'live'); cards.slice(i).forEach((x, n) => x.style.setProperty('--n', n));
      const keep = await new Promise(ok => {
        let x0 = null, dx = 0; d.style.touchAction = 'pan-y'; d.onpointerdown = e => { x0 = e.clientX; d.setPointerCapture?.(e.pointerId); d.style.transition = 'none'; }; d.onpointermove = e => { if (x0 === null) return; dx = e.clientX - x0; d.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; d.style.setProperty('--k', clamp(dx / 90, 0, 1)); d.style.setProperty('--p', clamp(-dx / 90, 0, 1)); };
        d.onpointerup = d.onpointercancel = () => { if (x0 === null) return; x0 = null; d.style.transition = ''; if (Math.abs(dx) > 80) ok(dx > 0); else { d.style.transform = ''; d.style.setProperty('--k', 0); d.style.setProperty('--p', 0); } dx = 0; };
        a.tap('[data-s]').then(b => ok(b.dataset.s === '1'));
      });
      d.onpointerdown = d.onpointermove = d.onpointerup = null; if (keep) kept.push(c); if (c.id !== 'enzo' && keep !== !!c.id) wrong++;
      const b = d.querySelector('.bub'); b.textContent = `“${c.says[keep ? 0 : 1]}”`; b.hidden = false; d.style.transition = ''; d.style.transform = ''; d.style.setProperty('--k', +keep); d.style.setProperty('--p', +!keep); d.classList.add(keep ? 'hired' : 'fired'); beep(keep ? 'yes' : 'paper'); await a.wait(1050);
      if (keep) { d.style.transform = 'translateX(135%) rotate(16deg)'; await a.wait(230); }
      else { for (let n = 0; n < 7; n++) { const s = d.cloneNode(true); s.classList.remove('on'); s.classList.add('strip'); s.style.setProperty('--s', n); s.style.clipPath = `inset(0 ${100 - (n + 1) * 100 / 7}% 0 ${n * 100 / 7}%)`; deck.append(s); setTimeout(() => s.remove(), 1000); } Stage.flush(); d.style.visibility = 'hidden'; beep('shred'); await a.wait(380); }
    }
    await a.wait(250); a.finish({ stars: wrong === 0 ? 3 : wrong < 3 ? 2 : 1, kept, wrong });
  });

  /* 12. Legal is typing: repair the post, then find the humans */
  const legal = o => open({ ...o, key: 'legal', title: 'Legal is typing' }, async a => {
    const words = o.draft.map(x => Array.isArray(x) ? { v: x, i: Math.floor(Math.random() * 2) } : x); a.play.classList.add('col');
    const show = () => { a.play.innerHTML = `<div class="tweet"><div class="row"><span class="fix">${Stage.face(o.me, 46)}</span><b>${esc(o.name)}</b></div><p>${words.map((w, i) => typeof w === 'string' ? esc(w) : `<button class="word" data-i="${i}">${esc(w.v[w.i])}</button>`).join(' ').replace(/ ([.,])/g, '$1')}</p></div><p class="s">What you really have: ${esc(o.have)}.</p><button class="btn go" id="pub">Publish</button>`; }; show(); a.note('Draft'); await a.ready();
    await new Promise(ok => { a.play.onclick = e => { const b = e.target.closest('.word'); if (b) { const w = words[+b.dataset.i]; w.i = (w.i + 1) % w.v.length; beep(420 + w.i * 80); show(); } else if (e.target.closest('#pub')) { a.play.onclick = null; ok(); } }; });
    const wrong = words.filter(w => typeof w !== 'string' && w.i !== w.v.length - 1).length, good = !wrong, text = words.map(w => typeof w === 'string' ? w : w.v[w.i]).join(' ').replace(/ ([.,])/g, '$1');
    a.play.innerHTML = ''; const room = el('room full replies'); a.play.append(room); let hit = 0, bad = 0, at = 0, next = 0; const all = mix([...mix(o.readers).slice(0, 5).map(t => [1, t]), ...mix(o.bots).slice(0, 6).map(t => [0, t])]), W = room.clientWidth, H = room.clientHeight; a.note('0 answered'); await a.card(HOWTO.legal2, Math.round(all.length * 1.15 + 2));
    await a.clock(all.length * 1.15 + 2, (dt, t) => { if (t > next && at < all.length) { const q = all[at++]; next += 1.15; const b = el('reply', `<b>${q[0] ? pick(['Ana', 'Jo', 'Marek', 'Priya', 'Tom', 'Ewa']) : pick(['CryptoDoc', 'Winner_4471', 'AlphaGrind', 'RealElan'])}</b>${esc(q[1])}`, 'button'); b.dataset.ok = q[0]; b.style.left = Math.random() * (W - 222) + 'px'; b.style.top = 12 + (at % 6) * (H - 90) / 6 + 'px'; room.append(b); const end = setTimeout(() => b.remove(), 2700); b.onclick = () => { b.onclick = null; clearTimeout(end); if (q[0]) { hit++; beep('yes'); b.classList.add('yes'); } else { bad++; beep('no'); b.classList.add('no'); } a.note(`${hit} answered`); setTimeout(() => b.remove(), 380); }; } });
    const stars = !good ? 1 : hit >= 4 && !bad ? 3 : 2; a.end({ stars, wrong, text, hit, picks: words.filter(w => typeof w !== 'string').map(w => w.i) }, good ? [`${hit} real ${hit === 1 ? 'reader' : 'readers'}`, bad ? `You also answered ${bad} ${bad === 1 ? 'bot' : 'bots'}. One of them owns a yacht now.` : 'And every word survives a lawyer.'] : ['It was popular', `${wrong} ${wrong === 1 ? 'thing in it is' : 'things in it are'} not true. Somebody took a screenshot.`], `<div class="quote">“${words.map(w => typeof w === 'string' ? esc(w) : w.i === w.v.length - 1 ? esc(w.v[w.i]) : `<s>${esc(w.v[w.i])}</s> <b>${esc(w.v.at(-1))}</b>`).join(' ').replace(/ ([.,])/g, '$1')}”</div>`);
  });

  const games = { torch, dates, listen, claims, pipette, twins, stamp, mark, pitch, badges, swipe, legal, starRow, pips, board, sound: f => { beep = f; }, kit: { $, esc, mix, pick, clamp, el, open, pt, paint, INK, ratio, beep: (...a) => beep(...a) }, bot: null, busy: () => !!$('#game') && !$('#game').hidden, leave: () => quit(), asked: f => { asked = f; }, told: f => { told = f; } };
  return games;
})();
