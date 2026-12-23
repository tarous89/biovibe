// Sign-in with X, Google or email comes later. This is the place for it.
// When it comes: verify the provider's token here, look up or insert a row in `identity`, then call newSession(player_id) from play.js.
// Until then the routes answer "not enabled" and the game shows no button for them.
module.exports = { enabled: false, routes: ['/v1/auth/'], handle: () => ({ status: 404, body: { error: 'Sign-in is not enabled.', code: 'not_enabled' } }) };
