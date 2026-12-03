// Articles (/articles/...): longer, hand-written guides aimed at specific searches a new site can win
// ("quinceañera cost Houston", "Arabic wedding traditions"). Prices come from the same planning engine as the app.
// Called from tools/seo.cjs.
'use strict';
module.exports = function articles({ D, E, OCC, page, write, urls, esc, money, evFor, YEAR, BASE }) {
  const NAT = 'Other US city', HOU = 'Houston, TX';
  const occ = k => OCC.find(o => o.key === k);
  const bud = (o, city, over, lvl) => { const ev = Object.assign(evFor(o, city), over || {}); E.useCountry(city); return E.budget(ev, lvl || 'S'); };
  const tot = (o, city, over) => ['L', 'S', 'U'].map(k => bud(o, city, over, k).total);
  const sizes = (o, city, list, over) => `<div class="table-wrap panel"><table class="qty"><thead><tr><th>Guests</th><th class="n">Luxe for Less</th><th class="n">Signature</th><th class="n">Ultra Luxe</th></tr></thead><tbody>${list.map(n => { const t = tot(o, city, Object.assign({ guests: n, expected: n }, over)); return `<tr><td>${n} guests</td><td class="n">${money(t[0], city)}</td><td class="n"><b>${money(t[1], city)}</b></td><td class="n">${money(t[2], city)}</td></tr>`; }).join('')}</tbody></table></div>`;
  const lines = (o, city, over) => { const b = bud(o, city, over); return `<div class="table-wrap panel"><table class="qty"><tbody>${b.items.map(i => `<tr><td>${esc(i.name.split(' (')[0].replace(/, if your venue.*$/, ''))}</td><td class="n">${money(i.mid, city)}</td></tr>`).join('')}<tr><td>Contingency (unexpected costs)</td><td class="n">${money(b.contingency, city)}</td></tr><tr><td><b>Estimated total</b></td><td class="n"><b>${money(b.total, city)}</b></td></tr></tbody></table></div>`; };
  const ul = a => `<ul class="plain">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const faqHtml = f => `<h2>Questions people ask</h2><div class="faq">${f.map(([q, a]) => `<details class="panel"><summary><b>${esc(q)}</b></summary><p>${esc(a)}</p></details>`).join('')}</div>`;
  const cta = (href, label) => `<div class="cta"><a class="btn gold" href="../../${href}">${esc(label)}</a><a class="btn ghost" href="../../#/plan-for-me">Let us plan it for you</a></div>`;
  const list = [];
  const add = (slug, a) => {
    const url = `${BASE}articles/${slug}/`, today = new Date().toISOString().slice(0, 10);
    const ld = [{ '@context': 'https://schema.org', '@type': 'Article', headline: a.h1, description: a.desc, image: `${BASE}img/hero.jpg`, datePublished: '2026-11-19', dateModified: today, author: { '@type': 'Organization', name: 'Event Couture', url: BASE }, publisher: { '@type': 'Organization', name: 'Event Couture by Always Luxe', logo: { '@type': 'ImageObject', url: `${BASE}img/brand/ec-mark-256.png` } }, mainEntityOfPage: url },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: a.faqs.map(([q, x]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: x } })) }];
    const more = `<h2>More articles</h2><div class="cols">${ALL.filter(x => x[0] !== slug).map(x => `<a href="../${x[0]}/">${esc(x[1])}</a>`).join('')}<a href="../">All articles</a></div>`;
    write(`articles/${slug}/index.html`, page({ rel: 2, title: [a.title, a.title.replace(' | Event Couture', '')].find(x => x.replace(/&/g, '&amp;').length <= 70) || a.title.replace(' | Event Couture', ''), desc: a.desc, h1: a.h1, body: a.body + faqHtml(a.faqs) + more, canonical: url, ld, crumb: 'Articles' }));
    urls.splice(1, 0, url); list.push([slug, a.h1, a.desc]);
  };
  const ALL = [['quinceanera-cost-houston', 'Quinceañera cost in Houston'], ['quinceanera-planning-checklist', 'Quinceañera planning checklist'], ['arabic-wedding-traditions-budget', 'Arabic wedding traditions and budget'], ['indian-wedding-cost-usa', 'Indian wedding cost in the US'],
    ['how-much-does-an-event-planner-cost', 'How much does an event planner cost?'], ['do-i-need-a-wedding-planner', 'Do I need a wedding planner?'], ['wedding-planner-vs-day-of-coordinator', 'Wedding planner vs. day-of coordinator'], ['wedding-planning-checklist', 'Wedding planning checklist'],
    ['holiday-party-planning', 'Holiday party planning guide'], ['corporate-holiday-party-houston', 'Company holiday party in Houston'], ['baby-shower-planner', 'Baby shower planner'], ['bridal-shower-planner', 'Bridal shower planner']];
  /* the "let us plan it" box every planning article ends a section with */
  const hire = what => `<div class="panel stack guide-planner"><b>Want us to plan your ${esc(what)} for you?</b><p class="small muted">Event Couture finds, compares, negotiates and books your venue and vendors, by phone and online, anywhere in the US. Tell us about your event and we\u2019ll get back to you within 24 hours with recommendations and a custom quote. No payment to ask.</p><div class="cta"><a class="btn gold" href="../../#/plan-for-me">Get my free consultation</a></div></div>`;

  /* 1. Quinceañera cost in Houston */
  { const q = occ('quince'), t = tot(q, HOU), b = bud(q, HOU), big = b.items.slice().sort((x, y) => y.mid - x.mid).slice(0, 3);
    add('quinceanera-cost-houston', {
      title: `How Much Does a Quinceañera Cost in Houston? (${YEAR} Prices) | Event Couture`,
      h1: `How much does a quinceañera cost in Houston? (${YEAR})`,
      desc: `A quinceañera in Houston costs about ${money(t[0], HOU)} to ${money(t[2], HOU)} for ${q.guests} guests in ${YEAR}. See the line-by-line budget, prices by guest count, and where to save.`,
      body: `<p class="lead">For about ${q.guests} guests, a quinceañera in Houston costs about <b>${money(t[0], HOU)}</b> with smart swaps, <b>${money(t[1], HOU)}</b> with the key pieces handled by professionals, and <b>${money(t[2], HOU)}</b> or more for full-service luxury, in ${YEAR}. The biggest costs are ${(n => n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1])(big.map(i => esc(i.name.split(' (')[0].toLowerCase())))}.</p>
