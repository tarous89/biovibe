// The Rich In-Laws: game cash for real money, with Stripe Checkout. Four packs, one-time payments, no card data here.
// The card is only authorised at first. Money is taken after the order, the amount and any country limit have been checked.
// Cash arrives in the game when Stripe confirms the payment to this server. The page the player comes back to proves nothing.
const { q, tx } = require('./db.js'), crypto = require('crypto'), P = require('./play.js'), M = require('./mail.js'), G = require('../app/engine.js'), C = require('../app/content.js'), { BALANCE: B } = require('../app/data.js');
const E = process.env, TEST = !E.RENDER && E.NODE_ENV !== 'production', API = (TEST && E.STRIPE_BASE) || 'https://api.stripe.com', on = !!(E.STRIPE_SECRET_KEY && E.STRIPE_WEBHOOK_SECRET), trial = /_test_/.test(E.STRIPE_SECRET_KEY || ''); // with a test key anybody could pay with Stripe's public test card, so only playtest tools open the store
// Open everywhere. STORE_COUNTRIES can limit it to a list of country codes, for the visitor, the card and the billing address. "none" closes it.
const LIST = (E.STORE_COUNTRIES || '').trim().toUpperCase(), countries = LIST && !['*', 'ALL'].includes(LIST) ? new Set(LIST.split(/[^A-Z]+/).filter(c => c.length === 2)) : null;
const no = (status, message, code) => { throw new P.Refused(status, message, code); }, open = async () => on && countries?.size !== 0 && (await P.setting('store')) !== false, sold = c => !countries || countries.has(String(c || '').toUpperCase()), buys = c => !trial && sold(c), usd = n => '$' + Math.round(n).toLocaleString('en-US');
// The fields below are written for this version of Stripe's API. Read its changelog before raising it.
const VERSION = '2026-09-30.endive';
const flat = (o, pre = '', out = new URLSearchParams()) => { for (const [k, v] of Object.entries(o)) { const n = pre ? `${pre}[${k}]` : k; if (v && typeof v === 'object') flat(v, n, out); else if (v !== undefined) out.append(n, String(v)); } return out; };
async function stripe(method, path, o, key) {
  const r = await fetch(API + '/v1/' + path + (method === 'GET' && o ? '?' + flat(o) : ''), { method, signal: AbortSignal.timeout(15000), headers: { authorization: `Bearer ${E.STRIPE_SECRET_KEY}`, 'stripe-version': VERSION, ...(method === 'POST' ? { 'content-type': 'application/x-www-form-urlencoded' } : {}), ...(key ? { 'idempotency-key': key } : {}) }, body: method === 'POST' ? flat(o || {}).toString() : undefined }), d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(Error(`stripe ${r.status} ${d.error?.type || ''} ${d.error?.code || ''} ${d.error?.param || ''} ${String(d.error?.message || '').replace(/\b(sk|rk|pk|whsec)_\S+/g, '[key]').slice(0, 300)}`), { stripe: r.status, code: d.error?.code }); return d;
}
const company = async (c, pid, id, lock) => (await c.query(`select id, player_id, state from company where player_id = $1 and closed_at is null ${id ? 'and id = $2' : ''} order by created_at desc limit 1 ${lock ? 'for update' : ''}`, id ? [pid, id] : [pid])).rows[0];
async function put(c, row, s) { await c.query('update company set state = $2, paid = $3, updated_at = now() where id = $1', [row.id, JSON.stringify(s), !!s.paidUsed]); }
const note = (c, pid, id, name, data) => c.query("insert into play_event (player_id, company_id, name, source, version, data) values ($1, $2, $3, 'server', $4, $5)", [pid, id, name, String(C.version), data]);

