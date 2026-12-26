// The rules on the server. Every action is checked again with the same engine as in the browser. The browser never sends amounts or results.
const { q, tx } = require('./db.js'), crypto = require('crypto'), G = require('../app/engine.js'), C = require('../app/content.js'), Say = require('../app/say.js'), N = require('./names.js'), Land = require('./landscape.js');
const LATE = 6e5, token = n => crypto.randomBytes(n).toString('base64url'), sha = t => crypto.createHash('sha256').update(t).digest('hex');
class Refused extends Error { constructor(status, message, code) { super(message); this.status = status; this.code = code; } }
const no = (status, message, code) => { throw new Refused(status, message, code); }, int = (x, max) => Number.isInteger(x) && x >= 0 && x < max ? x : no(400, 'That choice does not exist.');

/* ---------- players ---------- */
async function player(key) {
  if (!key || key.length > 100) return null; const h = sha(key), r = (await q('select player_id, seen_at from session where key_hash = $1', [h])).rows[0]; if (!r) return null;
  if (Date.now() - r.seen_at > 3e5) await q('with a as (update session set seen_at = now() where key_hash = $1) update player set seen_at = now() where id = $2', [h, r.player_id]); return r.player_id;
}
async function newSession(id) { const key = token(32); await q('insert into session (key_hash, player_id) values ($1, $2)', [sha(key), id]); return key; }
const dropSession = key => key && q('delete from session where key_hash = $1', [sha(key)]);
async function newPlayer() { return (await q('insert into player default values returning id')).rows[0].id; }

/* ---------- companies ---------- */
const view = r => ({ id: r.id, state: G.load(r.state) });
async function current(id) { const r = (await q('select id, state from company where player_id = $1 and closed_at is null order by created_at desc limit 1', [id])).rows[0]; return r && view(r); }
const cleanName = (t, max) => { t = String(t || '').normalize('NFC').trim().replace(/\s+/g, ' '); if (t.length < 2 || t.length > max || G.badName(t) || /[\p{C}]/u.test(t) || /https?:|www\.|@\w+\.\w/i.test(t)) no(400, 'That name is taken, or should be. Try another.'); return t; };
// What a founder who was fired by the board starts over with. It counts for the next company only, and the server knows it from the last one.
async function again(pid) {
  const r = (await q("select state, end_kind from company where player_id = $1 and not tool order by created_at desc limit 1", [pid])).rows[0]; if (r?.end_kind !== 'fired') return null; const s = G.load(r.state); return { cash: s.end.cash, background: s.pick[0], city: s.pick[1], face: s.face, me: s.me };
}
async function found(pid, o) {
  const { BALANCE: B } = require('../app/data.js'), now = Date.now(), start = { name: cleanName(o.name, 28), me: o.me ? cleanName(o.me, 18) : '', face: int(o.face, 6), background: int(o.background, B.start.background.length), city: int(o.city, B.start.city.length), asset: int(o.asset, B.start.asset.length) };
  const past = (await q("select name, end_kind as kind, years from company where player_id = $1 and end_kind is not null and not tool order by created_at desc limit 20", [pid])).rows.reverse(), back = o.again ? await again(pid) : null, s = (() => { try { return G.found(start, now, token(9), past, back); } catch (e) { return no(400, e.message); } })();
  return tx(async c => {
    for (const o of (await c.query('select id from company where player_id = $1 and closed_at is null', [pid])).rows) await shut(c, pid, o.id);
    // The name is claimed for the new company. If somebody was faster, it gets a twist instead of a refusal.
    const id = crypto.randomUUID(), ok = N.known(s.name); await c.query('insert into company (id, player_id, name, state, secret, content_version, name_ok) values ($1, $2, $3, $4, $5, $6, $7)', [id, pid, s.name, '{}', token(24), String(C.version), ok]);
    s.name = await N.claim(c, id, s.name); await N.code(c, id, s); const r = (await c.query('update company set name = $2, state = $3 where id = $1 returning id, state', [id, s.name, JSON.stringify(s)])).rows[0];
    await where(c, r.id, s); await pipeline(c, r.id, s); await c.query("insert into play_event (player_id, company_id, name, source, version, data) values ($1, $2, 'founded', 'server', $3, $4)", [pid, r.id, String(C.version), { background: s.pick[0], city: s.pick[1], asset: start.asset, companies: past.length, ...(back && { again: true, cash: back.cash }) }]); return view(r);
  });
}
// Closing a company keeps bought cash that was not spent. It waits for the next company, counted in millions (kept_rounds).
async function shut(c, pid, id) {
  const r = (await c.query('select state from company where id = $1 and player_id = $2 and closed_at is null for update', [id, pid])).rows[0]; if (!r) return; const s = G.load(r.state), left = s.paid > 0 ? s.paidR : 0; if (left) { G.debit(s, s.paid); await c.query('update player set kept_rounds = kept_rounds + $2 where id = $1', [pid, left]); }
  await c.query('update company set closed_at = now(), state = $2 where id = $1', [id, JSON.stringify(s)]);
}
const close = (pid, id) => tx(c => shut(c, pid, id));

