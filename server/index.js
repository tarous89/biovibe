// The BioVibe server: the game's files, its rules and its database. Settings are listed in server/README.md.
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto'), db = require('./db.js'), P = require('./play.js'), cards = require('./cards.js'), auth = require('./auth.js'), store = require('./store.js'), stats = require('./stats.js'), push = require('./push.js'), remind = require('./remind.js'), pixel = require('./pixel.js'), C = require('../app/content.js');
const PORT = +process.env.PORT || 3000, APP = path.join(__dirname, '../app'), LIVE = !!process.env.RENDER || process.env.NODE_ENV === 'production', HOSTS = new Set(['biovibe.fun', 'www.biovibe.fun', process.env.RENDER_EXTERNAL_HOSTNAME].filter(Boolean)), TOOLS = process.env.PLAYTEST_KEY || '', RATE = LIVE ? 1 : +process.env.RATE || 1, started = Date.now();
const HOME = (process.env.PUBLIC_URL || (LIVE ? 'https://biovibe.fun' : '')).replace(/\/$/, ''), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const HEAD = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'x-frame-options': 'DENY', 'permissions-policy': 'camera=(), microphone=(), geolocation=()', 'content-security-policy': "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'", ...(LIVE ? { 'strict-transport-security': 'max-age=31536000' } : {}) };

/* ---------- files, read and packed once at start ---------- */
// The pill from docs/brand/fusion. Phones put icon.png on the home screen, so it has a background.
const BRAND = path.join(__dirname, '../docs/brand/fusion'), ICONS = '<link rel="icon" href="/favicon.ico?v=2" sizes="32x32"><link rel="icon" href="/icon.svg?v=2" type="image/svg+xml"><link rel="apple-touch-icon" href="/icon.png?v=2">';
// The picture of a shared link, made by tools/share/build.js. X and chat apps keep it by address, so a new picture needs a new number.
const SHARE = 'share.png?v=2';
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' }, files = new Map(), hash = b => crypto.createHash('sha1').update(b).digest('base64url').slice(0, 12);
const add = (url, body, ext) => { const text = /html|css|js|txt|svg/.test(ext); files.set(url, { type: TYPE[ext], tag: `"${hash(body)}"`, body, br: text && zlib.brotliCompressSync(body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } }), gz: text && zlib.gzipSync(body), long: !text }); };
// Pages have a second version with the X pixel. Its name has no slash in front, so no address reaches it directly.
const addPage = (url, html) => { add(url, Buffer.from(html), '.html'); add('x:' + url, Buffer.from(pixel.put(html)), '.html'); files.get('x:' + url).csp = pixel.csp(HEAD['content-security-policy']); };
{
  const html = fs.readFileSync(path.join(APP, 'index.html'), 'utf8'), names = [...html.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css|woff2))"/g)].map(m => m[1]), v = hash(names.map(n => fs.readFileSync(path.join(APP, n))).reduce((a, b) => Buffer.concat([a, b])));
  for (const n of names) { add('/' + n, fs.readFileSync(path.join(APP, n)), path.extname(n)); if (/\.(js|css)$/.test(n)) files.get('/' + n).v = v; } add('/sw.js', fs.readFileSync(path.join(APP, 'sw.js')), '.js'); for (const d of ['assets', 'fonts']) for (const f of fs.readdirSync(path.join(APP, d))) if (TYPE[path.extname(f)]) add(`/${d}/${f}`, fs.readFileSync(path.join(APP, d, f)), path.extname(f));
  const meta = `<meta name="description" content="You have $300K, a garage and a drug that might work. A game about biotech, unfortunately accurate.">${ICONS}<meta property="og:title" content="BioVibe, the biotech simulation game"><meta property="og:description" content="You have $300K, a garage and a drug that might work. Free in your browser."><meta property="og:type" content="website"><meta property="og:url" content="${HOME}/"><meta property="og:image" content="${HOME}/${SHARE}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="628"><meta property="og:image:alt" content="8% of drugs that enter trials get approved. BioVibe, the biotech simulation game."><meta name="twitter:card" content="summary_large_image"></head>`;
  for (const page of ['terms', 'privacy']) {
    addPage('/' + page, fs.readFileSync(path.join(APP, page + '.html'), 'utf8').replace('</head>', ICONS + '</head>'));
    for (const x of ['', 'x:']) files.set(x + '/' + page + '/', files.get(x + '/' + page));
  }
  add('/icon.svg', fs.readFileSync(path.join(BRAND, 'mark.svg')), '.svg'); add('/favicon.ico', fs.readFileSync(path.join(BRAND, 'favicon.ico')), '.ico');
  add('/legal.css', fs.readFileSync(path.join(APP, 'legal.css')), '.css');
  addPage('/', html.replace(/(src|href)="([\w./-]+\.(?:js|css))"/g, `$1="/$2?v=${v}"`).replace('</head>', () => meta)); add('/robots.txt', Buffer.from('User-agent: *\nDisallow: /v1/\nDisallow: /analytics\n'), '.txt');
  for (const [n, f] of [['/analytics', 'index.html'], ['/analytics.js', 'analytics.js'], ['/analytics.css', 'analytics.css']]) add(n, fs.readFileSync(path.join(__dirname, 'analytics', f)), path.extname(f));
}
// While a new version goes live, two servers answer. A page from one can ask the other for its files. Such a file is never kept, and the page loads again until everything fits, for half a minute at most.
const AGAIN = Buffer.from("(()=>{try{if(window.again_)return;const k='biovibe.again',n=Date.now(),t=+sessionStorage.getItem(k)||0,s=n-t>6e5?n:t;sessionStorage.setItem(k,s);if(n-s<3e4)window.again_=setTimeout(()=>location.reload(),1500)}catch(e){}})();\n");
function file(q, r, f, url) {
  if (f.v && url.searchParams.has('v') && url.searchParams.get('v') !== f.v) return send(r, 200, { 'content-type': f.type, 'cache-control': 'no-store' }, f.type.includes('javascript') ? Buffer.concat([AGAIN, f.body]) : f.body, q);
  const h = { 'content-type': f.type, etag: f.tag, 'cache-control': url.searchParams.has('v') ? 'public, max-age=31536000, immutable' : f.long ? 'public, max-age=86400' : 'no-cache', vary: 'accept-encoding', ...(f.csp ? { 'content-security-policy': f.csp } : {}) }; if (q.headers['if-none-match'] === f.tag) return send(r, 304, h); const a = q.headers['accept-encoding'] || '';
  if (f.br && /\bbr\b/.test(a)) send(r, 200, { ...h, 'content-encoding': 'br' }, f.br, q); else if (f.gz && /gzip/.test(a)) send(r, 200, { ...h, 'content-encoding': 'gzip' }, f.gz, q); else send(r, 200, h, f.body, q);
}
const send = (r, status, head, body, q) => { r.writeHead(status, { ...HEAD, ...head, ...(body ? { 'content-length': body.length } : {}) }); r.end(q?.method === 'HEAD' ? undefined : body); };
const json = (r, status, o, head = {}) => send(r, status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...head }, Buffer.from(JSON.stringify({ now: Date.now(), ...o })));