${cta('#/start/quince/' + encodeURIComponent(HOU), 'Get my exact quinceañera budget, free')}
<h2>Quinceañera prices in Houston by guest count</h2>${sizes(q, HOU, [75, 100, 150, 200, 300])}
<p class="small muted"><b>Luxe for Less</b> keeps the look with smart swaps; <b>Signature</b> has the key pieces done by pros; <b>Ultra Luxe</b> adds full service, lighting, live entertainment and a coordinator. Estimates include Texas sales tax and customary tips.</p>
<h2>Where the money goes (Signature, ${q.guests} guests)</h2>${lines(q, HOU)}
<h2>What drives the price up</h2>${ul([
  '<b>Guest count.</b> Catering, drinks, rentals and favors are all priced per guest, so 50 more guests can add thousands.',
  '<b>The hall.</b> Halls in the Galleria and River Oaks area cost more than banquet halls in Southwest Houston, Pasadena, Pearland or Katy. A package that includes tables, linens and a dance floor is often cheaper than a lower room price plus rentals.',
  '<b>Saturday nights in spring and fall.</b> These are the most requested dates. Friday or Sunday, or a summer date indoors, usually costs less.',
  '<b>Entertainment.</b> A DJ is the base; a mariachi, live band, choreographer for the waltz and surprise dance, or a photo booth each add to the total.'])}
<h2>Ways to save without losing the look</h2>${ul([
  'Ask family members to be <b>padrinos</b> for specific items, such as the cake, the last doll, the crown or the DJ. It is a long tradition and spreads the cost.',
  'Choose a hall package that includes tables, chairs, linens and setup, and remove those lines from your budget.',
  'Put the money where photos show it: the backdrop, the head table and the dress. Simpler centerpieces on guest tables save a lot.',
  'Serve a buffet or family-style dinner instead of plated service.'])}
<h2>Rather have someone plan it?</h2><p>Event Couture can find, compare and book your Houston hall, DJ, photographer, cake and decor for you, by phone and online. You approve every choice and pay vendors directly.</p>`,
      faqs: [[`How much does a quinceañera cost in Houston?`, `About ${money(t[0], HOU)} to ${money(t[2], HOU)} for ${q.guests} guests in ${YEAR}, with ${money(t[1], HOU)} a typical middle budget.`],
        ['How much is a quinceañera for 100 guests in Houston?', (() => { const x = tot(q, HOU, { guests: 100, expected: 100 }); return `About ${money(x[0], HOU)} to ${money(x[2], HOU)}, with ${money(x[1], HOU)} a typical middle budget in ${YEAR}.`; })()],
        ['Who pays for a quinceañera?', 'Usually the parents, with padrinos (godparents, relatives or close friends) often sponsoring specific items such as the cake, dress, crown, last doll or DJ.'],
        ['How far ahead should I book a quinceañera hall in Houston?', '9 to 12 months ahead for a Saturday in spring or fall. Confirm the church date first.']]
    }); }

  /* 2. Quinceañera checklist */
  { const q = occ('quince');
    add('quinceanera-planning-checklist', {
      title: `Quinceañera Planning Checklist: 12-Month Timeline (${YEAR}) | Event Couture`,
      h1: 'Quinceañera planning checklist: a 12-month timeline',
      desc: 'A month-by-month quinceañera checklist: when to book the church, hall, court, dress, DJ, photographer and choreographer, plus the traditions to plan for.',
      body: `<p class="lead">Most families start planning a quinceañera about a year ahead. Here is what to do and when, from setting the budget to the last dance.</p>
