// The competition landscape: who works on the same disease. Players take the seats of the game's own companies, which are in the table rival.
const { q, tx } = require('./db.js'), fs = require('fs'), path = require('path'), G = require('../app/engine.js'), C = require('../app/content.js'), N = require('./names.js');
// Seats per phase, and how many players of one phase are shown before the rest is only counted
const GROUPS = [[9, 10, 1], [8, 8, 2], [7, 7, 2], [1, 6, 5]], MOST = 5, STEALTH = 'A company in stealth mode', HOLD = 14, OUT = 30;
const IDS = Object.fromEntries(Object.entries(C.diseases).map(([id, d]) => [d[1], id])), far = r => r.stage + r.part, OURS = new Set(C.titles);

const NO = [0, 101, 201, 101, 102, 101, 301, 101, 201, 101, 102], NAMED = 8; // before Phase II a drug has only a code
// Fills the table once. A company or drug name a player already has gets changed here, never there.
async function fill() {
  const open = async c => (await c.query('select (select count(*) from rival)::int as n, (select count(*) from rival where code is null and stage < $1)::int as bare', [NAMED])).rows[0], o = await open({ query: q }); if (o.n && !o.bare) return 0;
  return tx(async c => {
    await c.query('lock table rival in exclusive mode'); const now = await open(c), all = now.n ? [] : JSON.parse(fs.readFileSync(path.join(__dirname, 'lists/rivals.json'), 'utf8'));
    const take = async names => { for (const n of names) if ((await c.query("insert into name_taken (key, kind) values ($1, 'rival') on conflict do nothing returning key", [N.key(n)])).rowCount) return n; throw Error('no name for a rival'); };
    for (const r of all) await c.query('insert into rival (disease, seat, company, founder, drug, stage, part) values ($1, $2, $3, $4, $5, $6, $7)', [r.disease, r.seat, await take([r.company, ...N.twists(r.company)]), r.founder, await take([r.drug, ...['na', 'vo', 'ki', 'zu', 'pe'].map(x => x + r.drug)]), r.stage, r.part]);
    for (const r of (await c.query('select disease, seat, company from rival where code is null and stage < $1 order by disease, seat', [NAMED])).rows) await c.query('update rival set code = $3 where disease = $1 and seat = $2', [r.disease, r.seat, `${await N.prefix(c, null, r.company, G.drugCode(r.company), 'rival')}-${NO[r.seat]}`]);
    return all.length || now.bare;
  });
}

// Which rows are shown, in which order, and where the player stands. Players: { stage, part, since, mine, ... }, rivals: { stage, part, ... }
function seat(players, rivals) {
  const rows = [], order = (a, b) => far(b) - far(a) || !!a.game - !!b.game || a.since - b.since; let total = 0, rank = null;
  for (const [from, to, seats] of GROUPS) {
    const inside = r => r.stage >= from && r.stage <= to, P = players.filter(inside).sort(order), R = rivals.filter(inside).sort((a, b) => far(b) - far(a)).slice(0, Math.max(0, seats - P.length)).map(r => ({ ...r, game: true })), all = [...P, ...R].sort(order), me = all.findIndex(r => r.mine);
    if (me >= 0) rank = total + me + 1; total += all.length; rows.push(...all.slice(0, MOST)); const rest = all.length - MOST; if (rest > 0) { const own = me >= MOST; if (rest - own) rows.push({ more: rest - own }); if (own) rows.push(all[me]); }
  }
  return { rows, total, rank };
}