/* ---------- what the shop shows ---------- */
async function shop(pid, country, tools) {
  const here = buys(country), r = pid && await company({ query: q }, pid), s = r && G.load(r.state), me = pid && (await q('select signed_at, adult_at, kept_rounds::float8 as kept from player where id = $1', [pid])).rows[0], show = await open() && (here || tools);
  const orders = pid ? (await q("select id, pack, cents, currency, cash, status, created_at from purchase where player_id = $1 and status not in ('new', 'expired') order by created_at desc limit 50", [pid])).rows : [];
  return { open: !!show, here, country: country || null, preview: show && !here || undefined, signed: !!me?.signed_at, adult: !!me?.adult_at, packs: show && s && !s.end ? G.packs(s) : [], kept: me?.kept > 0.001 && s && !s.end ? { rounds: me.kept, cash: Math.round(me.kept * G.mediumRound(G.worthAt(s))) } : null, orders };
}
// Managed Payments is off: we are the seller, as the terms say, and not Stripe. It is on by default in the account and does not allow the fields below.
const page = (id, o, home) => ({ mode: 'payment', client_reference_id: id, metadata: { order: id }, managed_payments: { enabled: false }, allowed_payment_method_types: ['card'], billing_address_collection: 'required', expires_at: Math.floor(Date.now() / 1000) + 3600,
  line_items: [{ quantity: 1, price_data: { currency: 'usd', unit_amount: o.cents, product_data: { name: `BioVibe: ${o.name}`, description: `${usd(o.cash)} of game cash. It can only be used in the game and has no value outside it.` } } }], payment_intent_data: { capture_method: 'manual', metadata: { order: id }, description: `BioVibe ${o.name}` }, success_url: `${home}/?order=${id}`, cancel_url: `${home}/?order=${id}&back=1` });
async function order(pid, b, country, tools, home) {
  if (!await open()) no(503, 'The in-laws are not answering right now. Nothing was charged.', 'closed'); if (!buys(country) && !tools) no(403, 'The in-laws do not send money to your country.', 'country');
  const pack = B.packages.find(p => p.sku === b.sku) || no(400, 'Pick one.'), me = (await q('select signed_at, adult_at from player where id = $1', [pid])).rows[0]; if (!me?.signed_at) no(403, 'Save your company first. The money needs somebody to belong to.', 'sign_in');
  if (!me.adult_at && b.adult !== true) no(400, 'You have to be 18 or older to buy.', 'adult'); if (b.agree !== true) no(400, 'Please agree to the delivery first.', 'agree');
  const r = await company({ query: q }, pid, b.company), s = r && G.load(r.state); if (!s || s.end) no(400, 'This company does not need money any more.'); const o = G.packs(s).find(p => p.sku === pack.sku); if (!o.open) no(400, 'They do not know you well enough for that one.'); if (b.cash !== o.cash) no(409, 'The offer has changed. Look at it once more.', 'changed'); if (!me.adult_at) await q('update player set adult_at = now() where id = $1', [pid]);
  const id = (await q("insert into purchase (player_id, company_id, pack, cents, currency, status, cash, rounds, country, agreed, agreed_at, expires_at) values ($1, $2, $3, $4, 'usd', 'new', $5, $6, $7, $8, now(), now() + interval '1 hour') returning id", [pid, r.id, o.sku, o.cents, o.cash, o.rounds, country || null, C.inlaws.agree])).rows[0].id;
  try {
    const x = await stripe('POST', 'checkout/sessions', page(id, o, home), 'order-' + id);
    await q("update purchase set status = 'pending', provider_id = $2, session_url = $3, updated_at = now() where id = $1", [id, x.id, x.url]); await note({ query: q }, pid, r.id, 'checkout', { pack: o.sku, cents: o.cents }); return { id, url: x.url };
  } catch (e) { console.error('checkout', e.message); await q("update purchase set status = 'failed', why = 'checkout', updated_at = now() where id = $1", [id]); return no(503, 'The payment page did not open. Nothing was charged.', 'stripe'); }
}

