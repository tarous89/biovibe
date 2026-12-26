// The start page. This small file comes first, so the picture, the words and the button stand while the rest of the game is still on its way.
// game.js draws the same page from here. What is tapped before the game is there is kept and done as soon as it is.
const Start = (() => {
  // Somebody who taps an ad finds its joke again: the same picture and words, then the way into the game. The key is the start of utm_content in the link.
  const JOKES = {
    pvalue: { scene: 'envelope:p = 0.051', head: 'p = 0.051. What do you tell the board?', line: 'First you need a board. You have $300K, a garage and a drug that might work.' },
    '8percent': { scene: 'grave:PLS-101', head: 'About 8% of drugs that enter trials get approved', line: 'Yours is still in a garage, with $300K. Think it would make it?' },
    theranope: { scene: 'closet:Everything fine', head: 'This shortcut saves $75,000. Nobody is checking.', line: 'You have $300K and a garage. It will sound reasonable.' },
    croreply: { scene: 'chat:Our scope~Their drug', head: 'The CRO finally responded', line: 'The proposal is for a different company’s drug. You run the company now.' },
    lablife: { scene: 'dish:Hi everyone', head: 'The antibody arrived. It binds to everything.', line: 'Now make it a drug. You have $300K and a garage.' }
  };
  // The other messages of the test. The two true stories have their sources in docs/v1/GROWTH.md, entry 10.
  const MESSAGES = {
    garage: { head: 'You have $300K, a garage and a drug that might work', line: 'It will not be enough.' },
    viagra: { scene: 'crate:Heart drug~Not that', head: 'Viagra was meant to be a heart drug', line: 'It disappointed. Then volunteers reported a side effect. What will your molecule turn into?' },
    startup: { scene: 'press:Worth $2.6B~Trial failed', head: 'A startup bought a drug for $5M and grew to $2.6B', line: 'Then the trial failed. You have $300K and a garage. Do it better.' }
  };
  const q = k => new URLSearchParams(location.search).get(k) || '', ad = () => Object.keys(JOKES).find(k => q('utm_content').startsWith(k));
  // One start page with one button. A test changes its words or its look. It never adds a question, a choice or a screen before the company (DESIGN-RULES rule 31).
  // A visitor from an ad keeps the words they got. Somebody who was here before the test sees the page they know and is not counted. “try=viagra” in the link shows one page without counting it.
  // The look is no longer part of the test: the player chooses it (see “light and dark” in game.js).
  const PAGES = ['joke', 'garage', 'viagra', 'startup'], tried = () => PAGES.find(k => k === q('try').split('-')[0]);
  const arm = (F, known) => tried() || (known && !F.arm ? PAGES[0] : F.arm ||= PAGES[Math.floor(Math.random() * PAGES.length)]);
  const GEAR = `<svg class="mono" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.200"/><path d="M10.300 2.500h3.400l.5 2.700 1.800.75 2.300-1.550 2.400 2.400-1.550 2.300.75 1.800 2.700.5v3.400l-2.700.5-.75 1.800 1.550 2.300-2.400 2.400-2.300-1.550-1.800.75-.5 2.700h-3.400l-.5-2.700-1.800-.75-2.300 1.550-2.400-2.400 1.550-2.300-.75-1.800-2.700-.5v-3.400l2.700-.5.75-1.800L3.300 6.800l2.400-2.400L8 5.950l1.800-.75z"/></svg>`;
  // The pictures are stills, a few kilobytes each, made by tools/build-start.js. Stage.live() lets them move once the game is there.
  const still = (cls, name, live, more = '') => `<img class="${cls}" src="assets/start-${name}.webp" data-live="${live}" alt="" fetchpriority="high" ${more}>`;
  // ways: how somebody can sign in, undefined while nobody knows yet, null without a server
  function html(F, known, ways) {
    const a = ad(), message = a ? arm(F, known) : 'garage', m = message === 'joke' ? JOKES[a] : MESSAGES[message];
    const hero = m.scene ? still('scenec', m.scene.split(':')[0], m.scene, 'style="width:auto"') : [[1, 24, 96, 9], [5, 74, 97, 12], [3, 50, 90, 10]].map(([f, x, y, d]) => `<span class="mover" style="left:${x}%;top:${y}%;--d:${d}s">${still('pawn', 'p' + f, f, 'width="76" height="92" style="width:84px"')}</span>`).join('');
    return `<div class="land"><div class="hero ${m.scene ? 'ad' : ''}"><h1 class="logo">BioVibe</h1><button class="gear" data-act="looks" aria-label="Light or dark">${GEAR}</button>
  ${hero}</div>
  <div class="landfoot"><h2>${m.head}</h2><p class="mid">${m.line}</p><button class="btn go" data-act="start" >${a ? 'Start your biotech' : 'Start as a guest'}</button>${a ? '<p class="s legal">Free. No download, no account to start.</p>' : ''}<p class="s legal">By starting, you agree to the <a href="/terms">Terms</a>. We record how you play. <a href="/privacy">Privacy Policy</a></p>${ways === null ? '' : `<p class="s legal">${!ways || ways.length ? '<button class="link" data-act="signin" data-k="have">I already have an account</button> ' : ''}<button class="link" data-act="claim">I have a code</button></p>`}</div></div>`;
  }

  /* ---------- before the game is there ---------- */
  const sid = Math.random().toString(36).slice(2, 12).padEnd(4, '0'), my = { JOKES, MESSAGES, PAGES, GEAR, sid, ad, tried, html, drawn: null, arm: undefined, ready() {}, done() {} };
  // Two records that must not wait for the game: the page stood on the screen, and somebody tapped before the game was there.
  const tell = (n, name, data) => { if (!/^http/.test(location.protocol)) return; try { fetch('/v1/events', { method: 'POST', keepalive: true, credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sid, events: [{ n, t: Date.now(), name, data }] }) }).catch(() => {}); } catch (e) {} };
  let d = null; try { d = JSON.parse(localStorage.getItem('biovibe.v4')); } catch (e) {}
  const root = document.querySelector('#root'); if (d?.S || d?.page && d.page !== 'land' || d?.net?.company) return my; // a company or a half-made one: the game draws that itself
  const th = q('theme'), dark = !d?.opts?.chose && (th === 'dark' || th === 'light') ? th === 'dark' : !!d?.opts?.dark, F = { arm: d?.F?.arm?.split('-')[0] }; if (!PAGES.includes(F.arm)) F.arm = undefined;
  if (!F.arm) try { const k = sessionStorage.getItem('biovibe.arm'); if (!d && PAGES.includes(k)) F.arm = k; } catch (e) {} // a reload before the game was there keeps the words
  document.body.classList.toggle('night', dark); root.innerHTML = my.drawn = html(F, !!d); root.dataset.tab = 'land0'; my.arm = F.arm; try { if (F.arm) sessionStorage.setItem('biovibe.arm', F.arm); } catch (e) {}
  tell(0, 'page_shown', { ms: Math.round(performance.now()), seen: !document.hidden, page: ad() && !tried() && F.arm || undefined, look: `pixel-${dark ? 'dark' : 'light'}`, width: innerWidth, height: innerHeight, touch: matchMedia('(pointer: coarse)').matches, utm: q('utm_source').slice(0, 40) || undefined, campaign: q('utm_campaign').slice(0, 40) || undefined, ad: q('utm_content').slice(0, 40) || undefined });
  // How far loading gets, for those whose game never comes up: they left, it took more than eight seconds, or a file broke. Nothing is sent once the game is there.
  { const t = { files: 0 }, name = u => String(u || '').replace(/^.*\/|\?.*$/g, '').slice(0, 40), state = more => ({ ...t, at: name([...document.scripts].at?.(-1)?.src), ms: Math.round(performance.now()), net: navigator.connection?.effectiveType, ...more }), sent = {};
    const send = (n, what, more) => { if (sent[what]) return; sent[what] = 1; tell(n, what, state(more)); };
    const mine = u => String(u || '').startsWith(location.origin), file = e => /script/i.test(e.target?.tagName) && mine(e.target.src) ? name(e.target.src) : '', loaded = e => { const f = file(e); if (f) t.files++; };
    const broke = e => { const f = file(e); if (f) send(900001, 'load_failed', { file: f }); else if (e.message && mine(e.filename)) send(900001, 'load_failed', { why: String(e.message).slice(0, 120), file: name(e.filename) }); };
    const left = () => { if (document.hidden) send(900002, 'load_left', { drawn: t.drawn }); }, gone = () => send(900002, 'load_left', { drawn: t.drawn }), slow = setTimeout(() => send(900003, 'load_slow', {}), 8000);
    document.addEventListener('load', loaded, true); addEventListener('error', broke, true); document.addEventListener('visibilitychange', left); addEventListener('pagehide', gone);
    my.done = () => { my.done = () => {}; clearTimeout(slow); document.removeEventListener('load', loaded, true); removeEventListener('error', broke, true); document.removeEventListener('visibilitychange', left); removeEventListener('pagehide', gone); };
    my.drew = () => { t.drawn = true; }; }
  let want = null;
  const tap = e => { const b = e.target.closest('[data-act]'); if (!b) return; if (!want) tell(1, 'early_tap', { act: b.dataset.act, ms: Math.round(performance.now()) }); want = b.dataset.act; if (want === 'start') { b.textContent = 'Opening…'; b.setAttribute('aria-busy', 'true'); } };
  root.addEventListener('click', tap);
  my.ready = () => { my.ready = () => {}; my.drew(); root.removeEventListener('click', tap); if (!want) return; const b = root.querySelector(`[data-act=${want}]`); if (want === 'start') { b.textContent = ad() ? 'Start your biotech' : 'Start as a guest'; b.removeAttribute('aria-busy'); } b.click(); };
  return my;
})();
