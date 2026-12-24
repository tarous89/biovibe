// Sends one email through Resend. key: the same key twice sends one email only.
const E = process.env, TEST = !E.RENDER && E.NODE_ENV !== 'production', BASE = (TEST && E.RESEND_BASE) || 'https://api.resend.com', FROM = E.MAIL_FROM || 'BioVibe <hello@biovibe.fun>'; // another address only in tests
async function send(to, letter, key) {
  const a = await fetch(BASE + '/emails', { method: 'POST', signal: AbortSignal.timeout(10000), headers: { authorization: `Bearer ${E.RESEND_API_KEY}`, 'content-type': 'application/json', ...(key ? { 'idempotency-key': key } : {}) }, body: JSON.stringify({ from: FROM, to: [to], ...letter }) }).catch(e => ({ ok: false, status: e.name }));
  if (!a.ok) console.error('mail not sent', a.status, a.json ? String((await a.json().catch(() => ({}))).name || '') : ''); return a.ok;
}
module.exports = { send, on: !!E.RESEND_API_KEY };
