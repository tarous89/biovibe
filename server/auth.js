// Sign-in with an email code or with X. A guest stays the same player and only gets a way back in.
// A way of signing in that has no key is switched off and the game shows no button for it.
const { q, tx } = require('./db.js'), crypto = require('crypto'), P = require('./play.js');
const E = process.env, TEST = !E.RENDER && E.NODE_ENV !== 'production', base = (k, url) => (TEST && E[k]) || url; // other addresses only in tests
const MAIL = base('RESEND_BASE', 'https://api.resend.com'), XAPI = base('X_BASE', 'https://api.x.com'), XGO = base('X_GO', 'https://x.com/i/oauth2/authorize'), FROM = E.MAIL_FROM || 'BioVibe <hello@biovibe.fun>';
const ways = [E.RESEND_API_KEY && 'email', E.X_CLIENT_ID && E.X_CLIENT_SECRET && 'x'].filter(Boolean), sha = t => crypto.createHash('sha256').update(t).digest('hex'), token = n => crypto.randomBytes(n).toString('base64url');
const no = (status, message, code) => { throw new P.Refused(status, message, code); }, post = (url, o) => fetch(url, { method: 'POST', signal: AbortSignal.timeout(10000), ...o });

/* ---------- one identity, one player ---------- */
const open = async (c, id) => (await c.query('select id, name, stage from company where player_id = $1 and closed_at is null order by created_at desc limit 1', [id])).rows[0];
// Everything the guest did moves to the account. Two boards entries of one kind: the faster one stays.
async function join(c, guest, id) {
  await c.query('update company set player_id = $2 where player_id = $1', [guest, id]); await c.query('update play_event set player_id = $2 where player_id = $1', [guest, id]); await c.query('update visit set player_id = $2 where player_id = $1', [guest, id]);
  await c.query('delete from finish_result a using finish_result b where a.player_id in ($1, $2) and b.player_id in ($1, $2) and a.player_id <> b.player_id and a.season = b.season and a.paid = b.paid and (a.ms > b.ms or a.ms = b.ms and a.player_id = $1)', [guest, id]);
  await c.query('update finish_result set player_id = $2 where player_id = $1', [guest, id]); await c.query('update player a set created_at = least(a.created_at, b.created_at), staff = a.staff or b.staff from player b where a.id = $2 and b.id = $1', [guest, id]); await c.query('delete from player where id = $1', [guest]);
}
// The provider has confirmed who this is. Returns { player } or, when two companies meet, { choose, ticket }.
async function confirmed(pid, provider, subject, label) {
  return tx(async c => {
    await c.query('select pg_advisory_xact_lock(hashtext($1))', [provider + subject]); const had = (await c.query('select player_id from identity where provider = $1 and subject = $2', [provider, subject])).rows[0]?.player_id;
    if (had) await c.query('update identity set seen_at = now(), label = $3 where provider = $1 and subject = $2', [provider, subject, label]);
    if (had === pid && pid) return { player: pid }; const signed = pid && (await c.query('select signed_at from player where id = $1 for update', [pid])).rows[0]?.signed_at;
    if (!had) { const id = pid || (await c.query('insert into player default values returning id')).rows[0].id; if (signed && (await c.query('select 1 from identity where player_id = $1 and provider = $2', [id, provider])).rows[0]) no(409, provider === 'x' ? 'Your account already has an X profile.' : 'Your account already has an email address.');
      await c.query('insert into identity (provider, subject, player_id, label) values ($1, $2, $3, $4)', [provider, subject, id, label]); await c.query('update player set signed_at = coalesce(signed_at, now()), signed_with = coalesce(signed_with, $2) where id = $1', [id, provider]); return { player: id, fresh: true }; }
    if (!pid) return { player: had }; if (signed) no(409, 'That one already belongs to another account. Sign out first if you want to use it.', 'taken');
    const here = await open(c, pid), there = await open(c, had); if (!here || !there) { await join(c, pid, had); return { player: had }; }
    const ticket = token(24); await c.query('delete from merge_ticket where guest_id = $1 or expires_at < now()', [pid]); await c.query("insert into merge_ticket values ($1, $2, $3, $4, now() + interval '30 minutes')", [sha(ticket), pid, had, provider]); return { ticket };
  });
}
async function ticketOf(c, pid, t) { const m = (await c.query('select * from merge_ticket where key_hash = $1 and guest_id = $2 and expires_at > now()', [sha(String(t || '')), pid])).rows[0]; if (!m) no(400, 'That took too long. Sign in once more.', 'expired'); return m; }

