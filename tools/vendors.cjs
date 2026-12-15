// Vendors page (/vendors/): free listing for event vendors plus the vendor referral program (Dec 14, 2026, owner-approved:
// 10% of the planning fee, earned once the referred client pays in full). Called from tools/seo.cjs.
'use strict';
module.exports = function vendors({ page, write, urls, esc, BASE }) {
  const canonical = `${BASE}vendors/`;
  const faqs = [
    ['Does it cost anything to list my business?', 'No. Listing your business on Event Couture is free.'],
    ['How much is the referral bonus?', 'You earn 10% of the planning fee Event Couture charges a client you referred, once that client has paid in full. Plus an extra $100 bonus for every 5 referred clients who pay in full.'],
    ['How does Event Couture know the client came from me?', 'Your referral link is unique to your listing. When a client opens it and sends a planning request within 90 days, the request is marked with your business name.'],
    ['When do I get paid?', 'After the client you referred has paid Event Couture in full. We contact you to arrange payment.'],
  ];
  const body = `<p class="lead">Venues, decorators, photographers, DJs, caterers, bakers, entertainers and rentals across the US: become an Event Couture preferred vendor. Event Couture is a nationwide event planning service. It’s free, and you earn a referral bonus for every client you send us who books the Event Couture planning service.</p>
<div class="cta"><a class="btn gold" href="../#/vendors">Become a preferred vendor</a></div>
<h2>Why become a preferred vendor</h2>
<ul class="plain"><li>Clients planning weddings, quinceañeras, birthdays, baby showers and corporate events find you by city and service.</li><li>Clients send you quote requests through the site.</li><li>Your Instagram or website, packages and starting prices on one page.</li><li>Listing is free.</li></ul>
<h2 id="referral">Earn 10% for every client you refer</h2>
<p>Many of your clients ask who can plan the whole event. Send them to Event Couture with your own referral link. If they book the Event Couture planning service and pay in full, you earn <b>10% of the planning fee</b>, plus an <b>extra $100 bonus for every 5 clients</b> you refer who pay in full.</p>
<ol><li>List your business free.</li><li>Once your listing is live, copy your referral link from your listing page.</li><li>Share it with clients who want their event planned for them.</li><li>When a client you referred pays in full, you earn 10% of the planning fee.</li><li>Every 5th referred client who pays in full earns you an extra $100 bonus (at 5, 10, 15 and so on).</li></ol>
<div class="cta"><a class="btn gold" href="../#/vendors">Get my referral link</a></div>
<h2 id="referral-terms">Referral terms</h2>
<ul class="plain small">
<li>The bonus is 10% of the planning fee Event Couture charges the client. It does not include vendor costs, venue costs, taxes or amounts paid to other vendors.</li>
<li>The client must send their planning request after opening your referral link, within 90 days. If a client opens more than one vendor’s link, the most recent link counts.</li>
<li>The bonus is earned once the client has paid Event Couture in full. Cancelled or refunded bookings don’t earn a bonus.</li>
<li>Extra $100 bonus: paid each time your count of referred clients who have paid in full reaches a multiple of 5 (5, 10, 15 and so on). Cancelled or refunded bookings don’t count toward it.</li>
<li>You can’t refer yourself or an event you are hosting.</li>
<li>Event Couture contacts you to arrange payment after the client pays in full.</li>
<li>Event Couture may change or end the program at any time. Referrals sent before a change keep the terms they were sent under.</li>
</ul>
<h2>Questions</h2>
${faqs.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}
<p>Questions about the program? Email <a href="mailto:hello@eventcouture.app">hello@eventcouture.app</a> or text 713-534-3603.</p>`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }];
  const html = page({ rel: 1, title: 'Become a Preferred Event Vendor Nationwide: Free Listing & 10% Referrals | Event Couture', desc: 'Event vendors nationwide: list your business on Event Couture for free and earn 10% of the planning fee for every client you refer who books our planning service, plus $100 for every 5 clients.', h1: 'Become an Event Couture preferred vendor', body, canonical, ld, crumb: 'For vendors' })
    .replace(/<p class="small muted">All prices are [^<]*<\/p>/, '');
  write('vendors/index.html', html);
  urls.push(canonical);
};