// Runs a batch of actions. A repeated id is answered from the log and changes nothing.
async function commands(pid, b, tools, gate = 0) {
  if (!Array.isArray(b.commands) || b.commands.length > 60) no(400, 'Too many actions at once.'); if (String(b.version) !== String(C.version)) no(426, 'There is a new version of the game.', 'reload');
  return tx(async c => {
    const row = (await c.query('select * from company where id = $1 and player_id = $2 and closed_at is null for update', [b.company, pid])).rows[0]; if (!row) no(404, 'This company is not here any more.');
    let s = G.load(row.state); const named = JSON.parse(row.state).drug.name, roll = k => G.chance(row.secret, k), results = [], old = b.commands.length ? new Map((await c.query('select id, error, got from command_log where company_id = $1 and id = any($2)', [row.id, b.commands.map(x => String(x.id))])).rows.map(r => [r.id, r])) : new Map(); let news = [], did = false; const made = []; if (tools) await c.query('update player set staff = true where id = $1 and not staff', [pid]);
    for (const x of b.commands) {
      const id = String(x.id || ''); if (!/^[\w.-]{4,60}$/.test(id) || typeof x.name !== 'string') no(400, 'That action is broken.'); const was = old.get(id); if (was) { results.push({ id, error: was.error || undefined, got: was.got ?? undefined }); continue; }
      const now = Date.now(), at = Math.round(Math.max(s.clock, now - LATE, Math.min(now, +x.at || now))), args = x.args && typeof x.args === 'object' ? x.args : {}; if (JSON.stringify(args).length > 2000) no(400, 'That action is too long.'); let error, got;
      try { if (x.name === 'signup') { const p = (await c.query('select signed_at from player where id = $1', [pid])).rows[0]; if (!p.signed_at) throw Error('The foundation needs the name of an owner. Sign up first.'); }
        if (gate && x.name === 'book' && G.gated(s, args.n, gate) && !(await c.query('select signed_at from player where id = $1', [pid])).rows[0].signed_at) throw Error('Save your company first. It needs an owner from here on.');
        const copy = structuredClone(s), before = copy.n, r = G.run(copy, at, x.name, args, roll, tools); s = copy; did = true; got = ['open', 'tool'].includes(x.name) ? r.got ?? null : undefined; if (s.n > before) news.push(...s.feed.filter(f => f.id > before).reverse());
        if (s.drug.name !== named) await N.drug(c, row.id, s);
        if (x.name === 'signup') await c.query('update player set granted_at = coalesce(granted_at, now()) where id = $1', [pid]);
        if (x.name === 'book') { const j = r.got, o = G.options(s, args.n, j.i).find(z => z[0] === j.choice); made.push({ at, job: G.steps(s, args.n)[j.i].id, option: j.choice, label: String(o?.[1] || j.choice).slice(0, 80), ok: j.ok, h: j.h, r: j.r, with: j.with, team: G.staff(s).length - 1, burn: G.burn(s), cost: j.spent, seconds: Math.round(j.total) }); }
        if (x.name === 'open') { await pipeline(c, row.id, s); await c.query('insert into readout (company_id, at, drug, stage, result, risk, cards, program_id) values ($1, to_timestamp($2::float8 / 1000), $3, $4, $5, $6, $7, (select p.id from program p join asset a on a.id = p.asset_id where a.company_id = $1 and a.no = $3 and p.no = 1))', [row.id, at, r.got.out?.[0]?.no || s.drug.no, args.n, String(r.got.result), r.got.risk ?? null, JSON.stringify(r.got.out.map(f => [f.kind, f.key]))]); } }
      catch (e) { if (e instanceof Refused) throw e; if (e instanceof TypeError || e instanceof ReferenceError) console.error('engine', x.name, JSON.stringify(args).slice(0, 200), e.stack.split('\n').slice(0, 3).join(' ')); error = e instanceof TypeError ? 'That is not possible.' : String(e.message).slice(0, 200); }
      await c.query('insert into command_log (company_id, id, at, name, args, error, got) values ($1, $2, to_timestamp($3::float8 / 1000), $4, $5, $6, $7)', [row.id, id, at, x.name.slice(0, 40), args, error || null, got === undefined ? null : JSON.stringify(got)]); results.push({ id, error, got });
    }
    if (did) await store(c, pid, row, s, news); if (made.length) await c.query("insert into play_event (at, player_id, company_id, name, source, version, data) select to_timestamp((x->>'at')::float8 / 1000), $1, $2, 'decided', 'server', $3, x - 'at' from jsonb_array_elements($4::jsonb) x", [pid, row.id, String(C.version), JSON.stringify(made)]); return { results, state: b.digest === null || b.digest !== undefined && b.digest === G.digest(s) ? undefined : s };
  });
}
// Keeps the asset and program tables in step with the company. An asset is a drug, a program is that drug in one indication.
// The tables hold any number of both at the same time. The rules of the game currently work on one of each.
const over = { dead: 'dead', sold: 'sold', approved: 'approved', theranope: 'stopped', folded: 'stopped', fired: 'stopped' };
async function pipeline(c, company, s) {
  const tech = C.assets[s.pick[2]], own = Math.max(1, ...Object.keys(s.st).map(Number)), list = [...s.old.map(o => ({ ...o, status: over[o.end] || 'stopped' })), ...(s.old.some(o => o.no === s.drug.no) ? [] : [{ ...s.drug, stage: own, status: s.end ? over[s.end.kind] || 'stopped' : 'active', part: s.st[own] ? Math.min(1, s.st[own].done ? 1 : s.st[own].i / G.steps(s, own).length) : 0 }])];
  const rows = list.map(d => { const t = d.tgt === null ? null : tech.targets[d.tgt], ill = t && d.ind !== null ? t.inds[d.ind][0] : null; return { no: d.no, name: d.name || G.drugName(s, d.no), technology: tech.tech.replace(/^an? /, ''), target: t?.n || null, status: d.status, stage: d.stage || 1, part: d.part ?? null, indication: ill && C.diseases[ill][1], backup: !!d.lite }; });
  await c.query(`with d as (select * from jsonb_to_recordset($2::jsonb) as x(no int, name text, technology text, target text, status text, stage int, indication text, backup boolean, part real)),
    a as (insert into asset (company_id, no, name, technology, target, status, backup, ended_at) select $1, no, name, technology, target, status, backup, case when status <> 'active' then now() end from d
      on conflict (company_id, no) do update set name = excluded.name, target = excluded.target, status = excluded.status, ended_at = case when excluded.status = 'active' then null else coalesce(asset.ended_at, excluded.ended_at) end returning id, no)
    insert into program (asset_id, no, indication, status, stage, part, ended_at) select a.id, 1, d.indication, d.status, d.stage, d.part, case when d.status <> 'active' then now() end from a join d using (no)
      on conflict (asset_id, no) do update set indication = excluded.indication, status = excluded.status, stage = greatest(program.stage, excluded.stage), part = coalesce(excluded.part, program.part), stage_at = case when excluded.stage > program.stage then now() else program.stage_at end, ended_at = case when excluded.status = 'active' then null else coalesce(program.ended_at, excluded.ended_at) end`, [company, JSON.stringify(rows)]);
}
// The step a company is at and how long it has to wait, for the dashboard
function where(c, id, s) { const n = Math.max(0, ...G.active(s)), due = Object.values(s.jobs).concat(s.grant || []).map(j => j.due), soon = s.end ? [] : Object.values(s.jobs).flatMap(j => [j.card, j.hit, j.due]).concat(s.grant ? [s.grant.due] : [], G.burn(s) ? [G.dryAt(s)] : []).filter(Boolean); return c.query('update company set due_at = to_timestamp($5::float8 / 1000), nudges = 0, rates = 0, said = default, rate_at = case when $6::boolean then now() + make_interval(days => 1) end, step_at = case when step is distinct from $2 then now() else step_at end, step = $2, wait_until = to_timestamp($3::float8 / 1000), paid = $4 where id = $1', [id, s.end ? 'end' : n ? `${n}.${Math.min(s.st[n].i, G.steps(s, n).length - 1) + 1}` : 'next', due.length ? Math.max(...due) : null, !!s.paidUsed, soon.length ? Math.min(...soon) : null, !s.end]); }
async function store(c, pid, row, s, news) {
  const stage = Math.max(1, ...Object.keys(s.st).map(Number)); await c.query('update company set state = $2, updated_at = now(), stage = greatest(stage, $3), drug = $4, tool = $5, end_kind = $6, years = $7, ended_at = coalesce(ended_at, to_timestamp($8::float8 / 1000)), content_version = $9 where id = $1', [row.id, JSON.stringify(s), stage, s.drug.no, !!s.tool, s.end?.kind || null, s.end?.years ?? null, s.end?.at ?? null, String(C.version)]);
  await where(c, row.id, s); await pipeline(c, row.id, s);
  if (news.length) await c.query("insert into play_event (at, player_id, company_id, name, source, version, data) select to_timestamp((x->>'at')::float8 / 1000), $1, $2, 'card', 'server', $3, x - 'at' from jsonb_array_elements($4::jsonb) x", [pid, row.id, String(C.version), JSON.stringify(news.map(f => ({ at: f.at, kind: f.kind, key: f.key, no: f.no, stage: f.stage, month: f.month, ok: f.ok, choice: f.choice, h: f.h, r: f.r, cash: f.cash, sev: f.sev, cause: f.cause })))]);
}

