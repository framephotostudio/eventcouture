// Event Pass card checkout: server price from the guest count, webhook unlocks, moving up pays the difference: node tests/worker_pass.test.mjs
import assert from 'assert';
import crypto from 'crypto';
const src = await import('../worker/index.js');
const store = new Map();
const kv = { get: async (k, t) => store.has(k) ? (t === 'json' ? JSON.parse(store.get(k)) : store.get(k)) : null, put: async (k, v) => { store.set(k, v); }, delete: async k => { store.delete(k); } };
const WH = 'whsec_test_123', env = { EC_KV: kv, ALLOWED_ORIGINS: 'https://x', STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_WEBHOOK_SECRET: WH };
const calls = []; const realFetch = globalThis.fetch;
globalThis.fetch = async (u, o) => { if (String(u).startsWith('https://api.stripe.com/')) { calls.push({ u, o }); return new Response(JSON.stringify({ id: 'cs_test_1', url: 'https://checkout.stripe.com/c/pay/cs_test_1' }), { status: 200 }); } return realFetch(u, o); };
const post = async (path, body) => { const r = await src.default.fetch(new Request('https://w' + path, { method: 'POST', headers: { origin: 'https://x', 'content-type': 'application/json', 'cf-connecting-ip': '7.7.7.' + Math.floor(Math.random() * 250) }, body: JSON.stringify(body) }), env); return { status: r.status, body: await r.json() }; };
const get = async path => { const r = await src.default.fetch(new Request('https://w' + path, { headers: { origin: 'https://x' } }), env); return { status: r.status, body: await r.json() }; };
const hook = async (payload, sig) => { const r = await src.default.fetch(new Request('https://w/api/stripe/webhook', { method: 'POST', headers: { 'stripe-signature': sig, 'content-type': 'application/json' }, body: payload }), env); return { status: r.status, body: await r.json() }; };
const sign = (payload, t = Math.floor(Date.now() / 1000), secret = WH) => `t=${t},v1=${crypto.createHmac('sha256', secret).update(t + '.' + payload).digest('hex')}`;

// a new pass: the browser's price is ignored, the server prices 80 guests at $19.99
let r = await post('/api/pass/checkout', { ev: 'abc123xyz', name: 'Sara’s birthday', guests: 80, price: 1 });
assert.equal(r.status, 200); const ref = r.body.ref; assert.match(ref, /^[a-f0-9]{24}$/); assert.equal(r.body.max, 100); assert.equal(r.body.price, 19.99);
let f = new URLSearchParams(calls[calls.length - 1].o.body);
assert.equal(f.get('line_items[0][price_data][unit_amount]'), '1999'); assert.equal(f.get('metadata[kind]'), 'pass'); assert.equal(f.get('client_reference_id'), ref);
assert.ok(f.get('success_url').endsWith('#/passpaid/' + ref)); assert.ok(f.get('cancel_url').endsWith('#/e/abc123xyz/overview'));
assert.equal((await get('/api/pass/' + ref)).body.pass.paid, false, 'not paid until Stripe says so');
assert.equal((await post('/api/pass/checkout', { ev: 'abc', guests: 0 })).status, 400, 'needs a guest count');
assert.equal((await post('/api/pass/checkout', { ev: '', guests: 10 })).status, 400, 'needs a plan');
// wrong amount: flagged, not paid
const evt = (id, rf, amount) => JSON.stringify({ id, type: 'checkout.session.completed', data: { object: { id: 'cs_p', client_reference_id: rf, payment_status: 'paid', amount_total: amount, metadata: { kind: 'pass', ref: rf } } } });
let p = evt('evt_p0', ref, 100); assert.equal((await hook(p, sign(p))).status, 200);
assert.equal((await get('/api/pass/' + ref)).body.pass.paid, false, 'wrong amount not paid');
// fresh pass, right amount
r = await post('/api/pass/checkout', { ev: 'abc123xyz', name: 'Sara', guests: 80 }); const ref2 = r.body.ref;
p = evt('evt_p1', ref2, 1999); assert.equal((await hook(p, sign(p, undefined, WH))).status, 200);
let ps = (await get('/api/pass/' + ref2)).body.pass; assert.equal(ps.paid, true); assert.equal(ps.max, 100); assert.equal(ps.ev, 'abc123xyz'); assert.equal(ps.test, true);
assert.equal((await hook(p, sign(p))).body.duplicate, true, 'duplicate event ignored');
// moving up pays only the difference, only from a paid pass of the same plan
assert.equal((await post('/api/pass/checkout', { ev: 'abc123xyz', guests: 150, prev: ref })).status, 404, 'unpaid pass cannot be the base');
assert.equal((await post('/api/pass/checkout', { ev: 'other', guests: 150, prev: ref2 })).status, 404, 'another plan’s pass cannot be the base');
assert.equal((await post('/api/pass/checkout', { ev: 'abc123xyz', guests: 90, prev: ref2 })).status, 409, 'already covered');
r = await post('/api/pass/checkout', { ev: 'abc123xyz', guests: 150, prev: ref2 }); assert.equal(r.status, 200);
f = new URLSearchParams(calls[calls.length - 1].o.body); assert.equal(f.get('line_items[0][price_data][unit_amount]'), '2000', '$39.99 - $19.99');
p = evt('evt_p2', r.body.ref, 2000); await hook(p, sign(p)); ps = (await get('/api/pass/' + r.body.ref)).body.pass; assert.equal(ps.paid, true); assert.equal(ps.max, 200); assert.equal(ps.price, 39.99);
// refund marks it
p = JSON.stringify({ id: 'evt_p3', type: 'charge.refunded', data: { object: { id: 'ch_1', metadata: { kind: 'pass', ref: ref2 } } } }); await hook(p, sign(p));
assert.equal((await get('/api/pass/' + ref2)).body.pass.refunded, true);
assert.equal((await get('/api/pass/' + 'f'.repeat(24))).status, 404);
console.log('pass worker tests passed');
