// A throwaway PostgreSQL and a running server for the tests. Uses TEST_DATABASE_URL if it is set.
const { spawn, execFileSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), net = require('net');
const free = () => new Promise(ok => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); });
async function database() {
  if (process.env.TEST_DATABASE_URL) return { url: process.env.TEST_DATABASE_URL, stop() {} };
  const bin = fs.readdirSync('/usr/lib/postgresql').sort((a, b) => b - a).map(v => `/usr/lib/postgresql/${v}/bin`)[0], dir = fs.mkdtempSync(path.join(os.tmpdir(), 'biovibe-pg-')), port = await free(), root = process.getuid() === 0;
  const as = (cmd, args) => root ? execFileSync('runuser', ['-u', 'postgres', '--', cmd, ...args], { cwd: '/', stdio: 'pipe' }) : execFileSync(cmd, args, { stdio: 'pipe' }); if (root) execFileSync('chown', ['postgres', dir]);
  as(`${bin}/initdb`, ['-D', dir + '/data', '-U', 'test', '-A', 'trust', '--no-sync']); as(`${bin}/pg_ctl`, ['-D', dir + '/data', '-l', dir + '/log', '-o', `-p ${port} -c listen_addresses=127.0.0.1 -k ${dir} -c fsync=off`, '-w', 'start']);
  return { url: `postgres://test@127.0.0.1:${port}/postgres`, stop() { try { as(`${bin}/pg_ctl`, ['-D', dir + '/data', '-m', 'immediate', 'stop']); } catch (e) {} fs.rmSync(dir, { recursive: true, force: true }); } };
}
async function server(url, env = {}) {
  const port = await free(), p = spawn(process.execPath, [path.join(__dirname, 'index.js')], { env: { ...process.env, DATABASE_URL: url, PORT: port, PLAYTEST_KEY: 'test-key', RATE: '50', ...env }, stdio: ['ignore', 'pipe', 'pipe'] }); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
  for (let i = 0; i < 100 && !/on port/.test(out); i++) { if (p.exitCode !== null) throw Error('server stopped: ' + out); await new Promise(r => setTimeout(r, 100)); }
  return { url: `http://127.0.0.1:${port}`, get log() { return out; }, stop: () => new Promise(ok => { p.on('exit', ok); p.kill('SIGTERM'); }) };
}
module.exports = { database, server };
