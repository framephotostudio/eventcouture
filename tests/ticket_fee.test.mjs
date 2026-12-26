// Website tickets (Dec 19, 2026, owner): the guest pays the card processing fee, so the owner keeps the full ticket price after Stripe's 2.9% + 30c.
import W from '../worker/index.js';
const store = new Map();
const KV = { async get(k, t) { const v = store.get(k); return v == null ? null : t === 'json' ? JSON.parse(v) : v; }, async put(k, v) { store.set(k, v); }, async delete(k) { store.delete(k); } };
const env = { EC_KV: KV, STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_WEBHOOK_SECRET: 'whsec_x' };
let fails = 0; const ok = (c, m) => { console.log(c ? 'OK  ' : 'FAIL', m); if (!c) fails++; };
let sent = null;
globalThis.fetch = async (u, o) => { if (String(u).includes('checkout/sessions')) { sent = new URLSearchParams(o.body); return new Response(JSON.stringify({ id: 'cs_1', url: 'https://checkout.stripe.com/x' }), { status: 200 }); } return new Response('{}', { status: 200 }); };
const buy = async (tier, qty) => { sent = null; const r = await W.fetch(new Request('https://api.test/api/ticket/checkout', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://eventcouture.app' }, body: JSON.stringify({ event: 'masquerade-2027', tier, qty }) }), env, {}); return { s: r.status, j: await r.json() }; };
for (const [tier, qty] of [['regular', 1], ['vip', 1], ['regular', 3], ['vip', 10]]) {
  const r = await buy(tier, qty);
  const unit = +sent.get('line_items[0][price_data][unit_amount]'), fee = +sent.get('line_items[1][price_data][unit_amount]'), total = unit * qty + fee;
  const net = total - Math.round(total * 0.029) - 30;
  ok(r.s === 200 && sent.get('line_items[1][price_data][product_data][name]') === 'Card processing fee' && net >= unit * qty && net - unit * qty <= 2, `${qty} ${tier}: tickets $${unit * qty / 100} + fee $${fee / 100} = $${total / 100}, owner keeps $${net / 100}`);
}
// Dec 25, 2026 (owner): partner codes take 10% off the ticket price; a wrong code is refused, nothing charged
{
  sent = null; let r = await W.fetch(new Request('https://api.test/api/ticket/checkout', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://eventcouture.app' }, body: JSON.stringify({ event: 'masquerade-2027', tier: 'vip', qty: 2, code: 'hype10' }) }), env);
  ok(r.status === 200 && +sent.get('line_items[0][price_data][unit_amount]') === 5400 && sent.get('metadata[code]') === 'HYPE10', 'HYPE10: VIP $54 each, code kept for tracking');
  sent = null; r = await W.fetch(new Request('https://api.test/api/ticket/checkout', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://eventcouture.app' }, body: JSON.stringify({ event: 'masquerade-2027', tier: 'vip', qty: 1, code: 'FREE100' }) }), env);
  ok(r.status === 400 && sent === null, 'a wrong code is refused before any checkout');
  sent = null; r = await W.fetch(new Request('https://api.test/api/ticket/checkout', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://eventcouture.app' }, body: JSON.stringify({ event: 'masquerade-2027', tier: 'vip', qty: 1, code: 'glam10' }) }), env);
  ok(r.status === 200 && +sent.get('line_items[0][price_data][unit_amount]') === 6000 && sent.get('metadata[code]') === 'GLAM10' && /\(GLAM10\)/.test(sent.get('line_items[0][price_data][product_data][name]')), 'influencer code: full price, code tagged for the 10% payout');
}
console.log('FAILURES:', fails || 'none'); process.exit(fails ? 1 : 0);
