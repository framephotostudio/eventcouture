// Events page (/events/): evenings Event Couture hosts itself (tickets, dress code, how to reserve), plus each event's
// sponsors. Called from tools/seo.cjs. To add a sponsor, put { name, logo, url } in that event's sponsors list
// (logo is a path under img/, url is their website or Instagram). Past events drop off after their date.
'use strict';
module.exports = function events({ page, write, urls, esc, BASE }) {
  const PHONE = '713-534-3603', SMS = 'sms:+17135343603', IG = 'https://instagram.com/always_luxe';
  const EVENTS = [{
    id: 'masquerade-dinner-party', sell: 'masquerade-2027', eventbrite: 'https://www.eventbrite.com/e/masquerade-dinner-party-by-event-couture-tickets-2006633737526', name: 'Masquerade Dinner Party', tagline: 'An interactive evening of mystery',
    date: '2027-01-23', dateText: 'Saturday, January 23, 2027', time: '8 PM', start: '2027-01-23T20:00:00-06:00',
    venue: 'ABAN Restaurant', address: '9527 Westheimer Rd, Ste D, Houston, TX', street: '9527 Westheimer Rd, Ste D', city: 'Houston', region: 'TX',
    image: 'img/hosted/masquerade-dinner-party-2027.jpg?v=3', wide: 'img/hosted/masquerade-dinner-party-2027-wide.jpg', earlyPrice: '49', earlyUntil: '2027-01-08T23:59:59-06:00',
    experience: ['Dinner by ABAN', 'International DJ', 'Live belly dance show', 'Interactive drum & dabke by Watan', 'Team challenges & prizes', 'Photo opportunities', 'Meet new people & network'],
    prize: 'A King & Queen of the Masquerade will be crowned',
    tickets: [['Regular', '$55', 'General seating', 'regular'], ['VIP', '$60', 'Reserved front seating close to the stage', 'vip']],   // Dec 25, 2026 (owner): what VIP gets
    early: 'Early bird: Regular $49 until January 8',
    dress: 'Cocktail dresses, gowns, suits or blazers. Masquerade masks encouraged.',
    reserve: `Pay by card here (a small card processing fee is added at checkout), or text ${PHONE} to reserve and pay by Zelle.`,
    sponsorPerks: ['Featured at the event', 'Select sponsors join our Best Dressed judging panel', 'A spotlight on our social media', 'Featured on our website: https://eventcouture.app'],
    sponsors: []
  }];
  /* Dec 28, 2026 (owner): Past events, with real photos. Newest first; add an evening by putting another entry at the top. */
  const PAST = [{
    id: 'mediterra-dinner-party', name: 'Dinner Party at Mediterra', dateText: 'November 21, 2026', place: 'Mediterra, Houston',
    blurb: 'A full house for an evening of live drums and dabke by Watan, music by DJ Yamani, roses and balloons, all booked and coordinated by Event Couture.',
    photos: [['EventCouture_Square_1.jpg', 'Live drummer with a lit drum'], ['EventCouture_Vertical_1.jpg', 'DJ at the decks'], ['EventCouture_Landscape_2.jpg', 'Live band and DJ on stage'],
      ['EventCouture_Square_2.jpg', 'Drummer performing among guests'], ['EventCouture_Square_3.jpg', 'Red roses and baby\u2019s breath on a table'], ['EventCouture_Landscape_1.jpg', 'Drummers performing on stage'],
      ['EventCouture_Vertical_2.jpg', 'Black, white and blush balloon garland'], ['EventCouture_Square_4.jpg', 'Close-up of a lit drum']]
  }];
  const pastHtml = `<section class="hev-past" id="past"><h2>Past events</h2>${PAST.map(p => `<div class="hp-ev" id="${p.id}"><h3>${esc(p.name)}</h3><p class="small muted">${esc(p.dateText)} \u00b7 ${esc(p.place)}</p><p>${esc(p.blurb)}</p><div class="hp-grid">${p.photos.map(([f, a]) => `<a href="../img/ads/${f}" target="_blank" rel="noopener"><img src="../img/ads/${f}" alt="${esc(a)}" loading="lazy" width="600" height="600"></a>`).join('')}</div></div>`).join('')}</section>
<style>.hev-past{margin-top:36px}.hp-ev{margin-top:10px}.hp-ev h3{margin:0}.hp-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:12px}.hp-grid img{width:100%;height:auto;aspect-ratio:1;object-fit:cover;border-radius:12px;display:block}@media(max-width:700px){.hp-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}</style>`;
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = EVENTS.filter(e => e.date >= today);
  const check = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#c9a35b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg>';
  const card = e => `<section class="hev" id="${e.id}">
<div class="hev-grid"><a class="hev-img" href="../${e.image}" target="_blank" rel="noopener"><img src="../${e.image}" alt="${esc(e.name)} flyer: ${esc(e.dateText)} at ${esc(e.venue)}" width="941" height="1671" loading="lazy"></a>
<div class="stack">
<div><p class="hev-kicker">${esc(e.tagline)}</p><h2 class="hev-name">${esc(e.name)}</h2></div>
<ul class="hev-facts"><li><b>${esc(e.dateText)}</b> · ${esc(e.time)}</li><li><b>${esc(e.venue)}</b><br>${esc(e.address)}</li></ul>
<h3>The experience</h3><ul class="hev-list">${e.experience.map(x => `<li>${check}<span>${esc(x)}</span></li>`).join('')}</ul>
<p class="hev-prize">${esc(e.prize)}</p>
<p class="hev-paid" hidden>Thank you! Your tickets are paid. Your receipt is in your email, and we look forward to seeing you.</p>
<div class="hev-tix">${e.tickets.map(([t, p, s, id]) => `<div class="panel hev-tick"><span class="small">${esc(t)}</span><b${id === 'regular' ? ' data-early-price' : ''}>${esc(p)}</b><span class="small muted">${esc(s)}</span>${e.sell ? `<div class="hev-buy"><label class="sr-only" for="q-${id}">How many ${esc(t)} tickets</label><select id="q-${id}" class="hev-qty" aria-label="How many ${esc(t)} tickets">${[1,2,3,4,5,6,7,8,9,10].map(n => `<option>${n}</option>`).join('')}</select><button type="button" class="btn small gold" data-buy="${id}" data-event="${e.sell}">Buy</button></div>` : ''}</div>`).join('')}</div>
${e.sell ? `<p class="hev-code small"><label for="hev-code">Partner or influencer code</label> <input id="hev-code" class="hev-qty" maxlength="20" autocomplete="off" autocapitalize="characters" placeholder="Optional"></p>` : ''}
<p class="small muted hev-err" role="alert" hidden></p>
<p class="hev-early">${esc(e.early)}<span data-days></span></p>
<p><b>Dress code:</b> ${esc(e.dress)}</p>
<div class="cta"><a class="btn ghost" href="${SMS}">Or text ${PHONE} to reserve</a><a class="btn ghost" href="${IG}" target="_blank" rel="noopener">Message @always_luxe</a>${e.eventbrite ? `<a class="btn ghost" href="${esc(e.eventbrite)}" target="_blank" rel="noopener">Also on Eventbrite</a>` : ''}</div>
<p class="small muted">${esc(e.reserve)}</p>
</div></div>
<div class="panel stack hev-sp"><h3 style="margin:0">Sponsors</h3>
${e.sponsors.length ? `<div class="hev-logos">${e.sponsors.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener" title="${esc(s.name)}"><img src="../${esc(s.logo)}" alt="${esc(s.name)}" loading="lazy"></a>`).join('')}</div><p class="small muted">Thank you to our sponsors for making this evening possible.</p>` : `<p>Sponsor spots are open for this evening. Partner with cash, products, services or prizes for our giveaways.</p>`}
<p class="small"><b>Sponsors receive:</b></p><ul class="hev-list">${e.sponsorPerks.map(x => `<li>${check}<span>${esc(x)}</span></li>`).join('')}</ul>
<div class="cta"><a class="btn small gold" href="${SMS}">Become a sponsor</a><a class="btn small ghost" href="${IG}" target="_blank" rel="noopener">DM @always_luxe</a></div></div>
</section>`;
  const css = `<style>.hev-buy{display:flex;gap:8px;align-items:center;justify-content:center;margin-top:10px}.hev-qty{border:1px solid rgba(201,163,91,.6);border-radius:999px;padding:6px 10px;background:#fff;color:inherit;font:inherit}.hev-paid{background:#f3ead7;border:1.5px solid #c9a35b;border-radius:12px;padding:12px 16px;font-weight:600}.hev-tick b s{font-weight:400;font-size:.8em;opacity:.6;margin-left:4px}.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}</style><style>.hev{margin-top:8px}.hev-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:28px;align-items:start}.hev-img img{width:100%;height:auto;border-radius:14px;border:1.5px solid rgba(201,163,91,.55);display:block}.hev-kicker{margin:0;font-size:.78rem;letter-spacing:.22em;text-transform:uppercase;color:#a8823c}.hev-name{margin:4px 0 0;font-family:'Bodoni Moda',serif;font-size:2rem}.hev-facts{list-style:none;padding:0;margin:0;display:grid;gap:8px}.hev-list{list-style:none;padding:0;margin:0;display:grid;gap:8px}.hev-list li{display:flex;gap:10px;align-items:flex-start}.hev-list svg{flex:none;margin-top:3px}.hev-prize{margin:0;font-family:'Bodoni Moda',serif;font-style:italic;font-size:1.1rem;color:#7a1640}.hev-tix{display:grid;grid-template-columns:1fr 1fr;gap:12px}.hev-tick{display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center}.hev-tick b{font-size:1.7rem;font-family:'Bodoni Moda',serif}.hev-early{margin:0;padding:10px 16px;border-radius:999px;background:linear-gradient(180deg,#f3d58c,#c99a45);color:#3a0622;font-weight:600;text-align:center}.hev-sp{margin-top:24px}.hev-logos{display:flex;flex-wrap:wrap;gap:18px;align-items:center}.hev-logos img{height:56px;width:auto;max-width:180px;object-fit:contain}.hev h3{margin:6px 0 0}@media(max-width:760px){.hev-grid{grid-template-columns:1fr;gap:18px}.hev-name{font-size:1.7rem}}</style>`;
  const body = `<p class="lead">Elegant evenings hosted by Event Couture in Houston. Reserve your seat, or partner with us as a sponsor.</p>${css}
<script src="../js/config.js"></script><script>(function(){var api=(window.EC_CONFIG||{}).apiUrl,d=new Date(Date.now()-216e5).toISOString().slice(0,10);
document.addEventListener('DOMContentLoaded',function(){
if(d<='2027-01-08'){document.querySelectorAll('[data-early-price]').forEach(function(p){p.innerHTML='$49 <s>$55</s>';});var left=Math.round((Date.parse('2027-01-08')-Date.parse(d))/864e5);document.querySelectorAll('[data-days]').forEach(function(x){x.textContent=left>1?' \u00b7 '+left+' days left':left===1?' \u00b7 ends tomorrow':' \u00b7 ends today';});}else{document.querySelectorAll('.hev-early').forEach(function(x){x.hidden=true;});}
if(/[?&]paid=/.test(location.search)){var m=document.querySelector('.hev-paid');if(m){m.hidden=false;m.scrollIntoView({block:'center'});}}
document.querySelectorAll('[data-buy]').forEach(function(b){b.addEventListener('click',function(){var err=document.querySelector('.hev-err');err.hidden=true;
if(!api){err.hidden=false;err.textContent='Card payment isn\u2019t available right now. Text 713-534-3603 to reserve.';return;}
var q=+document.getElementById('q-'+b.dataset.buy).value;b.disabled=true;b.textContent='One moment\u2026';
fetch(api+'/api/ticket/checkout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({event:b.dataset.event,tier:b.dataset.buy,qty:q,code:((document.getElementById('hev-code')||{}).value||'').trim()})}).then(function(r){return r.json();}).then(function(j){if(j.url)location.href=j.url;else throw new Error(j.error||'Please try again.');}).catch(function(e){b.disabled=false;b.textContent='Buy';err.hidden=false;err.textContent=(e.message||'Please try again.')+' Or text 713-534-3603 to reserve.';});});});});})();</script>
${upcoming.length ? upcoming.map(card).join('') : `<div class="panel"><p>New events are coming soon. Follow <a href="${IG}" target="_blank" rel="noopener">@always_luxe</a> on Instagram to hear first.</p></div>`}
${pastHtml}`;
  const canonical = `${BASE}events/`;
  const ld = upcoming.map(e => ({ '@context': 'https://schema.org', '@type': 'Event', name: e.name, description: `${e.tagline}: ${e.experience.join(', ')}.`, startDate: e.start, ...(e.end ? { endDate: e.end } : {}),
    eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', image: [BASE + e.image, ...(e.wide ? [BASE + e.wide] : [])],
    location: { '@type': 'Place', name: e.venue, address: { '@type': 'PostalAddress', streetAddress: e.street, addressLocality: e.city, addressRegion: e.region, addressCountry: 'US' } },
    organizer: { '@type': 'Organization', name: 'Event Couture by Always Luxe', url: BASE },
    offers: e.tickets.map(([t, p]) => ({ '@type': 'Offer', name: t, price: p.replace('$', ''), priceCurrency: 'USD', availability: 'https://schema.org/InStock', url: canonical + '#' + e.id, validFrom: '2026-12-01T00:00:00-06:00' })).concat(e.earlyPrice && new Date() < new Date(e.earlyUntil) ? [{ '@type': 'Offer', name: 'Regular (early bird)', price: e.earlyPrice, priceCurrency: 'USD', availability: 'https://schema.org/InStock', url: canonical + '#' + e.id, validFrom: '2026-12-01T00:00:00-06:00', priceValidUntil: e.earlyUntil.slice(0, 10) }] : []), performer: { '@type': 'PerformingGroup', name: 'Watan' } }));
  const desc = upcoming.length ? `${upcoming[0].name} in Houston on ${upcoming[0].dateText}: dinner, international DJ, belly dance show, interactive drum and dabke by Watan, and prizes. Early bird tickets $49. Sponsor spots open.` : 'Elegant evenings hosted by Event Couture in Houston.';
  const html = page({ rel: 1, title: 'Events in Houston: Masquerade Dinner Party | Event Couture', desc, h1: 'Events by Event Couture', body, canonical, ld, crumb: 'Events', image: upcoming.length ? BASE + upcoming[0].image : undefined })
    .replace(/<p class="small muted">All prices are [^<]*<\/p>/, '');
  write('events/index.html', html);
  urls.push(canonical);
  // A page for people searching "masquerade party Houston": the evening, what to wear, how to get tickets
  const mq = upcoming.find(e => /masquerade/i.test(e.name));
  if (mq) {
    const mqUrl = `${BASE}masquerade-party-houston/`;
    const faqs = [
      ['When is the masquerade party in Houston?', `${mq.dateText}, ${mq.time.replace('–', 'to')}, at ${mq.venue}, ${mq.address}.`],
      ['How much are tickets?', `Regular tickets are $55 and VIP tickets are $60, with reserved front seating close to the stage. Early bird Regular tickets are $49 through January 8. Buy by card at https://eventcouture.app/events/ (a small card processing fee is added at checkout), or text ${PHONE} to reserve and pay by Zelle.`],
      ['What should I wear to a masquerade party?', 'For this evening the dress code is cocktail dresses, gowns, suits or blazers. Masquerade masks are encouraged: a gold, black or jeweled mask pairs well with an evening look.'],
      ['Do I have to bring a mask?', 'Masks are encouraged, not required. Many guests bring their own so it matches their outfit.'],
      ['Is dinner included?', 'Yes. Dinner by ABAN is part of the evening.'],
      ['Can my business sponsor the evening?', 'Yes. Sponsors are featured at the event, on our social media and on https://eventcouture.app, and select sponsors join the Best Dressed judging panel. Text ' + PHONE + ' or message @always_luxe.']];
    const mqBody = `<p class="lead">Looking for a masquerade party in Houston? Join Event Couture’s ${esc(mq.name)} on ${esc(mq.dateText)} at ${esc(mq.venue)} on Westheimer: an elegant, interactive evening of mystery with dinner, music, dancing and a crowning at the end of the night.</p>
<div class="cta"><a class="btn gold" href="../events/#${mq.id}">Get tickets</a><a class="btn ghost" href="${SMS}">Text ${PHONE} to reserve</a></div>
<div class="hev-grid" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:28px;align-items:start;margin-top:18px">
<a href="../events/#${mq.id}"><img src="../${mq.image}" alt="${esc(mq.name)} flyer: ${esc(mq.dateText)} at ${esc(mq.venue)}" width="941" height="1671" loading="lazy" style="width:100%;height:auto;border-radius:14px;border:1.5px solid rgba(201,163,91,.55);display:block"></a>
<div class="stack"><h2 style="margin-top:0">The evening</h2><ul>${mq.experience.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
<p><b>${esc(mq.prize)}.</b></p>
<h2>When and where</h2><p><b>${esc(mq.dateText)}</b>, ${esc(mq.time.replace('–', 'to'))}<br>${esc(mq.venue)}, ${esc(mq.address)}</p>
<h2>Tickets</h2><p>Regular $55 · VIP $60 (reserved front seating close to the stage).<br><b>Early bird: Regular $49 until January 8.</b></p></div></div>
<h2>What to wear to a masquerade party</h2>
<p>The dress code is <b>cocktail dresses, gowns, suits or blazers</b>, with masquerade masks encouraged. For women, a cocktail dress or an evening gown in black, gold, deep red or jewel tones fits the theme, with a lace or jeweled mask. For men, a dark suit or a blazer with dress trousers works well; a tie or pocket square in gold or burgundy and a simple black or gold mask finish the look.</p>
<p>Wear something you feel great in: a King and Queen of the Masquerade will be crowned.</p>
<h2>Plan a masquerade party of your own</h2>
<p>Want a masquerade theme for your birthday, anniversary or gala? Event Couture plans events across Houston and nationwide: we find the venue, decor, catering, DJ and photographer and handle the details. <a href="../houston-event-planner/">See our Houston event planning</a>.</p>
<div class="cta"><a class="btn gold" href="../events/#${mq.id}">Get tickets</a><a class="btn ghost" href="../houston-party-planner/">Plan your own party</a></div>
<style>@media(max-width:760px){.hev-grid{grid-template-columns:1fr!important}}</style>`;
    const mqLd = [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }];
    const faqHtml = `<h2>Questions</h2>${faqs.map(([q, a]) => `<details class="panel"><summary><b>${esc(q)}</b></summary><p>${esc(a)}</p></details>`).join('')}`;
    write('masquerade-party-houston/index.html', page({ rel: 1, title: `Masquerade Party in Houston, ${mq.dateText.replace(/^\w+, /, '')} | Event Couture`, desc: `Masquerade party in Houston on ${mq.dateText} at ${mq.venue}: dinner, international DJ, belly dance show, drum and dabke by Watan, and a King and Queen crowned. Tickets from $49 early bird.`, h1: 'Masquerade Party in Houston', body: mqBody + faqHtml, canonical: mqUrl, ld: mqLd, crumb: 'Masquerade Party', image: BASE + mq.image }).replace(/<p class="small muted">All prices are [^<]*<\/p>/, ''));
    urls.push(mqUrl);
  }
  return upcoming.length;
};
