// Names nobody else has. One table holds the name of every company and every drug in a plain spelling, so two people who found in the same second can't share one.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), db = require('./db.js'), G = require('../app/engine.js'), C = require('../app/content.js');
const read = f => fs.readFileSync(path.join(__dirname, 'lists', f), 'utf8').split('\n').filter(Boolean), mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const LIST = [...C.names, ...read('company-names.txt')];
// “The Limping Enzyme, Inc.” and “limping enzyme” are the same name. A name in other letters keeps them.
const key = t => { const flat = String(t).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/&/g, ' and ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), k = flat.replace(/^the (?=.)/, '').replace(/(?<=.) (inc|ltd|llc|gmbh|corp|plc)$/, '').replace(/ /g, ''); return k || 'x' + Buffer.from(String(t)).toString('hex'); };
const OURS = new Set(LIST.map(key));

/* ---------- companies ---------- */
const PLACES = ['Basel', 'Boston', 'Delft', 'Ghent', 'Uppsala', 'Leipzig', 'Dundee', 'Zug', 'Lund', 'Cork', 'Graz', 'Osaka', 'Haifa', 'Leiden', 'Bergen', 'Turku', 'Nowhere', 'the Basement', 'the Annex'], AFTER = ['(No Relation)', '(The Other One)', '(Not That One)', 'Reloaded', 'Again', 'Too', '& Friends', '& Nephews', 'But Better', 'Rebranded', '(Formerly)'], BEFORE = ['Definitely Not', 'Almost', 'Another', 'Honest', 'New', 'Not', 'Also'];
const LONG = 34, twists = name => { const bare = name.replace(/^The /, ''), all = [...PLACES.map(p => `${name} of ${p}`), ...AFTER.map(a => `${name} ${a}`), ...BEFORE.map(b => `${b} ${bare}`)]; return [...mix(all.filter(n => n.length <= 28)), ...mix(all.filter(n => n.length > 28 && n.length <= LONG))]; };
const put = async (c, k, kind, company, drug = null) => (await c.query('insert into name_taken (key, kind, company_id, drug) values ($1, $2, $3, $4) on conflict do nothing returning key', [k, kind, company, drug])).rowCount > 0;
// A name is somebody's for good once stage 1 is done. Before that it is free again when the company is closed or nobody came back for 14 days.
async function loosen(c, k, now = Date.now()) {
  const h = (await c.query("select c.id, c.state, c.closed_at from name_taken n join company c on c.id = n.company_id join player p on p.id = c.player_id where n.key = $1 and n.kind = 'company' and c.stage = 1 and c.end_kind is null and (c.closed_at is not null or p.seen_at < now() - interval '14 days') for update of c skip locked", [k])).rows[0]; if (!h) return false;
  await c.query('delete from name_taken where key = $1', [k]); return async () => { if (!h.closed_at) await rename(c, h.id, G.load(h.state), now); };
}
async function claim(c, company, name) { // returns the name the company gets
  const k = key(name); if (await put(c, k, 'company', company) || (await c.query("select 1 from name_taken where key = $1 and kind = 'company' and company_id = $2", [k, company])).rowCount) return name; // it may have it already, when two starts work through the list at once
  const moved = await loosen(c, k); if (moved) { const ok = await put(c, k, 'company', company); await moved(); if (ok) return name; }
  for (const n of twists(name)) if (!G.badName(n) && await put(c, key(n), 'company', company)) return n;
  for (const n of await free(40, c)) if (await put(c, key(n), 'company', company)) return n; throw Error('no name left for ' + company);
}
async function rename(c, id, s, now) {
  const was = s.name, name = await claim(c, id, was); if (name === was) return s; s.name = name; s.n++; s.feed.unshift({ id: s.n, at: now, kind: 'named', key: 'company', no: s.drug.no, month: s.month, was }); await c.query('update company set name = $2, state = $3, name_ok = $4 where id = $1', [id, name, JSON.stringify(s), known(was) ? true : null]); return s;
}
const known = name => OURS.has(key(name)) ? true : null;
// A handful of names from the list that are free right now
async function free(n = 14, c = db.pool) { const some = mix(LIST).slice(0, n * 4), taken = new Set((await c.query('select key from name_taken where key = any($1)', [some.map(key)])).rows.map(r => r.key)); return some.filter(x => !taken.has(key(x))).slice(0, n); }

/* ---------- drugs ---------- */
// Real drug names with our endings. A name that is one letter away from one, or starts the same way, is not given out.
const REAL = new Set(read('real-drug-words.txt')), HEAD = new Set([...REAL].filter(w => w.length > 6).map(w => w.slice(0, 7))), cut = w => { const out = [w]; for (let i = 0; i < w.length; i++) out.push(w.slice(0, i) + '_' + w.slice(i + 1), w.slice(0, i) + w.slice(i + 1)); return out; }, NEAR = new Set([...REAL].flatMap(cut));
const real = name => { const w = name.split(' ')[0]; return HEAD.has(w.slice(0, 7)) || cut(w).some(x => NEAR.has(x)); };
async function drug(c, company, s) { // changes the name in s until nobody else has it
  const no = s.drug.no; if (s.drug.name === s.drug.code) return c.query("delete from name_taken where company_id = $1 and kind = 'drug' and drug = $2", [company, no]);
  for (let i = 0; i < 300; i++) {
    const k = key(s.drug.name), mine = (await c.query("select drug from name_taken where key = $1 and kind = 'drug' and company_id = $2", [k, company])).rows[0];
    if (mine ? mine.drug === no : !real(s.drug.name) && await put(c, k, 'drug', company, no)) { await c.query("delete from name_taken where company_id = $1 and kind = 'drug' and drug = $2 and key <> $3", [company, no, k]); return; }
    s.drug.roll = (s.drug.roll || 0) + 1; s.drug.name = G.generic(s);
  } throw Error('no drug name left');
}

// Three names nobody has yet for the drug in s
async function ideas(s) { const all = Array.from({ length: 60 }, (_, i) => G.generic(s, i)), taken = new Set((await db.q('select key from name_taken where key = any($1)', [all.map(key)])).rows.map(r => r.key)); return G.nameIdeas(s, n => !taken.has(key(n)) && !real(n)); }

// The three letters in front of a code, PLS in PLS-101. Everybody has their own, for good.
const PRE = 'code:', LETTERS = [...'BCDFGHKLMNPRSTVXZ'], some = () => [0, 1, 2].map(() => LETTERS[crypto.randomInt(LETTERS.length)]).join('');
async function prefix(c, company, name, first, kind = 'drug') { for (const p of [first, ...G.drugCodes(name), ...Array.from({ length: 200 }, some)]) if (await put(c, PRE + p, kind, company, 0)) return p; throw Error('no code left'); }
async function code(c, company, s) { // changes the codes in s when somebody has these letters already
  if ((await c.query("select 1 from name_taken where company_id = $1 and starts_with(key, 'code:')", [company])).rowCount) return; const was = s.prefix, now = await prefix(c, company, s.name, was); if (now === was) return;
  const swap = t => String(t).startsWith(was + '-') ? now + String(t).slice(was.length) : t; s.prefix = now; s.drug.code = swap(s.drug.code); s.drug.name = swap(s.drug.name); for (const o of s.old) o.name = swap(o.name);
}

// Companies from before the table: the oldest keeps its name, the others get a twist. Runs at every start and finds nothing after the first time.
async function backfill() {
  let n = 0; for (;;) {
    const r = await db.tx(async c => { const r = (await c.query("select id, state, closed_at from company c where not exists (select 1 from name_taken n where n.company_id = c.id and n.kind = 'company') and (closed_at is null or stage > 1) order by created_at limit 1 for update skip locked")).rows[0]; if (!r) return null;
      let s = await rename(c, r.id, G.load(r.state), Date.now()); if (!r.closed_at) { await drug(c, r.id, s); await c.query('update company set state = $2, name_ok = coalesce(name_ok, $3) where id = $1', [r.id, JSON.stringify(s), known(s.name)]); await c.query('update asset set name = $3 where company_id = $1 and no = $2', [r.id, s.drug.no, s.drug.name]); } return r; }); if (!r) return n; n++;
  }
}
module.exports = { LIST, key, twists, claim, known, free, drug, real, ideas, code, prefix, backfill };
