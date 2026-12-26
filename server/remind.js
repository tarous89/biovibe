// The mails to players who left an address and stayed away, never when a notification already reached them: a job is finished (once per absence),
// and what happened in the company (after 1, 2, 3 and 7 days, see news() in push.js).
// The link in it opens the company in any browser, because the mail is often read in another one than the game was played in.
const crypto = require('crypto'), { q } = require('./db.js'), M = require('./mail.js'), A = require('./auth.js'), { Refused } = require('./play.js');
const E = process.env, HOME = (E.PUBLIC_URL || 'https://biovibe.fun').replace(/\/$/, ''), DAY = 864e5, GAP = 3; // hours between two mails
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- links that prove who got the mail: player, end, purpose, signed with a key kept in the settings ---------- */
let mine; const key = () => mine ||= (async () => { await q("insert into setting (key, value) values ('mail_key', $1) on conflict (key) do nothing", [JSON.stringify(crypto.randomBytes(32).toString('base64url'))]); return (await q("select value from setting where key = 'mail_key'")).rows[0].value; })().catch(e => { mine = null; throw e; });
const sign = async (what, id, until) => crypto.createHmac('sha256', await key()).update(`${what}.${id}.${until}`).digest('base64url');
const ticket = async (what, id, days) => { const until = Date.now() + days * DAY; return `${id}.${until}.${await sign(what, id, until)}`; };
async function read(what, t) { const [id, until, s] = String(t || '').split('.'); if (!/^[0-9a-f-]{36}$/.test(id) || !(+until > Date.now()) || !s) return null; const w = await sign(what, id, until); return s.length === w.length && crypto.timingSafeEqual(Buffer.from(s), Buffer.from(w)) ? id : null; }