/* ---------- what the browser tells about playing ---------- */
// Alongside, one line per visit is kept up to date. That is all the counting that happens while people play.
// What start.js tells before the game is there. It makes no visit of its own, so visitors are counted as before: from the moment the game runs.
const EARLY = ['page_shown', 'early_tap', 'load_failed', 'load_left', 'load_slow', 'load_again'];
const DEVICE = { phone: 'Phone', tablet: 'Tablet', computer: 'Computer' };
function visitOf(ok) {
  const v = { ms: 0, screen: null, device: null, source: null, campaign: null, founding: 0 };
  for (const { name, data: d } of ok) { if (name === 'screen') { v.ms += Math.min(18e5, Math.max(0, +d.ms || 0)); if (typeof d.s === 'string') v.screen = d.s.slice(0, 40); } if (['landing_opened', 'returned'].includes(name)) { v.device ||= DEVICE[d.device] || null; if (d.first && (d.campaign || d.ad)) v.campaign ||= [d.campaign || 'No name', d.ad].filter(Boolean).map(t => String(t).replace(/[^\p{L}\p{N} ._+-]/gu, '').slice(0, 40)).filter(Boolean).join(' / ') || null; if (d.first) v.source = d.code ? 'Shared card' : d.x || /^(t\.co|x\.com|(www\.|mobile\.)?twitter\.com)$/.test(d.ref || '') ? 'X' : d.utm ? String(d.utm).slice(0, 40) : d.ref ? String(d.ref).replace(/^www\./, '').slice(0, 60) : 'Direct'; } if (name === 'guest_started') v.founding = Math.max(v.founding, 1); if (name === 'founding_step') v.founding = Math.max(v.founding, 1 + Math.min(4, +d.step || 0)); if (name === 'company_founded') v.founding = 7; }
  return v;
}
// XX is unknown and T1 is the Tor network. Neither is a country.
const land = c => { c = String(c || '').toUpperCase(); return /^[A-Z]{2}$/.test(c) && c !== 'XX' ? c : null; };
async function events(pid, b, country) {
  if (!Array.isArray(b.events) || b.events.length > 100 || !/^\w{4,20}$/.test(b.sid || '')) no(400, 'No.'); const now = Date.now(), ok = b.events.filter(e => e && /^\w{2,40}$/.test(e.name) && Number.isInteger(e.n) && e.n < 1e6).map(e => { const data = e.data && typeof e.data === 'object' && !Array.isArray(e.data) ? e.data : {}; return { n: e.n, name: e.name, at: Math.min(now, Math.max(now - 864e5, +e.t || now)), data: JSON.stringify(data).length < 3000 ? data : { long: true } }; });
  if (!ok.length) return; const company = pid && /^[0-9a-f-]{36}$/.test(b.company || '') ? (await q('select id from company where id = $1 and player_id = $2', [b.company, pid])).rows[0]?.id : null;
  const v = visitOf(ok), early = ok.every(e => EARLY.includes(e.name));
  await q(`with x as (insert into visit (sid, player_id, first_at, last_at, active_ms, records, device, source, screen, founding, campaign, country) select $3::text, $1::uuid, $6::timestamptz, $7::timestamptz, $8::bigint, $9::int, $10::text, $11::text, $12::text, $13::int, $14::text, $15::text where not $16::boolean on conflict (sid) do update set player_id = coalesce(excluded.player_id, visit.player_id), first_at = least(visit.first_at, excluded.first_at), last_at = greatest(visit.last_at, excluded.last_at), active_ms = visit.active_ms + excluded.active_ms, records = visit.records + excluded.records, device = coalesce(visit.device, excluded.device), source = coalesce(visit.source, excluded.source), campaign = coalesce(visit.campaign, excluded.campaign), country = coalesce(visit.country, excluded.country), screen = coalesce(excluded.screen, visit.screen), founding = greatest(visit.founding, excluded.founding))
    insert into play_event (at, player_id, company_id, sid, n, name, version, data) select to_timestamp((x->>'at')::float8 / 1000), $1, $2, $3, (x->>'n')::int, x->>'name', $4, x->'data' from jsonb_array_elements($5::jsonb) x on conflict do nothing`, [pid, company || null, b.sid, String(b.version || '').slice(0, 20), JSON.stringify(ok), new Date(Math.min(...ok.map(e => e.at))), new Date(Math.max(...ok.map(e => e.at))), Math.round(v.ms), ok.length, v.device, v.source, v.screen, v.founding, v.campaign, land(country), early]);
}

