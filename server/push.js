// Notifications by Web Push, with nothing but Node: the message is encrypted for the one browser (RFC 8291) and signed as ours (RFC 8292).
// A player is told once a job, an event or an offer has been waiting unseen for 30 minutes. Never more than three times while they stay away.
// Who cannot be reached that way and left an address gets one mail about a finished job (remind.js).
// While salaries run, one message a day says what they cost and how long the money lasts. It stops when the player is back, the money is gone or after two weeks.
const crypto = require('crypto'), { q } = require('./db.js'), G = require('../app/engine.js'), Say = require('../app/say.js'), { Refused } = require('./play.js'), mail = require('./remind.js');
const E = process.env, TEST = !E.RENDER && E.NODE_ENV !== 'production', BASE = TEST && E.PUSH_BASE, WAIT = TEST && E.PUSH_WAIT ? +E.PUSH_WAIT : 30, MAX = 3, DAYS = 14, HOUR = 36e5;
const HOSTS = /(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com|push\.apple\.com)$/, KINDS = ['rate', 'job', 'event', 'offer'];
const b64 = b => Buffer.from(b).toString('base64url'), un = t => Buffer.from(String(t), 'base64url'), hkdf = (salt, ikm, info, n) => Buffer.from(crypto.hkdfSync('sha256', ikm, salt, info, n));