/* ---------- small helpers ---------- */
const cookies = q => Object.fromEntries((q.headers.cookie || '').split(/; */).map(c => { const i = c.indexOf('='); return [c.slice(0, i), c.slice(i + 1)]; })), secure = q => (q.headers['x-forwarded-proto'] || '').split(',')[0] === 'https';
const cookie = (q, name, v, days = 400) => `${name}=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${Math.round(days * 86400)}${secure(q) ? '; Secure' : ''}`, ip = q => q.headers['cf-connecting-ip'] || (q.headers['x-forwarded-for'] || '').split(',')[0].trim() || q.socket.remoteAddress;
// Not for us: browsers with playtest tools or the dashboard
const tracked = q => { const jar = cookies(q); return !jar.bvt && !jar.bva && pixel.counts(q); };
const same = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
// Counts requests per address in memory. Addresses are never stored.
const seen = new Map(); setInterval(() => { const t = Date.now(); for (const [k, v] of seen) if (v.until < t) seen.delete(k); }, 60000).unref();
const limit = (q, what, max, secs) => { const k = what + ip(q), t = Date.now(); let v = seen.get(k); if (!v || v.until < t) seen.set(k, v = { n: 0, until: t + secs * 1000 }); if (++v.n > max * RATE) throw new P.Refused(429, 'That was a lot at once. Try again in a few minutes.', 'slow_down'); };
// Stripe signs the exact bytes, so they are kept as they came
const raw = q => new Promise((ok, no) => { let n = 0; const parts = []; q.on('data', b => { n += b.length; if (n > 524288) { no(new P.Refused(413, 'Too large.')); q.destroy(); } else parts.push(b); }); q.on('end', () => ok(Buffer.concat(parts))); q.on('error', no); });
const gate = async () => auth.ways.includes('email') ? +(await P.setting('signin_from')) || 0 : 0;
const body = q => new Promise((ok, no) => { if (!/^application\/json/.test(q.headers['content-type'] || '')) return no(new P.Refused(415, 'Only JSON.')); const o = q.headers.origin; if (o) { let h; try { h = new URL(o).host; } catch (e) {} if (h !== q.headers.host) return no(new P.Refused(403, 'Not from here.')); } let n = 0; const parts = []; q.on('data', b => { n += b.length; if (n > 262144) { no(new P.Refused(413, 'Too large.')); q.destroy(); } else parts.push(b); }); q.on('end', () => { try { const v = JSON.parse(Buffer.concat(parts)); if (!v || typeof v !== 'object') throw 0; ok(v); } catch (e) { no(new P.Refused(400, 'Broken JSON.')); } }); q.on('error', no); });