/* ---------- share cards ---------- */
const CODE = 'abcdefghjkmnpqrstuvwxyz23456789', code = n => [...crypto.randomBytes(n)].map(b => CODE[b % CODE.length]).join('');
async function share(pid, b) {
  if ((await setting('sharing')) === false) no(503, 'Sharing is switched off for a moment.'); const r = (await q('select id, name, state from company where id = $1 and player_id = $2', [b.company, pid])).rows[0]; if (!r) no(404, 'This company is not here any more.');
  const s = G.load(r.state), f = s.feed.find(x => x.id === b.feed); if (!f) no(404, 'This card is not here any more.'); const { title, copy, quote, blame, fact, layout, scene, dead, stamp, kind } = Say.card(s, f), card = { title, copy, quote, blame, fact, layout, scene, dead, stamp, kind, company: r.name, gag: Say.gag(s, f) };
  return (await q('insert into share_card (code, company_id, feed_id, card) values ($1, $2, $3, $4) on conflict (company_id, feed_id) do update set card = case when share_card.card = excluded.card then share_card.card else excluded.card end returning code', [code(9), r.id, f.id, card])).rows[0].code;
}
const shared = async (c, visit) => /^[a-z0-9]{6,12}$/.test(c) ? (await q(visit ? 'update share_card set views = views + 1 where code = $1 returning card' : 'select card from share_card where code = $1', [c])).rows[0]?.card : null;

