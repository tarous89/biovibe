// Stand-ins for Resend, X and Stripe, for the tests. They only answer what the server asks, and they check how it asks.
const http = require('http'), crypto = require('crypto'), SECRET = 'whsec_test';
const text = q => new Promise(ok => { let s = ''; q.on('data', d => s += d); q.on('end', () => ok(s)); });
async function start() {
  const f = { mails: [], x: { id: '4242', username: 'founder_x' }, codes: new Map(), sessions: new Map(), calls: [], card: 'US', bill: 'US', skew: 0, mailDown: false, stripeDown: false };
  const srv = http.createServer(async (q, r) => {
    const u = new URL(q.url, 'http://x'), b = await text(q), out = (s, o) => { r.writeHead(s, { 'content-type': 'application/json' }); r.end(JSON.stringify(o)); }, form = new URLSearchParams(b); f.calls.push(`${q.method} ${u.pathname}`);
    if (u.pathname === '/emails') { if (f.mailDown) return out(429, { name: 'daily_quota_exceeded' }); if (q.headers.authorization !== 'Bearer re_test') return out(401, {}); const key = q.headers['idempotency-key']; if (!key || !f.mails.some(m => m.key === key)) f.mails.push({ ...JSON.parse(b), key }); return out(200, { id: 'm' }); }
    if (u.pathname === '/i/oauth2/authorize') { const code = crypto.randomBytes(6).toString('hex'), p = u.searchParams; f.codes.set(code, { challenge: p.get('code_challenge'), to: p.get('redirect_uri') }); f.asked = Object.fromEntries(p); r.writeHead(302, { location: `${p.get('redirect_uri')}?${f.deny ? 'error=access_denied' : 'code=' + code}&state=${p.get('state')}` }); return r.end(); }
    if (u.pathname === '/2/oauth2/token') { const c = f.codes.get(form.get('code')); f.codes.delete(form.get('code')); const ok = c && q.headers.authorization === 'Basic ' + Buffer.from('xid:xsecret').toString('base64') && crypto.createHash('sha256').update(form.get('code_verifier')).digest('base64url') === c.challenge && form.get('redirect_uri') === c.to; return ok ? out(200, { access_token: 'tok' }) : out(400, { error: 'invalid_request' }); }
    if (u.pathname === '/2/users/me') return q.headers.authorization === 'Bearer tok' ? out(200, { data: { ...f.x, name: 'Name nobody stores' } }) : out(401, {});
    if (f.stripeDown) return out(500, { error: { type: 'api_error' } }); let m;
    if (u.pathname.startsWith('/v1/') && q.headers.authorization !== 'Bearer sk_test') return out(401, { error: { type: 'auth' } });
    if (q.method === 'POST' && u.pathname === '/v1/checkout/sessions') { const id = 'cs_' + crypto.randomBytes(6).toString('hex'), s = { id, url: `${f.url}/pay/${id}`, status: 'open', client_reference_id: form.get('client_reference_id'), metadata: { order: form.get('metadata[order]') }, amount_total: +form.get('line_items[0][price_data][unit_amount]'), currency: form.get('line_items[0][price_data][currency]'), form: Object.fromEntries(form), payment_intent: null, customer_details: null }; f.sessions.set(id, s); f.last = s; return out(200, s); }
    if ((m = /^\/v1\/checkout\/sessions\/(\w+)$/.exec(u.pathname))) return f.sessions.has(m[1]) ? out(200, f.sessions.get(m[1])) : out(404, { error: {} });
    if ((m = /^\/v1\/payment_intents\/(\w+)\/(capture|cancel)$/.exec(u.pathname))) { const s = [...f.sessions.values()].find(s => s.payment_intent?.id === m[1]); if (!s) return out(404, { error: {} }); s.payment_intent.status = m[2] === 'capture' ? 'succeeded' : 'canceled'; return out(200, s.payment_intent); }
    if ((m = /^\/pay\/(\w+)$/.exec(u.pathname))) { const s = f.sessions.get(m[1]), back = u.searchParams.has('back'); if (!back) f.pay(s); r.writeHead(302, { location: s.form[back ? 'cancel_url' : 'success_url'] }); return r.end(); }
    out(404, {});
  });
  f.pay = (s = f.last) => { s.status = 'complete'; s.customer_details = { email: 'payer@example.org', address: { country: f.bill } }; s.payment_intent = { id: 'pi_' + s.id.slice(3), status: 'requires_capture', amount: s.amount_total + f.skew, latest_charge: { payment_method_details: { card: { country: f.card } } } }; return s; };
  f.hook = (url, type, object, o = {}) => { const body = JSON.stringify({ id: o.id || 'evt_' + crypto.randomBytes(6).toString('hex'), type, data: { object } }), t = Math.floor(Date.now() / 1000) - (o.age || 0), sig = crypto.createHmac('sha256', o.secret || SECRET).update(`${t}.${body}`).digest('hex'); return fetch(url + '/v1/webhooks/stripe', { method: 'POST', headers: { 'content-type': 'application/json', 'stripe-signature': `t=${t},v1=${sig}` }, body }); };
  f.code = to => /\b(\d{6})\b/.exec([...f.mails].reverse().find(m => m.to[0] === to)?.text || '')?.[1];
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); f.url = `http://127.0.0.1:${srv.address().port}`; f.stop = () => { srv.closeAllConnections(); srv.close(); };
  f.env = { RESEND_API_KEY: 're_test', RESEND_BASE: f.url, X_CLIENT_ID: 'xid', X_CLIENT_SECRET: 'xsecret', X_BASE: f.url, X_GO: f.url + '/i/oauth2/authorize', STRIPE_SECRET_KEY: 'sk_test', STRIPE_WEBHOOK_SECRET: SECRET, STRIPE_BASE: f.url, ANALYTICS_PIN: 'pin-for-tests' };
  return f;
}
module.exports = { start };
