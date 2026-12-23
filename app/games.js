// Twelve small games. Each resolves with a result, or null if the player leaves.
const Games = (() => {
  const $ = q => document.querySelector(q), esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mix = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]), pick = a => a[Math.floor(Math.random() * a.length)], clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const el = (cls, html = '', tag = 'div') => { const d = document.createElement(tag); d.className = cls; d.innerHTML = html; return d; };
  let box, quit, frame, beep = () => {}, run = 0;
  const starRow = n => `<div class="stars" aria-label="${n} of 3 stars">${[0, 1, 2].map(i => `<span class="${i < n ? 'won' : ''}" style="--i:${i}">${Art.icon('star', 54)}</span>`).join('')}</div>`;

  /* shell: intro, play, end */
  function open(o, start) {
    box = $('#game'); const me = ++run; cancelAnimationFrame(frame);
    return new Promise(done => {
      const finish = r => { if (me !== run) return; run++; cancelAnimationFrame(frame); box.hidden = true; box.innerHTML = ''; $('#root').inert = false; done(r); };
      quit = () => finish(null);
      box.hidden = false; $('#root').inert = true;
      box.innerHTML = `<div class="gtop"><button class="x" data-g="quit" aria-label="Leave game">×</button><b>${o.title}</b><span class="gnote" id="gnote"></span></div><div class="gtime"><i id="gtime"></i></div><div class="play" id="play"></div>`;
      const play = $('#play');
      play.innerHTML = `<div class="intro"><div class="introart" style="background-image:url(assets/${o.scene}.webp)">${o.face !== undefined ? o.face : Art.icon(o.icon, 132, 'bob')}</div><h2>${o.head || o.title}</h2><p>${o.how}</p>${o.prize ? `<p class="prize">${o.prize}</p>` : ''}<button class="btn go" data-g="start">Play</button></div>`;
      const api = {
        play, note: t => { const n = $('#gnote'); if (n) n.innerHTML = t; }, alive: () => me === run, finish,
        // Calls step(dt, elapsed, share) each frame until the time is up or it returns true.
        clock(secs, step) {
          return new Promise(ok => {
            let last = performance.now(), t = 0; const bar = $('#gtime');
            const f = n => { if (me !== run) return; const dt = Math.min(0.05, (n - last) / 1000); last = n; t += dt; if (bar) bar.style.width = clamp(100 - t / secs * 100, 0, 100) + '%'; if (step(dt, t, t / secs) === true || t >= secs) { ok(t); return; } frame = requestAnimationFrame(f); };
            frame = requestAnimationFrame(f);
          });
        },
        wait: ms => new Promise(ok => setTimeout(() => me === run && ok(), ms)),
        tap: sel => new Promise(ok => { const h = e => { const b = e.target.closest(sel); if (b && !b.disabled) { play.removeEventListener('click', h); ok(b); } }; play.addEventListener('click', h); }),
        async end(r, line, more = '') {
          cancelAnimationFrame(frame); r.stars === 3 ? beep(523, 659, 784, 1046) : beep(440, 554);
          play.innerHTML = `<div class="gend">${r.stars === undefined ? '' : starRow(r.stars)}<h2>${line[0]}</h2><p>${line[1]}</p>${more}<button class="btn go" data-g="ok">Continue</button></div>`;
          await api.tap('[data-g=ok]'); finish(r);
        }
      };
      box.onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; if (b.dataset.g === 'quit') quit(); else if (b.dataset.g === 'start') { beep(440, 660); play.innerHTML = ''; start(api); } };
    });
  }
  const pt = (e, node) => { const r = node.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

  /* 1. Flashlight: find the failures in the attic */
  const torch = o => open({ title: 'Lights out', how: 'The failures are never on the first page. Drag the flashlight and find five of them.', icon: 'glass', scene: 'attic', prize: o.prize }, async a => {
    const room = el('room'), dark = el('dark'), list = el('found'); room.style.backgroundImage = 'url(assets/attic.webp)'; a.play.append(room, list); a.play.classList.add('col');
    const W = room.clientWidth, H = room.clientHeight, spots = [];
    for (let i = 0; i < 5; i++) { let x, y, n = 0; do { x = 36 + Math.random() * (W - 72); y = 40 + Math.random() * (H - 80); } while (spots.some(s => Math.hypot(s.x - x, s.y - y) < 82) && n++ < 200); const b = el('hid', Art.icon('folder', 46), 'button'); b.style.cssText = `left:${x}px;top:${y}px`; b.setAttribute('aria-label', 'Something in the dark'); spots.push({ x, y, b }); room.append(b); }
    room.append(dark); let p = [W / 2, H / 2], n = 0;
    const find = i => { const s = spots[i]; if (s.got) return; s.got = 1; n++; s.b.classList.add('got'); beep(500 + n * 90); const f = o.facts[i]; list.prepend(el('fact', `<b class="${f[0] ? 'can' : 'cannot'}">${f[0] ? 'Can' : 'Can’t'}</b><span>${f[1]}</span>`)); a.note(`${n} of 5`); };
    spots.forEach((s, i) => s.b.onclick = () => find(i));
    room.onpointermove = room.onpointerdown = e => { p = pt(e, room); };
    room.style.touchAction = 'none'; a.note('0 of 5');
    await a.clock(26, dt => { dark.style.background = `radial-gradient(circle 86px at ${p[0]}px ${p[1]}px,transparent 0 45%,#0b1230ee 100%)`; spots.forEach((s, i) => { const d = Math.hypot(s.x - p[0], s.y - p[1]); s.b.style.opacity = s.got ? 1 : clamp(1.25 - d / 70, 0, 1); if (!s.got && d < 38) { s.t = (s.t || 0) + dt; if (s.t > .22) find(i); } }); return n === 5; });
    await a.wait(500);
    a.end({ stars: n === 5 ? 3 : n > 2 ? 2 : n ? 1 : 0 }, n === 5 ? ['You read all of it', 'You now know more than two of your future advisers.'] : ['The bulb died', `${n} of 5. The others are still up there, failing.`], `<div class="found still">${o.facts.map(f => `<div class="fact"><b class="${f[0] ? 'can' : 'cannot'}">${f[0] ? 'Can' : 'Can’t'}</b><span>${f[1]}</span></div>`).join('')}</div>`);
  });

  /* 2. Speed dating with diseases: reveal 7 of 12 tiles */
  const pips = n => `<span class="pips p${n}" aria-label="${n} of 3">${'<i></i>'.repeat(n)}${'<i class="off"></i>'.repeat(3 - n)}</span>`;
  const dates = o => open({ title: 'Disease dating', how: 'Three diseases want to meet you. You can ask seven questions, then you have to choose one. Looks are not everything.', icon: 'star', scene: 'conference', prize: o.prize }, async a => {
    let left = 7; const seen = [[], [], []], order = o.order;
    a.play.classList.add('col');
    a.play.innerHTML = `<div class="dates"><div class="dhead"></div>${order.map(k => `<div class="dhead"><b>${esc(o.inds[k].s)}</b></div>`).join('')}${o.criteria.map((c, q) => `<div class="crit">${c}</div>${order.map(k => `<button class="tile" data-k="${k}" data-q="${q}" aria-label="Ask ${esc(o.inds[k].s)}: ${c}">?</button>`).join('')}`).join('')}</div><p class="say" id="said">“Hi. I heard you have ${o.tech}. Go on, ask.”</p><button class="btn go" id="enough" disabled>I have seen enough</button>`;
    a.note(`${left} left`);
    a.play.addEventListener('click', e => {
      const b = e.target.closest('.tile'); if (!b) return; const k = +b.dataset.k, q = +b.dataset.q, r = o.inds[k].r[q];
      if (!seen[k].includes(q)) { if (!left) return; left--; seen[k].push(q); b.innerHTML = pips(r[0]); b.classList.add('flip', 'v' + r[0]); beep(300 + r[0] * 150); a.note(`${left} left`); }
      $('#said').innerHTML = `<b>${esc(o.inds[k].s)}</b>: ${esc(r[1])}`; if (left <= 4) $('#enough').disabled = false; if (!left) a.play.querySelectorAll('.tile:not(.flip)').forEach(x => x.classList.add('shut'));
    });
    await a.tap('#enough'); const bio = seen.filter(s => s.includes(0)).length;
    a.finish({ stars: bio === 3 ? 3 : bio === 2 ? 2 : 1, seen });
  });

  /* 3. Listen: tap what a drug could fix */
  const listen = o => open({ title: 'The waiting room', how: 'Everyone is talking. Tap only what a better drug could fix. Let the rest float by.', icon: 'cup', scene: 'conference', prize: o.prize }, async a => {
    const room = el('room full'); room.style.backgroundImage = 'linear-gradient(#fff6decc,#fff6de99),url(assets/conference.webp)'; a.play.append(room);
    const all = mix([...o.needs.map(t => [1, t]), ...mix(o.noise).slice(0, 6).map(t => [0, t])]), W = room.clientWidth, H = room.clientHeight, live = []; let next = 0, at = 0, hit = 0, bad = 0;
    const bub = q => { const b = el('talk', esc(q[1]), 'button'); b.dataset.ok = q[0]; const w = Math.min(230, W - 40); b.style.width = w + 'px'; b.style.left = (at % 2 ? 14 : W - w - 14) + 'px'; room.append(b); const o2 = { b, y: H, q }; live.push(o2);
      b.onclick = () => { if (o2.done) return; o2.done = 1; if (q[0]) { hit++; beep(660, 880); b.classList.add('yes'); } else { bad++; beep(200); b.classList.add('no'); } a.note(`${hit} heard`); setTimeout(() => b.remove(), 420); }; };
    a.note('0 heard'); const speed = H / 5.6;
    await a.clock(all.length * 1.75 + 5, (dt, t) => { if (t > next && at < all.length) { bub(all[at++]); next += 1.75; } live.forEach(x => { if (!x.done) { x.y -= speed * dt; x.b.style.transform = `translateY(${x.y}px)`; } }); return at === all.length && live.every(x => x.done || x.y < -90); });
    const n = o.needs.length; a.end({ stars: hit >= n - 1 && bad < 1 ? 3 : hit >= n - 2 && bad < 3 ? 2 : hit ? 1 : 0 }, hit >= n - 1 && !bad ? ['You listened', 'It is rarer than a kinase.'] : ['You heard most of it', `${hit} of ${n} real needs${bad ? `, plus ${bad} about ${pick(['parking', 'celery', 'sandwiches'])}` : ''}.`], `<div class="quote">“${esc(o.need)}”</div>`);
  });

  /* 4. Freedom to operate: steer between patent claims */
  const claims = o => open({ title: 'Freedom to operate', how: 'Each red sheet is a claim your rival owns. Drag your drug through the gaps. Touching one is called “infringement.”', icon: 'check', scene: 'pitch', prize: o.prize }, async a => {
    const c = el('field', '', 'canvas'); a.play.append(c); const W = c.clientWidth, H = c.clientHeight, d = Math.min(2, devicePixelRatio || 1), g = c.getContext('2d'); c.width = W * d; c.height = H * d; g.scale(d, d);
    const pill = Art.strip([Art.grid(Art.raw.pill[0].trim().split('\n').map(r => r.padEnd(16, '.')), Art.P)], 'pill1').canvas; let x = W / 2, tx = x, hits = 0, safe = 0, gone = 0, n = 0, bars = [], made = -1;
    c.style.touchAction = 'none'; c.tabIndex = 0; c.focus(); c.onpointermove = c.onpointerdown = e => { tx = pt(e, c)[0]; }; c.onkeydown = e => { if (e.key === 'ArrowLeft') tx = x - 60; if (e.key === 'ArrowRight') tx = x + 60; };
    const py = H - 92; a.note('0 touched');
    await a.clock(20, (dt, t, s) => {
      const v = H * (.30 + s * .16); if (t > made + 1.45 - s * .3 && t < 17) { made = t; const w = clamp(W * .36 - s * 26, 96, 170); bars.push({ y: -34, gx: 10 + Math.random() * (W - w - 20), w, n: ++n * 3 + Math.floor(Math.random() * 3) }); }
      x += clamp(tx - x, -W * 1.7 * dt, W * 1.7 * dt); x = clamp(x, 22, W - 22); safe -= dt;
      g.fillStyle = '#e8f6f4'; g.fillRect(0, 0, W, H); g.fillStyle = '#c5e4e2'; for (let y = (t * v) % 28; y < H; y += 28) g.fillRect(0, y, W, 1); for (let q = 14; q < W; q += 28) g.fillRect(q, 0, 1, H);
      g.font = '700 13px "DM Sans",sans-serif'; g.textBaseline = 'middle';
      for (const b of bars) { b.y += v * dt; const part = (l, w) => { if (w < 2) return; g.fillStyle = '#172e47'; g.fillRect(l, b.y - 2, w, 34); g.fillStyle = b.hit ? '#ffb3a3' : '#f4573f'; g.fillRect(l + (l ? 2 : 0), b.y, w - 2, 30); g.save(); g.beginPath(); g.rect(l, b.y, w, 30); g.clip(); g.fillStyle = '#fff'; g.textAlign = l ? 'left' : 'right'; g.fillText(`Claim ${b.n}`, l ? l + 12 : w - 12, b.y + 16); g.restore(); }; part(0, b.gx); part(b.gx + b.w, W - b.gx - b.w);
        if (!b.hit && b.y + 30 > py - 20 && b.y < py + 18 && (x - 15 < b.gx || x + 15 > b.gx + b.w) && safe <= 0) { b.hit = 1; hits++; safe = .7; beep(180, 140); a.note(`${hits} touched`); } }
      bars = bars.filter(b => b.y < H + 40);
      g.save(); g.translate(x, py); g.rotate((tx - x) / 400); if (safe > 0 && Math.floor(t * 14) % 2) g.globalAlpha = .35; g.imageSmoothingEnabled = false; g.drawImage(pill, -26, -26, 52, 52); g.restore();
      if (t > 17.5) { g.fillStyle = '#1f8a55'; g.textAlign = 'center'; g.font = '400 34px "Jersey 15",monospace'; g.fillText('Free to operate*', W / 2, 70); g.font = '700 13px "DM Sans",sans-serif'; g.fillText('*this is not legal advice', W / 2, 98); }
    });
    a.end({ stars: hits === 0 ? 3 : hits < 3 ? 2 : 1 }, hits === 0 ? ['Not a scratch', 'Your lawyer is almost disappointed.'] : [`${hits} ${hits === 1 ? 'claim' : 'claims'} touched`, 'They call it “a basis for discussion.” The discussion has an hourly rate.']);
  });

  /* 5. Pipette: hold and release at the line */
  const pipette = o => open({ title: 'Steady hands', how: 'Five wells, five doses. Hold the button to draw liquid and let go at the line. The curve depends on you.', icon: 'flask', scene: 'lab', prize: o.prize }, async a => {
    const doses = [1, 3, 10, 30, 100], marks = mix([34, 48, 60, 72, 86]); let err = [];
    a.play.classList.add('col');
    a.play.innerHTML = `<div class="bench" style="background-image:linear-gradient(#dcf4f4cc,#dcf4f4ee),url(assets/lab.webp)"><div class="pip"><div class="bulb"></div><div class="glass"><i id="liq"></i><u id="mark"></u></div><div class="tip"></div></div><div class="graph"><svg id="curve" viewBox="0 0 160 130" aria-label="Dose and effect"></svg></div></div><div class="wells">${doses.map(d => `<div class="well"><i></i><span>${d}</span></div>`).join('')}</div><p class="s" id="pmsg">Well 1. Hold, then let go at the line.</p><button class="btn go hold" id="hold">Hold to draw</button>`;
    const pts = [], sig = d => 1 / (1 + 10 / d) * 86, draw = () => { $('#curve').innerHTML = `<path d="M22 6V108H156" fill="none" stroke="#172e47" stroke-width="2.5"/><text x="88" y="126" text-anchor="middle" font-size="12" fill="#172e47">Dose</text><text x="11" y="58" transform="rotate(-90 11 58)" text-anchor="middle" font-size="12" fill="#172e47">Effect</text>${pts.length > 1 ? `<polyline points="${pts.map(q => q.join()).join(' ')}" fill="none" stroke="#1f8a55" stroke-width="3"/>` : ''}${pts.map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="5" fill="#ffcf47" stroke="#172e47" stroke-width="2"/>`).join('')}`; }; draw();
    const hold = $('#hold'), liq = $('#liq'); let on = false, lvl = 0, off;
    hold.onpointerdown = e => { hold.setPointerCapture?.(e.pointerId); on = true; }; hold.onpointerup = hold.onpointercancel = () => { if (on) { on = false; off?.(); } }; hold.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); on = true; } }; hold.onkeyup = () => { if (on) { on = false; off?.(); } }; hold.oncontextmenu = e => e.preventDefault();
    for (let i = 0; i < 5; i++) {
      lvl = 0; liq.style.height = '0'; $('#mark').style.bottom = marks[i] + '%'; a.note(`Well ${i + 1} of 5`); const speed = 38 + i * 9; let let2 = false; const released = new Promise(r => off = () => { let2 = true; r(); });
      await a.clock(40, dt => { if (on) lvl = Math.min(100, lvl + speed * dt); liq.style.height = lvl + '%'; return let2 && lvl > 3 || (let2 = false); });
      const e = Math.abs(lvl - marks[i]); err.push(e); beep(e < 4 ? 880 : 440); const w = a.play.querySelectorAll('.well')[i]; w.classList.add(e < 4 ? 'top' : e < 10 ? 'fine' : 'off'); w.firstChild.style.height = clamp(lvl, 12, 100) + '%';
      pts.push([34 + i * 28, 102 - clamp(sig(doses[i]) + (lvl - marks[i]) * .9, 0, 96)]); draw(); $('#pmsg').textContent = e < 4 ? pick(['Perfect. Do not celebrate near the plate.', 'Right on the line.']) : e < 10 ? 'Close. Acceptable in a garage.' : lvl > marks[i] ? 'Too much. That well has opinions now.' : 'Too little. The cells barely noticed.'; await a.wait(750);
    }
    const avg = err.reduce((x, y) => x + y) / 5; a.end({ stars: avg < 5 ? 3 : avg < 11 ? 2 : 1 }, avg < 5 ? ['A curve you can trust', 'More drug, more effect. It is one plate, so do it again before you tell anyone.'] : avg < 11 ? ['It goes up', 'Mostly. The reviewers will ask about the third point.'] : ['A brave curve', 'It looks like a mountain range. The effect is in there somewhere.'], `<div class="graph big">${$('#curve').outerHTML}</div>`);
  });

  /* 6. Twins: the same patient on two lists */
  const twins = o => open({ title: 'Same patient, twice', how: 'Two clinics, two waiting lists. Tap everyone on the right who is also on the left.', icon: 'people', scene: 'attic' }, async a => {
    const looks = []; while (looks.length < 12) { const l = { s: Math.floor(Math.random() * 5), h: Math.floor(Math.random() * 7), t: Math.floor(Math.random() * 8) }; if (Math.random() < .5) l.long = 1; if (!looks.some(k => k.h === l.h && k.t === l.t || k.t === l.t && k.s === l.s && !!k.long === !!l.long)) looks.push(l); if (looks.tries = (looks.tries || 0) + 1, looks.tries > 3000) looks.length = 0, looks.tries = 0; }
    const left = looks.slice(0, 8), same = mix(left).slice(0, 4), right = mix([...same, ...looks.slice(8)]); let got = 0, bad = 0;
    a.play.classList.add('col'); a.play.innerHTML = `<p class="s mid">Hair, face and shirt all have to match.</p><div class="lists"><div><h3>North clinic</h3><div class="crowd">${left.map(l => `<span>${Art.walker(l, 84, 1)}</span>`).join('')}</div></div><div><h3>South clinic</h3><div class="crowd">${right.map(l => `<button data-ok="${+same.includes(l)}" aria-label="Patient">${Art.walker(l, 84, 1)}</button>`).join('')}</div></div></div>`; a.note('0 of 4');
    a.play.addEventListener('click', e => { const b = e.target.closest('.crowd button'); if (!b || b.disabled) return; b.disabled = true; if (+b.dataset.ok) { got++; beep(660, 880); b.className = 'yes'; } else { bad++; beep(200); b.className = 'no'; } a.note(`${got} of 4`); });
    await a.clock(32, () => got === 4 || got + bad >= 8); await a.wait(500); const ok = 4 - got + bad <= 1;
    a.end({ stars: ok ? 3 : got > 2 ? 2 : 1, ok }, ['16 names, 12 people', ok ? 'The North clinic called them “new.” The South clinic called them “ours.”' : 'You missed a few. So does everyone who wants a bigger number.']);
  });

  /* 7. Stamp the papers that share one source */
  const stamp = o => open({ title: 'Paper trail', how: 'Tap a paper to see where its samples came from. Tap again to stamp it if another paper already used the same samples. Leave one paper per source.', icon: 'papers', scene: 'attic' }, async a => {
    const T = o.target, titles = mix([`${T} is important`, `${T} is very important`, `A new role for ${T}`, `${T}: a review of our own work`, `Further thoughts on ${T}`, `${T}, revisited, again`]), src = o.fact ? mix(['Lyon samples', 'Osaka samples', 'Toronto samples', 'Gdańsk samples', 'Lyon samples', 'Osaka samples']) : Array(6).fill('Utrecht freezer 4');
    a.play.classList.add('col'); a.play.innerHTML = `<div class="papers">${titles.map((t, i) => `<button class="paper" data-i="${i}" style="--r:${(i * 37 % 7) - 3}deg"><b>${esc(t)}</b><span>Tap to open</span></button>`).join('')}</div><button class="btn go" id="sub" disabled>These are independent</button>`; const st = Array(6).fill(0);
    a.play.addEventListener('click', e => { const b = e.target.closest('.paper'); if (!b) return; const i = +b.dataset.i; st[i] = st[i] === 0 ? 1 : st[i] === 1 ? 2 : 1; b.className = 'paper s' + st[i]; b.lastChild.textContent = src[i]; beep(st[i] === 2 ? 240 : 500); const seen = st.filter(Boolean).length; a.note(`${seen} of 6 read`); $('#sub').disabled = seen < 6; });
    a.note('0 of 6 read'); await a.tap('#sub'); const keep = src.filter((_, i) => st[i] === 1), n = new Set(src).size, ok = keep.length === n && new Set(keep).size === n;
    a.end({ stars: ok ? 3 : 1, ok }, [n === 1 ? 'One source' : `${n} independent sources`, ok ? (n === 1 ? 'Six papers, one freezer. The freezer has a better publication record than you.' : 'Different labs, different samples, same answer.') : n === 1 ? 'All six used the same freezer. Six papers can be one piece of evidence.' : `Six papers, but only ${n} sets of samples. Two of them met before.`]);
  });

  /* 8. Mark the claims that matter */
  const mark = o => open({ title: 'The fine print', how: `Your plan: ${esc(o.plan)} Highlight every claim that would cover it.`, icon: 'check', scene: 'pitch' }, async a => {
    const list = mix(o.claims); a.play.classList.add('col'); a.play.innerHTML = `<div class="patent"><h3>What is claimed is:</h3>${list.map((c, i) => `<button class="claim" data-ok="${c[0]}" aria-pressed="false"><b>${i + 1}.</b> <span>${esc(c[1])}</span></button>`).join('')}</div><button class="btn go" id="sub">Send to the lawyer</button>`;
    a.play.addEventListener('click', e => { const b = e.target.closest('.claim'); if (b) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); beep(420); } });
    await Promise.race([a.tap('#sub'), a.clock(45, () => false)]); let wrong = 0; a.play.querySelectorAll('.claim').forEach(b => { if ((b.getAttribute('aria-pressed') === 'true') !== (b.dataset.ok === '1')) wrong++; });
    a.end({ stars: wrong ? wrong < 3 ? 2 : 1 : 3, ok: wrong === 0 }, wrong ? ['Close enough to worry', 'Two claims cover you: the one on your target and the one on your disease.'] : ['Two claims, exactly', 'The one on your target and the one on your disease. The horse is safe.']);
  });

  /* 9. Pitch: hold their attention, then answer */
  const pitch = o => open({ title: o.inv.name, head: `“${o.inv.line}”`, how: 'Three slides. Hit “Say it” while they are listening. Then answer one question.', scene: 'pitch', face: o.face, prize: o.prize }, async a => {
    let hits = 0; a.play.classList.add('col');
    a.play.innerHTML = `<div class="room pitch" style="background-image:url(assets/pitch.webp)"><div class="slide"><small id="sn"></small><b id="st"></b></div>${o.face}<p class="react" id="re"></p></div><div class="att"><i class="zone" id="zone"></i><b id="ptr"></b></div><div class="ends"><span>Checking phone</span><span>Listening</span><span>Checking phone</span></div><button class="btn go" id="say">Say it</button>`;
    for (let i = 0; i < 3; i++) {
      const w = 30 - i * 5, z = 12 + Math.random() * (76 - w); $('#zone').style.cssText = `left:${z}%;width:${w}%`; $('#sn').textContent = `Slide ${i + 1} of 3`; $('#st').textContent = o.slides[i]; $('#re').textContent = ''; a.note(`${hits} landed`); let x = 0, stop = false; const btn = $('#say'); btn.disabled = false; const h = () => { stop = true; }; btn.addEventListener('click', h, { once: true }); const sp = .55 + i * .16;
      await a.clock(12, (dt, t) => { const q = (t * sp) % 2; x = (q > 1 ? 2 - q : q) * 100; $('#ptr').style.left = x + '%'; return stop; }); btn.disabled = true; const hit = stop && x >= z - 1 && x <= z + w + 1; if (hit) hits++; beep(...(hit ? [600, 800] : [220])); $('#re').textContent = hit ? pick(['Nods.', 'Puts the phone down.', '“Go on.”']) : pick(['“Sorry, one second.”', 'Is typing. Not to you.', '“Can you repeat all of that?”']); a.note(`${hits} landed`); await a.wait(850);
    }
    const ord = mix([0, 1, 2]); a.play.innerHTML = `<div class="qa">${o.face}<h2>“${o.inv.ask}”</h2><div class="stack">${ord.map(k => `<button class="opt" data-k="${k}">${o.inv.options[k]}</button>`).join('')}</div></div>`;
    const b = await a.tap('.opt'), k = +b.dataset.k; a.play.querySelectorAll('.opt').forEach(x => { x.disabled = true; x.classList.add(+x.dataset.k === o.inv.right ? 'right' : x === b ? 'wrong' : 'dim'); }); beep(...(k === o.inv.right ? [523, 659, 784] : [300, 240])); await a.wait(1100); a.finish({ answer: k, hits });
  });

  /* 10. Badge blackout: remember who is who */
  const badges = o => open({ title: 'Badge blackout', how: 'Look at the badges. Then the lights change, every badge flips over and you have to find the right person.', icon: 'badge', scene: 'conference', prize: o.prize }, async a => {
    let score = 0, last = ''; a.play.classList.add('col');
    for (let r = 0; r < 3; r++) {
      const q = o.asks[r], hs = mix([0, 1, 2, 3, 4, 5, 6]), ss = mix([0, 1, 2, 3, 4]), roles = mix([q[2], ...mix(o.bystanders).slice(0, 3)]), tops = mix([0, 1, 2, 3, 4, 5, 6, 7]);
      a.play.innerHTML = `<h2 class="q">Remember these four</h2><div class="guests">${roles.map((x, i) => `<button class="guest" data-ok="${+(x === q[2])}" disabled>${Art.walker({ s: ss[i], h: hs[i], t: tops[i], long: i % 2 || undefined }, 108)}<span class="tag"><b>${x}</b></span></button>`).join('')}</div><p class="s" id="gm">Round ${r + 1} of 3</p>`; a.note(`${score} found`);
      await a.clock(4.6 - r * .6, () => false); const gs = [...a.play.querySelectorAll('.guest')]; gs.forEach(g => g.classList.add('back')); beep(300);
      if (r) { await a.wait(450); const host = a.play.querySelector('.guests'), old = gs.map(g => g.getBoundingClientRect()); let i = 0, j = 3; if (r > 1) { i = Math.floor(Math.random() * 2); j = 2 + Math.floor(Math.random() * 2); } const kids = [...host.children]; const m = document.createComment(''); host.replaceChild(m, kids[i]); host.replaceChild(kids[i], kids[j]); host.replaceChild(kids[j], m); gs.forEach((g, n) => { const now = g.getBoundingClientRect(); g.animate([{ transform: `translate(${old[n].left - now.left}px,${old[n].top - now.top}px)` }, { transform: 'none' }], { duration: 650, easing: 'ease-in-out' }); }); await a.wait(680); }
      $('.q').textContent = o.fill(q[1]); gs.forEach(g => g.disabled = false); const b = await a.tap('.guest'), ok = +b.dataset.ok; gs.forEach(g => { g.disabled = true; g.classList.remove('back'); if (+g.dataset.ok) g.classList.add('yes'); else if (g === b) g.classList.add('no'); }); if (ok) { score++; last = q[3]; beep(660, 880); } else beep(220); $('#gm').textContent = ok ? q[3] : `That was the ${b.innerText.trim().toLowerCase()}. You talked for eleven minutes.`; a.note(`${score} found`); const n = el('btn go', r < 2 ? 'Next person' : 'Leave with dignity', 'button'); n.id = 'nx'; a.play.append(n); await a.tap('#nx');
    }
    a.finish({ stars: score, score, last });
  });

  /* 11. Swipe to hire */
  const swipe = o => open({ title: 'Swipe to hire', how: 'Swipe right to keep a CV, left to pass. Read the reference. It is the only honest line on the page.', icon: 'folder', scene: 'attic' }, async a => {
    const kept = []; let wrong = 0; a.play.classList.add('col');
    a.play.innerHTML = '<div class="deck" id="deck"></div><div class="row"><button class="btn no" data-s="0">Pass</button><button class="btn yes" data-s="1">Keep</button></div>'; const deck = $('#deck'), cards = o.cvs.map((c, i) => { const d = el('cv', `<span class="photo" style="--c:${['#8fd3ff', '#ffc4b0', '#d8c9ff', '#a8e7d4', '#ffe08a'][i % 5]}">${Art.walker(c.look, 118)}</span><h2>${esc(c.name)}</h2><small>${esc(c.type)}</small><p>${esc(c.cv)}</p><div class="ref"><small>Reference</small>${esc(c.ref)}</div><i class="mark keep">Keep</i><i class="mark pass">Pass</i>`); d.style.zIndex = 9 - i; d.style.setProperty('--n', i); d.dataset.ok = +!!c.id; deck.append(d); return d; });
    for (let i = 0; i < cards.length; i++) {
      a.note(`${i + 1} of ${cards.length}`); const d = cards[i], c = o.cvs[i]; d.classList.add('on'); cards.slice(i).forEach((x, n) => x.style.setProperty('--n', n));
      const keep = await new Promise(ok => {
        let x0 = null, dx = 0; d.style.touchAction = 'pan-y'; d.onpointerdown = e => { x0 = e.clientX; d.setPointerCapture?.(e.pointerId); d.style.transition = 'none'; }; d.onpointermove = e => { if (x0 === null) return; dx = e.clientX - x0; d.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; d.style.setProperty('--k', clamp(dx / 90, 0, 1)); d.style.setProperty('--p', clamp(-dx / 90, 0, 1)); };
        d.onpointerup = d.onpointercancel = () => { if (x0 === null) return; x0 = null; d.style.transition = ''; if (Math.abs(dx) > 80) ok(dx > 0); else { d.style.transform = ''; d.style.setProperty('--k', 0); d.style.setProperty('--p', 0); } dx = 0; };
        a.tap('[data-s]').then(b => ok(b.dataset.s === '1'));
      });
      d.style.transition = ''; d.style.transform = `translateX(${keep ? 130 : -130}%) rotate(${keep ? 18 : -18}deg)`; d.onpointerdown = d.onpointermove = d.onpointerup = null; if (keep) kept.push(c); if (keep !== !!c.id) wrong++; beep(keep ? 640 : 320); await a.wait(260);
      a.play.append(a.play.querySelector('.row')); // keeps the buttons last
    }
    a.finish({ stars: wrong === 0 ? 3 : wrong < 3 ? 2 : 1, kept, wrong });
  });

  /* 12. Legal is typing: repair the post, then find the humans */
  const legal = o => open({ title: 'Legal is typing', how: 'Tap the red words until the post is true. Then publish it and answer the real people. Ignore the bots.', icon: 'horn', scene: 'conference', prize: o.prize }, async a => {
    const words = o.draft.map(x => Array.isArray(x) ? { v: x, i: Math.floor(Math.random() * 2) } : x); a.play.classList.add('col');
    const show = () => { a.play.innerHTML = `<div class="tweet"><div class="row"><span class="fix">${o.face}</span><b>${esc(o.name)}</b></div><p>${words.map((w, i) => typeof w === 'string' ? esc(w) : `<button class="word" data-i="${i}">${esc(w.v[w.i])}</button>`).join(' ').replace(/ ([.,])/g, '$1')}</p></div><p class="s">You have ${esc(o.have)}. Say only that.</p><button class="btn go" id="pub">Publish</button>`; }; show(); a.note('Draft');
    await new Promise(ok => { a.play.onclick = e => { const b = e.target.closest('.word'); if (b) { const w = words[+b.dataset.i]; w.i = (w.i + 1) % w.v.length; beep(420 + w.i * 80); show(); } else if (e.target.closest('#pub')) { a.play.onclick = null; ok(); } }; });
    const good = words.every(w => typeof w === 'string' || w.i === w.v.length - 1), text = words.map(w => typeof w === 'string' ? w : w.v[w.i]).join(' ').replace(/ ([.,])/g, '$1');
    a.play.innerHTML = ''; const room = el('room full replies'); a.play.append(room); let hit = 0, bad = 0, at = 0, next = 0; const all = mix([...mix(o.readers).slice(0, 5).map(t => [1, t]), ...mix(o.bots).slice(0, 6).map(t => [0, t])]), W = room.clientWidth, H = room.clientHeight; a.note('0 answered');
    await a.clock(all.length * 1.15 + 2, (dt, t) => { if (t > next && at < all.length) { const q = all[at++]; next += 1.15; const b = el('reply', `<b>${q[0] ? pick(['Ana', 'Jo', 'Marek', 'Priya', 'Tom', 'Ewa']) : pick(['CryptoDoc', 'Winner_4471', 'AlphaGrind', 'RealElan'])}</b>${esc(q[1])}`, 'button'); b.dataset.ok = q[0]; b.style.left = Math.random() * (W - 222) + 'px'; b.style.top = 12 + (at % 6) * (H - 90) / 6 + 'px'; room.append(b); const end = setTimeout(() => b.remove(), 2700); b.onclick = () => { b.onclick = null; clearTimeout(end); if (q[0]) { hit++; beep(660, 880); b.classList.add('yes'); } else { bad++; beep(200); b.classList.add('no'); } a.note(`${hit} answered`); setTimeout(() => b.remove(), 380); }; } });
    const stars = !good ? 1 : hit >= 4 && !bad ? 3 : 2; a.end({ stars, good, text, hit }, good ? [`${hit} real ${hit === 1 ? 'reader' : 'readers'}`, bad ? `You also answered ${bad} ${bad === 1 ? 'bot' : 'bots'}. One of them owns a yacht now.` : 'And every word survives a lawyer.'] : ['It was popular', 'It was also wrong. Popular and wrong is a category at Legal.'], `<div class="quote">“${esc(text)}”</div>`);
  });

  return { torch, dates, listen, claims, pipette, twins, stamp, mark, pitch, badges, swipe, legal, starRow, pips, sound: f => { beep = f; }, busy: () => !!$('#game') && !$('#game').hidden };
})();