/* ---------- our own key pair, made once and kept in the settings ---------- */
let mine; const keys = () => mine ||= (async () => {
  let k = (await q("select value from setting where key = 'push_keys'")).rows[0]?.value;
  if (!k) { const { privateKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' }); await q("insert into setting (key, value) values ('push_keys', $1) on conflict (key) do nothing", [JSON.stringify(privateKey.export({ format: 'jwk' }))]); k = (await q("select value from setting where key = 'push_keys'")).rows[0].value; }
  return { key: crypto.createPrivateKey({ key: k, format: 'jwk' }), pub: b64(Buffer.concat([Buffer.from([4]), un(k.x), un(k.y)])) };
})().catch(e => { mine = null; throw e; });

/* ---------- one message to one browser ---------- */
function seal(sub, text) {
  const ua = un(sub.p256dh), secret = un(sub.auth), dh = crypto.createECDH('prime256v1'), as = dh.generateKeys(), salt = crypto.randomBytes(16);
  const ikm = hkdf(secret, dh.computeSecret(ua), Buffer.concat([Buffer.from('WebPush: info\0'), ua, as]), 32), cek = hkdf(salt, ikm, Buffer.from('Content-Encoding: aes128gcm\0'), 16), nonce = hkdf(salt, ikm, Buffer.from('Content-Encoding: nonce\0'), 12);
  const c = crypto.createCipheriv('aes-128-gcm', cek, nonce), body = Buffer.concat([c.update(Buffer.concat([Buffer.from(text), Buffer.from([2])])), c.final(), c.getAuthTag()]), head = Buffer.alloc(21); salt.copy(head); head.writeUInt32BE(4096, 16); head[20] = as.length;
  return Buffer.concat([head, as, body]);
}
async function send(sub, note) {
  const { key, pub } = await keys(), to = new URL(sub.endpoint), part = o => b64(JSON.stringify(o)), what = `${part({ typ: 'JWT', alg: 'ES256' })}.${part({ aud: to.origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: 'mailto:contact@biovibe.fun' })}`;
  const jwt = `${what}.${b64(crypto.sign('sha256', Buffer.from(what), { key, dsaEncoding: 'ieee-p1363' }))}`;
  const a = await fetch(BASE ? `${BASE}/push?to=${encodeURIComponent(sub.endpoint)}` : sub.endpoint, { method: 'POST', signal: AbortSignal.timeout(10000), headers: { authorization: `vapid t=${jwt}, k=${pub}`, 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: '86400', urgency: 'normal' }, body: seal(sub, JSON.stringify(note)) }).catch(e => ({ ok: false, status: e.name }));
  if (a.status === 404 || a.status === 410) await q('delete from push_sub where endpoint = $1', [sub.endpoint]); else if (!a.ok) console.error('push not sent', a.status, to.host);
  return !!a.ok;
}

/* ---------- what to say ---------- */
const OF = { job: 'job', clear: 'job', ending: 'job', memo: 'event', mishap: 'event', windfall: 'event', left: 'event', grant: 'offer', dry: 'rate' };
const stepName = (s, f) => { try { return G.steps(s, f.stage).find(x => x.id === f.key)?.title; } catch (e) { return ''; } };
const lasts = ms => ms >= 48 * HOUR ? `${Math.floor(ms / 24 / HOUR)} days` : ms >= 2 * HOUR ? `${Math.floor(ms / HOUR)} hours` : 'less than two hours';
const WORDS = {
  rate: (s, f) => [`${s.name}: the money ran out`, `${f.also.length === 1 ? 'Your only employee has' : `All ${f.also.length} employees have`} left. You are back in the garage, and the work is still there.`],
  job: (s, f) => [stepName(s, f) ? `${s.name}: “${stepName(s, f)}” is finished` : `${s.name}: the job is finished`, 'The result is on your desk. Nobody has dared to open it.'],
  event: s => [`Something happened at ${s.name}`, 'It involves you. It is waiting politely.'],
  offer: s => [`Money has arrived at ${s.name}`, 'The grant came through. Come and spend it wisely, or come and spend it.'],
};
// Everything that has happened by itself since the player left, by kind; and when the next thing will.
function happened(state, now) {
  const s = G.load(state), name = s.name, out = G.tick(s, now), got = {}; for (const f of out) { const k = f.kind === 'badge' && /^stage_/.test(f.key) ? 'job' : OF[f.kind]; if (k && !got[k]) got[k] = WORDS[k]({ ...s, name }, f); }
  const next = Object.values(s.jobs).flatMap(j => [j.card, j.hit, j.due]).concat(s.grant ? [s.grant.due] : [], G.burn(s) ? [G.dryAt(s)] : []).filter(t => t > now); return { s, name, got, next: next.length ? Math.min(...next) : null, over: !!s.end };
}
async function round() {
  const rows = (await q(`select c.id, c.player_id, c.state, c.nudges, c.due_at, c.rate_at, p.mailed_at, i.subject as address from company c join player p on p.id = c.player_id left join identity i on i.player_id = p.id and i.provider = 'email' and (p.mail or p.mail_once) and not p.staff where c.closed_at is null and c.ended_at is null and c.due_at < now() - make_interval(mins => $1) and c.due_at > now() - interval '3 days'
    and (c.nudged_at is null or c.nudged_at < c.due_at) and c.nudges < $2 and p.seen_at < c.due_at + interval '5 minutes' and (i.subject is not null or exists (select 1 from push_sub s where s.player_id = c.player_id)) order by c.due_at limit 40`, [WAIT, MAX])).rows;
  let sent = 0;
  for (const r of rows) try {
    const now = Date.now(), h = happened(r.state, now), subs = (await q('select endpoint, p256dh, auth, kinds from push_sub where player_id = $1', [r.player_id])).rows; let told = null; if (!r.rate_at) delete h.got.rate; // said before
    for (const sub of subs) { const k = KINDS.find(k => h.got[k] && sub.kinds[k] !== false); if (!k) continue; const [title, body] = h.got[k]; if (await send(sub, { title, body, kind: k, url: '/?utm_source=push&utm_content=' + k })) { told = k; await q('update push_sub set sent = sent + 1, sent_at = now() where endpoint = $1', [sub.endpoint]); } }
    const dry = h.got.rate, wrote = !told && (dry ? await mail.tell(r, dry[0], { text: dry[1], button: 'Go back to work' }) : !!h.got.job && await mail.tell(r, h.got.job[0]));
    // The next thing to happen by itself sets the clock anew; with nothing left the company is quiet until its player acts.
    await q('update company set nudged_at = now(), nudges = nudges + $2, due_at = coalesce(to_timestamp($3::float8 / 1000), due_at), rate_at = case when $4::boolean then null else rate_at end where id = $1', [r.id, told || wrote ? 1 : 0, h.next, !!dry && (told === 'rate' || wrote)]);
    if (told || wrote) { sent++; await q("insert into play_event (player_id, company_id, name, source, data) values ($1, $2, $3, 'server', $4)", [r.player_id, r.id, told ? 'push_sent' : 'mail_sent', JSON.stringify({ kind: told || (dry ? 'rate' : 'job'), n: r.nudges + 1 })]); }
  } catch (e) { console.error('push', r.id, e.message); await q('update company set nudged_at = now() where id = $1', [r.id]).catch(() => {}); }
  return sent;
}
// Once a day while the player is away: what the company spends, and for how long.
async function rates() {
  const rows = (await q(`select c.id, c.player_id, c.state, c.rate_at, c.rates, p.seen_at, p.mailed_at, i.subject as address from company c join player p on p.id = c.player_id left join identity i on i.player_id = p.id and i.provider = 'email' and p.mail and not p.staff
    where c.closed_at is null and c.ended_at is null and c.rate_at < now() order by c.rate_at limit 40`)).rows, day = 24 * HOUR; let sent = 0;
  for (const r of rows) try {
    const now = Date.now(), last = Math.max(+r.seen_at || 0, +r.mailed_at || 0); if (now - last < day - HOUR) { await q('update company set rate_at = to_timestamp($2::float8 / 1000) where id = $1', [r.id, last + day]); continue; } // was here, or heard from us, less than a day ago
    const h = happened(r.state, now), burn = G.burn(h.s), dry = h.got.rate; let via = null;
    if (dry || burn && !h.s.end) {
      const [title, body] = dry || [`${h.name} spends ${Say.usd(burn * 24)} a day`, `${Say.usd(h.s.cash)} is left. That lasts ${lasts(G.dryAt(h.s) - now)}, also if nobody works on anything.`], subs = (await q('select endpoint, p256dh, auth, kinds from push_sub where player_id = $1', [r.player_id])).rows;
      for (const sub of subs) if (sub.kinds.rate !== false && await send(sub, { title, body, kind: 'rate', url: '/?utm_source=push&utm_content=rate' })) { via = 'push_sent'; await q('update push_sub set sent = sent + 1, sent_at = now() where endpoint = $1', [sub.endpoint]); }
      if (!via && !subs.some(x => x.kinds.rate === false) && await mail.tell(r, title, { text: body, button: 'Go back to work' })) via = 'mail_sent';
    }
    await q("update company set rates = rates + 1, rate_at = case when $2::boolean then now() + interval '1 day' end where id = $1", [r.id, !dry && burn > 0 && !h.s.end && r.rates + 1 < DAYS]);
    if (via) { sent++; await q("insert into play_event (player_id, company_id, name, source, data) values ($1, $2, $3, 'server', $4)", [r.player_id, r.id, via, JSON.stringify({ kind: 'rate', n: r.rates + 1 })]); }
  } catch (e) { console.error('rates', r.id, e.message); await q("update company set rate_at = now() + interval '1 day' where id = $1", [r.id]).catch(() => {}); }
  return sent;
}
/* ---------- the browser says yes, changes its mind or leaves ---------- */
const kindsOf = k => Object.fromEntries(KINDS.map(x => [x, !k || k[x] !== false]));
async function handle(k, x) {
  if (k === 'GET /v1/push') return x.json(200, { key: (await keys()).pub });
  if (k !== 'POST /v1/push') throw new Refused(404, 'Not here.');
  const pid = x.who(), b = await x.body(), end = String(b.endpoint || b.sub?.endpoint || ''); x.limit('push', 30, 600);
  let u; try { u = new URL(end); } catch (e) { throw new Refused(400, 'That is not a browser we can reach.'); } if (end.length > 600 || u.protocol !== 'https:' || !HOSTS.test(u.hostname) && !BASE) throw new Refused(400, 'That is not a browser we can reach.');
  if (b.off) { await q('delete from push_sub where endpoint = $1 and player_id = $2', [end, pid]); return x.json(200, {}); }
  const p = String(b.sub?.keys?.p256dh || ''), a = String(b.sub?.keys?.auth || ''); if (un(p).length !== 65 || un(a).length !== 16) throw new Refused(400, 'That is not a browser we can reach.');
  await q('delete from push_sub where player_id = $1 and endpoint <> $2 and endpoint not in (select endpoint from push_sub where player_id = $1 order by created_at desc limit 4)', [pid, end]);
  await q('insert into push_sub (endpoint, player_id, p256dh, auth, kinds) values ($1, $2, $3, $4, $5) on conflict (endpoint) do update set player_id = $2, p256dh = $3, auth = $4, kinds = $5', [end, pid, p, a, JSON.stringify(kindsOf(b.kinds))]);
  return x.json(200, { kinds: kindsOf(b.kinds) });
}
module.exports = { routes: ['/v1/push'], handle, round, rates, every: TEST && E.PUSH_EVERY ? +E.PUSH_EVERY : 60000 };