/* ---------- rankings ---------- */
const settings = new Map(); async function setting(key) { const k = settings.get(key); if (k && Date.now() - k.at < 30000) return k.v; const v = (await q('select value from setting where key = $1', [key])).rows[0]?.value; settings.set(key, { v, at: Date.now() }); return v; }
async function standings(pid) {
  // Bootstrapped lists companies without bought cash. Open lists everyone, each player once with the faster company.
  const season = +(await setting('season')) || 1, board = async all => {
    const from = all ? '(select distinct on (player_id) * from finish_result where season = $1 and not hidden order by player_id, ms) f' : '(select * from finish_result where season = $1 and not hidden and not paid) f', rows = (await q(`select alias, ms::float8 as ms, drugs, tech, face, rank, mine from (select f.*, (rank() over (order by ms))::int as rank, f.player_id = $2 as mine from ${from}) t where rank <= 100 or mine order by ms limit 101`, [season, pid || null])).rows;
    return { top: rows.slice(0, 100).map(({ mine, rank, ...r }) => r), mine: rows.find(r => r.mine) || null };
  };
  const [bootstrapped, open] = await Promise.all([board(false), board(true)]); return { season, bootstrapped, open };
}
async function publish(pid, b, needAccount) {
  if (needAccount && !(await q('select signed_at from player where id = $1', [pid])).rows[0]?.signed_at) no(403, 'The board needs an account, so nobody else can take your place.', 'sign_in');
  if ((await setting('rankings')) === false) no(503, 'The board is closed for a moment.'); const alias = cleanName(b.alias, 24), r = (await q("select id, state, tool from company where id = $1 and player_id = $2 and end_kind = 'approved'", [b.company, pid])).rows[0]; if (!r) no(400, 'Only approved drugs get on the board.'); if (r.tool) no(400, 'Companies that used playtest tools stay off the board.');
  const s = G.load(r.state), season = +(await setting('season')) || 1; await q('insert into finish_result (player_id, season, company_id, alias, ms, drugs, tech, face, paid) values ($1, $2, $3, $4, $5, $6, $7, $8, $9) on conflict (player_id, season, paid) do update set alias = excluded.alias, company_id = excluded.company_id, ms = excluded.ms, drugs = excluded.drugs, tech = excluded.tech, face = excluded.face, published_at = now() where excluded.ms <= finish_result.ms', [pid, season, r.id, alias, Math.round(s.end.at - s.born), s.drug.no, s.pick[2], s.face, !!s.paidUsed]);
}
const unpublish = pid => q('delete from finish_result where player_id = $1', [pid]);