/* ---------- a payment ends one way or the other. Safe to call again at any time ---------- */
const over = (id, status, why) => q("update purchase set status = $2, why = $3, updated_at = now() where id = $1 and status in ('new', 'pending')", [id, status, why || null]);
async function settle(id) {
  const o = (await q('select * from purchase where id = $1', [id])).rows[0]; if (!o || o.status !== 'pending' || !o.provider_id) return o?.status;
  const x = await stripe('GET', 'checkout/sessions/' + encodeURIComponent(o.provider_id), { expand: ['payment_intent.latest_charge'] }); if (x.status === 'open') return 'pending'; if (x.status === 'expired') { await over(id, 'expired'); return 'expired'; }
  let pay = x.payment_intent; if (!pay || typeof pay !== 'object') return 'pending'; const card = pay.latest_charge?.payment_method_details?.card, bill = x.customer_details?.address?.country, stop = async why => { if (pay.status === 'requires_capture') await stripe('POST', `payment_intents/${pay.id}/cancel`, {}, 'cancel-' + id); await over(id, 'cancelled', why); await note({ query: q }, o.player_id, o.company_id, 'payment_cancelled', { pack: o.pack, why }); return 'cancelled'; };
  if (pay.status === 'canceled') { await over(id, 'cancelled', 'stripe'); return 'cancelled'; } if (!['requires_capture', 'succeeded'].includes(pay.status)) return 'pending';
  if (x.client_reference_id !== id || x.amount_total !== o.cents || pay.amount !== o.cents || String(x.currency).toLowerCase() !== o.currency) { console.error('order does not match its payment', id); return stop('amount'); }
  if (pay.status === 'requires_capture') { if (!sold(bill) || !sold(card?.country)) return stop('country'); pay = await stripe('POST', `payment_intents/${pay.id}/capture`, {}, 'capture-' + id); if (pay.status !== 'succeeded') return 'pending'; }
  const done = await tx(async c => {
    if (!(await c.query("update purchase set status = 'paid', intent_id = $2, country = $3, paid_at = now(), updated_at = now() where id = $1 and status = 'pending' returning 1", [id, pay.id, bill || null])).rows[0]) return 'paid'; if (!o.player_id) return 'paid';
    const r = o.company_id && await company(c, o.player_id, o.company_id, true), s = r && G.load(r.state); if (s && !s.end) { G.credit(s, Math.max(s.clock, Date.now()), o.pack, o.cash, +o.rounds); await put(c, r, s); } else await c.query('update player set kept_rounds = kept_rounds + $2 where id = $1', [o.player_id, o.rounds]);
    await note(c, o.player_id, r?.id || null, 'paid', { pack: o.pack, cents: o.cents, cash: o.cash }); return 'paid';
  });
  confirm(id, x).catch(e => console.error('confirmation', e.message)); return done; // the cash never waits for the email
}
// The confirmation of the order, with the words the buyer agreed to. It goes to the address typed at Stripe, which is not stored here.
const esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
function receipt(o) {
  const name = B.packages.find(p => p.sku === o.pack)?.name || o.pack, day = d => new Date(d).toISOString().slice(0, 16).replace('T', ' ') + ' UTC', rows = [['Order', o.id], ['Paid', day(o.paid_at)], ['Item', `${name}, ${usd(o.cash)} of game cash, delivered to your company`], ['Total price', `$${(o.cents / 100).toFixed(2)} (${o.currency.toUpperCase()}), one payment, no subscription`], ['Sold by', 'Atlas Consulting, Grunewaldstr. 12, 10823 Berlin, Germany']];
  const what = 'Game cash is a fictional token. It works only in BioVibe, has no value outside the game and cannot be paid out.', agreed = `Before paying, on ${day(o.agreed_at)}, you agreed to this:`, end = 'This purchase is final. If something is missing, write to contact@biovibe.fun with the order number.', terms = 'https://biovibe.fun/terms';
  return { subject: `Your BioVibe order: ${name}`, text: `Thank you for your order.\n\n${rows.map(r => r.join(': ')).join('\n')}\n\n${what}\n\n${agreed}\n"${o.agreed}"\n\n${end}\n\nTerms: ${terms}\n\nBioVibe`,
    html: `<div style="font:16px/1.5 Arial,sans-serif;color:#172e47;max-width:480px;margin:0 auto;padding:24px"><p style="font-size:22px;font-weight:700;margin:0 0 16px">BioVibe</p><p>Thank you for your order.</p><table style="border-collapse:collapse;font-size:15px">${rows.map(r => `<tr><td style="padding:4px 14px 4px 0;vertical-align:top;color:#566b80">${esc(r[0])}</td><td style="padding:4px 0">${esc(r[1])}</td></tr>`).join('')}</table><p>${esc(what)}</p><p>${esc(agreed)}</p><p style="background:#ffe08a;border:2px solid #172e47;border-radius:12px;padding:12px 16px">${esc(o.agreed)}</p><p>${esc(end)}</p><p><a href="${terms}" style="color:#172e47">Terms of Service</a></p></div>` };
}
async function confirm(id, session) {
  if (!M.on) return; const o = (await q("select * from purchase where id = $1 and paid_at is not null and agreed is not null and mailed_at is null", [id])).rows[0]; if (!o) return;
  const to = (session || await stripe('GET', 'checkout/sessions/' + encodeURIComponent(o.provider_id))).customer_details?.email; if (!to) return console.error('confirmation: no address for an order');
  if (await M.send(to, receipt(o), 'order-' + id)) await q('update purchase set mailed_at = now() where id = $1', [id]);
}
// A refund or a dispute takes back bought cash that is still unspent. Never earned cash, never below zero.
async function takeBack(intent, share, status) {
  return tx(async c => {
    const o = (await c.query("select * from purchase where intent_id = $1 and paid_at is not null for update", [intent])).rows[0]; if (!o) return; const goal = +o.rounds * Math.min(1, Math.max(0, share)); let left = goal - +o.reversed, got = 0; await c.query('update purchase set status = $2, reversed = greatest(reversed, $3), updated_at = now() where id = $1', [o.id, status, goal]); if (left <= 1e-6 || !o.player_id) return;
    const kept = +(await c.query('select kept_rounds from player where id = $1 for update', [o.player_id])).rows[0].kept_rounds, a = Math.min(kept, left); if (a > 0) { await c.query('update player set kept_rounds = greatest(0, kept_rounds - $2) where id = $1', [o.player_id, a]); left -= a; got += a; }
    const r = left > 1e-6 && await company(c, o.player_id, null, true), s = r && G.load(r.state); if (s?.paid > 0) { const part = Math.min(1, left / s.paidR); got += s.paidR * part; G.debit(s, Math.round(s.paid * part)); await put(c, r, s); }
    await c.query('update purchase set taken = taken + $2 where id = $1', [o.id, got]); await note(c, o.player_id, r?.id || null, 'refunded', { pack: o.pack, status });
  });
}
const giveBack = intent => tx(async c => { const o = (await c.query("select * from purchase where intent_id = $1 and status = 'disputed' for update", [intent])).rows[0]; if (!o) return; await c.query("update purchase set status = 'paid', reversed = 0, taken = 0, updated_at = now() where id = $1", [o.id]); if (o.player_id) await c.query('update player set kept_rounds = kept_rounds + $2 where id = $1', [o.player_id, o.taken]); });
// What is left from an earlier company, whenever the player wants it
const take = pid => tx(async c => { const r = await company(c, pid, null, true), s = r && G.load(r.state), kept = +(await c.query('select kept_rounds from player where id = $1 for update', [pid])).rows[0].kept_rounds; if (!s || s.end || kept < 0.001) no(400, 'There is nothing to pick up.'); const cash = Math.round(kept * G.mediumRound(G.worthAt(s))); G.credit(s, Math.max(s.clock, Date.now()), 'kept', cash, kept); await put(c, r, s); await c.query('update player set kept_rounds = 0 where id = $1', [pid]); return { cash }; });