${cta('#/start/quince', 'Make my quinceañera checklist, free')}
<h2>12 months before</h2>${ul(['Set the budget and the guest list, and decide who the padrinos will be.', 'Choose the date. Confirm the Mass or blessing with your church first, since churches book early and some ask for classes or paperwork.', 'Book the hall. Compare what each package includes: tables, linens, dance floor, setup and end time.'])}
<h2>9 to 10 months before</h2>${ul(['Choose the court of honor (damas and chambelanes) and the chambelán de honor.', 'Book the photographer and videographer.', 'Book the DJ, and the mariachi or band if you want live music.'])}
<h2>6 to 8 months before</h2>${ul(['Shop for the dress; many need several months for ordering and fittings.', 'Book a choreographer for the waltz and the surprise dance, and set a rehearsal schedule.', 'Pick the theme and colors, and book the decorator and florist.'])}
<h2>4 to 5 months before</h2>${ul(['Order the cake and the dessert table.', 'Design the invitations.', 'Order the traditional items: the crown (tiara), the last doll, the high-heel shoes, the cushion, and the Bible and rosary for the Mass.', 'Book hair and makeup for the quinceañera and the damas.'])}
<h2>2 to 3 months before</h2>${ul(['Send invitations about 8 weeks before and open RSVPs.', 'Order outfits for the court so they match.', 'Plan the program with the DJ: entrance, toast, father-daughter dance, changing of the shoes, the last doll, waltz and surprise dance.'])}
<h2>The last month</h2>${ul(['Confirm the final guest count with the hall and caterer.', 'Finish the seating chart.', 'Hold the final dance rehearsal at the hall if possible.', 'Confirm every vendor’s arrival time and pay balances.', 'Share the day-of schedule with vendors, the court and the helpers.'])}
<h2>What a quinceañera costs</h2><p>For about ${q.guests} guests, ${(() => { const t = tot(q, NAT); return `about ${money(t[0], NAT)} to ${money(t[2], NAT)} at average US prices in ${YEAR}`; })()}. See <a href="../quinceanera-cost-houston/">quinceañera cost in Houston</a> or the <a href="../../plan/quinceanera/">full quinceañera budget guide</a>.</p>`,
      faqs: [['How far in advance should you plan a quinceañera?', 'About 12 months. Book the church and hall first, then the photographer, DJ and court, then the dress and choreographer.'],
        ['What traditions happen at a quinceañera?', 'Common traditions include a Mass or blessing, the entrance with the court of honor, the changing of the shoes, the crowning, the last doll, a father-daughter dance, the waltz and a surprise dance.'],
        ['How many damas and chambelanes are in a quinceañera court?', 'It varies; many courts have 7 pairs or 14 people plus the chambelán de honor, but smaller courts are common and completely fine.']]
    }); }

  /* 3. Arabic wedding */
  { const o = occ('arabic-wedding'), DRY = { alcohol: 'none' }, t = tot(o, NAT, DRY), th = tot(o, HOU, DRY), cu = D.CULTURES.arabic;
    add('arabic-wedding-traditions-budget', {
      title: `Arabic Wedding Traditions and Budget: Zaffe, Dabke, Katb el Kitab (${YEAR}) | Event Couture`,
      h1: 'Arabic wedding traditions and what to budget',
      desc: `The traditions of an Arabic wedding (katb el kitab, henna night, zaffe, dabke and the kosha) and what each costs. A ${o.guests}-guest Arabic wedding in the US costs about ${money(t[0], NAT)} to ${money(t[2], NAT)} in ${YEAR}.`,
      body: `<p class="lead">Arabic weddings are big, joyful and long. They often have ${o.guests} guests or more, run past midnight, and blend traditions from the Levant, the Gulf, Iraq, Egypt and North Africa. Here are the traditions most families plan for, and what a full Arabic wedding costs in the US in ${YEAR}.</p>
${cta('#/start/arabic-wedding', 'Plan my Arabic wedding, free')}
<h2>The traditions</h2>${ul([
  '<b>Katb el kitab:</b> the signing of the marriage contract, usually with a sheikh or imam and close family, at home, a mosque or a small venue. Often held weeks or days before the party.',
  '<b>Henna night (laylet el henna):</b> a celebration for the bride with family and friends, henna designs, music and traditional dress.',
  '<b>Zaffe:</b> the loud, joyful entrance of the couple with drummers, dancers and sometimes swords or torches. It sets the tone for the night.',
  '<b>Dabke:</b> the line dance everyone joins. A dabke troupe can lead it and get the crowd up.',
  '<b>The kosha:</b> the decorated stage or seating area where the couple sits and greets guests.',
  '<b>Cake cutting:</b> often a tall cake, sometimes cut with a sword, followed by the first dance.'])}