/* ---------- the mail ---------- */
// The pictures are made by tools/build-mail.js. Mail programs keep a picture by its address, so a changed one needs a new number here.
const PICS = { job: 1, runway: 1, rival: 1, poach: 1, call: 1, dry: 1, idle: 1 }, ALT = { job: 'Two people and a mouse stare at an envelope with a result', runway: 'A small plane rolls towards the end of a runway', rival: 'A new building stands opposite your garage', poach: 'An offer hangs from a fishing line over a very clean desk', call: 'A phone with a voicemail of four minutes', dry: 'Everybody leaves the garage with a box', idle: 'A mouse in a tie sits in your chair' };
const JOB = { kind: 'job', text: 'The result is on your desk. Nobody has dared to open it.', button: 'Open the result' };
const WHY = news => `You get this because you saved your company with this address. ${news ? 'While you are away we write when a job is finished, and about your company after 1, 2, 3 and 7 days.' : 'We write once while you are away.'}`;
const letter = (title, back, stop, say = JOB, news = true) => { const pic = say.kind === 'spend' ? 'runway' : say.kind, end = say.last ? 'This is our last email while you are away. Your company is saved.' : '', small = 'color:#566b80;font-size:14px;margin:0 0 12px'; return { subject: title, reply_to: 'contact@biovibe.fun', headers: { 'List-Unsubscribe': `<${stop}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
  text: `${title}.\n\n${say.text}${say.line ? '\n\n' + say.line : ''}\n\n${say.button}: ${back}\n\n${end ? end + '\n\n' : ''}The link opens your company in any browser for seven days. Do not forward it.\n\n${WHY(news)}\nNo more of these mails: ${stop}\n\nBioVibe · Atlas Consulting · Grunewaldstr. 12, 10823 Berlin, Germany`,
  html: `<div style="font:16px/1.5 Arial,sans-serif;color:#172e47;background:#ffffff;max-width:440px;margin:0 auto;padding:24px"><p style="font-size:22px;font-weight:700;margin:0 0 16px">BioVibe</p><a href="${esc(back)}"><img src="${HOME}/mail/${pic}.gif?v=${PICS[pic]}" width="392" alt="${ALT[pic]}" style="display:block;width:100%;max-width:392px;height:auto;border:0;border-radius:12px;margin:0 0 18px"></a><p style="font-size:20px;line-height:1.35;font-weight:700;margin:0 0 12px">${esc(title)}</p><p style="margin:0 0 20px">${esc(say.text)}</p>${say.line ? `<p style="margin:0 0 20px">${esc(say.line)}</p>` : ''}<p style="margin:0 0 20px"><a href="${esc(back)}" style="display:inline-block;font-weight:700;color:#172e47;background:#ffe08a;border:2px solid #172e47;border-radius:12px;padding:12px 22px;text-decoration:none">${esc(say.button)}</a></p>${end ? `<p style="margin:0 0 16px;font-weight:700">${end}</p>` : ''}<p style="${small}">The link opens your company in any browser for seven days. Do not forward it.</p><p style="${small}">${WHY(news)} <a href="${esc(stop)}" style="color:#566b80">No more of these mails</a></p><p style="color:#566b80;font-size:12px;margin:0">BioVibe · Atlas Consulting · Grunewaldstr. 12, 10823 Berlin, Germany</p></div>` }; };
// r: a row of round() or news() in push.js, with the address and the time of the last mail. say: what a mail about the company is about, without it a job is finished
async function tell(r, title, say) {
  if (!M.on || !r.address || !say && r.nudges || r.mailed_at && Date.now() - r.mailed_at < GAP * 36e5) return false; const url = async (what, days) => `${HOME}/v1/mail/${what}?k=${await ticket(what, r.player_id, days)}${say && what === 'back' ? '&w=' + say.kind : ''}`;
  if (!await M.send(r.address, letter(title, await url('back', 7), await url('stop', 400), say, !!say || r.news), say ? `news-${r.id}-${+r.rate_at}` : `job-${r.id}-${+r.due_at}`)) return false; await q('update player set mailed_at = now(), mail_once = false where id = $1', [r.player_id]); return true;
}

// MAIL_SAMPLE_TO: one sample to one address when the server starts, to see that such a mail arrives. Its links open nothing.
const sample = async to => { const id = '00000000-0000-0000-0000-000000000000', u = async (w, d) => `${HOME}/v1/mail/${w}?k=${await ticket(w, id, d)}`; return M.send(to, letter('Sample Bio: “Find a target” is finished', await u('back', 7), await u('stop', 400)), 'sample-' + (E.RENDER_GIT_COMMIT || Date.now())); };

/* ---------- the two links and the switch in the settings ---------- */
const page = (title, text, button) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${title} · BioVibe</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><link rel="stylesheet" href="/legal.css"></head><body><header><a class="brand" href="/">BioVibe</a></header><main><h1>${title}</h1><p>${text}</p>${button ? `<form method="post"><button style="font:inherit;font-weight:700;color:#172e47;background:#ffe08a;border:2px solid #172e47;border-radius:12px;padding:12px 22px;min-height:48px">${button}</button></form>` : ''}<p><a href="/">Back to the game</a></p></main></body></html>`;
async function handle(k, x) {
  x.limit('mailed', 40, 600); const t = x.url.searchParams.get('k');
  if (k === 'GET /v1/mail/back') {
    const id = await read('back', t), i = id && (await q("select subject, label from identity where player_id = $1 and provider = 'email'", [id])).rows[0], from = 'utm_source=mail&utm_content=' + (Object.hasOwn({ ...PICS, spend: 1 }, x.url.searchParams.get('w') || '') ? x.url.searchParams.get('w') : 'job'); if (!i) return x.redirect('/?signin=link'); if (id === x.pid) return x.redirect('/?' + from);
    try { const r = await A.confirmed(x.pid, 'email', i.subject, i.label); return x.redirect(`/?${r.ticket ? `choose=${r.ticket}&` : ''}${from}`, r.ticket ? {} : { 'set-cookie': await x.session(r.player) }); } catch (e) { if (e.code !== 'taken') throw e; return x.redirect('/?signin=other'); }
  }
  // Mail programs open links to check them, so looking changes nothing. The button and the mail program's own "unsubscribe" do.
  if (k === 'GET /v1/mail/stop' || k === 'POST /v1/mail/stop') {
    const id = await read('stop', t); if (!id) return x.html(400, page('This link does not work', 'It is not complete or too old. You can switch the mails off in the settings of the game, or write to contact@biovibe.fun.'));
    if (k.startsWith('GET')) return x.html(200, page('No more mails?', 'We will no longer write when a finished job is waiting for you, or about your company while you are away. Your company stays as it is.', 'Stop the mails')); await q('update player set mail = false, mail_once = false where id = $1', [id]); return x.html(200, page('Done', 'You get no more of these mails. The lab goes on without telling you. You can switch them on again in the settings of the game.'));
  }
  if (k === 'POST /v1/mail') { const on = (await x.body()).on === true; await q('update player set mail = $2, news = news or $2 where id = $1', [x.who(), on]); return x.json(200, { on }); }
  throw new Refused(404, 'Not here.');
}
module.exports = { routes: ['/v1/mail'], handle, tell, letter, sample };