/* ---------- the page behind a share link ---------- */
const page = (c, code) => { const img = `${HOME}/cards/${code}`, t = `${c.title}. ${c.company} on BioVibe`; return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(t)}</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="description" content="${esc(c.copy)}">${ICONS}<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(t)}"><meta name="twitter:description" content="${esc(c.copy)}"><meta name="twitter:image" content="${img}.png"><meta name="twitter:image:alt" content="${esc(c.title + '. ' + c.copy)}"><meta property="og:type" content="website"><meta property="og:title" content="${esc(t)}"><meta property="og:description" content="${esc(c.copy)}"><meta property="og:url" content="${HOME}/c/${code}"><meta property="og:image" content="${img}.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="628"><link rel="icon" href="/icon.png"><link rel="stylesheet" href="/style.css"><style>#app{overflow:auto;display:block;padding:18px 16px 28px}.cardimg{display:block;width:100%;height:auto;border:2.5px solid var(--ink);border-radius:14px;box-shadow:0 5px 0 var(--ink);margin:14px 0 18px}#app .btn{display:grid;place-items:center;margin:16px 0}#app h1{font-size:40px;text-align:center;margin:0}</style></head><body><div id="app"><h1>BioVibe</h1><img class="cardimg" src="/cards/${code}.png" width="1200" height="628" alt="${esc(c.title + '. ' + c.copy)}"><p>${esc(c.company)} is one of many biotech companies run from a garage. Yours would be another one.</p><a class="btn go" href="/?c=${code}">Start with $300K and a garage</a><p class="real"><b>In real life</b> ${esc(c.fact || '')}</p><p class="s">Satire. The companies are invented. The problems are not.</p></div></body></html>`; };