<h2>Music and food</h2><p>Families usually choose from: ${cu.music.map(m => esc(m[1])).join(', ')}. A typical menu: ${D.MENUS[cu.menu].map(esc).join('; ')}.</p>
<h2>Arabic wedding budget (Signature, ${o.guests} guests, average US prices)</h2><p class="small muted">Shown without an alcohol bar, as at many Arabic weddings; plan your own in the app to add one.</p>${lines(o, NAT, DRY)}
<h2>Arabic wedding cost by guest count</h2>${sizes(o, NAT, [150, 250, 350, 500], DRY)}
<p>In Houston, a ${o.guests}-guest Arabic wedding costs about ${money(th[0], HOU)} to ${money(th[2], HOU)}. See <a href="../../plan/houston-tx/arabic-wedding/">Arabic weddings in Houston</a>.</p>
<h2>Planning tips</h2>${ul([
  'Book the zaffe group and the DJ or singer together so the entrance, dabke and first dance flow without gaps.',
  'Choose a hall that allows outside halal catering if your caterer isn’t in-house, and get the fee in writing.',
  'Confirm the latest end time and overtime fees: Arabic weddings usually run late.',
  'Budget the katb el kitab and henna night as their own smaller events.'])}`,
      faqs: [['How much does an Arabic wedding cost in the US?', `About ${money(t[0], NAT)} to ${money(t[2], NAT)} for ${o.guests} guests in ${YEAR}, with ${money(t[1], NAT)} a typical middle budget.`],
        ['What is a zaffe?', 'The traditional wedding entrance: a procession of drummers, dancers and singers who lead the couple into the reception with music and celebration.'],
        ['What is katb el kitab?', 'The Islamic marriage contract ceremony, usually led by a sheikh or imam with close family, often held separately and before the wedding party.']]
    }); }

  /* 4. Indian wedding */
  { const o = occ('indian-wedding'), t = tot(o, NAT), th = tot(o, HOU);
    add('indian-wedding-cost-usa', {
      title: `Indian Wedding Cost in the US (${YEAR}): Sangeet, Mehndi, Baraat and More | Event Couture`,
      h1: `How much does an Indian wedding cost in the US? (${YEAR})`,
      desc: `An Indian wedding for ${o.guests} guests in the US costs about ${money(t[0], NAT)} to ${money(t[2], NAT)} in ${YEAR}. See each event, the line-by-line budget and ways to save.`,
      body: `<p class="lead">For about ${o.guests} guests, an Indian wedding in the US costs about <b>${money(t[0], NAT)}</b> done smartly, <b>${money(t[1], NAT)}</b> with the key pieces handled by pros, and <b>${money(t[2], NAT)}</b> or more for full-service luxury, in ${YEAR}. That is for the wedding day itself; most families also host several smaller events.</p>
${cta('#/start/indian-wedding', 'Plan my Indian wedding, free')}
<h2>The events to budget for</h2>${ul([
  '<b>Mehndi:</b> henna for the bride and guests, with music and a casual meal; often at home or a smaller hall.',
  '<b>Sangeet:</b> an evening of performances, music and dancing, often as big as a reception.',
  '<b>Haldi:</b> a morning turmeric ceremony with close family.',
  '<b>Baraat:</b> the groom’s procession with a dhol player and dancing, sometimes on a horse or in a car.',
  '<b>Ceremony:</b> under the mandap, with the pheras around a sacred fire.',
  '<b>Reception:</b> dinner, speeches and dancing.'])}
<h2>Indian wedding budget (Signature, ${o.guests} guests, average US prices)</h2>${lines(o, NAT)}
<h2>Cost by guest count</h2>${sizes(o, NAT, [150, 300, 450, 600])}
<p>In Houston, a ${o.guests}-guest Indian wedding costs about ${money(th[0], HOU)} to ${money(th[2], HOU)}. See <a href="../../plan/houston-tx/indian-wedding/">Indian weddings in Houston</a>.</p>
<h2>Planning tips</h2>${ul([
  'Ask every venue early whether a baraat with a horse and dhol, and an open flame for the pheras, are allowed, and what permits or insurance they need.',
  'Many hotels allow outside Indian caterers for a fee; get the fee and kitchen rules in writing.',
  'Use one hotel for the ceremony and reception to save on venue fees and guest travel, and a smaller space for the mehndi.',
  'Book the mandap decorator, photographer and videographer first: the best ones book a year or more ahead for peak season.'])}`,
      faqs: [['How much does an Indian wedding cost in the US?', `About ${money(t[0], NAT)} to ${money(t[2], NAT)} for ${o.guests} guests in ${YEAR} for the wedding day, with ${money(t[1], NAT)} a typical middle budget. Mehndi and sangeet are extra.`],
        ['How many guests are at an Indian wedding?', `Many Indian weddings in the US have 200 to 500 guests; ${o.guests} is a common size.`],
        ['Can you have a baraat at a hotel?', 'Often yes, but ask early: many hotels allow a baraat in the driveway or parking area with set times, and some require insurance for a horse.']]
    }); }


  /* 5. Event planner cost */
  add('how-much-does-an-event-planner-cost', {
    title: `How Much Does an Event Planner Cost? (${YEAR} Guide) | Event Couture`,
    h1: `How much does an event planner cost? (${YEAR})`,
    desc: 'What event and wedding planners charge, how flat fees, hourly rates and percentage pricing work, what is included, and how to get a quote built around your budget.',
    body: `<p class="lead">Event planners usually charge in one of three ways: a flat fee for a defined package, an hourly rate for advice and smaller jobs, or a percentage of the total event budget for full-service planning. What you pay depends on the size of the event, how much of the work you hand over, and your city.</p>
