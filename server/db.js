// The database. Migrations run in order at start, once each, and never drop anything.
const { Pool } = require('pg'), fs = require('fs'), path = require('path');
const SCHEMA = (process.env.DB_SCHEMA || 'biovibe').replace(/\W/g, ''), url = process.env.DATABASE_URL || '';
const pool = new Pool({ connectionString: url, max: +process.env.DB_POOL || 8, connectionTimeoutMillis: 8000, idleTimeoutMillis: 30000, statement_timeout: 15000, options: `-c search_path=${SCHEMA}`, ssl: /\.render\.com/.test(url) ? { rejectUnauthorized: false } : undefined });
pool.on('error', e => console.error('database connection lost:', e.message));
async function tx(f) { const c = await pool.connect(); try { await c.query('begin'); const r = await f(c); await c.query('commit'); return r; } catch (e) { await c.query('rollback').catch(() => {}); throw e; } finally { c.release(); } }
async function migrate() {
  const dir = path.join(__dirname, 'migrations'), c = await pool.connect(); let done = [];
  try {
    await c.query('select pg_advisory_lock(740221)'); await c.query(`create schema if not exists ${SCHEMA}`); await c.query('create table if not exists migration (name text primary key, at timestamptz not null default now())');
    const have = new Set((await c.query('select name from migration')).rows.map(r => r.name));
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.sql')).sort()) if (!have.has(f)) { await c.query('begin'); try { await c.query(fs.readFileSync(path.join(dir, f), 'utf8')); await c.query('insert into migration (name) values ($1)', [f]); await c.query('commit'); done.push(f); } catch (e) { await c.query('rollback'); throw Error(`${f}: ${e.message}`); } }
  } finally { await c.query('select pg_advisory_unlock(740221)').catch(() => {}); c.release(); }
  return done;
}
module.exports = { pool, q: (...a) => pool.query(...a), tx, migrate, SCHEMA };
if (require.main === module) migrate().then(d => { console.log(d.length ? 'applied ' + d.join(', ') : 'nothing to do'); return pool.end(); }, e => { console.error(e.message); process.exit(1); });
