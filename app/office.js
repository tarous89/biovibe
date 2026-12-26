// Everything about the player outside the lab: the account, the Rich In-Laws and the time on each screen.
// game.js hands over its tools (T). Buttons for things the server has not switched on are never drawn.
const Office = T => {
  const { $, esc, usd, ico, btn, show, close, push, toast, log, beep } = T, C = CONTENT, B = BALANCE, G = Engine, me = () => Net.me, ways = () => (Net.flags.ways || []).filter(w => w !== 'google' || !boxed()), price = c => '$' + (c / 100).toFixed(2);
  const guest = () => !Net.local && ways().length > 0 && !me()?.signed, needs = n => guest() && !!Net.flags.gate && G.gated(T.S, n, Net.flags.gate);
  let why = 'settings', address = '', then = null, ticket = '', shop = null, pick = null, adult = false, agree = false, again = null, from = 'fund';

  /* ---------- account ---------- */
  // Google refuses to sign anybody in inside a browser that belongs to another app. There its button would end on an error page, so it is not drawn.
  const boxed = () => { const u = navigator.userAgent; return /Twitter|FBA[NV]|Instagram|LinkedInApp|; ?wv\)/i.test(u) || /iP(hone|ad|od)/.test(u) && !/Safari\//.test(u); }, WAY = { x: 'X', google: 'Google', email: 'Email' };
  const TEXT = {
    wait: () => ['We tell you when it is done', 'The lab works without you. It does not know who to call.', 'Leave an address and we write if the result has waited 30 minutes for you. Your company is saved too.'],
    dry: () => ['We warn you in time', 'Salaries do not sleep. You do.', 'Leave an address and we write once a day what your team costs, until you are back. Your company is saved too.'],
    grant: () => ['Sign up to receive the grant', `<b class="grantsum">+${usd(G.foundation(T.S)?.cash || 0)}</b>from the ${G.GIVER}`, `It arrives as soon as you are signed up. No shares, no repayment. Once per account.`],
    gate: () => ['Who owns this?', `From here on, ${esc(G.drugName(T.S))} gets a patent. The form has a box for the owner. The box is empty.`, 'Sign up and everything you have built is yours on any phone. We also write when a finished job waits for you.'],
    board: () => ['The board wants a name', 'It has been burned before. Sign up, and nobody can take your place.', ''],
    store: () => ['Who is the money for?', 'The in-laws would like to know whose wedding it was. Save your company first.', ''],
    have: () => ['Welcome back', 'Use the same way in as last time. Your company is where you left it, and so is the smell.', ''],
    settings: () => ['Save your company', 'With an account you can play on from any phone. Without one, it lives in this browser only.', '']
  };
  const xlogo = '<svg class="xl" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.200 2.500h3.300l-7.300 8.300L22.800 21.500h-6.700l-5.300-6.900-6 6.900H1.500l7.800-8.900L1.100 2.500H8l4.800 6.300zm-1.200 17h1.800L7 4.300H5z"/></svg>';
  const glogo = '<svg class="xl" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z"/><path fill="#4285F4" d="M46.980 24.550c0-1.570-.150-3.090-.380-4.550H24v9.020h12.940c-.580 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z"/><path fill="#FBBC05" d="M10.530 28.590c-.480-1.450-.760-2.990-.760-4.590s.270-3.140.760-4.590l-7.980-6.190C.920 16.460 0 20.120 0 24c0 3.880.920 7.540 2.560 10.780l7.970-6.190z"/><path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z"/></svg>';
  function signin(reason = why, err = '', next = then) {
    why = reason; then = next; const [title, joke, text] = TEXT[why](), w = ways(), has = k => me()?.ways?.some(x => x.way === k); if (!err) log('signin_shown', { why, google: w.includes('google') || undefined });
    show('signin', title, `<p class="lead">${joke}</p>${text ? `<p>${text}</p>` : ''}${why === 'have' && boxed() && Net.flags.ways.includes('google') ? '<p>Did you sign up with Google? It does not work inside this app. Type the same address below and we send you a code.</p>' : ''}${w.includes('google') && !has('google') ? btn('viag', glogo + 'Continue with Google', 'gb') : ''}${w.includes('email') && !has('email') ? `<div class="field"><label for="mail">Email</label><input id="mail" type="email" inputmode="email" autocomplete="email" maxlength="120" value="${esc(address)}"></div><p class="err" id="merr" role="alert">${esc(err)}</p>${btn('mailcode', 'Send me a code', 'go')}` : `<p class="err" role="alert">${esc(err)}</p>`}
      ${w.includes('x') && !has('x') ? btn('viax', xlogo + 'Continue with X', 'xb') : ''}<p class="s">${w.includes('email') && !has('email') ? 'We use your email to let you in, and to write when a finished job waits for you, or once a day while salaries run. You can switch that off. No newsletter.' : 'We use it to let you in and for nothing else.'} We never post for you.</p>`, { art: Stage.scene(why === 'have' ? 'door' : why === 'gate' ? 'folders' : 'desk', { who: T.S?.face ?? T.F.face }), back: false, foot: btn('signlater', 'Cancel') });
  }
  function code(err = '') { show('code', 'Check your mail', `${why === 'grant' && G.foundation(T.S) ? `<p class="lead">One code away from your ${usd(G.foundation(T.S).cash)} grant</p>` : ''}<p>Six digits are on their way to <b>${esc(address)}</b>. They work once, for ten minutes.</p><div class="field"><label for="six">Code</label><input id="six" class="six" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="7"></div><p class="err" id="cerr" role="alert">${esc(err)}</p>${btn('mailagain', 'Send it again')}<p class="s">Nothing there? Look in the spam folder. It is full of other biotechs.</p>`, { back: 'signback', arrow: false, foot: btn('codego', 'Let me in', 'go') }); $('#six').focus({ preventScroll: true }); }
  // Somebody else's browser state must not survive a change of player.
  const reload = () => { T.reset(); location.reload(); };
  async function welcome(d, way) {
    log('signed_in', { way, fresh: !!d.fresh }); if (d.ticket) { ticket = d.ticket; return merge(); } if (!d.fresh || !T.S) { Net.sendEvents(true); return reload(); }
    await T.refresh(); beep('yes'); close(); toast('Saved', 'The company has an owner now. It is you.'); const f = then; then = null; if (f) push(f);
  }
  // X often comes back in another window. The window that was left behind asks who is playing as soon as somebody looks at it again.
  async function seen() {
    if (!guest()) return; const c = Net.company; await T.refresh(); if (guest()) return; if (Net.company !== c) return reload();
    const v = T.view; if (v === 'signin' || v === 'code') { close(); toast('Saved', 'The company has an owner now. It is you.'); const f = then; then = null; if (f) push(f); } else if (v === 'profile') T.profile();
  }
  async function merge(err = '') {
    show('merge', 'You have two companies', '<p>Looking them up…</p>'); let d; try { d = await Net.api('POST', '/v1/auth/choice', { ticket }); } catch (e) { return signin('settings', e.message); } if (T.view !== 'merge') return;
    const one = (k, c, t) => `<button class="item" data-act="keepone" data-k="${k}">${ico(k === 'here' ? 'home' : 'folder', 46)}<span><small>${t}</small><b>${esc(c?.name || 'No company')}</b><small>${c ? `In ${C.stages[c.stage - 1][0]}` : ''}</small></span><i class="chev"></i></button>`;
    show('merge', 'You have two companies', `<p class="lead">One founder, two garages. The bank finds this suspicious.</p><p>Pick the one that goes on. The other one is closed. Its bought cash, if there is any, comes with you.</p><div class="stack">${one('here', d.here, 'The one on this phone')}${one('there', d.there, 'The one in your account')}</div><p class="err" role="alert">${esc(err)}</p>`, { art: Stage.scene('bus:Which one', { who: T.S?.face || 0 }) });
  }
  async function away(way, b) { b.disabled = true; try { why === 'grant' ? sessionStorage.setItem(PROMISE, '1') : sessionStorage.removeItem(PROMISE); } catch (e) {} log('signin_' + way, { why }); await Net.flush(); Net.sendEvents(true); T.save(); location.href = '/v1/auth/' + way; }
  const act = {
    signin(d) { signin(d.k || 'settings', '', null); }, signlater() { log('signin_later', { why }); const f = why !== 'gate' && then; then = null; if (!f) return T.leave(); close(); push(f); }, signback() { signin(); },
    async mailcode(d, b) { address = $('#mail').value.trim(); if (!/^\S+@\S+\.\S{2,}$/.test(address)) { $('#merr').textContent = 'That does not look like an email address.'; return; } b.disabled = true; b.textContent = 'Sending…'; try { await Net.api('POST', '/v1/auth/email', { email: address }); log('signin_code', { why }); code(); } catch (e) { if (T.view === 'signin') signin(why, e.message); } },
    async mailagain(d, b) { b.disabled = true; try { await Net.api('POST', '/v1/auth/email', { email: address }); if (T.view === 'code') $('#cerr').textContent = 'A new one is on its way. The old one is void.'; } catch (e) { if (T.view === 'code') { $('#cerr').textContent = e.message; } } setTimeout(() => { b.disabled = false; }, 30000); },
    async codego(d, b) { const v = $('#six').value.replace(/\D/g, ''); if (v.length !== 6) { $('#cerr').textContent = 'It has six digits.'; return; } b.disabled = true; try { await Net.flush(); await welcome(await Net.api('POST', '/v1/auth/email/verify', { email: address, code: v }, 20000), 'email'); } catch (e) { if (T.view === 'code') { b.disabled = false; $('#cerr').textContent = e.message; } } },
    viax(d, b) { return away('x', b); }, viag(d, b) { return away('google', b); },
    async keepone(d, b) { if (!b.dataset.sure) { document.querySelectorAll('[data-act=keepone]').forEach(x => { delete x.dataset.sure; x.classList.remove('sel'); }); b.dataset.sure = 1; b.classList.add('sel'); b.querySelector('small:last-of-type').textContent = 'Tap again to keep this one'; return; } b.disabled = true; try { await Net.flush(); await Net.api('POST', '/v1/auth/choose', { ticket, keep: d.k }, 20000); reload(); } catch (e) { merge(e.message); } },
    async signout(d, b) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Sure? You can come back with the same sign-in'; return; } b.disabled = true; await Net.flush(); log('signed_out'); await Net.sendEvents(); try { await Net.api('POST', '/v1/auth/logout', {}); reload(); } catch (e) { b.disabled = false; toast('Not possible', e.message); } },
    /* ---------- the store ---------- */
    store(d) { from = d?.from || T.view || 'root'; log('store_opened', { from, need: need() || undefined }); till(); }, purchases() { purchases(); }, pack(d) { pick = pick === d.k ? null : d.k; if (pick) log('pack_picked', { pack: pick }); beep(480); page(true); $('.pack.sel')?.scrollIntoView({ block: 'nearest' }); }, instore() { log('store_left', { pack: pick || undefined }); const f = from === 'fund' && G.focus(T.S) ? T.fund : from === 'books' ? T.books : null; f ? f() : T.leave(); },
    async pay(d, b) {
      const p = packs().find(x => x.sku === pick), say = t => { const e = $('#serr'); if (e) e.textContent = t; }; if (!p) return; const age = !shop?.adult && !adult; log('pay_tapped', { pack: p.sku, cents: p.cents, next: age ? 'age' : !agree ? 'agree' : guest() ? 'sign_in' : 'stripe' }); if (age) return say('Please confirm your age first.'); if (!agree) return say('Please agree to the delivery first.');
      const sign = () => { stash(); signin('store', '', () => till(true)); }; if (guest()) return sign();
      b.disabled = true; b.textContent = 'Opening the payment page…'; try { await Net.flush(); const o = await Net.api('POST', '/v1/store/orders', { sku: p.sku, company: Net.company, cash: p.cash, adult: shop?.adult || adult, agree }, 25000); Net.sendEvents(true); T.save(); location.href = o.url; } catch (e) { log('pay_failed', { pack: p.sku, why: e.code || 'offline' }); if (e.code === 'sign_in') return sign(); if (T.view === 'inlaws') { await till(true); say(e.message); } }
    },
    async takekept(d, b) { b.disabled = true; try { await Net.flush(); await Net.api('POST', '/v1/store/take', {}); await arrived(); } catch (e) { b.disabled = false; toast('Not possible', e.message); } },
    dipyes() { const f = again; again = null; T.opts.dip = Net.company; close(); f?.(); }, dipno() { again = null; T.leave(); }
  };
  /* The five packs have a page of their own, behind one yellow button on the investor page, in the books and at the end of the runway. The amounts are known here, the server only adds what is left from an earlier company. */
  const packs = () => sells() ? G.packs(T.S) : [], chosen = () => packs().find(x => x.sku === pick), HOLD = 'biovibe.till', PROMISE = 'biovibe.grant';
  const stash = () => { try { sessionStorage.setItem(HOLD, JSON.stringify({ pick, adult, agree })); } catch (e) {} }, unstash = () => { try { const v = JSON.parse(sessionStorage.getItem(HOLD)); sessionStorage.removeItem(HOLD); return v; } catch (e) { return null; } };
  async function till(keep) {
    if (!sells()) return; if (!keep) { pick = null; adult = agree = false; } page(keep && T.view === 'inlaws'); if (keep) $('.pack.sel')?.scrollIntoView({ block: 'nearest' }); await ask();
  }
  async function ask() {
    if (!sells()) return; let d; try { await Net.flush(); d = await Net.api('GET', '/v1/store'); } catch (e) { return; } const was = JSON.stringify([shop?.open, shop?.adult, shop?.kept, shop?.preview]); shop = d; if (['inlaws', 'books'].includes(T.view) && was !== JSON.stringify([d.open, d.adult, d.kept, d.preview])) T.view === 'books' ? T.books(true) : page(true);
  }
  // What the next step costs beyond the cash there is. A pack below that says so.
  const need = () => { const S = T.S, L = S && G.active(S).filter(n => !S.jobs[n] && !S.st[n].ready).map(n => G.study(S, n, S.st[n].i)); return L?.length ? Math.max(0, Math.min(...L) - S.cash) : 0; };
  const kept = () => sells() && shop?.open && shop.kept ? `<button class="item" data-act="takekept">${ico('letter', 46)}<span><b>They kept something for you</b><small>What was left from your last company</small></span><b class="in">+${usd(shop.kept.cash)}</b></button>` : '';
  function page(keep) {
    if (shop && !shop.open) return show('inlaws', 'Rich In-Laws', '<p>They are not answering right now. Somebody is getting married.</p>', { back: 'instore' }); const all = packs(), p = chosen(), short = need();
    show('inlaws', 'Rich In-Laws', `<p>${C.inlaws.line}</p>${shop?.preview ? '<p class="clue">Not sold in your country. You see it because playtest tools are on. A payment would be cancelled again.</p>' : ''}${kept()}
      <div class="stack">${all.map(x => { const [name, face, line, more] = C.inlaws.packs[x.sku]; return `<button class="item pack ${pick === x.sku ? 'sel' : ''}" data-act="pack" data-k="${x.sku}" aria-pressed="${pick === x.sku}">${Stage.face(face, 46)}<span><b>${name}</b><small>${x.cash < short ? 'Less than your next step' : line}</small>${pick === x.sku ? `<em>${more}</em>` : ''}</span><span class="offer1"><b class="in">+${usd(x.cash)}</b><b class="pricep">${price(x.cents)}</b></span></button>`; }).join('')}</div><p class="s">One payment, and you get exactly the amount shown.</p>
      ${p ? `<p class="s">${T.S.paidUsed ? '' : 'Your own money is always spent first. Once theirs is touched, the company moves from the Bootstrapped board to the Open one. '}It buys time and people. It cannot change what the biology does, and it cannot tell you the answers. Game cash has no value outside the game.</p>` : ''}`, { keep, back: 'instore', foot: counter() });
  }
  const counter = () => { const p = chosen(); return !p || shop && !shop.open ? '' : `${shop?.adult ? '' : `<label class="check">I am 18 or older <input type="checkbox" id="adult" ${adult ? 'checked' : ''}></label>`}<label class="check fine">${C.inlaws.agree} <input type="checkbox" id="agree" ${agree ? 'checked' : ''}></label><p class="err" id="serr" role="alert"></p>${btn('pay', `Pay ${price(p.cents)} for ${usd(p.cash)}`, 'go')}<p class="s mid">One Stripe payment. No subscription. Salaries use this money too, also while you are away.</p>`; };
  const SAID = { paid: 'Paid', pending: 'Waiting for the bank', cancelled: 'Cancelled, nothing was taken', failed: 'Did not go through', refunded: 'Refunded', disputed: 'Disputed' };
  async function purchases() { show('purchases', 'Purchases', '<p>Looking for the receipts…</p>'); let d; try { d = await Net.api('GET', '/v1/store'); } catch (e) {} if (T.view !== 'purchases') return; show('purchases', 'Purchases', d?.orders.length ? `<div class="book">${d.orders.map(o => `<div><span>${esc(B.packages.find(p => p.sku === o.pack)?.name || o.pack)}, ${usd(o.cash)}<br><small>${new Date(o.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}. ${SAID[o.status] || o.status}</small></span><b>${price(o.cents)}</b></div>`).join('')}</div><p class="s">Stripe sends the receipt to the address you typed on the payment page.</p>` : '<p>You have not bought anything. The in-laws respect that, in their way.</p>'); }
  async function arrived() { const had = new Set(T.S?.feed.map(f => f.id)); await T.refresh(); close(); const f = T.S?.feed.find(x => x.kind === 'bought' && !had.has(x.id)) || T.S?.feed.find(x => x.kind === 'bought' && !x.seen); if (f) { log('money_arrived'); T.present([f]); } else toast('It is waiting for you', 'Open the Rich In-Laws.'); }
  // Back from the payment page. The address proves nothing, so the server is asked.
  async function order(id, backed) {
    log('pay_back', { how: backed ? 'back' : 'done' });
    show('order', 'One moment', '<p>The bank is counting it. The bank counts everything twice.</p>', { art: Stage.scene('cashrain', { who: T.S?.face || 0, face: 106 }) });
    for (let i = 0; i < 20 && T.view === 'order'; i++) {
      let d; try { d = await Net.api('GET', '/v1/store/orders/' + id); } catch (e) { d = null; } if (T.view !== 'order') return;
      if (d?.status === 'paid') return arrived(); if (d && d.status !== 'pending') return show('order', 'No money moved', `<p>${d.status === 'cancelled' ? 'The payment was cancelled. Nothing was taken.' : 'The payment did not go through. Nothing was taken.'}</p>`, { foot: btn('close', 'Back to work', 'go') });
      if (backed) { close(); return toast('Nothing was bought', 'The in-laws pretend they did not notice.'); } await new Promise(ok => setTimeout(ok, 1500));
    }
    if (T.view === 'order') show('order', 'The bank takes its time', '<p>The payment is not confirmed yet. You can go on playing. The money arrives by itself when it is.</p>', { foot: btn('close', 'Back to work', 'go') });
  }
  // The first time bought cash would be spent, the player hears what that means.
  function dips(cost, f) {
    const S = T.S; if (Net.local || !S.paid || S.paidUsed || S.keep || T.opts.dip === Net.company || cost <= S.cash - S.paid) return false; again = f;
    show('dip', 'This is their money', `<p class="lead">You have ${usd(S.cash - S.paid)} of your own. The rest comes from the in-laws.</p><p>If you spend it, the company leaves the Bootstrapped board and competes on the Open one. Nothing else changes, except dinner.</p>`, { art: Stage.scene('cashrain', { who: S.face, face: 106 }), back: 'dipno', foot: btn('dipyes', 'Spend it', 'go') + btn('dipno', 'Not yet') }); return true;
  }
  const sells = () => !Net.local && !!Net.flags.store && !!T.S && !T.S.end;
  // The one way to the packs. It glows on the investor page and shows the real price before the tap.
  const door = at => sells() && !(shop && !shop.open) ? `<button class="item inlaw" data-act="store" data-from="${at}">${Stage.face(106, 50)}<span><b>Rich In-Laws</b><small>Unlimited resources. You choose how much to accept</small></span><b class="pricep">Buy from ${price(packs()[0].cents)}</b></button>` : '';
  const account = () => { if (Net.local || !ways().length) return ''; const m = me(), more = ways().filter(w => !m?.ways?.some(x => x.way === w)); return `<h2>Account</h2>${m?.signed ? `<div class="book">${m.ways.map(w => `<div><span>${WAY[w.way]}</span><b class="wrapb">${esc(w.label)}</b></div>`).join('')}</div>${more.length ? btn('signin', more.length > 1 ? 'Add another way to sign in' : more[0] === 'email' ? 'Add an email address' : 'Add ' + WAY[more[0]], '', 'data-k="settings"') : ''}${btn('purchases', 'Purchases')}${btn('signout', 'Sign out')}` : btn('signin', 'Save your company', 'go', 'data-k="settings"')}`; };
  const thrift = () => T.S.paid > 0 ? `<label class="check">Spend only my own money <input type="checkbox" id="o_keep" ${T.S.keep ? 'checked' : ''}></label>` : '';
  // No pop-up asks for an account. There is a button on a running job and the foundation's grant.
  const callable = () => guest() && ways().includes('email'), told = () => !Net.local && !!me()?.mail;
  // The grant for signing up: once per founder, the server checks it. It stands first on the investor page, and it is the big button wherever the next step costs more than there is.
  const offer = () => !Net.local && ways().length && !me()?.granted && G.foundation(T.S) || null, shown = new Set();
  const offered = (from, g) => { const k = Net.company + from; if (!shown.has(k)) { shown.add(k); log('grant_shown', { from, stage: g.n, cash: g.cash, guest: guest(), short: g.short }); } };
  const foundation = at => { const g = offer(); if (!g) return ''; offered(at, g); return `<button class="item gift" data-act="foundation" data-from="${at}">${ico('papers', 46)}<span><b>${guest() ? 'Sign up to receive the grant' : 'Take the grant'}</b><small>${G.GIVER}. ${!g.short ? 'Once per account' : g.left > 0 ? `Pays this step and leaves ${usd(g.left)}` : 'It goes towards this step'}</small></span><b class="in">+${usd(g.cash)}</b></button>`; };
  // Empty when the grant would not be enough for this price
  const rescue = (from, price) => { const g = offer(); if (!g || G.purse(T.S) + g.cash < price) return ''; offered(from, g); return btn('foundation', guest() ? `Sign up and get ${usd(g.cash)}` : `Take the ${usd(g.cash)} grant`, 'go', `data-from="${from}"`); };
  // Runs after the sign-in too. Without an account by then, the player is back where they were.
  function claimGrant(then_) { if (guest() || !offer()) return then_(); const o = T.run('signup'); me().granted = true; log('grant_taken', { cash: o.out[0].cash }); T.present(o.out); push(then_); }
  // What the address says after X, Google or the payment page
  function arrivals() {
    const u = new URLSearchParams(location.search), keys = ['signed', 'new', 'choose', 'signin', 'order', 'back']; if (!keys.some(k => u.has(k))) return; const v = Object.fromEntries(keys.map(k => [k, u.get(k)])); keys.forEach(k => u.delete(k)); history.replaceState(null, '', location.pathname + (u.size ? '?' + u : ''));
    if (v.choose) { ticket = v.choose; push(() => merge()); } else if (v.signed) { log('signed_in', { way: v.signed, fresh: !!v.new }); toast(v.new ? 'Saved' : 'Welcome back', v.new ? 'The company has an owner now. It is you.' : 'Your company is where you left it.'); const h = unstash(); let owed = false; try { owed = !!sessionStorage.getItem(PROMISE); sessionStorage.removeItem(PROMISE); } catch (e) {} if (owed && !h?.pick) push(() => claimGrant(() => {})); if (h?.pick) push(() => { ({ pick, adult } = h); agree = !!v.new && h.agree; till(true); }); }
    else if (v.signin) push(() => signin(T.S ? 'settings' : 'have', { cancelled: 'You turned round at the door. That is fine.', expired: 'That took too long. Try once more.', taken: 'That one already belongs to another account.', google: 'Google did not answer. Try again or use your email.', unverified: 'Google has not checked that address yet. Use your email instead.', code_first: 'That address has an account already. Sign in with a code first, then add Google in your profile.', link: 'That link is too old. Sign in with your email instead.', other: 'Somebody else is signed in here. Sign out first, then use the link again.' }[v.signin] || 'X did not answer. Try again or use your email.')); else if (/^[0-9a-f-]{36}$/.test(v.order || '')) push(() => order(v.order, !!v.back));
  }

  /* ---------- time on each screen: counted only while somebody is there ---------- */
  // Browsers inside other apps often close without a word. So the first half minute on the start page is sent in steps: one second, then every three.
  let steps = 0, on = '', ms = 0, last = Date.now(), touched = Date.now(); for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart']) addEventListener(e, () => { touched = Date.now(); }, { passive: true, capture: true });
  const out = () => { if (on && ms > 300) Net.event('screen', { s: on, ms: Math.round(ms), look: `pixel-${T.opts.dark ? 'dark' : 'light'}` }); ms = 0; };
  function clock(name) { const t = Date.now(), gap = t - last; last = t; if (name !== on) { out(); on = name; } if (!document.hidden && gap < 2000 && t - touched < 90000) ms += gap; if (ms > 60000) out(); else if (name === 'land' && ms >= (steps ? 3000 : 1000) && steps < 11) { steps++; out(); Net.sendEvents(); } }
  const origin = () => { let ref = ''; try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {} if (ref === location.hostname || ref === 'checkout.stripe.com') ref = ''; const s = Math.min(screen.width, screen.height), touch = matchMedia('(pointer: coarse)').matches; return { first: 1, device: !touch ? 'computer' : s < 600 ? 'phone' : 'tablet', ref: ref.slice(0, 60) || undefined, ...Object.fromEntries([['utm', 'utm_source'], ['campaign', 'utm_campaign'], ['ad', 'utm_content']].map(([k, u]) => [k, new URLSearchParams(location.search).get(u)?.slice(0, 40) || undefined])) }; };
  return { act, seen, signin, needs, guest, callable, told, foundation, rescue, claimGrant, till, ask, kept, dips, door, sells, account, thrift, arrivals, clock, out, origin, adult: v => { adult = v; $('#serr').textContent = ''; }, agree: v => { agree = v; $('#serr').textContent = ''; } };
};