${cta('#/new/1', 'See what my event will cost, free')}
<h2>The three ways planners charge</h2>${ul([
  '<b>Flat fee:</b> one price for a set list of services, such as vendor booking or full planning. Easy to budget and compare.',
  '<b>Hourly:</b> common for consultations, a planning roadmap or vendor recommendations when you will do the booking yourself.',
  '<b>Percentage of the budget:</b> many full-service wedding planners charge a share of the total event budget, so the fee rises with the size of the event.'])}
<h2>What changes the price</h2>${ul([
  '<b>How much you hand over:</b> vendor booking only costs less than full planning with design, timeline, guest management and invitations.',
  '<b>Event size and type:</b> a 300-guest wedding with several events takes far more work than a 30-guest shower.',
  '<b>Time before the date:</b> planning a wedding in 3 months is more work than in 12.',
  '<b>On-site help:</b> a coordinator at the event on the day is a separate service from planning, and usually priced separately.'])}
<h2>What a planner can save you</h2><p>A good planner knows what vendors should cost, catches extra fees in contracts, and often gets better prices or added extras because they book vendors regularly. They also save you many hours of research, calls and follow-ups.</p>
<h2>What the event itself costs</h2><p>Planner fees are separate from what you pay vendors. For a sense of the full budget, see the <a href="../../plan/wedding/">wedding</a>, <a href="../../plan/quinceanera/">quinceañera</a>, <a href="../../plan/birthday-party/">birthday</a> and <a href="../../plan/baby-shower/">baby shower</a> cost guides, or build a budget for your city in a minute.</p>
${hire('event')}`,
    faqs: [['How much does an event planner cost?', 'It depends on the size of the event and how much you hand over. Planners charge a flat fee per package, an hourly rate, or a percentage of the total budget. Event Couture gives a free consultation and a custom quote built around your event and budget.'],
      ['Is an event planner worth the money?', 'Often, especially for weddings, quinceañeras and large events: planners know fair vendor prices, catch hidden fees and save many hours of research and calls.'],
      ['Are planner fees included in vendor prices?', 'No. You pay vendors directly; the planner fee is separate.']]
  });

  /* 6. Do I need a wedding planner */
  add('do-i-need-a-wedding-planner', {
    title: `Do I Need a Wedding Planner? How to Decide (${YEAR}) | Event Couture`,
    h1: 'Do I need a wedding planner? How to decide',
    desc: 'Seven signs a wedding planner is worth it, what you can do yourself, and the in-between options: vendor booking only, remote planning and day-of coordination.',
    body: `<p class="lead">You don’t need a wedding planner, but many couples are glad they had one. The question is how much time you have, how big and complicated the wedding is, and how much you enjoy calling vendors and comparing quotes.</p>
<h2>Signs a planner is worth it</h2>${ul(['You have more than about 100 guests, or several events (engagement, mehndi, henna night, rehearsal dinner).', 'You work full time and don’t have hours each week for vendor calls.', 'You are planning from another city, or a destination wedding.', 'You have a cultural or multicultural wedding with specialist vendors to find.', 'You want a set budget kept to, with fair prices and no surprise fees.', 'Family members have strong, different opinions and you want a neutral organizer.', 'Your date is less than 6 months away.'])}
<h2>When you might not need one</h2>${ul(['A small wedding at one venue with in-house catering and a venue coordinator.', 'You enjoy planning and have the time.', 'You already have trusted vendors from friends and family.'])}
<h2>The in-between options</h2>${ul(['<b>Vendor booking only:</b> a planner finds, compares and books your vendors; you handle the rest.', '<b>Remote planning:</b> full planning by phone and online, often at a lower cost than an in-person planner.', '<b>Day-of coordination:</b> someone runs the wedding day itself. See <a href="../wedding-planner-vs-day-of-coordinator/">planner vs. day-of coordinator</a>.'])}
<h2>Plan it yourself, with help</h2><p>Event Couture builds your wedding plan for free: the look, a budget for your city and guest count, top-rated venues and vendors, a 12-month checklist and invitations. Use it on your own, or ask us to take over the booking.</p>${cta('#/start/wedding', 'Start my wedding plan, free')}
${hire('wedding')}`,
    faqs: [['Do I really need a wedding planner?', 'Not always. A planner is most worth it for larger weddings, several events, cultural weddings, planning from another city, or when you have little time. Small one-venue weddings often go fine without one.'],
      ['What is the difference between a wedding planner and a coordinator?', 'A planner helps for months before the wedding: budget, vendors, design and timeline. A day-of coordinator runs the wedding day itself, usually starting a few weeks before.'],
      ['Can a wedding planner work remotely?', 'Yes. Much of planning is research, calls, quotes and contracts, which can all be done by phone and online.']]
  });

  /* 7. Planner vs day-of coordinator */
  add('wedding-planner-vs-day-of-coordinator', {
    title: `Wedding Planner vs. Day-of Coordinator: What’s the Difference? | Event Couture`,
    h1: 'Wedding planner vs. day-of coordinator: what’s the difference?',
    desc: 'What a wedding planner does, what a day-of coordinator does, how they differ in timing and cost, and which one you need.',
    body: `<p class="lead">A wedding planner helps for months before the wedding; a day-of coordinator makes sure the wedding day itself runs on time. Many couples use one, some use both.</p>
