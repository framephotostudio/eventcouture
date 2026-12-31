// Sponsor payments (Dec 31, 2026, owner): any amount by card; the card fee is a separate line the sponsor pays, so the owner keeps the full amount.
import W from '../worker/index.js';
const store = new Map();
const KV = { async get(k, t) { const v = store.get(k); return v == null ? null : t === 'json' ? JSON.parse(v) : v; }, async put(k, v) { store.set(k, v); }, async delete(k) { store.delete(k); } };
const env = { EC_KV: KV, STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_WEBHOOK_SECRET: 'whsec_x' };
let fails = 0; const ok = (c, m) => { console.log(c ? 'OK  ' : 'FAIL', m); if (!c) fails++; };
let sent = null;
globalThis.fetch = async (u, o) => { if (String(u).includes('checkout/sessions')) { sent = new URLSearchParams(o.body); return new Response(JSON.stringify({ id: 'cs_1', url: 'https://checkout.stripe.com/x' }), { status: 200 }); } return new Response('{}', { status: 200 }); };
const pay = async b => { sent = null; const r = await W.fetch(new Request('https://api.test/api/sponsor/checkout', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://eventcouture.app' }, body: JSON.stringify(b) }), env, {}); return { s: r.status, j: await r.json() }; };
for (const a of [250, 5, 100, 1000, 1234.56, 25000]) {
  const r = await pay({ amount: a, name: 'Mike Goss', business: 'Prints on the Spot', for: 'masquerade-2027' });
  const amt = +sent.get('line_items[0][price_data][unit_amount]'), fee = +sent.get('line_items[1][price_data][unit_amount]'), total = amt + fee;
  const net = total - Math.round(total * 0.029) - 30;
  ok(r.s === 200 && amt === Math.round(a * 100) && sent.get('line_items[1][price_data][product_data][name]') === 'Card processing fee' && net >= amt && net - amt <= 2, `$${a}: + fee $${fee / 100} = $${total / 100}, owner keeps $${net / 100}`);
}
{ const r = await pay({ amount: 250, name: 'A' }); ok(sent.get('metadata[kind]') === 'sponsor' && sent.get('metadata[for]') === 'general' && /sponsor\/\?paid=/.test(sent.get('success_url')), 'kind, default event and return page'); }
{ const r = await pay({ amount: 250, name: 'Mike', business: 'Prints <b>', note: 'Hi' }); ok(/Prints/.test(sent.get('payment_intent_data[description]')) && !/</.test(sent.get('metadata[business]')), 'name and business on the Stripe payment, cleaned'); }
for (const [b, m] of [[{ amount: 4.99, name: 'A' }, 'under $5'], [{ amount: 25000.01, name: 'A' }, 'over $25,000'], [{ amount: 'abc', name: 'A' }, 'not a number'], [{ amount: -50, name: 'A' }, 'negative'], [{ amount: 250, name: '  ' }, 'no name']]) {
  const r = await pay(b); ok(r.s === 400 && sent === null, 'refused before Stripe: ' + m);
}
// webhook keeps a sponsor list
{
  const ev = { id: 'evt_sp1', type: 'checkout.session.completed', data: { object: { id: 'cs_1', payment_status: 'paid', amount_total: 25781, client_reference_id: 'r1', metadata: { kind: 'sponsor', ref: 'r1', for: 'masquerade-2027', amount: '25000', name: 'Mike', business: 'Prints' }, customer_details: { email: 'm@x.com' } } } };
  const payload = JSON.stringify(ev), t = Math.floor(Date.now() / 1000);
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode('whsec_x'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = [...new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(t + '.' + payload)))].map(x => x.toString(16).padStart(2, '0')).join('');
  const r = await W.fetch(new Request('https://api.test/api/stripe/webhook', { method: 'POST', headers: { 'stripe-signature': `t=${t},v1=${sig}` }, body: payload }), env, {});
  const list = JSON.parse(store.get('sponsors:paid') || '[]');
  ok(r.status === 200 && list.length === 1 && list[0].amount === 25000 && list[0].business === 'Prints', 'paid sponsorship recorded');
}
console.log('FAILURES:', fails || 'none'); process.exit(fails ? 1 : 0);
