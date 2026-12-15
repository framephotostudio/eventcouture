// "Hire a planner" pages: for people searching to have their event planned for them ("Arabic wedding planner Houston",
// "quinceañera planner Dallas", "virtual wedding planner"), not to plan it themselves. Each page shows what Event Couture
// can plan and how pricing works (a custom quote per event, $100 deposit to start vendor sourcing), what that event costs
// in that city, and leads to the "Let us plan it for you" form. Services are read from js/app.js. Called from tools/seo.cjs.
'use strict';
/* Every US and Canadian city gets an event, wedding and party planner page (plus quinceañera in the US);
   the biggest metros also get the cultural wedding planner pages. Houston and Dallas list their suburbs by name. */
const SUBURBS = {
  'Houston, TX': ['Katy', 'Sugar Land', 'The Woodlands', 'Pearland', 'Cypress', 'Spring', 'Missouri City', 'League City'],
  'Dallas, TX': ['Plano', 'Frisco', 'Irving', 'Richardson', 'McKinney', 'Arlington', 'Garland', 'Fort Worth']
};
const BIG_CA = ['Toronto, ON', 'Montreal, QC', 'Vancouver, BC', 'Calgary, AB', 'Ottawa, ON', 'Edmonton, AB'];
const CULTS = ['arabic', 'indian', 'pakistani', 'persian'];
const PLACES = {};
const slugOf = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function setup({ E, CITIES, BIG }) {
  const list = CITIES.filter(c => ['US', 'CA'].includes(E.countryOf(c.name).id));
  for (const c of list) {
    const cc = E.countryOf(c.name).id, region = c.name.split(', ')[1];
    PLACES[c.name] = { slug: slugOf(c.name.split(',')[0]), short: c.name.split(',')[0], guide: c.slug, cc, region, big: BIG.includes(c.name) || BIG_CA.includes(c.name) || !!SUBURBS[c.name],
      near: SUBURBS[c.name] || null, nearCities: list.filter(x => x !== c && x.name.split(', ')[1] === region).map(x => x.name).slice(0, 6) };
  }
}
const KINDS = (c, P) => [
  { key: 'event', occ: 'wedding', title: `Event Planner in ${c}`, h1: `Event planner in ${c}`, what: 'event', pk: 'all' },
  { key: 'wedding', occ: 'wedding', title: `Wedding Planner in ${c}`, h1: `Wedding planner in ${c}`, what: 'wedding', pk: 'big' },
  ...(P && P.big ? CULTS.map(k => ({ key: k + '-wedding', occ: k + '-wedding', culture: k, pk: 'big' })) : []),
  /* corporate: the big metros and every Texas city (Houston has its own corporate page below) */
  ...(P && (P.big || P.region === 'TX') && P.slug !== 'houston' ? [{ key: 'corporate-event', occ: 'corporate', title: `Corporate Event Planner in ${c}`, h1: `Corporate event planner in ${c}`, what: 'corporate event', pk: 'big' }] : []),
  ...(!P || P.cc === 'US' ? [{ key: 'quinceanera', occ: 'quince', title: `Quinceañera Planner in ${c}`, h1: `Quinceañera planner in ${c}`, what: 'quinceañera', pk: 'big' }] : []),
  { key: 'party', occ: 'birthday', title: `Party Planner in ${c}: Birthdays, Showers and More`, h1: `Party planner in ${c}`, what: 'party', pk: 'small' }
];
/* which planner pages exist for a city, for linking from that city's planning guide */
function listFor(city) { const p = PLACES[city]; return p ? KINDS(p.short, p).map(k => ({ slug: `${p.slug}-${k.key}-planner`, key: k.key, culture: k.culture })) : []; }