/* ---------- routes ---------- */
async function route(q, r) {
  const url = new URL(q.url, 'http://x'), at = decodeURI(url.pathname), M = q.method;
  if (M === 'GET' || M === 'HEAD') {
    if (/^\/(healthz?|health\/?|api\/health|v1\/health)$/.test(at)) { const t = Date.now(), d = await db.q('select count(*)::int as n from migration').then(x => x.rows[0].n, () => 0); return json(r, d ? 200 : 503, { ok: !!d, migrations: d, version: C.version, commit: (process.env.RENDER_GIT_COMMIT || '').slice(0, 7) || undefined, up: Math.round((Date.now() - started) / 1000), ms: Date.now() - t }); }
    if (LIVE && q.headers.host === 'www.biovibe.fun') return send(r, 301, { location: 'https://biovibe.fun' + q.url }); const name = at === '/index.html' ? '/' : at, f = tracked(q) && files.get('x:' + name) || files.get(name); if (f) return file(q, r, f, url);
    let m = /^\/c\/(\w+)\/?$/.exec(at); if (m) { limit(q, 'c', 120, 60); const bot = /bot|crawl|preview|facebookexternalhit|whatsapp|slack|telegram/i.test(q.headers['user-agent'] || ''), c = await P.shared(m[1], !bot && M === 'GET'); const x = tracked(q), html = c && page(c, m[1]); return c ? send(r, 200, { 'content-type': TYPE['.html'], 'cache-control': 'private, max-age=60', ...(x ? { 'content-security-policy': pixel.csp(HEAD['content-security-policy']) } : {}) }, Buffer.from(x ? pixel.put(html) : html), q) : send(r, 302, { location: '/' }); }
    m = /^\/cards\/(\w+?)(-tall)?\.png$/.exec(at); if (m) { limit(q, 'png', 90, 60); const c = await P.shared(m[1]); if (!c) return send(r, 404, { 'content-type': 'text/plain' }, Buffer.from('No such card')); const b = await cards.png(m[1] + (m[2] || '') + hash(Buffer.from(JSON.stringify(c))), c, !!m[2]); return send(r, 200, { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400' }, b, q); }
    if (at === '/share.png' || at === '/icon.png') { const b = await house(at); return send(r, 200, { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400' }, b, q); }
  }
  if (at === '/v1/webhooks/stripe' && M === 'POST') { limit(q, 'hook', 600, 60); await store.webhook(await raw(q), q.headers['stripe-signature']); return json(r, 200, {}); }
  if (!at.startsWith('/v1/')) return send(r, M === 'GET' && !path.extname(at) ? 302 : 404, M === 'GET' && !path.extname(at) ? { location: '/' } : { 'content-type': 'text/plain' }, path.extname(at) ? Buffer.from('Not here') : undefined);
  limit(q, 'v1', 400, 60); const jar = cookies(q), pid = await P.player(jar.bv), tools = !!TOOLS && same(jar.bvt || '', TOOLS), who = () => pid || (() => { throw new P.Refused(401, 'This browser has no company here.', 'no_player'); })(), k = `${M} ${at}`;
  const x = { q, pid, tools, url, jar, who, home: HOME || `http://${q.headers.host}`, body: () => body(q), limit: (what, max, secs) => limit(q, what, max, secs), cookie: (name, v, days) => cookie(q, name, v, days), session: async id => cookie(q, 'bv', await P.newSession(id)), json: (status, o, head) => json(r, status, o, head), html: (status, t) => send(r, status, { 'content-type': TYPE['.html'], 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'content-security-policy': HEAD['content-security-policy'].replace("form-action 'none'", "form-action 'self'") }, Buffer.from(t), q), redirect: (to, head = {}) => send(r, 302, { location: to, 'cache-control': 'no-store', ...head }) };
  for (const m of [auth, store, stats, push, remind]) if (m.routes.some(p => at.startsWith(p))) return m.handle(k, x);
  if (k === 'GET /v1/bootstrap') { const key = url.searchParams.get('tools'), on = tools || !!TOOLS && !!key && same(key, TOOLS); const [company, me, from, sale] = await Promise.all([pid ? P.current(pid) : null, P.me(pid), gate(), store.enabled]); return json(r, 200, { version: C.version, flags: { tools: on, ways: auth.ways, gate: from, store: !!sale && (store.here(q) || on) }, company: company || null, me }, on && !tools ? { 'set-cookie': cookie(q, 'bvt', TOOLS, 30) } : {}); }
  if (k === 'GET /v1/standings') return json(r, 200, await P.standings(pid)); if (k === 'GET /v1/me/export') { limit(q, 'export', 6, 600); return json(r, 200, await P.exportAll(who()), { 'content-disposition': 'attachment; filename="biovibe.json"' }); }
  if (M === 'DELETE') { const o = q.headers.origin; if (o && new URL(o).host !== q.headers.host) throw new P.Refused(403, 'Not from here.'); if (at === '/v1/standings') { await P.unpublish(who()); return json(r, 200, {}); } if (at === '/v1/me') { await P.forget(who()); return json(r, 200, {}, { 'set-cookie': cookie(q, 'bv', '', 0) }); } const m = /^\/v1\/companies\/([0-9a-f-]{36})$/.exec(at); if (m) { await P.close(who(), m[1]); return json(r, 200, {}); } }
  if (M !== 'POST') throw new P.Refused(404, 'Not here.'); const b = await body(q);
  switch (at) {
    case '/v1/companies': { limit(q, 'found', 40, 3600); let id = pid, head = {}; if (!id) { id = await P.newPlayer(); head = { 'set-cookie': cookie(q, 'bv', await P.newSession(id)) }; } const company = await P.found(id, b); return json(r, 201, { company, x: !pid && tracked(q) ? pixel.founded(q, ip(q), b, HOME || `http://${q.headers.host}`) : undefined }, head); }
    case '/v1/commands': return json(r, 200, await P.commands(who(), b, tools, await gate()));
    case '/v1/events': await P.events(pid, b); return json(r, 200, {});
    case '/v1/cards': { limit(q, 'share', 60, 600); const code = await P.share(who(), b); return json(r, 200, { code, url: `${HOME || 'http://' + q.headers.host}/c/${code}`, image: `/cards/${code}.png`, tall: `/cards/${code}-tall.png` }); }
    case '/v1/standings': limit(q, 'rank', 20, 600); await P.publish(who(), b, auth.ways.length > 0); return json(r, 200, {});
    case '/v1/handoff': limit(q, 'hand', 10, 600); return json(r, 200, { code: await P.handoff(who()) });
    case '/v1/handoff/claim': { limit(q, 'claim', 10, 600); return json(r, 200, {}, { 'set-cookie': cookie(q, 'bv', await P.newSession(await P.claim(b.code))) }); }
  }
  throw new P.Refused(404, 'Not here.');
}
// The picture for links to the game itself, and the icon
const own = {}; const house = at => own[at] ||= (async () => { if (at === '/share.png') return fs.readFileSync(path.join(BRAND, '../share.png')); const { createCanvas, loadImage } = require('@napi-rs/canvas'), c = createCanvas(192, 192), g = c.getContext('2d'); g.fillStyle = '#ffcf47'; g.fillRect(0, 0, 192, 192); g.drawImage(await loadImage(path.join(BRAND, 'mark.png')), 6, 6, 180, 180); return c.encode('png'); })();

const server = http.createServer((q, r) => { const t = Date.now(); route(q, r).catch(e => {
  if (r.headersSent) return r.destroy(); if (e instanceof P.Refused) return json(r, e.status, { error: e.message, code: e.code }); if (e instanceof URIError) return send(r, 400, {}); console.error(q.method, q.url.split('?')[0], e.stack || e); const down = /timeout|connect|ECONN|terminat|shutting/i.test(e.message); json(r, down ? 503 : 500, { error: 'The server had a moment. Nothing is lost. Try again.' });
}).finally(() => { const ms = Date.now() - t; if (ms > 1500) console.log('slow', q.method, q.url.split('?')[0], ms + ' ms'); }); });
server.keepAliveTimeout = 65000; server.headersTimeout = 66000;
async function start() {
  if (!process.env.DATABASE_URL) { console.error('DATABASE_URL is missing. The game needs its database.'); process.exit(1); }
  for (let i = 0; ; i++) try { const d = await db.migrate(); console.log(d.length ? 'migrations applied: ' + d.join(', ') : 'database is up to date'); break; } catch (e) { if (i > 5 || !/connect|timeout|ECONN|starting/i.test(e.message)) throw e; console.log('waiting for the database:', e.message); await new Promise(ok => setTimeout(ok, 3000)); }
  server.listen(PORT, '0.0.0.0', () => console.log(`BioVibe ${C.version} on port ${PORT}`)); cards.load().catch(e => console.error('cards', e)); const every = (ms, what, f) => setInterval(() => f().catch(e => console.error(what, e.message)), ms).unref();
  every(864e5, 'tidy', P.tidy); every(36e5, 'auth', auth.tidy); every(9e5, 'store', store.tidy); every(push.every, 'push', push.round); P.backfill().catch(e => console.error('backfill', e.message));
  console.log(`sign-in: ${auth.ways.join(', ') || 'off'} · store: ${await store.enabled ? store.where : 'off'} · analytics: ${stats.on ? 'on' : 'off, ANALYTICS_PIN is missing or shorter than 8 characters'} · x pixel: ${pixel.state}`);
  if (process.env.MAIL_SAMPLE_TO) remind.sample(process.env.MAIL_SAMPLE_TO).then(ok => console.log(ok ? 'sample mail accepted' : 'sample mail refused'), e => console.error('sample mail', e.message));
  if (LIVE) store.checkup(HOME).then(t => t && console.log(t));
}
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { server.close(() => db.pool.end().then(() => process.exit(0))); server.closeIdleConnections(); setTimeout(() => process.exit(0), 8000).unref(); });
start().catch(e => { console.error(e); process.exit(1); });
