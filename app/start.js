// The start page. This small file comes first, so the picture, the words and the button stand while the rest of the game is still on its way.
// game.js draws the same page from here. What is tapped before the game is there is kept and done as soon as it is.
const Start = (() => {
  // The ads, known by the start of utm_content in the link.
  const ADS = ['pvalue', '8percent', 'theranope', 'croreply', 'lablife'], q = k => new URLSearchParams(location.search).get(k) || '', ad = () => ADS.find(k => q('utm_content').startsWith(k));
  // One start page with one button. A test changes its words, its picture or its look. It never adds a question, a choice or a screen before the company (DESIGN-RULES rule 31).
  // The test of 26 December 2026: a visitor from an ad gets one of these four pages by chance and keeps it. Somebody who was here before the test sees the page of today and is not counted.
  // “try=board” in the link shows one page without counting it. Everybody without an ad sees GARAGE. The plan is in docs/v1/GROWTH.md.
  const PAGES = ['today', 'ad', 'play', 'board'], tried = () => PAGES.find(k => k === q('try'));
  const arm = (F, known) => tried() || (known && !F.arm ? PAGES[0] : F.arm ||= PAGES[Math.floor(Math.random() * PAGES.length)]);
  // The numbers of all players, written into the page by the server (server/index.js). Without them the board says nothing about others.
  const tally = () => { const [started, best, approved] = (document.querySelector('meta[name=tally]')?.content || '').split(',').map(Number); return started > 0 && approved >= 0 ? { started, best, approved } : null; }, many = n => n.toLocaleString('en-US');
  const GARAGE = { hero: () => walkers(), head: 'You have $300K, a garage and a drug that might work', line: 'It will not be enough.' };
  const PAGE = {
    // A true story. Its source is in docs/v1/GROWTH.md, entry 10.
    today: { cls: 'ad', hero: () => still('scenec', 'crate', SCENE, 'style="width:auto"'), head: 'Viagra was meant to be a heart drug', line: 'It disappointed. Then volunteers reported a side effect. What will your molecule turn into?' },
    // The first picture of the ads goes on: same words, same number, same founder. BIO, Clinical Development Success Rates 2011 to 2020
    ad: { cls: 'odds', hero: () => `<p class="claim">Drugs that enter trials and get approved:</p><div class="ray"><b>8%</b>${still('pawn', 'p1', 1, 'width="76" height="92" style="width:100%"')}<small>BIO, 2011 to 2020, Phase I to approval</small></div>`, head: 'Would yours make it?', line: 'It’s a game. You have $300K, a garage and one drug.', go: 'Run a biotech and find out' },
    // Three moments of the real game. The stills are there at once, the clips follow when the game has loaded (tools/build-clips.js).
    play: { cls: 'reel', hero: () => ['hire', 'decide', 'regret'].map(k => { const f = `assets/start-${k}${document.body.classList.contains('night') ? '-dark' : ''}`; return `<img src="${f}.webp" data-clip="${f}-clip.webp" width="240" height="400" alt="">`; }).join(''), head: 'Hire. Decide. Regret it.', line: 'A game about getting one drug approved before the money runs out.' },
    board: { cls: 'stats', hero: () => { const t = tally(); return walkers() + (t ? `<dl class="board"><div><dt>Companies started</dt><dd>${many(t.started)}</dd></div><div><dt>Furthest stage</dt><dd>${t.best} of 10</dd></div><div class="${t.approved ? 'in' : 'late'}"><dt>Drugs approved</dt><dd>${many(t.approved)}</dd></div></dl>` : ''); },
      get head() { const t = tally(); return !t ? 'Can you get one drug approved?' : t.approved ? `Only ${many(t.approved)} of ${many(t.started)} got a drug approved` : 'Nobody has got a drug approved yet'; }, line: 'A game as hard as the real thing. You get $300K and a garage.', get go() { const t = tally(); return t && !t.approved ? 'Be the first' : 'Start your biotech'; } }
  };
  const SCENE = 'crate:Heart drug~Not that';
  const GEAR = `<svg class="mono" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.200"/><path d="M10.300 2.500h3.400l.5 2.700 1.800.75 2.300-1.550 2.400 2.400-1.550 2.300.75 1.800 2.700.5v3.400l-2.700.5-.75 1.800 1.550 2.300-2.400 2.400-2.300-1.550-1.800.75-.5 2.700h-3.400l-.5-2.700-1.800-.75-2.300 1.550-2.400-2.400 1.550-2.300-.75-1.800-2.700-.5v-3.400l2.700-.5.75-1.800L3.300 6.800l2.400-2.400L8 5.950l1.800-.75z"/></svg>`;
  // The pictures are stills, a few kilobytes each, made by tools/build-start.js. Stage.live() lets them move once the game is there.
  const still = (cls, name, live, more = '') => `<img class="${cls}" src="assets/start-${name}.webp" data-live="${live}" alt="" fetchpriority="high" ${more}>`;
  const walkers = () => [[1, 24, 96, 9], [5, 74, 97, 12], [3, 50, 90, 10]].map(([f, x, y, d]) => `<span class="mover" style="left:${x}%;top:${y}%;--d:${d}s">${still('pawn', 'p' + f, f, 'width="76" height="92" style="width:84px"')}</span>`).join('');
  // ways: how somebody can sign in, undefined while nobody knows yet, null without a server
  function html(F, known, ways) {
    const a = ad() || tried(), m = a ? PAGE[arm(F, known)] : GARAGE;
    return `<div class="land"><div class="hero ${m.cls || ''}"><h1 class="logo">BioVibe</h1><button class="gear" data-act="looks" aria-label="Light or dark">${GEAR}</button>
  ${m.hero()}</div>
  <div class="landfoot"><h2>${m.head}</h2><p class="mid">${m.line}</p><button class="btn go" data-act="start" >${a ? m.go || 'Start your biotech' : 'Start as a guest'}</button>${a ? '<p class="s legal">Free. No download, no account to start.</p>' : ''}<p class="s legal">By starting, you agree to the <a href="/terms">Terms</a>. We record how you play. <a href="/privacy">Privacy Policy</a></p>${ways === null ? '' : `<p class="s legal">${!ways || ways.length ? '<button class="link" data-act="signin" data-k="have">I already have an account</button> ' : ''}<button class="link" data-act="claim">I have a code</button></p>`}</div></div>`;
  }
  // The clips take the place of their stills once they have arrived. Nobody waits for them, and nothing moves for somebody who asked for less motion.
  function roll() { if (document.body.classList.contains('calm') || matchMedia('(prefers-reduced-motion:reduce)').matches) return; document.querySelectorAll('img[data-clip]').forEach(i => { const c = new Image(), src = i.dataset.clip; delete i.dataset.clip; c.onload = () => { i.src = src; }; c.src = src; }); }

  /* ---------- before the game is there ---------- */
  // When a file breaks while loading, the page loads once more by itself (mend, below). The second load goes on as the same visit: same number, same words, and a tap on Start still counts.
  const ONCE = 'biovibe.once'; let kept = null; try { kept = JSON.parse(sessionStorage.getItem(ONCE)); if (kept?.sid) sessionStorage.setItem(ONCE, '{}'); } catch (e) {}
  const again = !!kept?.sid, sid = again ? kept.sid : Math.random().toString(36).slice(2, 12).padEnd(4, '0'), my = { seq: again ? 1000 : 1, SCENE, PAGES, GEAR, sid, ad, tried, html, roll, drawn: null, arm: undefined, ready() {}, done() {} };
  // Two records that must not wait for the game: the page stood on the screen, and somebody tapped before the game was there.
  const tell = (n, name, data) => { if (!/^http/.test(location.protocol)) return; try { fetch('/v1/events', { method: 'POST', keepalive: true, credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sid, events: [{ n, t: Date.now(), name, data }] }) }).catch(() => {}); } catch (e) {} };
  let d = null; try { d = JSON.parse(localStorage.getItem('biovibe.v4')); } catch (e) {}
  const root = document.querySelector('#root'); if (d?.S || d?.page && d.page !== 'land' || d?.net?.company) return my; // a company or a half-made one: the game draws that itself
  const th = q('theme'), dark = !d?.opts?.chose && (th === 'dark' || th === 'light') ? th === 'dark' : !!d?.opts?.dark, F = { arm: d?.F?.arm }; if (!PAGES.includes(F.arm)) F.arm = undefined;
  if (!F.arm) try { const k = sessionStorage.getItem('biovibe.arm'); if ((!d || again) && PAGES.includes(k)) F.arm = k; } catch (e) {} // a reload before the game was there keeps the words
  document.body.classList.toggle('night', dark); root.innerHTML = my.drawn = html(F, !!d); root.dataset.tab = 'land0'; my.arm = F.arm; try { if (F.arm) sessionStorage.setItem('biovibe.arm', F.arm); } catch (e) {}
  if (!again) tell(0, 'page_shown', { ms: Math.round(performance.now()), seen: !document.hidden, page: ad() && !tried() && F.arm || undefined, look: `pixel-${dark ? 'dark' : 'light'}`, width: innerWidth, height: innerHeight, touch: matchMedia('(pointer: coarse)').matches, utm: q('utm_source').slice(0, 40) || undefined, campaign: q('utm_campaign').slice(0, 40) || undefined, ad: q('utm_content').slice(0, 40) || undefined });
  let want = null, label = '';
  // How far loading gets, for those whose game never comes up: they left, it took more than eight seconds, or a file broke. Nothing is sent once the game is there.
  { const t = { files: 0 }, name = u => String(u || '').replace(/^.*\/|\?.*$/g, '').slice(0, 40), state = more => ({ ...t, at: name([...document.scripts].at?.(-1)?.src), ms: Math.round(performance.now()), net: navigator.connection?.effectiveType, ...more }), sent = {};
    const send = (n, what, more) => { if (sent[what]) return; sent[what] = 1; tell(n + (again ? 10 : 0), what, state(more)); };
    const mine = u => String(u || '').startsWith(location.origin), file = e => /script/i.test(e.target?.tagName) && mine(e.target.src) ? name(e.target.src) : '', loaded = e => { const f = file(e); if (f) t.files++; };
    let bad = '';
    const broke = e => { const f = file(e); if (f) { bad ||= e.target.src; send(900001, 'load_failed', { file: f }); } else if (e.message && mine(e.filename)) { bad ||= e.filename; send(900001, 'load_failed', { why: String(e.message).slice(0, 120), file: name(e.filename) }); } };
    // All files have had their turn and the game did not come up because one of them broke: get that file afresh, then load the page again. Once per visit, never offline, and not while the server's own reload is on its way (server/index.js).
    const mend = async () => { if (!bad || t.drawn || kept || window.again_ || !navigator.onLine) return; try { if (!(await fetch(bad, { cache: 'reload' })).ok || t.drawn) return; sessionStorage.setItem(ONCE, JSON.stringify({ sid, want })); send(900004, 'load_again', {}); sent.load_left = 1; location.reload(); } catch (e) {} };
    document.addEventListener('DOMContentLoaded', () => setTimeout(mend, 100));
    const left = () => { if (document.hidden) send(900002, 'load_left', { drawn: t.drawn }); }, gone = () => send(900002, 'load_left', { drawn: t.drawn }), slow = setTimeout(() => send(900003, 'load_slow', {}), 8000);
    document.addEventListener('load', loaded, true); addEventListener('error', broke, true); document.addEventListener('visibilitychange', left); addEventListener('pagehide', gone);
    my.done = () => { my.done = () => {}; clearTimeout(slow); document.removeEventListener('load', loaded, true); removeEventListener('error', broke, true); document.removeEventListener('visibilitychange', left); removeEventListener('pagehide', gone); };
    my.drew = () => { t.drawn = true; }; }
  const busy = b => { if (b.getAttribute('aria-busy') !== 'true') label = b.textContent; b.textContent = 'Opening…'; b.setAttribute('aria-busy', 'true'); };
  const tap = e => { const b = e.target.closest('[data-act]'); if (!b) return; if (!want) tell(1, 'early_tap', { act: b.dataset.act, ms: Math.round(performance.now()) }); want = b.dataset.act; if (want === 'start') busy(b); };
  if (again && kept.want) { const b = root.querySelector(`[data-act=${kept.want}]`); if (b) { want = kept.want; if (want === 'start') busy(b); } }
  root.addEventListener('click', tap);
  my.ready = () => { my.ready = () => {}; my.drew(); root.removeEventListener('click', tap); if (!want) return; const b = root.querySelector(`[data-act=${want}]`); if (want === 'start') { b.textContent = label; b.removeAttribute('aria-busy'); } b.click(); };
  return my;
})();