/* ---------- email: six digits, ten minutes, one use ---------- */
const mail = t => { t = String(t || '').trim().toLowerCase(); if (t.length > 120 || !/^[^\s@<>"',;:()\\]+@[^\s@<>"',;:()\\]+\.[a-z0-9-]{2,}$/.test(t)) no(400, 'That does not look like an email address.'); return t; };
const letter = code => ({ subject: `${code} is your BioVibe code`, text: `Your code is ${code}\n\nType it into the game. It works once, for ten minutes.\n\nIf you did not ask for it, somebody mistyped their address. You can ignore this mail. No company will be founded in your name.\n\nBioVibe`,
  html: `<div style="font:16px/1.5 Arial,sans-serif;color:#172e47;max-width:440px;margin:0 auto;padding:24px"><p style="font-size:22px;font-weight:700;margin:0 0 16px">BioVibe</p><p>Your code is</p><p style="font-size:36px;font-weight:700;letter-spacing:6px;background:#ffe08a;border:2px solid #172e47;border-radius:12px;padding:12px 18px;display:inline-block;margin:4px 0 16px">${code}</p><p>Type it into the game. It works once, for ten minutes.</p><p style="color:#566b80;font-size:14px">If you did not ask for it, somebody mistyped their address. You can ignore this mail. No company will be founded in your name.</p></div>` });
async function sendCode(address) {
  const to = mail(address), code = String(crypto.randomInt(1e6)).padStart(6, '0');
  const r = (await q(`insert into login_code (email, code_hash, expires_at) values ($1, $2, now() + interval '10 minutes') on conflict (email) do update set code_hash = excluded.code_hash, expires_at = excluded.expires_at, tries = 0, sent = case when login_code.sent_at < now() - interval '1 hour' then 1 else login_code.sent + 1 end, sent_at = now()
    where login_code.sent_at < now() - interval '30 seconds' and (login_code.sent < 6 or login_code.sent_at < now() - interval '1 hour') returning sent`, [to, sha(code + to)])).rows[0];
  if (!r) no(429, 'A code is on its way already. Look in the spam folder too, or wait a minute.', 'slow_down');
  const a = await post(MAIL + '/emails', { headers: { authorization: `Bearer ${E.RESEND_API_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify({ from: FROM, to: [to], ...letter(code) }) }).catch(e => ({ ok: false, status: e.name }));
  if (!a.ok) { console.error('mail not sent', a.status, a.json ? String((await a.json().catch(() => ({}))).name || '') : ''); await q('delete from login_code where email = $1', [to]); no(503, 'The mail did not go out. Try again in a few minutes.', 'mail'); }
}
async function checkCode(pid, address, text) {
  const to = mail(address), code = String(text || '').replace(/\D/g, ''), r = (await q('update login_code set tries = tries + 1 where email = $1 and expires_at > now() and tries < 5 returning code_hash', [to])).rows[0];
  if (!r || code.length !== 6 || !crypto.timingSafeEqual(Buffer.from(r.code_hash), Buffer.from(sha(code + to)))) no(400, 'That code does not work. It may be older than ten minutes.', 'code');
  if (!(await q('delete from login_code where email = $1 and code_hash = $2 returning 1', [to, r.code_hash])).rows[0]) no(400, 'That code was used already.', 'code'); return confirmed(pid, 'email', to, to);
}

/* ---------- X: only who it is. Nothing is read, posted or kept beyond the number and the name ---------- */
function goX(home) {
  const state = token(18), verifier = token(48), u = new URL(XGO); for (const [k, v] of Object.entries({ response_type: 'code', client_id: E.X_CLIENT_ID, redirect_uri: home + '/v1/auth/x/callback', scope: 'users.read tweet.read', state, code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256' })) u.searchParams.set(k, v);
  return { to: u.href, keep: `${state}.${verifier}` };
}
async function fromX(pid, home, url, kept) {
  const [state, verifier] = String(kept || '').split('.'), got = url.searchParams.get('state') || ''; if (url.searchParams.get('error')) no(400, 'cancelled', 'cancelled'); if (!state || !verifier || got.length !== state.length || !crypto.timingSafeEqual(Buffer.from(got), Buffer.from(state)) || !url.searchParams.get('code')) no(400, 'state', 'expired');
  const a = await post(XAPI + '/2/oauth2/token', { headers: { authorization: 'Basic ' + Buffer.from(`${encodeURIComponent(E.X_CLIENT_ID)}:${encodeURIComponent(E.X_CLIENT_SECRET)}`).toString('base64'), 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'authorization_code', code: url.searchParams.get('code'), redirect_uri: home + '/v1/auth/x/callback', code_verifier: verifier }) }), t = await a.json().catch(() => ({}));
  if (!a.ok || !t.access_token) { console.error('x token', a.status, String(t.error || '')); no(502, 'x', 'x'); }
  const b = await fetch(XAPI + '/2/users/me', { signal: AbortSignal.timeout(10000), headers: { authorization: `Bearer ${t.access_token}` } }), m = await b.json().catch(() => ({})); if (!b.ok || !/^\d{1,30}$/.test(m.data?.id || '')) { console.error('x profile', b.status, String(m.title || m.reason || '')); no(502, 'x', 'x'); }
  return confirmed(pid, 'x', m.data.id, '@' + String(m.data.username || '').replace(/\W/g, '').slice(0, 20));
}

/* ---------- routes ---------- */
const routes = ['/v1/auth/'];
// k: "METHOD /path". x: what index.js lends us
async function handle(k, x) {
  const { pid, url, body, limit, session, cookie, jar, home, redirect, json } = x, on = w => ways.includes(w) || no(404, 'This way in is not open.', 'not_enabled');
  const into = async r => { if (r.ticket) return {}; await P.dropSession(jar.bv); return { 'set-cookie': await session(r.player) }; };
  switch (k) {
    case 'POST /v1/auth/email': { on('email'); limit('mail', 8, 900); limit('mailday', 30, 86400); await sendCode((await body()).email); return json(200, {}); }
    case 'POST /v1/auth/email/verify': { on('email'); limit('code', 20, 900); const b = await body(), r = await checkCode(pid, b.email, b.code); return json(200, { ticket: r.ticket, fresh: r.fresh }, await into(r)); }
    case 'GET /v1/auth/x': { on('x'); limit('x', 20, 900); const g = goX(home); return redirect(g.to, { 'set-cookie': cookie('bvx', g.keep, 1 / 96) }); }
    case 'GET /v1/auth/x/callback': { on('x'); limit('xback', 20, 900); const gone = cookie('bvx', '', 0); try { const r = await fromX(pid, home, url, jar.bvx), h = await into(r); return redirect(r.ticket ? '/?choose=' + r.ticket : '/?signed=x' + (r.fresh ? '&new=1' : ''), { 'set-cookie': [gone, h['set-cookie']].filter(Boolean) }); } catch (e) { if (!e.status) console.error('x', e.message); return redirect('/?signin=' + (e.code || 'x'), { 'set-cookie': gone }); } }
    case 'POST /v1/auth/choice': { const b = await body(), m = await ticketOf({ query: q }, pid, b.ticket), side = async id => { const c = await open({ query: q }, id); return c && { name: c.name, stage: c.stage }; }; return json(200, { here: await side(m.guest_id), there: await side(m.player_id) }); }
    case 'POST /v1/auth/choose': { const b = await body(); if (!['here', 'there'].includes(b.keep)) no(400, 'Pick one.'); const id = await tx(async c => { const m = await ticketOf(c, pid, b.ticket), off = await open(c, b.keep === 'here' ? m.player_id : m.guest_id); if (off) await P.shut(c, b.keep === 'here' ? m.player_id : m.guest_id, off.id); await join(c, m.guest_id, m.player_id); return m.player_id; }); return json(200, {}, await into({ player: id })); }
    case 'POST /v1/auth/logout': { await body(); await P.dropSession(jar.bv); return json(200, {}, { 'set-cookie': cookie('bv', '', 0) }); }
  }
  no(404, 'Not here.');
}
const tidy = async () => { await q("delete from login_code where sent_at < now() - interval '1 day'"); await q('delete from merge_ticket where expires_at < now()'); };
module.exports = { ways, routes, handle, tidy };