const OPEN = "c.closed_at is null and c.end_kind is null and p.status = 'active' and p.no = 1 and a.no = c.drug";
async function list(pid) {
  const own = (await q("select c.id, c.drug, c.stage, c.name_ok, c.founder_ok, c.end_kind, c.state::jsonb->>'me' as founder, l.landscape, l.show_founder, l.told_at, p.indication, p.status from company c join player l on l.id = c.player_id left join asset a on a.company_id = c.id and a.no = c.drug left join program p on p.asset_id = a.id and p.no = 1 where c.player_id = $1 and c.closed_at is null order by c.created_at desc limit 1", [pid])).rows[0];
  if (!own) return { none: true }; const typed = !!own.founder && !OURS.has(own.founder), mine = { in: own.landscape, founder: typed ? own.show_founder : null, name: own.name_ok === false ? 'hidden' : 'fine', early: own.stage < 2 }; if (!own.indication) return { ...mine, none: true };
  // Others are here once stage 1 is done, after they were told, and as long as they want to be. Approved drugs stay for good, a dead one for a week.
  const all = (await q(`select c.id, c.name, c.name_ok, c.founder_ok, c.state::jsonb->>'me' as founder, l.show_founder, l.seen_at < now() - make_interval(days => ${HOLD}) as hold, a.name as drug, p.stage, coalesce(p.part, 0) as part, p.status, extract(epoch from p.stage_at)::float8 as since, extract(epoch from p.ended_at)::float8 as ended
    from program p join asset a on a.id = p.asset_id join company c on c.id = a.company_id join player l on l.id = c.player_id
    where p.indication = $1 and ((c.id = $2 and a.no = c.drug) or not c.tool and not l.staff and l.landscape and l.told_at < now() - interval '1 hour' and c.stage > 1 and ((${OPEN} and l.seen_at > now() - make_interval(days => ${OUT})) or p.status = 'approved' or (p.status = 'dead' and p.ended_at > now() - interval '7 days')))
    order by p.stage desc, p.stage_at limit 2000`, [own.indication, own.id])).rows.map(r => ({ ...r, mine: r.id === own.id }));
  const rivals = (await q('select company as name, founder, coalesce(code, drug) as drug, stage, part from rival where disease = $1', [IDS[own.indication]])).rows, s = seat(all.filter(r => r.status === 'active'), rivals);
  const show = r => r.more ? { more: r.more } : { name: r.game || r.mine || r.name_ok !== false ? r.name : STEALTH, founder: r.game || r.mine || OURS.has(r.founder) || r.show_founder && r.founder_ok !== false ? r.founder || '' : '', drug: r.drug, stage: r.stage, part: Math.round(r.part * 100) / 100, ...(r.mine ? { mine: true } : r.hold && r.status === 'active' ? { tag: 'On hold' } : {}), ...(r.status === 'approved' ? { tag: 'Approved' } : r.status === 'dead' ? { tag: 'Discontinued' } : {}) };
  const won = all.filter(r => r.status === 'approved').sort((a, b) => a.ended - b.ended), top = [...won.slice(0, MOST), ...won.slice(MOST).filter(r => r.mine)], gone = all.filter(r => r.status === 'dead').sort((a, b) => b.mine - a.mine || b.ended - a.ended).slice(0, 2);
  return { ...mine, disease: own.indication, title: C.diseases[IDS[own.indication]][0], total: s.total, rank: s.rank, rows: [...top, ...(won.length > top.length ? [{ more: won.length - top.length }] : []), ...s.rows, ...gone].map(show) };
}
// Whether another player has started on the same disease since this one was last here and is on the list already
const arrived = async (id, since) => (await q(`select 1 from program p join asset a on a.id = p.asset_id join company c on c.id = a.company_id join player l on l.id = c.player_id
  where p.indication = (select m.indication from program m join asset b on b.id = m.asset_id join company o on o.id = b.company_id where o.id = $1 and b.no = o.drug and m.no = 1) and c.id <> $1 and c.created_at > $2 and not c.tool and not l.staff and l.landscape and l.told_at < now() - interval '1 hour' and c.stage > 1 and ${OPEN} limit 1`, [id, since])).rowCount > 0;
// told: the player saw that others can see them. in: the switch. founder: whether a typed founder name may be shown.
async function set(pid, b) {
  const yes = v => typeof v === 'boolean' ? v : null; await q('update player set told_at = case when $2 then coalesce(told_at, now()) else told_at end, landscape = coalesce($3, landscape), show_founder = coalesce($4, show_founder) where id = $1', [pid, b.told === true, yes(b.in), yes(b.founder)]);
}

/* ---------- typed names: shown at once, and the dashboard can hide one ---------- */
async function typed() {
  const rows = (await q("select c.id, c.name, c.name_ok, c.founder_ok, c.state::jsonb->>'me' as founder, l.show_founder, c.created_at, c.stage from company c join player l on l.id = c.player_id where not c.tool and (c.closed_at is null or c.end_kind = 'approved') order by c.created_at desc limit 3000")).rows, out = [];
  for (const r of rows) { if (!N.known(r.name)) out.push({ id: r.id, what: 'company', name: r.name, ok: r.name_ok, at: r.created_at, stage: r.stage }); if (r.show_founder && r.founder && !OURS.has(r.founder)) out.push({ id: r.id, what: 'founder', name: r.founder, ok: r.founder_ok, at: r.created_at, stage: r.stage }); }
  return { names: out.map(r => ({ ...r, ok: r.ok !== false })).sort((a, b) => b.at - a.at).slice(0, 200) };
}
const judge = async b => { if (!/^[0-9a-f-]{36}$/.test(b.id || '') || !['company', 'founder'].includes(b.what) || typeof b.ok !== 'boolean' || typeof b.name !== 'string') return false; const own = b.what === 'company'; return (await q(`update company set ${own ? 'name_ok' : 'founder_ok'} = $2 where id = $1 and ${own ? 'name' : "state::jsonb->>'me'"} = $3`, [b.id, b.ok, b.name])).rowCount > 0; };
module.exports = { fill, seat, list, arrived, set, typed, judge };
