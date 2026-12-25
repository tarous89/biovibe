// The X pixel, and the one thing X is told by this server: that somebody founded their first company. It shows which ads bring players.
// X_PIXEL_WHERE says who is counted: "all" (the owner's decision, and the default on the live site), "outside-europe" or "off" (the default everywhere else, so tests never reach X).
const crypto = require('crypto'), E = process.env, LIVE = !!E.RENDER || E.NODE_ENV === 'production';
const PIXEL = 'roe0x', FOUNDED = 'tw-roe0x-rog6e', API = (!LIVE && E.X_PIXEL_BASE) || 'https://ads-api.x.com', TOKEN = E.X_PIXEL_TOKEN || '', WHERE = E.X_PIXEL_WHERE || (LIVE ? 'all' : 'off');
// The EU with its outermost regions, Iceland, Liechtenstein, Norway, the United Kingdom with its islands, and Switzerland
const EUROPE = new Set('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE AX GF GP MQ RE YT MF IS LI NO GB GG JE IM GI CH'.split(' '));

// X's own code, unchanged
const BASE = `<!-- X conversion tracking base code -->
<script>
!function(e,t,n,s,u,a){e.twq||(s=e.twq=function(){s.exe?s.exe.apply(s,arguments):s.queue.push(arguments);
},s.version='1.1',s.queue=[],u=t.createElement(n),u.async=!0,u.src='https://static.ads-twitter.com/uwt.js',
a=t.getElementsByTagName(n)[0],a.parentNode.insertBefore(u,a))}(window,document,'script');
twq('config','${PIXEL}');
</script>
<!-- End X conversion tracking base code -->`;
// Without this X also sends itself the text of buttons people press, and the hashed email address or name they type into a field. We promise not to.
const LESS = `<script>twq('set','autoConfig','false','${PIXEL}');twq('set','autoAdvancedMatching','false','${PIXEL}');</script>`;
const put = html => html.replace('</head>', () => BASE + LESS + '</head>');
// Pages with the pixel allow these two scripts, by their hashes, and X's addresses. All other pages keep the strict rule.
const HASH = [BASE, LESS].map(t => `'sha256-${crypto.createHash('sha256').update(/<script>([\s\S]*)<\/script>/.exec(t)[1]).digest('base64')}'`).join(' '), HOSTS = 'https://static.ads-twitter.com https://ads-api.twitter.com https://analytics.twitter.com https://analytics.x.com https://t.co';
const csp = rule => rule.replace("script-src 'self'", `script-src 'self' ${HASH} https://static.ads-twitter.com`).replace("img-src 'self'", `img-src 'self' ${HOSTS}`).replace("connect-src 'self'", `connect-src 'self' ${HOSTS}`);

// Whether this visitor is counted. An unknown country counts as Europe. A browser that says "do not sell or share my data" is left alone.
function counts(q) {
  if (WHERE === 'off' || q.headers['sec-gpc'] === '1') return false; if (WHERE === 'all') return true;
  const c = String(q.headers['cf-ipcountry'] || '').toUpperCase(); return /^[A-Z]{2}$/.test(c) && c !== 'XX' && !EUROPE.has(c);
}

// Tells X about a first company. The browser reports the same one with the same number, so X counts it once. The player never waits for this.
function founded(q, ip, b, home) {
  const id = crypto.randomUUID(), click = /^[\w-]{5,200}$/.test(b.twclid || '') ? b.twclid : undefined, agent = String(q.headers['user-agent'] || '').slice(0, 500);
  const who = { twclid: click, ...(ip && agent ? { ip_address: ip, user_agent: agent } : {}) };
  if (TOKEN && Object.values(who).some(Boolean)) send({ conversion_time: new Date().toISOString(), event_id: FOUNDED, event_source_url: home + '/', conversion_id: id, identifiers: [who] }).catch(e => console.error('x conversion', e.message));
  return { event: FOUNDED, id };
}
async function send(conversion) {
  for (let i = 0; ; i++) {
    let status = 0, text = ''; try { const r = await fetch(`${API}/12/measurement/conversions/${PIXEL}`, { method: 'POST', signal: AbortSignal.timeout(10000), headers: { 'content-type': 'application/json', 'x-pixel-token': TOKEN }, body: JSON.stringify({ conversions: [conversion] }) }); status = r.status; text = await r.text(); } catch (e) { text = e.name; }
    if (status === 200) return console.log('x conversion 200');
    if (i < 2 && (!status || status === 429 || status >= 500)) { await new Promise(ok => setTimeout(ok, 2000 * 4 ** i)); continue; }
    let codes = ''; try { codes = JSON.parse(text).errors.map(e => e.code).join(' '); } catch (e) {} throw Error(`${status || text} ${codes}`.trim()); // never the answer itself: it can repeat what was sent
  }
}
module.exports = { put, csp, counts, founded, get state() { return WHERE === 'off' ? 'off' : `${WHERE}, server ${TOKEN ? 'on' : 'off, X_PIXEL_TOKEN is missing'}`; } };
