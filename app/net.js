// The line to the server. A tap is answered at once by the shared rules. The same command then goes to the server, which decides.
// Commands wait in a queue on the phone until the server has them, so a lost connection loses nothing.
const Net = (() => {
  const sid = Math.random().toString(36).slice(2, 12); let mode = 'boot', company = null, queue = [], skew = 0, busy = false, fails = 0, seq = 0, events = [], since = 0, timer = 0, on = {}, flags = {}, tail = null, lost = false, fixed = 0;
  const local = () => mode === 'local', now = () => Date.now() + skew;
  async function api(method, path, body, ms = 12000) {
    const c = new AbortController(), k = setTimeout(() => c.abort(), ms), t0 = Date.now();
    try {
      const r = await fetch(path, { method, signal: c.signal, credentials: 'same-origin', headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined }), d = (r.headers.get('content-type') || '').includes('json') ? await r.json() : null;
      if (!d) throw Object.assign(Error('no server'), { status: r.status, bare: true });
      if (d.now) { const half = (Date.now() - t0) / 2, s = d.now + half - Date.now(); if (Math.abs(s - skew) > 400) skew = s; }
      if (!r.ok) throw Object.assign(Error(d.error || 'The server said no.'), { status: r.status, code: d.code }); return d;
    } finally { clearTimeout(k); }
  }
  // Is there a server? A plain file host answers without JSON. Then the game keeps everything on this phone.
  async function boot(saved) {
    queue = saved?.queue || []; company = saved?.company || null; tail = saved?.tail ?? null;
    if (saved?.local || location.protocol === 'file:') { mode = 'local'; return null; }
    try { const d = await api('GET', '/v1/bootstrap' + (/[?&]tools=([\w-]+)/.test(location.search) ? '?tools=' + RegExp.$1 : ''), null, 8000); mode = 'server'; flags = d.flags || {}; fails = 0; if (d.company) { if (company !== d.company.id) queue = []; company = d.company.id; } send(); return d; }
    catch (e) { if (e.bare && e.status !== 502 && e.status !== 503 && e.status !== 504) { mode = 'local'; return null; } mode = 'server'; fails++; later(); return undefined; }
  }
  const later = () => { clearTimeout(timer); timer = setTimeout(send, Math.min(30000, 700 * 2 ** Math.min(6, fails))); };
  function push(name, args, at, digest) { if (local() || !company) return; queue.push({ id: `${sid}.${++seq}.${Math.random().toString(36).slice(2, 7)}`, name, args, at }); tail = digest; since ||= Date.now(); on.save?.(); clearTimeout(timer); timer = setTimeout(send, 120); }
  async function send() {
    if (busy || !queue.length || local() || !company) return; busy = true; const batch = queue.slice(0, 40), last = batch.length === queue.length;
    try {
      const d = await api('POST', '/v1/commands', { company, version: CONTENT.version, commands: batch, digest: last ? tail : null });
      queue = queue.slice(batch.length); fails = 0; if (!queue.length) since = 0; const bad = d.results.find(r => r.error);
      if (d.state) fixed++; if (d.state) on.state?.(d.state, queue, bad?.error); on.save?.(); busy = false; if (queue.length) send(); return true;
    } catch (e) {
      busy = false;
      if (e.status === 426) { on.reload?.(); return; } if (e.status === 401 || e.status === 404) { lost = true; on.lost?.(); return; }
      if (e.status && e.status < 500 && e.status !== 408 && e.status !== 429) { queue = queue.slice(batch.length); on.refused?.(e.message); return; }
      fails++; later(); return false;
    }
  }
  // For the few things that must wait: results, share links, rankings.
  async function flush() { for (let i = 0; i < 6 && (queue.length || busy); i++) { if (busy) await new Promise(r => setTimeout(r, 150)); else if (await send() === false) await new Promise(r => setTimeout(r, 600)); } return !queue.length; }
  async function ask(name, args) { if (!await flush()) throw Error('No connection right now. Nothing is lost. Try again in a moment.'); const id = `${sid}.${++seq}.w`; const d = await api('POST', '/v1/commands', { company, version: CONTENT.version, commands: [{ id, name, args, at: Math.round(now()) }], digest: 'w' }, 20000); const r = d.results[0]; if (r.error) { on.state?.(d.state, [], ''); throw Error(r.error); } return { state: d.state, got: r.got }; }
  async function found(o) { const d = await api('POST', '/v1/companies', o, 20000); company = d.company.id; queue = []; lost = false; return d.company.state; }
  const pref = 'biovibe.analytics.2026-12-24';
  let analytics = false;
  try { analytics = localStorage.getItem(pref) === 'yes'; } catch {}
  function setAnalytics(allow, persist = true) {
    analytics = allow;
    if (!allow) events = events.filter(e => e.name === 'feedback');
    if (persist) {
      try { localStorage.setItem(pref, allow ? 'yes' : 'no'); } catch {}
      if (allow) event('analytics_enabled', { policy: '2026-12-24', width: innerWidth, height: innerHeight });
    }
  }
  addEventListener('storage', e => {
    if (e.key === pref || e.key === null) {
      setAnalytics(e.newValue === 'yes', false);
      for (const input of document.querySelectorAll('#o_metrics, #guest_metrics')) input.checked = analytics;
    }
  });
  function event(name, data) {
    if (!analytics && name !== 'feedback') return;
    events.push({ n: ++seq, t: Math.round(now()), name, data }); if (events.length > 400) events.splice(0, 100); }
  async function sendEvents(leaving) {
    if (!events.length || mode !== 'server') return; const batch = events.splice(0, 100), body = JSON.stringify({ sid, company, version: CONTENT.version, events: batch });
    if (leaving && navigator.sendBeacon) { navigator.sendBeacon('/v1/events', new Blob([body], { type: 'application/json' })); return; }
    try { await api('POST', '/v1/events', JSON.parse(body)); } catch (e) { if (!e.status) events = [...batch, ...events].filter(e => analytics || e.name === 'feedback').slice(-400); }
  }
  setInterval(sendEvents, 6000); addEventListener('online', () => { fails = 0; send(); });
  return {
    get analytics() { return analytics; }, setAnalytics, boot, push, ask, flush, found, event, sendEvents, api, now, on: h => Object.assign(on, h), send,
    get local() { return local(); }, get flags() { return flags; }, get company() { return company; }, get corrected() { return fixed; }, get lost() { return lost; }, get slow() { return mode === 'server' && since > 0 && Date.now() - since > 3000; }, get waiting() { return queue.length; },
    pack: () => ({ company, queue, tail, local: local() }), retire() { const id = company; this.drop(); if (mode === 'server' && id) api('DELETE', '/v1/companies/' + id).catch(() => {}); }, drop() { company = null; queue = []; since = 0; tail = null; }, goLocal() { mode = 'local'; }
  };
})();