/* ---------- another device, export, delete ---------- */
async function handoff(pid) { const c = code(8).toUpperCase(); await q('delete from handoff where player_id = $1 or expires_at < now()', [pid]); await q("insert into handoff (code_hash, player_id, expires_at) values ($1, $2, now() + interval '10 minutes')", [sha(c), pid]); return c.slice(0, 4) + '-' + c.slice(4); }
async function claim(text) { const c = String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), r = c.length === 8 && (await q('delete from handoff where code_hash = $1 and expires_at > now() returning player_id', [sha(c)])).rows[0]; if (!r) no(400, 'That code does not work. It may be used up or older than ten minutes.'); return r.player_id; }
async function exportAll(pid) { const all = async (sql) => (await q(sql, [pid])).rows; return { player: (await all('select no, created_at, seen_at, signed_at, mail, news, mailed_at, landscape, show_founder from player where id = $1'))[0], accounts: await all('select provider, subject, label, created_at from identity where player_id = $1'), purchases: await all('select id, pack, cents, currency, cash, status, country, agreed, agreed_at, created_at, paid_at, mailed_at from purchase where player_id = $1 order by created_at'), visits: await all('select first_at, last_at, active_ms::float8 as active_ms, device, source, campaign, country from visit where player_id = $1 order by first_at'), companies: (await all('select id, name, state, created_at, ended_at, end_kind from company where player_id = $1 order by created_at')).map(r => ({ ...r, state: { ...G.load(r.state), seed: undefined } })), drugs: await all('select a.company_id, a.name, a.technology, a.target, p.indication, p.stage, p.status from asset a join company c on c.id = a.company_id left join program p on p.asset_id = a.id where c.player_id = $1 order by a.created_at, a.no, p.no'), actions: await all('select l.company_id, l.at, l.name, l.args from command_log l join company c on c.id = l.company_id where c.player_id = $1 order by l.at'), records: await all('select at, name, data from play_event where player_id = $1 order by id'), shared: await all('select s.code, s.card, s.created_at from share_card s join company c on c.id = s.company_id where c.player_id = $1'), ranking: await all('select alias, ms, published_at from finish_result where player_id = $1') }; }
const forget = pid => q('delete from player where id = $1', [pid]);
// Once a day: records older than 13 months go.
// What the start page may say about everybody: three counts, no names. Test companies and staff are left out.
const tally = async () => { const r = (await q("select count(*)::int as started, coalesce(max(c.stage), 1)::int as best, count(*) filter (where c.end_kind = 'approved')::int as approved from company c join player p on p.id = c.player_id where not c.tool and not p.staff")).rows[0]; return [r.started, r.best, r.approved].join(); };
const tidy = () => tx(async c => { await c.query("delete from play_event where at < now() - interval '13 months'"); await c.query("delete from visit where last_at < now() - interval '13 months'"); await c.query("delete from command_log where created_at < now() - interval '13 months'"); await c.query('delete from handoff where expires_at < now()'); });
const me = async pid => { const r = pid && (await q("select no, signed_at is not null as signed, mail, news, granted_at is not null as granted, landscape, kept_rounds::float8 as kept, (select coalesce(jsonb_agg(jsonb_build_object('way', provider, 'label', label) order by created_at), '[]') from identity where player_id = p.id) as ways from player p where id = $1", [pid])).rows[0]; return r || null; };
// Companies from before the dashboard get their step written down once
// Companies from before 25 December 2026, 23:00 get letters of their own for the codes of their drugs, and a drug before the end of Phase I goes back to its code
const codes = async () => { for (;;) if (!await tx(async c => {
  const r = (await c.query("select id, state from company c where (closed_at is null or end_kind is not null or stage > 1) and not exists (select 1 from name_taken n where n.company_id = c.id and starts_with(n.key, 'code:')) order by created_at limit 1 for update skip locked")).rows[0]; if (!r) return false;
  const s = G.load(r.state); await N.code(c, r.id, s); await N.drug(c, r.id, s); await c.query('update company set state = $2 where id = $1', [r.id, JSON.stringify(s)]); await pipeline(c, r.id, s); return true; })) return; };
const backfill = async () => { await N.backfill(); await codes(); await Land.fill(); for (const r of (await q("select c.id, c.state from company c where c.closed_at is null and exists (select 1 from asset a join program p on p.asset_id = a.id where a.company_id = c.id and a.no = c.drug and p.part is null) limit 5000")).rows) await pipeline({ query: q }, r.id, G.load(r.state)).catch(e => console.error('backfill', e.message)); for (const r of (await q('select id, state from company where step is null limit 5000')).rows) await where({ query: q }, r.id, G.load(r.state)).catch(e => console.error('backfill', e.message)); };
module.exports = { again, Refused, me, setting, shut, dropSession, backfill, player, newPlayer, newSession, current, found, close, commands, events, share, shared, standings, publish, unpublish, handoff, claim, exportAll, forget, tidy, tally };