/* ---------- Stripe calls ---------- */
function signed(raw, head) {
  const parts = String(head || '').split(',').map(x => x.trim().split('=')), t = parts.find(p => p[0] === 't')?.[1], want = crypto.createHmac('sha256', E.STRIPE_WEBHOOK_SECRET).update(`${t}.`).update(raw).digest();
  return !!t && Math.abs(Date.now() / 1000 - t) < 300 && parts.some(p => { if (p[0] !== 'v1') return false; const b = Buffer.from(p[1] || '', 'hex'); return b.length === want.length && crypto.timingSafeEqual(b, want); });
}
async function webhook(raw, head) {
  if (!on) no(404, 'Not here.'); if (!signed(raw, head)) no(400, 'Not signed.'); const e = JSON.parse(raw.toString('utf8')), d = e.data?.object || {}; if ((await q('select 1 from stripe_event where id = $1', [String(e.id)])).rows[0]) return;
  if (/^checkout\.session\.(completed|expired|async_payment_succeeded|async_payment_failed)$/.test(e.type)) { const id = d.metadata?.order; if (/^[0-9a-f-]{36}$/.test(id || '')) await settle(id); }
  else if (e.type === 'charge.refunded' && d.payment_intent) await takeBack(d.payment_intent, d.amount_refunded / d.amount, 'refunded'); else if (e.type === 'charge.dispute.created' && d.payment_intent) await takeBack(d.payment_intent, 1, 'disputed'); else if (e.type === 'charge.dispute.closed' && d.status === 'won' && d.payment_intent) await giveBack(d.payment_intent);
  await q('insert into stripe_event (id, type) values ($1, $2) on conflict do nothing', [String(e.id), String(e.type)]);
}
// Payments nobody reported, for example because a call from Stripe got lost, and confirmations that did not go out
async function tidy() { if (!on) return; await q("update purchase set status = 'failed', updated_at = now() where status = 'new' and created_at < now() - interval '1 hour'"); for (const r of (await q("select id from purchase where status = 'pending' and created_at < now() - interval '4 minutes' order by created_at limit 40")).rows) await settle(r.id).catch(e => console.error('settle', e.message)); for (const r of (await q("select id from purchase where agreed is not null and mailed_at is null and paid_at between now() - interval '3 days' and now() - interval '1 minute' order by paid_at limit 20")).rows) await confirm(r.id).catch(e => console.error('confirmation', e.message)); }