<style>.guide table.vs{width:100%;border-collapse:collapse}.guide table.vs th,.guide table.vs td{text-align:left;vertical-align:top;padding:10px 8px;border-bottom:1px solid var(--line,#eadfcc);overflow-wrap:normal;word-break:normal;hyphens:none}.guide table.vs td:first-child{width:28%}.guide table.vs b{overflow-wrap:normal;word-break:normal}</style><div class="panel"><table class="vs"><thead><tr><th></th><th>Wedding planner</th><th>Day-of coordinator</th></tr></thead><tbody>
<tr><td><b>When</b></td><td>From early planning to the wedding</td><td>Usually the last 4 to 8 weeks and the day</td></tr>
<tr><td><b>Budget and vendors</b></td><td>Builds the budget, finds, compares and books vendors</td><td>Works with vendors you already booked</td></tr>
<tr><td><b>Design</b></td><td>Helps choose the look, colors and decor</td><td>Sets up what you planned</td></tr>
<tr><td><b>Timeline</b></td><td>Builds the full planning timeline</td><td>Builds and runs the wedding-day schedule</td></tr>
<tr><td><b>On the day</b></td><td>Depends on the package</td><td>On site, managing vendors and timing</td></tr></tbody></table></div>
<h2>Which one do you need?</h2>${ul(['<b>Choose a planner</b> if you need help finding vendors, staying on budget or designing the event.', '<b>Choose a day-of coordinator</b> if everything is booked and you just want someone to run the day.', '<b>Choose both</b> for large weddings, several events or cultural weddings with many moving parts.'])}
<p>Event Couture’s planning service is remote: we find, negotiate and book your vendors and build the timeline your vendors follow, by phone and online. Many venues include a coordinator on the day, and we can help you find one if yours doesn’t.</p>
${hire('wedding')}`,
    faqs: [['Is a day-of coordinator the same as a wedding planner?', 'No. A planner helps for months before the wedding with budget, vendors and design; a day-of coordinator runs the wedding day itself.'],
      ['Does my venue coordinator count as a day-of coordinator?', 'Partly. Venue coordinators look after the venue, the food and the room, but usually not your outside vendors, family photos or the ceremony order. Ask what they cover.']]
  });

  /* 8. Wedding planning checklist */
  { const w = occ('wedding'), d = new Date(); d.setFullYear(d.getFullYear() + 1); const ev = Object.assign({}, evFor(w, NAT), { date: d.toISOString().slice(0, 10) }); E.useCountry(NAT);
    const steps = E.checklist(ev, new Date()); const t = tot(w, NAT);
    add('wedding-planning-checklist', {
      title: `Wedding Planning Checklist: 12-Month Timeline (${YEAR}) | Event Couture`,
      h1: 'Wedding planning checklist: a 12-month timeline',
      desc: 'A month-by-month wedding planning checklist: what to book first, when to send invitations, and the final-week to-dos, plus what a wedding costs.',
      body: `<p class="lead">About 12 months is a comfortable time to plan a wedding. Book the venue first, then the vendors who sell out (photographer, caterer, music), then the details. Here is the order, month by month.</p>${cta('#/start/wedding', 'Make my checklist with my date, free')}
<h2>12 to 10 months before</h2>${ul(['Set the budget and a first guest list; the guest count drives almost every cost.', 'Choose the date and book the venue.', 'Book the photographer, caterer (if not in-house) and DJ or band.', 'Start dress shopping: many gowns take 4 to 6 months to arrive.'])}
<h2>9 to 6 months before</h2>${ul(['Book the florist, officiant, videographer, and hair and makeup.', 'Send save-the-dates, especially for out-of-town guests.', 'Reserve hotel room blocks.', 'Build the registry.'])}
<h2>5 to 3 months before</h2>${ul(['Order the cake and rentals; confirm decor and lighting.', 'Plan the ceremony and the reception order with your vendors.', 'Order invitations; send them 6 to 8 weeks before.', 'Book transportation.'])}
<h2>The last 2 months</h2>${ul(['Track RSVPs and finish the seating chart.', 'Final dress fittings; break in the shoes.', 'Give vendors the final guest count, usually 2 to 3 weeks before.', 'Share the day-of schedule with vendors and the wedding party; pay balances and prepare tips.'])}
<h2>Your checklist, counted back from your date</h2><p>Event Couture turns this into a checklist with real due dates from your wedding date:</p><ol class="plain">${steps.slice(0, 12).map(c => `<li>${esc(c.text)}</li>`).join('')}</ol>
<h2>What a wedding costs</h2><p>For about ${w.guests} guests, ${money(t[0], NAT)} to ${money(t[2], NAT)} at average US prices in ${YEAR}. See the <a href="../../plan/wedding/">full wedding budget</a> or <a href="../../plan/">your city</a>.</p>
${hire('wedding')}`,
      faqs: [['What should I book first for a wedding?', 'The venue, since it sets the date and guest count. Then the photographer, caterer and music, which sell out early for popular dates.'],
        ['When should wedding invitations go out?', '6 to 8 weeks before the wedding, or 10 to 12 weeks for a destination wedding. Save-the-dates go out 6 to 8 months before.'],
        ['Can I plan a wedding in 6 months?', 'Yes. Book the venue, photographer, caterer and music in the first month, and choose a dress that ships quickly.']]
    }); }

  /* 9. Holiday party planning */
  { const h = occ('holiday'), t = tot(h, NAT), tc = tot(occ('christmas'), NAT);
    add('holiday-party-planning', {
      title: `Holiday Party Planning Guide: Checklist, Ideas and Budget (${YEAR}) | Event Couture`,
      h1: 'Holiday party planning guide: checklist, ideas and budget',
      desc: `How to plan a holiday or Christmas party: a timeline, venue and theme ideas, food and drink amounts, and what it costs (about ${money(t[0], NAT)} to ${money(t[2], NAT)} for ${h.guests} guests).`,
      body: `<p class="lead">December weekends fill up fast, so the earlier you lock in a date and venue, the better. For about ${h.guests} guests, a holiday party costs about <b>${money(t[0], NAT)}</b> done simply, <b>${money(t[1], NAT)}</b> with the key pieces handled by pros, and <b>${money(t[2], NAT)}</b> or more for full-service luxury, at average US prices in ${YEAR}. A Christmas party for ${occ('christmas').guests} guests runs about ${money(tc[0], NAT)} to ${money(tc[2], NAT)}.</p>
${cta('#/start/holiday', 'Plan my holiday party, free')}
<h2>Holiday party timeline</h2>${ul(['<b>6 to 8 weeks before:</b> set the budget and guest list, pick the date, book the venue or restaurant private room.', '<b>4 to 6 weeks:</b> book catering, a DJ or band, a photographer or photo booth; send invitations.', '<b>2 to 3 weeks:</b> order decor and florals; plan games, gifts or a toast.', '<b>1 week:</b> confirm the final count with the venue and caterer; share the schedule.'])}
<h2>Theme ideas</h2>${ul(['<b>Winter white and gold:</b> ivory linens, gold candles and white florals.', '<b>Blue and silver:</b> velvet blue ribbons, silver ornaments and a snowy tablescape.', '<b>Classic red and green:</b> plaid, pine garland and a hot cocoa bar.', '<b>New Year’s glam:</b> black and gold, sparkle and a midnight toast.'])}
<h2>Where the money goes (Signature, ${h.guests} guests)</h2>${lines(h, NAT)}
<h2>Save on a holiday party</h2>${ul(['Host on a Thursday or Sunday, or in early December or January, when venues have more openings.', 'A restaurant private room includes food, tables and service.', 'Spend on lighting, candles and one statement piece instead of decor everywhere.'])}
<p>Planning a work party? See <a href="../corporate-holiday-party-houston/">company holiday parties in Houston</a>.</p>
${hire('holiday party')}`,
      faqs: [['How far ahead should I plan a holiday party?', '6 to 8 weeks for most parties; 3 to 4 months for a large company party on a December Friday or Saturday.'],
        [`How much does a holiday party cost?`, `About ${money(t[0], NAT)} to ${money(t[2], NAT)} for ${h.guests} guests at average US prices in ${YEAR}.`],
        ['Can I still plan a holiday party in December?', 'Yes. Look at weeknights, Sundays, restaurant private rooms and early January dates, which are easier to book at short notice.']]
    }); }

  /* 10. Company holiday party Houston */
  { const c = occ('corporate'), h = occ('holiday'), t = tot(h, HOU, { guests: 80, expected: 80 }), tc = tot(c, HOU);
    add('corporate-holiday-party-houston', {
      title: `Company Holiday Party in Houston: Venues, Costs and Planning (${YEAR}) | Event Couture`,
      h1: `Company holiday party in Houston: venues, costs and planning (${YEAR})`,
      desc: `Plan your company holiday party in Houston: venue areas, timing, and costs (about ${money(t[0], HOU)} to ${money(t[2], HOU)} for 80 guests). We can plan and book it for you.`,
      body: `<p class="lead">A company holiday party for about 80 guests in Houston costs about <b>${money(t[0], HOU)}</b> done simply, <b>${money(t[1], HOU)}</b> with the key pieces handled by pros, and <b>${money(t[2], HOU)}</b> or more for full-service luxury, in ${YEAR}, including Texas sales tax and tips.</p>
${cta('#/start/holiday/' + encodeURIComponent(HOU), 'Get my Houston party budget, free')}
<h2>Cost by headcount</h2>${sizes(h, HOU, [30, 50, 80, 120, 200])}
<h2>Where to host it</h2>${ul(['<b>Galleria / Uptown:</b> hotel ballrooms and upscale restaurant private rooms, easy parking.', '<b>Downtown:</b> rooftops, historic venues and hotels close to many offices.', '<b>The Heights and Montrose:</b> restaurants, lofts and bars with private rooms for smaller teams.', '<b>Energy Corridor, Sugar Land and The Woodlands:</b> hotels and conference venues close to suburban offices.'])}
<h2>Planning tips for work parties</h2>${ul(['Thursday nights and the first or second week of December are easier to book than mid-December Fridays.', 'Ask the venue for a food-and-drink minimum instead of a room fee; it is often the better deal.', 'Offer non-alcoholic drinks, plan rides home, and set an end time.', 'Add a photo booth, a short awards moment or a raffle so the party has a focal point.', 'Too late for December? A January "new year" party is easier to book and often cheaper.'])}
<p>For other company events, see the <a href="../../corporate-event-planner/">corporate event planner</a> guide.</p>
${hire('company holiday party')}`,
      faqs: [['How much does a company holiday party cost in Houston?', `About ${money(t[0], HOU)} to ${money(t[2], HOU)} for 80 guests in ${YEAR}, depending on the venue, food, drinks and entertainment.`],
        ['Can someone plan our office holiday party for us?', 'Yes. Event Couture can find and book the venue, catering, entertainment and decor for your company party in Houston, by phone and online.'],
        ['When should we book a December company party?', '2 to 4 months ahead for a Friday or Saturday in December. Weeknights and January dates are easier at short notice.']]
    }); }

  /* 11-12. Shower planners */
  for (const [slug, key, nm, ideas] of [
    ['baby-shower-planner', 'baby-shower', 'baby shower', ['Sage garden brunch', 'Oh baby balloon arch in soft neutrals', 'Teddy bear picnic', 'Twinkle twinkle little star', 'Boho rainbow']],
    ['bridal-shower-planner', 'bridal-shower', 'bridal shower', ['Garden tea party', 'Brunch with a mocktail bar', 'Something blue', 'Parisian café', 'Mediterranean long table']]]) {
    const o = occ(key), t = tot(o, NAT), th = tot(o, HOU);
    add(slug, {
      title: `${nm.replace(/\b\w/g, x => x.toUpperCase())} Planner: Ideas, Costs and Planning Help (${YEAR}) | Event Couture`,
      h1: `${nm[0].toUpperCase() + nm.slice(1)} planner: ideas, costs and planning help`,
      desc: `Plan a ${nm} without the stress: theme ideas, a timeline, what it costs (about ${money(t[0], NAT)} to ${money(t[2], NAT)} for ${o.guests} guests), or let us plan it for you.`,
      body: `<p class="lead">For about ${o.guests} guests, a ${nm} costs about <b>${money(t[0], NAT)}</b> done simply, <b>${money(t[1], NAT)}</b> with the key pieces handled by pros, and <b>${money(t[2], NAT)}</b> or more for full-service luxury, at average US prices in ${YEAR}. In Houston it runs about ${money(th[0], HOU)} to ${money(th[2], HOU)}.</p>
${cta('#/start/' + key, `Plan my ${nm}, free`)}
<h2>Theme ideas</h2>${ul(ideas.map(esc))}
<h2>Timeline</h2>${ul(['<b>8 weeks before:</b> set the budget and guest list, choose the date and venue (restaurant private room, tea room or home).', '<b>6 weeks:</b> send invitations; book the cake, balloons and a photographer if you want one.', '<b>3 to 4 weeks:</b> plan the menu, games and favors; order decor.', '<b>1 week:</b> confirm the headcount; prepare a simple schedule for the day.'])}
<h2>Where the money goes (Signature, ${o.guests} guests)</h2>${lines(o, NAT)}
<h2>Where to host it</h2><p>Restaurant private rooms and tea rooms are the easiest: food, tables and cleanup are included. At home costs the least; add a balloon installation, a dessert table and rented chairs and linens.</p>
${hire(nm)}`,
      faqs: [[`How much does a ${nm} cost?`, `About ${money(t[0], NAT)} to ${money(t[2], NAT)} for ${o.guests} guests at average US prices in ${YEAR}.`],
        [`Can I hire someone to plan a ${nm}?`, `Yes. Event Couture can plan your ${nm} for you: venue, food, cake, balloons, decor and invitations, by phone and online.`],
        [`How far ahead should I plan a ${nm}?`, 'About 6 to 8 weeks, and send invitations 4 to 6 weeks before.']]
    });
  }

  /* the hub */
  const hub = `<p class="lead">Guides to plan and budget your event, with real ${YEAR} prices from the Event Couture planning engine.</p><div class="stack">${list.map(([s, h, d]) => `<a class="panel stack" style="text-decoration:none" href="${s}/"><b>${esc(h)}</b><span class="small muted">${esc(d)}</span></a>`).join('')}</div>`;
  write('articles/index.html', page({ rel: 1, title: 'Event Planning Articles and Guides | Event Couture', desc: 'Event planning articles: quinceañera costs and checklists, Arabic and Indian wedding traditions and budgets, with real prices.', h1: 'Event planning articles', body: hub, canonical: `${BASE}articles/`, crumb: 'Articles' }));
  urls.splice(1, 0, `${BASE}articles/`);
  return list.length;
};
