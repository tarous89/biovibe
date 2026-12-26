// Notifications by Web Push, with nothing but Node: the message is encrypted for the one browser (RFC 8291) and signed as ours (RFC 8292).
// A player is told once a job, an event or an offer has been waiting unseen for 30 minutes. Never more than three times while they stay away.
// Who cannot be reached that way and left an address gets one mail about a finished job (remind.js).
// Whoever stays away hears about the company after 1, 2, 3 and 7 days, and then nothing more until they are back (news()).
const crypto = require('crypto'), { q, tx } = require('./db.js'), G = require('../app/engine.js'), Say = require('../app/say.js'), C = require('../app/content.js'), Land = require('./landscape.js'), { Refused } = require('./play.js'), mail = require('./remind.js');
const E = process.env, TEST = !E.RENDER && E.NODE_ENV !== 'production', BASE = TEST && E.PUSH_BASE, WAIT = TEST && E.PUSH_WAIT ? +E.PUSH_WAIT : 30, MAX = 3, HOUR = 36e5;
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
const OF = { job: 'job', clear: 'job', ending: 'job', memo: 'event', mishap: 'event', windfall: 'event', left: 'event', grant: 'offer' };
const stepName = (s, f) => { try { return G.steps(s, f.stage).find(x => x.id === f.key)?.title; } catch (e) { return ''; } };
const lasts = ms => ms >= 48 * HOUR ? `${Math.floor(ms / 24 / HOUR)} days` : ms >= 2 * HOUR ? `${Math.floor(ms / HOUR)} hours` : 'less than two hours';
const WORDS = {
  job: (s, f) => [stepName(s, f) ? `${s.name}: “${stepName(s, f)}” is finished` : `${s.name}: the job is finished`, 'The result is on your desk. Nobody has dared to open it.'],
  event: s => [`Something happened at ${s.name}`, 'It involves you. It is waiting politely.'],
  offer: s => [`Money has arrived at ${s.name}`, 'The grant came through. Come and spend it wisely, or come and spend it.'],
};
// Everything that has happened by itself since the player left, by kind; and when the next thing will.
function happened(state, now) {
  const s = G.load(state), name = s.name, out = G.tick(s, now), got = {}; for (const f of out) { const k = f.kind === 'badge' && /^stage_/.test(f.key) ? 'job' : OF[f.kind]; if (k && !got[k]) got[k] = WORDS[k]({ ...s, name }, f); }
  const next = Object.values(s.jobs).flatMap(j => [j.card, j.hit, j.due]).concat(s.grant ? [s.grant.due] : [], G.burn(s) ? [G.dryAt(s)] : []).filter(t => t > now); return { s, name, got, dry: out.find(f => f.kind === 'dry'), next: next.length ? Math.min(...next) : null, over: !!s.end };
}
async function round() {
  const rows = (await q(`select c.id, c.player_id, c.state, c.nudges, c.due_at, p.mailed_at, p.news, i.subject as address from company c join player p on p.id = c.player_id left join identity i on i.player_id = p.id and i.provider = 'email' and (p.mail or p.mail_once) and not p.staff where c.closed_at is null and c.ended_at is null and c.due_at < now() - make_interval(mins => $1) and c.due_at > now() - interval '3 days'
    and (c.nudged_at is null or c.nudged_at < c.due_at) and c.nudges < $2 and p.seen_at < c.due_at + interval '5 minutes' and (i.subject is not null or exists (select 1 from push_sub s where s.player_id = c.player_id)) order by c.due_at limit 40`, [WAIT, MAX])).rows;
  let sent = 0;
  for (const r of rows) try {
    const now = Date.now(), h = happened(r.state, now), subs = (await q('select endpoint, p256dh, auth, kinds from push_sub where player_id = $1', [r.player_id])).rows; let told = null;
    for (const sub of subs) { const k = KINDS.find(k => h.got[k] && sub.kinds[k] !== false); if (!k) continue; const [title, body] = h.got[k]; if (await send(sub, { title, body, kind: k, url: '/?utm_source=push&utm_content=' + k })) { told = k; await q('update push_sub set sent = sent + 1, sent_at = now() where endpoint = $1', [sub.endpoint]); } }
    const wrote = !told && !!h.got.job && await mail.tell(r, h.got.job[0]);
    // The next thing to happen by itself sets the clock anew; with nothing left the company is quiet until its player acts.
    await q('update company set nudged_at = now(), nudges = nudges + $2, due_at = coalesce(to_timestamp($3::float8 / 1000), due_at) where id = $1', [r.id, told || wrote ? 1 : 0, h.next]);
    if (told || wrote) { sent++; await q("insert into play_event (player_id, company_id, name, source, data) values ($1, $2, $3, 'server', $4)", [r.player_id, r.id, told ? 'push_sent' : 'mail_sent', JSON.stringify({ kind: told || 'job', n: r.nudges + 1 })]); }
  } catch (e) { console.error('push', r.id, e.message); await q('update company set nudged_at = now() where id = $1', [r.id]).catch(() => {}); }
  return sent;
}
/* ---------- the four messages of an absence: after 1, 2, 3 and 7 days ---------- */
// Everything in them has really happened in the company. The first one that applies and was not told in this absence is sent.
const NEXT = [1, 1, 4], many = k => k === 1 ? 'Your only employee has' : `All ${k} employees have`;
async function topic(r, h, now) {
  const s = h.s, burn = G.burn(s), left = G.dryAt(s) - now, said = k => r.said.includes(k), cost = `${Say.usd(s.cash)} is left and you spend ${Say.usd(burn * 24)} a day.`, line = burn ? `Salaries and rent cost ${Say.usd(burn * 24)} a day. The money lasts ${lasts(left)}.` : '';
  if (h.dry && !said('dry')) { const k = h.dry.also.length; return { kind: 'dry', push: 'rate', title: `${h.name}: the money ran out`, text: `${k ? many(k) + ' left' : 'The equipment is sold'}. You are back in the garage, and the work is still there.`, button: 'Go back to work' }; }
  if (burn && left < 48 * HOUR && !said('runway')) return { kind: 'runway', push: 'rate', title: `${h.name} runs out of money in ${lasts(left)}`, text: `${cost} Your accountant has switched to a smaller font.`, button: 'Look at the money' };
  if (!said('rival') && G.disease(s) && r.landscape && await Land.arrived(r.id, r.seen_at)) return { kind: 'rival', push: 'event', title: `A new company is working on ${G.disease(s).s}`, text: 'It arrived while you were away. It has a logo and a lot of confidence.', button: 'See who it is', line };
  if (!said('poach') && !s.bid) { const who = G.staff(s).filter(id => !G.member(id).loyal).sort((a, b) => s.crew[b].wage - s.crew[a].wage || (a < b ? -1 : 1))[0]; if (who) { const n = G.member(who).name; return { kind: 'poach', push: 'event', visit: { kind: 'poach', who }, title: `${n} got an offer from another company`, text: `${n} has not said yes. But the desk is clean, and it has never been clean before.`, button: `Talk to ${n}`, line }; } }
  if (!said('call')) { const n = G.focus(s), who = n && G.table(s, n).map(i => C.investors[i]).find(v => v.level > 0 && !v.market); if (who) return { kind: 'call', push: 'offer', visit: { kind: 'call', who: who.id }, title: 'An investor left you a voicemail', text: 'It is four minutes long. The first three are not about you.', button: 'Listen to it', line }; }
  if (burn && !said('spend') && !said('runway')) return { kind: 'spend', push: 'rate', title: `${h.name} spends ${Say.usd(burn * 24)} a day`, text: `${Say.usd(s.cash)} is left. That lasts ${lasts(left)}, also if nobody works on anything.`, button: 'Look at the money' };
  if (!said('idle') && !Object.keys(s.jobs).length) return { kind: 'idle', push: 'event', title: `The next step at ${h.name} is waiting`, text: 'The mouse has taken your chair. It has started to give orders.', button: 'Take your chair back', line };
  return null;
}
// The event is written into the company before the message goes out, so the button never leads to an empty room. False when the player came back in the meantime.
const place = (r, visit) => tx(async c => {
  const w = (await c.query('select c.state, p.seen_at from company c join player p on p.id = c.player_id where c.id = $1 and c.closed_at is null and c.ended_at is null for update of c', [r.id])).rows[0]; if (!w || +w.seen_at !== +r.seen_at) return false;
  if (visit) await c.query('update company set state = $2 where id = $1', [r.id, JSON.stringify({ ...G.load(w.state), visit: { at: Date.now(), ...visit } })]); return true;
});
async function news() {
  const rows = (await q(`select c.id, c.player_id, c.state, c.rate_at, c.rates, c.said, p.seen_at, p.mailed_at, p.landscape, i.subject as address from company c join player p on p.id = c.player_id left join identity i on i.player_id = p.id and i.provider = 'email' and p.mail and p.news
    where c.closed_at is null and c.ended_at is null and c.rate_at < now() and not p.staff order by c.rate_at limit 40`)).rows, day = 24 * HOUR; let sent = 0;
  for (const r of rows) try {
    const now = Date.now(), last = Math.max(+r.seen_at || 0, +r.mailed_at || 0), subs = (await q('select endpoint, p256dh, auth, kinds from push_sub where player_id = $1', [r.player_id])).rows;
    if (!r.address && !subs.length) { await q('update company set rate_at = null where id = $1', [r.id]); continue; } // nobody to write to
    if (now - last < day - HOUR) { await q('update company set rate_at = to_timestamp($2::float8 / 1000) where id = $1', [r.id, last + day]); continue; } // was here, or heard from us, less than a day ago
    const h = happened(r.state, now), t = h.s.end ? null : await topic(r, h, now); let via = null;
    if (t) {
      const on = subs.filter(x => x.kinds[t.push] !== false); 
      if ((r.address || on.length) && await place(r, t.visit)) { for (const sub of on) if (await send(sub, { title: t.title, body: t.text, kind: t.push, url: '/?utm_source=push&utm_content=' + t.kind })) { via = 'push_sent'; await q('update push_sub set sent = sent + 1, sent_at = now() where endpoint = $1', [sub.endpoint]); }
        if (!via && await mail.tell(r, t.title, { ...t, last: r.rates + 1 > NEXT.length })) via = 'mail_sent'; }
    }
    await q("update company set rates = rates + 1, said = case when $3::text is null then said else said || $3::text end, rate_at = case when $2::int is not null then now() + make_interval(days => $2::int) end where id = $1 and date_trunc('milliseconds', rate_at) = $4", [r.id, h.s.end ? null : NEXT[r.rates] ?? null, via ? t.kind : null, r.rate_at]);
    if (via) { sent++; await q("insert into play_event (player_id, company_id, name, source, data) values ($1, $2, $3, 'server', $4)", [r.player_id, r.id, via, JSON.stringify({ kind: t.kind, n: r.rates + 1 })]); }
  } catch (e) { console.error('news', r.id, e.message); await q("update company set rate_at = now() + interval '1 day' where id = $1", [r.id]).catch(() => {}); }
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
module.exports = { routes: ['/v1/push'], handle, round, news, every: TEST && E.PUSH_EVERY ? +E.PUSH_EVERY : 60000 };