/* ---------- routes ---------- */
const routes = ['/v1/store'];
async function handle(k, x) {
  const { who, tools, body, limit, home, json } = x, country = String(x.q.headers['cf-ipcountry'] || '').toUpperCase();
  if (k === 'GET /v1/store') return json(200, await shop(x.pid, country, tools));
  if (k === 'POST /v1/store/orders') { limit('order', 12, 3600); return json(201, await order(who(), await body(), country, tools, home)); }
  if (k === 'POST /v1/store/take') { await body(); return json(200, await take(who())); }
  const m = /^GET \/v1\/store\/orders\/([0-9a-f-]{36})$/.exec(k); if (m) { limit('orders', 90, 300); const mine = (await q('select id, status, pack, cash from purchase where id = $1 and player_id = $2', [m[1], who()])).rows[0]; if (!mine) no(404, 'Not here.'); if (mine.status === 'pending') mine.status = await settle(mine.id).catch(e => { console.error('settle', e.message); return 'pending'; }); return json(200, mine); }
  no(404, 'Not here.');
}
// Said once at the start, because a wrong key or a missing webhook shows nowhere else. No key and no id is written down.
const EVENTS = ['checkout.session.completed', 'checkout.session.expired', 'checkout.session.async_payment_succeeded', 'checkout.session.async_payment_failed', 'charge.refunded', 'charge.dispute.created', 'charge.dispute.closed'];
// Until Stripe has opened a payment page for a real order, one is opened at the start and closed again at once. Nobody can pay on it.
async function trialPage(home) {
  if ((await q('select 1 from purchase where provider_id is not null limit 1')).rows[0]) return '';
  try { const x = await stripe('POST', 'checkout/sessions', page('trial', { name: 'Test of the payment page', cents: 499, cash: 1 }, home)); await stripe('POST', `checkout/sessions/${x.id}/expire`, {}); return ' · payment page opens'; } catch (e) { return ` · PAYMENT PAGE DOES NOT OPEN: ${e.message}`; }
}
async function checkup(home) {
  if (!on) return ''; const what = trial ? 'test key, store open with playtest tools only' : 'live key';
  try { const d = await stripe('GET', 'webhook_endpoints', { limit: 100 }), w = d.data.find(x => x.url === home + '/v1/webhooks/stripe' && x.status === 'enabled'), miss = w && !w.enabled_events.includes('*') ? EVENTS.filter(e => !w.enabled_events.includes(e)) : []; return `stripe: ${what} · webhook ${!w ? 'NOT FOUND for ' + home + '/v1/webhooks/stripe' : miss.length ? 'misses ' + miss.join(', ') : 'complete'}${await trialPage(home)}`; } catch (e) { return `stripe: ${what} · could not be checked (${e.status || e.message})`; }
}
module.exports = { receipt, checkup, here: q => buys(q.headers['cf-ipcountry']), get enabled() { return open(); }, get where() { return countries ? [...countries].join(' ') : 'all countries'; }, routes, handle, webhook, tidy };