function build(ctx) {
  const { D, OCC, page, write, urls, esc, money, totals, YEAR, BASE, recsIn, catLabel, noteFor, CITIES } = ctx;
  const src = require('fs').readFileSync(require('path').join(__dirname, '../js/app.js'), 'utf8');
  const SERVICES = eval(src.match(/var PR_SERVICES = (\[[^\]]*\]);/)[1]);
  const occ = id => OCC.find(o => o.key === id);
  const pages = [];
  /* no fixed package prices: every event is quoted on its own */
  const cards = (which, note) => `<div class="panel stack"><p>Every event is different, so every package is built around your vision, city and budget. We can help with any or all of these:</p><ul class="pr-inc" style="grid-template-columns:repeat(auto-fill,minmax(180px,1fr))">${SERVICES.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
<p class="small muted">Free consultation · $100 deposit to start vendor sourcing, applied to your package · One clear price with no extra planning fees${note || ''} · Vendor costs are paid directly to your vendors</p></div>`;
  const how = `<h2>How it works</h2><ol class="plain"><li><b>Send a request.</b> Tell us about your event, the services you need and your budget. No payment to send it.</li><li><b>Free consultation within 24 hours</b> by text, call or email, whichever you prefer, to tell you what’s realistic for your budget.</li><li><b>$100 non-refundable deposit to start.</b> It covers the vendor research, availability checks and quotes we gather for you, and goes toward your package.</li><li><b>We find, compare and book your vendors,</b> negotiating prices for you, with one clear price for our services. You approve every choice and pay your vendors directly.</li><li><b>You get a full timeline</b> shared with every vendor, so the day runs the way you planned it.</li></ol>`;
  const cta = (o, city) => `<div class="cta"><a class="btn gold" href="../#/plan-for-me">Tell us about your event</a><a class="btn ghost" href="../#/start/${o.start}/${city ? encodeURIComponent(city) : ''}">Or plan it yourself, free</a></div>`;
  const add = (slug, title, desc, h1, body, faqs, areaServed) => {
    const ld = [{ '@context': 'https://schema.org', '@type': 'Service', name: h1, serviceType: 'Event planning', description: desc, url: `${BASE}${slug}/`, areaServed,
      provider: { '@type': 'Organization', name: 'Event Couture by Always Luxe', url: BASE, logo: `${BASE}img/brand/ec-mark-256.png` },
      offers: { '@type': 'Offer', name: 'Planning deposit', priceCurrency: 'USD', price: '100', description: 'Non-refundable deposit that starts vendor sourcing; applied to your custom package' } },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }];
    const faqHtml = `<h2>Questions people ask</h2><div class="faq">${faqs.map(([q, a]) => `<details class="panel"><summary><b>${esc(q)}</b></summary><p>${esc(a)}</p></details>`).join('')}</div>`;
    write(`${slug}/index.html`, page({ rel: 1, title: [`${title} (${YEAR}) | Event Couture`, `${title} | Event Couture`, title].find(x => x.length <= 70) || title, desc, h1, body: body + faqHtml, canonical: `${BASE}${slug}/`, ld, crumb: h1 }));
    urls.splice(1, 0, `${BASE}${slug}/`); pages.push(slug);
  };

  for (const city of Object.keys(PLACES)) {
    const P = PLACES[city], c = P.short, area = P.near ? `${c} and nearby, including ${P.near.slice(0, -1).join(', ')} and ${P.near[P.near.length - 1]}` : `${c} and the surrounding area`;
    const cityObj = CITIES.find(x => x.name === city), usd = P.cc === 'US' ? '' : ' \u00b7 Quotes in US dollars';
    const picks = (recsIn(city) || []).slice(0, 8);
    const siblings = listFor(city);
    for (const k of KINDS(c, P)) {
      const o = occ(k.occ); if (!o) continue;
      const cu = k.culture && D.CULTURES[k.culture];
      const what = cu ? cu.name.replace(/ wedding$/, '') + ' wedding' : k.what;
      const title = cu ? `${cu.name.replace(/ wedding$/, '')} Wedding Planner in ${c}` : k.title;
      const h1 = cu ? `${cu.name.replace(/ wedding$/, '')} wedding planner in ${c}` : k.h1;
      const t = totals(o, city), slug = `${P.slug}-${k.key}-planner`;
      const occLine = k.key === 'event' ? 'weddings, engagement parties, quinceañeras, birthdays, baby and bridal showers, graduations and corporate events'
        : k.key === 'party' ? 'birthdays, kids’ parties, baby and bridal showers, gender reveals, graduations and holiday parties'
        : k.key === 'corporate-event' ? 'company holiday parties, client dinners, conferences and meetings, team building days, product launches, galas and retirement parties' : `your ${what}`;
      const lead = `Event Couture plans ${occLine} in ${area}. We find and book your venue and vendors, negotiate prices for you and build the timeline, by phone and online, so you can enjoy the planning instead of chasing quotes.`;
      const costs = k.key === 'party'
        ? ['birthday', 'kids-birthday', 'baby-shower', 'bridal-shower', 'graduation'].map(occ).filter(Boolean)
        : k.key === 'event' ? ['wedding', 'engagement', 'quince', 'birthday', 'baby-shower', 'corporate'].map(occ).filter(Boolean)
        : k.key === 'corporate-event' ? ['corporate', 'holiday', 'conference', 'team-building', 'gala'].map(occ).filter(Boolean) : [o];
      const costTable = `<div class="table-wrap panel"><table class="qty"><thead><tr><th>Event</th><th class="n">Guests</th><th class="n">Typical budget in ${esc(c)}</th></tr></thead><tbody>${costs.map(x => { const tt = totals(x, city); return `<tr><td><a href="../plan/${P.guide}/${x.slug}/">${esc(x.name)}</a></td><td class="n">${x.guests}</td><td class="n">${money(tt[0], city)} to ${money(tt[2], city)}</td></tr>`; }).join('')}</tbody></table></div>`;
      const trad = cu ? `<h2>${esc(cu.name.replace(/ wedding$/, ''))} traditions we plan for</h2><p>${esc(cu.blurb)} We book vendors who specialize in ${esc(what)}s and know the order of the night, from ${esc((cu.music || []).map(m => m[1].replace(/^([A-Z])([a-z])/, (x, a, b) => a.toLowerCase() + b)).join(', '))} to the menu.</p>` : '';
      const more = `<h2>Other planners in ${esc(c)}</h2><div class="cols">${siblings.filter(s => s.slug !== slug).map(s => { const kk = KINDS(c, P).find(x => x.key === s.key); const nm = kk.culture ? D.CULTURES[kk.culture].name.replace(/ wedding$/, '') + ' wedding planner' : kk.h1.replace(` in ${c}`, ''); return `<a href="../${s.slug}/">${esc(nm.charAt(0).toUpperCase() + nm.slice(1))}</a>`; }).join('')}<a href="../virtual-wedding-planner/">Virtual wedding planner</a></div>`;
      const body = `<p class="lead">${esc(lead)}</p>${cta(o, city)}
<h2>How we plan</h2>${cards(k.pk, usd)}
${trad}
<h2>What ${k.key === 'event' ? 'events' : k.key === 'party' ? 'parties' : k.key === 'corporate-event' ? 'corporate events' : (/^[aeiou]/i.test(what) ? 'an ' : 'a ') + esc(what)} cost${k.key === 'event' || k.key === 'party' || k.key === 'corporate-event' ? '' : 's'} in ${esc(c)}</h2><p class="small muted">Typical ${YEAR} budgets for the event itself (venue, food, vendors), separate from planning.</p>${costTable}
<h2>Planning notes for ${esc(c)}</h2><p>${esc(noteFor(cityObj))}</p>
${picks.length && k.key !== 'corporate-event' ? `<h2>Event Couture picks in ${esc(c)}</h2><p class="small muted">Vendors we recommend in ${esc(c)}; not paid placement.</p><ul class="plain">${picks.map(r => `<li><b>${esc(r.name)}</b> \u00b7 ${esc(r.cats.map(catLabel).join(', '))}</li>`).join('')}</ul>` : ''}
${how}${cta(o, city)}${more}${city === 'Houston, TX' || city === 'The Woodlands, TX' ? `<h2>More Houston-area planners</h2><div class="cols">${['baby-shower','sweet-16','graduation-party','birthday-party','milestone-birthday','engagement-party','bridal-shower','gender-reveal','corporate-event','holiday-party','conference'].map(x => `<a href="../houston-${x}-planner/">${x.replace('sweet-16','Sweet 16').replace(/-/g,' ').replace(/^./, m => m.toUpperCase())} planner</a>`).join('')}${['Houston', ...(PLACES['Houston, TX'].near || []), 'Richmond', 'Kingwood', 'Friendswood', 'Kemah', 'Galveston'].filter(n => `${n}, TX` !== city).map(n => `<a href="../${PLACES[`${n}, TX`] ? PLACES[`${n}, TX`].slug : n === 'Richmond' ? 'richmond-tx' : slugOf(n)}-event-planner/">Event planner in ${esc(n)}</a>`).join('')}</div>` : ''}${P.nearCities.length ? `<h2>${esc(k.key === 'event' ? 'Event' : k.key === 'party' ? 'Party' : cu ? cu.name.replace(/ wedding$/, '') + ' wedding' : k.what.charAt(0).toUpperCase() + k.what.slice(1))} planners nearby</h2><div class="cols">${P.nearCities.map(n => { const q = PLACES[n]; if (!q) return ''; const has = KINDS(q.short, q).some(x => x.key === k.key); return `<a href="../${q.slug}-${has ? k.key : 'event'}-planner/">${esc(q.short)}</a>`; }).join('')}</div>` : ''}`;
      const faqs = [
        [`How much does ${k.key === 'party' ? 'a party planner' : k.key === 'event' ? 'an event planner' : (/^[aeiou]/i.test(what) ? 'an ' : 'a ') + what + ' planner'} cost in ${c}?`, 'Every event is quoted on its own, based on your vision, city and the services you need. The consultation is free; a $100 deposit, applied to your package, starts vendor sourcing. Your vendor costs are paid directly to your vendors.'],
        [`Do you plan in person?`, `Planning is by phone and online: we research, compare, negotiate and book your vendors and build a timeline every vendor follows. Your venue and vendors run the day itself.`],
        [`Which areas do you serve?`, `${area}. We can also plan events anywhere in the US remotely.`],
        ...(cu ? [[`Can you plan a traditional ${what}?`, `Yes. ${cu.blurb} We book vendors who specialize in ${what}s.`]] : []),
        [`How far ahead should I book?`, k.key === 'corporate-event' ? 'Ideally 3 to 6 months ahead for conferences and company holiday parties, since December dates and hotel ballrooms book early. Smaller dinners and team events can often be planned in 4 to 8 weeks.' : k.pk === 'small' ? 'For most parties, 4 to 8 weeks ahead gives the best choice of venues and vendors. Shorter notice is often possible too.' : 'Ideally 9 to 12 months ahead for a wedding or quinceañera, since popular venues and vendors book early. Shorter timelines are possible; send a request and we will tell you what is available.'],
        [`Can I plan it myself instead?`, `Yes. Event Couture’s free planner builds the look, a budget for ${c} prices, local vendors and a checklist, and you can switch to our planning service anytime.`]];
      add(slug, title, `${h1}: we find, negotiate and book your vendors in ${c}. Free consultation and a custom quote for your budget.`, h1, body, faqs, { '@type': 'City', name: city });
    }
  }

  /* Houston, the home city: a page for each kind of party people search a planner for, and one per suburb */
  const HOU = 'Houston, TX', HOU_MORE = ['Richmond', 'Kingwood', 'Friendswood', 'Kemah', 'Galveston'];
  const txPlace = n => PLACES[`${n}, TX`], hs = n => txPlace(n) ? txPlace(n).slug : (PLACES[Object.keys(PLACES).find(k => PLACES[k].short === n)] ? `${slugOf(n)}-tx` : slugOf(n));
  const HOU_EXTRA = [['baby-shower', 'baby-shower', 'Baby Shower Planner', 'baby shower', 'small'], ['sweet16', 'sweet-16', 'Sweet 16 Planner', 'sweet 16', 'big'],
    ['graduation', 'graduation-party', 'Graduation Party Planner', 'graduation party', 'small'], ['birthday', 'birthday-party', 'Birthday Party Planner', 'birthday party', 'small'],
    ['milestone', 'milestone-birthday', 'Milestone Birthday Planner (30th, 40th, 50th)', 'milestone birthday', 'small'], ['engagement', 'engagement-party', 'Engagement Party Planner', 'engagement party', 'small'],
    ['bridal-shower', 'bridal-shower', 'Bridal Shower Planner', 'bridal shower', 'small'], ['gender-reveal', 'gender-reveal', 'Gender Reveal Party Planner', 'gender reveal', 'small'],
    ['corporate', 'corporate-event', 'Corporate Event Planner', 'corporate event', 'big'],
    ['holiday', 'holiday-party', 'Holiday Party Planner (Company and Office Parties)', 'holiday party', 'big'], ['conference', 'conference', 'Conference and Meeting Planner', 'business conference', 'big']];
  const houExtraLinks = (P, skip) => HOU_EXTRA.filter(x => `${P.slug}-${x[1]}-planner` !== skip).map(x => `<a href="../${P.slug}-${x[1]}-planner/">${esc(x[2].replace(/ \(.*\)$/, ''))}</a>`).join('');
  if (PLACES[HOU]) {
    const P = PLACES[HOU], c = P.short, cityObj = CITIES.find(x => x.name === HOU), picks = (recsIn(HOU) || []).slice(0, 8);
    const pickHtml = picks.length ? `<h2>Event Couture picks in Houston</h2><p class="small muted">Vendors we recommend in Houston; not paid placement.</p><ul class="plain">${picks.map(r => `<li><b>${esc(r.name)}</b> · ${esc(r.cats.map(catLabel).join(', '))}</li>`).join('')}</ul>` : '';
    const area = `Houston and nearby, including ${P.near.slice(0, -1).join(', ')} and ${P.near[P.near.length - 1]}`;
    for (const [okey, skey, ttl, what, pk] of HOU_EXTRA) {
      const o = occ(okey); if (!o) continue;
      const slug = `${P.slug}-${skey}-planner`, h1 = `${ttl.replace(/ \(.*\)$/, '').toLowerCase().replace(/^./, m => m.toUpperCase())} in Houston`.replace('Sweet 16 planner', 'Sweet 16 planner'), title = `${ttl} in Houston`;
      const t = totals(o, HOU), biz = ['corporate', 'holiday', 'conference'].includes(okey);
      const lead = `Event Couture plans your ${what} in ${area}. We find and book the ${['corporate', 'holiday', 'conference'].includes(okey) ? 'venue, catering, audio-visual, decor, entertainment and photographer' : 'venue, decor, balloons, catering, cake, DJ and photographer'}, negotiate prices for you and build the timeline, so you can ${biz ? 'focus on your guests' : 'enjoy the celebration'} instead of chasing quotes.`;
      const body = `<p class="lead">${esc(lead)}</p>${cta(o, HOU)}
<h2>How we plan</h2>${cards(pk, '')}
<h2>What ${/^[aeiou]/i.test(what) ? 'an' : 'a'} ${esc(what)} costs in Houston</h2><p>For about ${o.guests} guests, ${/^[aeiou]/i.test(what) ? 'an' : 'a'} ${esc(what)} in Houston typically costs <b>${money(t[0], HOU)}</b> done simply, <b>${money(t[1], HOU)}</b> with the key pieces handled by pros, and <b>${money(t[2], HOU)}</b> or more for a full luxury setup in ${YEAR}, before planning. <a href="../plan/${P.guide}/${o.slug}/">See the full ${esc(what)} budget for Houston</a>.</p>
<h2>Planning notes for Houston</h2><p>${esc(noteFor(cityObj))}</p>
${biz ? '' : pickHtml}
${how}${cta(o, HOU)}
<h2>Other planners in Houston</h2><div class="cols"><a href="../${P.slug}-event-planner/">Event planner</a><a href="../${P.slug}-wedding-planner/">Wedding planner</a><a href="../${P.slug}-quinceanera-planner/">Quinceañera planner</a>${houExtraLinks(P, slug)}</div>`;
      const faqs = [
        [`How much does a ${what} planner cost in Houston?`, 'Every event is quoted on its own, based on your vision, guest count and the services you need. The consultation is free; a $100 deposit, applied to your package, starts vendor sourcing. Vendor costs are paid directly to your vendors.'],
        ['Which areas do you serve?', `${area}. We can also plan events anywhere in the US remotely.`],
        ['How far ahead should I book?', pk === 'small' ? 'For most parties, 4 to 8 weeks ahead gives the best choice of venues and vendors. Shorter notice is often possible too.' : 'Ideally 3 to 6 months ahead, since popular Houston venues book early. Shorter timelines are possible; send a request and we will tell you what is available.'],
        ['Can I plan it myself instead?', `Yes. Event Couture’s free planner builds the look, a budget for Houston prices, local vendors and a checklist, and you can switch to our planning service anytime.`]];
      add(slug, title, `${title}: we find, negotiate and book your vendors for your ${what}. Free consultation and a custom quote for your budget.`, h1, body, faqs, { '@type': 'City', name: HOU });
    }
    const wed = occ('wedding');
    const AREAS = [...P.near, ...HOU_MORE];
    for (const sub of AREAS.filter(n => !txPlace(n))) {
      const slug = `${hs(sub)}-event-planner`, h1 = `Event planner in ${sub}, TX`;
      const lead = `Event Couture plans weddings, quinceañeras, birthdays, baby and bridal showers, graduations and corporate events in ${sub} and across the Houston area. We find and book your venue and vendors, negotiate prices for you and build the timeline, by phone and online.`;
      const costs = ['wedding', 'quince', 'birthday', 'baby-shower', 'graduation', 'corporate'].map(occ).filter(Boolean);
      const costTable = `<div class="table-wrap panel"><table class="qty"><thead><tr><th>Event</th><th class="n">Guests</th><th class="n">Typical budget, Houston area</th></tr></thead><tbody>${costs.map(x => { const tt = totals(x, HOU); return `<tr><td><a href="../plan/${P.guide}/${x.slug}/">${esc(x.name)}</a></td><td class="n">${x.guests}</td><td class="n">${money(tt[0], HOU)} to ${money(tt[2], HOU)}</td></tr>`; }).join('')}</tbody></table></div>`;
      const body = `<p class="lead">${esc(lead)}</p>${cta(wed, HOU)}
<h2>How we plan</h2>${cards('all', '')}
<h2>What events cost around ${esc(sub)}</h2><p class="small muted">Typical ${YEAR} Houston-area budgets for the event itself (venue, food, vendors), separate from planning.</p>${costTable}
${pickHtml}
${how}${cta(wed, HOU)}
<h2>Planners in the Houston area</h2><div class="cols"><a href="../${P.slug}-event-planner/">Event planner in Houston</a><a href="../${P.slug}-wedding-planner/">Wedding planner in Houston</a><a href="../${P.slug}-quinceanera-planner/">Quinceañera planner in Houston</a>${AREAS.filter(n => n !== sub).map(n => { return `<a href="../${hs(n)}-event-planner/">Event planner in ${esc(n)}</a>`; }).join('')}</div>`;
      const faqs = [
        [`Do you plan events in ${sub}?`, `Yes. We plan events in ${sub} and across the Houston area, and remotely anywhere in the US.`],
        [`How much does an event planner cost in ${sub}?`, 'Every event is quoted on its own. The consultation is free; a $100 deposit, applied to your package, starts vendor sourcing. Vendor costs are paid directly to your vendors.'],
        ['What events do you plan?', 'Weddings, engagement parties, quinceañeras, sweet 16s, birthdays, baby and bridal showers, graduations, holiday parties and corporate events, including cultural celebrations.']];
      add(slug, `Event Planner in ${sub}, TX`, `Event planner in ${sub}, TX: weddings, quinceañeras, birthdays and showers. Free consultation and a custom quote for your budget.`, h1, body, faqs, { '@type': 'City', name: `${sub}, TX` });
    }
  }

  /* Destination wedding planners: the places couples travel to marry, planned remotely from home */
  const DEST = ['Mallorca, Spain', 'Marbella, Spain', 'Barcelona, Spain', 'Santorini, Greece', 'Mykonos, Greece', 'Athens, Greece', 'Amalfi Coast, Italy', 'Lake Como, Italy', 'Tuscany, Italy', 'Florence, Italy', 'Rome, Italy', 'Provence, France', 'Paris, France', 'Nice, France', 'Algarve, Portugal', 'Lisbon, Portugal', 'Dubrovnik, Croatia', 'Split, Croatia', 'Paphos, Cyprus', 'Antalya, Turkey', 'Bodrum, Turkey', 'Istanbul, Turkey', 'Cotswolds, UK', 'Edinburgh, UK', 'Cancun, Mexico', 'Tulum, Mexico', 'Los Cabos, Mexico', 'Puerto Vallarta, Mexico', 'San Miguel de Allende, Mexico', 'Punta Cana, Dominican Republic', 'Cartagena, Colombia', 'Bali, Indonesia', 'Phuket, Thailand', 'Koh Samui, Thailand', 'Boracay, Philippines', 'Dubai, UAE', 'Abu Dhabi, UAE', 'Marrakech, Morocco', 'Beirut, Lebanon', 'Jounieh, Lebanon', 'Dead Sea, Jordan', 'AlUla, Saudi Arabia', 'El Gouna, Egypt', 'Udaipur, India', 'Jaipur, India', 'Goa, India', 'Cape Town, South Africa', 'Queenstown, New Zealand', 'Kyoto, Japan']
    .map(n => CITIES.find(c => c.name === n)).filter(Boolean);
  const destSlug = c => `destination-wedding-planner-${slugOf(c.name.split(',')[0])}`;
  const wedO = occ('wedding');
  for (const c of DEST) {
    const place = c.name, short = place.split(',')[0], country = place.split(', ')[1] || '', t = totals(wedO, place), slug = destSlug(c);
    const picks = (recsIn(place) || []).slice(0, 8);
    const where = country && country !== short ? `${short}, ${country}` : short;
    const others = DEST.filter(x => x !== c && (x.name.split(', ')[1] === country)).concat(DEST.filter(x => x !== c && x.name.split(', ')[1] !== country)).slice(0, 10);
    const body = `<p class="lead">Dreaming of a wedding in ${esc(where)}? Event Couture plans it with you remotely from home: we find and book your venue and vendors in ${esc(short)}, negotiate prices, keep every quote in one place and build the timeline your vendors follow, so you arrive to a wedding that is ready.</p>${cta(wedO, place)}
<h2>How we plan</h2>${cards('big', ' \u00b7 Quotes in US dollars')}
<h2>What a wedding costs in ${esc(short)}</h2><p>For about ${wedO.guests} guests, a wedding in ${esc(short)} typically costs <b>${money(t[0], place)}</b> done smartly, <b>${money(t[1], place)}</b> with the key pieces handled by pros, and <b>${money(t[2], place)}</b> or more for full-service luxury in ${YEAR}, before travel and planning. Destination weddings are often smaller, and every line scales with your guest count. <a href="../plan/${c.slug}/wedding/">See the full wedding budget for ${esc(short)}</a>.</p>
<h2>Planning notes for ${esc(short)}</h2><p>${esc(noteFor(c))}</p>
${picks.length ? `<h2>Event Couture picks in ${esc(short)}</h2><p class="small muted">Vendors we recommend in ${esc(short)}; not paid placement.</p><ul class="plain">${picks.map(r => `<li><b>${esc(r.name)}</b> · ${esc(r.cats.map(catLabel).join(', '))}</li>`).join('')}</ul>` : ''}
<h2>How it works</h2><ol class="plain"><li><b>Send a request.</b> Tell us your destination, dates and guest count. No payment to send it.</li><li><b>We get back to you within 24 hours</b> to talk through your vision and budget.</li><li><b>We research, compare and book</b> your venue and vendors in ${esc(short)}, negotiating for you. You approve every choice and pay your vendors directly.</li><li><b>You get a full timeline</b> shared with every vendor, plus a guest page with travel details and RSVPs.</li></ol>${cta(wedO, place)}
<h2>More destination weddings</h2><div class="cols">${others.map(x => `<a href="../${destSlug(x)}/">${esc(x.name.split(',')[0])}</a>`).join('')}<a href="../destination-wedding-planner/">All destinations</a></div>`;
    const faqs = [
      [`How much does a destination wedding planner for ${short} cost?`, 'Every event is quoted on its own, based on your vision, city and the services you need. The consultation is free; a $100 deposit, applied to your package, starts vendor sourcing. Your vendor costs are paid directly to your vendors.'],
      [`Can you plan a wedding in ${short} if we live in the US or Canada?`, `Yes. Planning is by phone and online, so you can plan your ${short} wedding from home. Your venue and vendors run the day itself, following the timeline we build with them.`],
      [`Can we legally marry in ${short}?`, `Rules for foreign couples differ by country and can change, so we point you to the official requirements early. Many couples hold a legal ceremony at home and the celebration in ${short}.`],
      ['How far ahead should we book?', 'Ideally 12 to 18 months ahead for a destination wedding, since popular venues and peak dates book early and guests need time to arrange travel.'],
      ['Can we plan it ourselves instead?', `Yes. Event Couture’s free planner builds the look, a budget for ${short} prices, local vendors and a checklist, and you can switch to our planning service anytime.`]];
    add(slug, `Destination Wedding Planner in ${where}`, `Destination wedding planner for ${where}: we plan remotely from home and book your venue and vendors in ${short}. Free consultation and a custom quote.`, `Destination wedding planner in ${where}`, body, faqs, { '@type': 'Place', name: where });
  }
  /* the hub listing every destination */
  {
    const byCountry = {}; DEST.forEach(c => { const k = c.name.split(', ')[1] || c.name; (byCountry[k] = byCountry[k] || []).push(c); });
    const body = `<p class="lead">Event Couture plans destination weddings remotely from home: we find and book your venue and vendors abroad, negotiate prices and build the timeline your vendors follow. Choose your destination to see its costs and planning notes.</p><div class="cta"><a class="btn gold" href="../#/plan-for-me">Tell us about your event</a></div>
<h2>How we plan</h2>${cards('big', ' \u00b7 Quotes in US dollars')}
<h2>Destinations</h2><div class="cols">${Object.keys(byCountry).sort().map(k => byCountry[k].map(c => `<a href="../${destSlug(c)}/">${esc(c.name.split(',')[0])}${c.name.includes(',') ? ', ' + esc(k) : ''}</a>`).join('')).join('')}</div>`;
    const faqs = [['What does a destination wedding planner do?', 'Finds and books your venue and vendors abroad, negotiates prices, keeps quotes and choices in one place, and builds the timeline your vendors follow, all by phone and online.'],
      ['How much does it cost?', 'Every event is quoted on its own, based on your vision, city and the services you need. The consultation is free; a $100 deposit, applied to your package, starts vendor sourcing. Your vendor costs are paid directly to your vendors.']];
    add('destination-wedding-planner', 'Destination Wedding Planner: Plan Your Wedding Abroad', `Destination wedding planner: we plan your wedding abroad remotely, in ${DEST.length} destinations from Mallorca and Santorini to Cancún, Bali and Dubai. Free consultation and a custom quote.`, 'Destination wedding planner', body, faqs, { '@type': 'Place', name: 'Worldwide' });
  }

  /* Virtual planners: anywhere in the US */
  const wed = occ('wedding');
  for (const v of [{ slug: 'virtual-wedding-planner', title: 'Virtual Wedding Planner', h1: 'Virtual wedding planner', what: 'wedding', pk: 'big', o: wed },
    { slug: 'virtual-event-planner', title: 'Virtual Event Planner: Weddings, Parties and More', h1: 'Virtual event planner', what: 'event', pk: 'all', o: wed }]) {
    const t = totals(wed, 'Other US city');
    const body = `<p class="lead">A virtual ${v.what} planner plans everything by phone and online, so you get a planner’s know-how without paying for travel or day-of hours. Event Couture researches, compares and books your venue and vendors anywhere in the US, negotiates prices for you and builds the timeline your vendors follow.</p>${cta(wed, null)}
<h2>How we plan</h2>${cards(v.pk)}
<h2>Why go virtual</h2><ol class="plain"><li><b>Lower cost.</b> You pay for the planning, not travel time or hours on site.</li><li><b>Any city.</b> Planning a ${v.what} back home or in another state works the same way.</li><li><b>Everything in one place.</b> Quotes, choices and your timeline stay organized, and you approve every booking.</li></ol>
<p>For reference, a 120-guest wedding at average US prices costs about ${money(t[0], 'Other US city')} to ${money(t[2], 'Other US city')} in ${YEAR}, before planning.</p>
${how}${cta(wed, null)}<h2>Local planners</h2><div class="cols">${Object.keys(PLACES).map(city => `<a href="../${PLACES[city].slug}-wedding-planner/">Wedding planner in ${PLACES[city].short}</a><a href="../${PLACES[city].slug}-event-planner/">Event planner in ${PLACES[city].short}</a>`).join('')}</div>`;
    const faqs = [[`What does a virtual ${v.what} planner do?`, 'Everything that doesn’t need someone on site: vendor research and booking, price negotiation, budget, decoration direction, invitations and RSVPs, and a timeline every vendor follows.'],
      [`How much does a virtual ${v.what} planner cost?`, 'Every event is quoted on its own, based on your vision, city and the services you need. The consultation is free; a $100 deposit, applied to your package, starts vendor sourcing. Your vendor costs are paid directly to your vendors.'],
      ['Which cities do you plan in?', 'Anywhere in the US.'],
      ['Who runs the day itself?', 'Your venue and vendors, following the timeline we build with them. Many venues include a day-of coordinator; we can help you find one if yours does not.']];
    add(v.slug, v.title, `${v.h1}: we plan by phone and online anywhere in the US. Free consultation and a custom quote built around your budget.`, v.h1, body, faqs, { '@type': 'Country', name: 'United States' });
  }
  return pages;
}
module.exports = { build, listFor, setup };
