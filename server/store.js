// Purchases with Stripe come later. This is the place for them.
// When they come: create the checkout session here, verify the webhook signature, insert into `purchase`, and only then add money to the company.
// Until then the routes answer "not enabled" and the game shows no button, no price and no fake payment.
module.exports = { enabled: false, routes: ['/v1/store/', '/v1/webhooks/stripe'], handle: () => ({ status: 404, body: { error: 'The store is not enabled.', code: 'not_enabled' } }) };
