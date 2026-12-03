// Careers page (/careers/): open roles at Event Couture, under the company name only (no personal names).
// Called from tools/seo.cjs. Includes JobPosting data so the role can appear in Google's job listings.
'use strict';
module.exports = function careers({ page, write, urls, esc, BASE }) {
  const EMAIL = 'hello@eventcouture.app';
  const posted = '2026-11-14', until = '2027-02-14';
  const li = a => `<ul class="plain">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
  /* The manager and coordinator roles posted on Indeed on Nov 16, in her words, plus the Event Planning Coordinator (Dec 2026,
     replacing the director role) and the Social Media Specialist. All commission-based; no pay rates on the website. */
  const others = [
    { id: 'manager', title: 'Business Development & Marketing Manager', subj: 'Business Development & Marketing Manager – [Your Name]', posted: '2026-11-16',
      meta: 'Independent contractor · Commission-based · Remote / Houston, TX',
      intro: 'We are seeking a motivated, experienced Business Development & Marketing Manager to help expand our business, generate paying clients, build vendor partnerships, and establish Event Couture as a widely recognized event planning brand.',
      sections: [
        ['Business development & sales', ['Identify, attract, and secure new paying clients for event planning services.', 'Develop and execute strategies to increase bookings and revenue.', 'Generate qualified leads and convert prospects into customers.', 'Build referral relationships with businesses, event organizers, and community groups.', 'Identify opportunities for business expansion and new revenue streams.', 'Negotiate partnerships and close business opportunities.']],
        ['Marketing & brand growth', ['Develop marketing strategies to increase brand awareness and visibility.', 'Create campaigns designed to generate viral growth and widespread brand recognition.', 'Manage social media marketing across Instagram, Facebook, TikTok, and other platforms.', 'Develop engaging content, promotional campaigns, and advertising strategies.', 'Identify influencer, media, and promotional opportunities.', 'Drive website traffic, inquiries, and customer conversions.', 'Help establish Event Couture as a trusted and recognizable brand.']],
        ['Vendor partnerships', ['Recruit venues, photographers, DJs, caterers, decorators, entertainers, and other event professionals.', 'Establish relationships with local and international vendors.', 'Negotiate vendor referral and booking arrangements.', 'Maintain relationships with vendors and business partners.', 'Generate additional revenue through vendor bookings and partnerships.']],
        ['Client & event coordination', ['Respond to client inquiries and assist with proposals.', 'Help coordinate vendor bookings and event planning services.', 'Support client relationships from initial inquiry through booking.', 'Assist with event coordination when needed.']]],
      ideal: ['Experience in business development, sales, marketing, or client acquisition.', 'Strong communication, networking, and negotiation skills.', 'Knowledge of social media marketing and digital promotion.', 'Ability to independently generate leads and close sales.', 'Creative, entrepreneurial, and results-oriented mindset.', 'Experience in event planning, hospitality, or related industries is a plus.', 'Ability to work independently with minimal supervision.'],
      apply: 'Please email your resume and a brief description of your experience in business development, sales, marketing, or client acquisition. We are especially interested in candidates who can explain how they would attract paying clients and help Event Couture achieve significant brand growth.' },
    { id: 'coordinator', title: 'Business Development & Marketing Coordinator', subj: 'Business Development & Marketing Coordinator – [Your Name]', posted: '2026-11-16',
      meta: 'Independent contractor · Commission-based · Remote / Houston, TX · Entry-level welcome',
      intro: 'We are looking for an enthusiastic, creative, and motivated Business Development & Marketing Coordinator to help promote our company, attract paying clients, build vendor partnerships, and grow Event Couture into a widely recognized event planning brand.',
      sections: [
        ['Business development & client acquisition', ['Identify and connect with potential clients seeking event planning services.', 'Generate leads and convert inquiries into paying customers.', 'Promote Event Couture through networking, referrals, social media, and direct outreach.', 'Build relationships with businesses, event organizers, and potential referral partners.', 'Identify new opportunities to increase bookings and revenue.']],
        ['Marketing & brand growth', ['Develop creative marketing strategies to increase brand awareness and visibility.', 'Help establish Event Couture as a popular and widely recognized event planning brand.', 'Create and share engaging content across Instagram, Facebook, TikTok, and other platforms.', 'Identify viral marketing opportunities, influencers, and promotional partnerships.', 'Develop campaigns to increase website traffic, customer inquiries, and bookings.', 'Help expand our audience locally, nationally, and internationally.']],
        ['Vendor partnerships', ['Identify and recruit event vendors, including venues, photographers, DJs, caterers, decorators, entertainers, and beauty professionals.', 'Introduce vendors to Event Couture and explain partnership opportunities.', 'Develop relationships with vendors and negotiate referral opportunities.', 'Help generate revenue through vendor bookings and partnerships.']],
        ['Client & event support', ['Respond to prospective client inquiries.', 'Assist with proposals, vendor recommendations, and booking coordination.', 'Follow up with leads and help convert them into confirmed bookings.', 'Maintain professional relationships with clients and vendors.']]],
      ideal: ['Experience or strong interest in business development, sales, marketing, or client acquisition.', 'Excellent communication, networking, and interpersonal skills.', 'Familiarity with social media marketing and digital promotion.', 'Comfortable contacting potential clients and businesses.', 'Creative, self-motivated, organized, and results-driven.', 'Ability to work independently and take initiative.', 'Experience in event planning, hospitality, or related industries is a plus but not required.', 'Entry-level candidates with strong sales and marketing abilities are encouraged to apply.'],
      apply: 'Please email your resume along with a brief introduction describing your experience in sales, marketing, business development, or event planning. We would also like to hear how you would help Event Couture attract paying clients, increase brand visibility, and achieve significant business growth.' },
    { id: 'event-coordinator', title: 'Event Planning Coordinator', subj: 'Event Planning Coordinator – [Your Name]', posted: '2026-12-03',
      meta: 'Independent contractor · Commission-based · Remote, with optional on-site events',
      intro: 'We are looking for an organized, client-focused Event Planning Coordinator to help our clients plan weddings, celebrations and corporate events, from the first inquiry to a beautifully run event day.',
      sections: [
        ['Client planning', ['Review new planning requests and help clients understand what is realistic for their budget.', 'Research vendors and gather availability and quotes for each event.', 'Present vendor options and help clients make confident choices.', 'Follow up with clients and help turn inquiries into confirmed bookings.']],
        ['Vendor coordination', ['Coordinate venues, decorators, DJs, caterers, photographers and other vendors.', 'Confirm bookings, details and payment schedules with each vendor.', 'Build timelines that every vendor follows on the event day.', 'Maintain strong, professional vendor relationships.']],
        ['Event-day coordination (optional)', ['Provide on-site coordination where available, including setup supervision, vendor management and scheduling.', 'Help expand Event Couture’s in-person planning services in your city.']]],
      ideal: ['Experience or strong interest in event planning, hospitality or customer service.', 'Highly organized, detail-oriented and calm under pressure.', 'Excellent communication with clients and vendors.', 'Comfortable working independently and managing several events at once.', 'On-site event experience is a plus.'],
      apply: 'Please email your resume and a short note about any events you have planned or helped with, and the city where you would like to work.' },
    { id: 'social-media', title: 'Social Media Specialist', subj: 'Social Media Specialist – [Your Name]', posted: '2026-12-03',
      meta: 'Independent contractor · Commission-based · Remote',
      intro: 'We are looking for a creative Social Media Specialist to grow Event Couture’s audience and turn followers into planning clients and website users. This is a commission-based role: you earn a percentage of the revenue from the clients and sales your content brings in, tracked through your own link or code.',
      sections: [
        ['Content creation', ['Create reels, TikToks, stories and posts that showcase our events, vendors and planning tools.', 'Edit event photos and videos into engaging, on-brand content.', 'Plan and keep a regular posting schedule across Instagram, TikTok, Facebook and LinkedIn.', 'Share professional updates on LinkedIn to reach companies planning corporate events, holiday parties and conferences.', 'Follow trends and turn them into content that fits a luxury event brand.']],
        ['Growth and engagement', ['Grow followers, reach and engagement across our accounts.', 'Reply to comments and messages and pass planning inquiries to our team.', 'Find influencer, creator and vendor collaborations.', 'Drive visitors to eventcouture.app and to our planning request form.']],
        ['Results', ['Share your own tracked link or code in your content so the clients you bring in are credited to you.', 'Report monthly on reach, engagement, website visits and bookings from your content.']]],
      ideal: ['Experience creating content for a brand, business or your own audience.', 'Strong eye for style, editing and storytelling.', 'Comfortable with Instagram, TikTok, Facebook, LinkedIn, CapCut, Canva or similar tools.', 'Self-motivated, consistent and results-driven.', 'Experience in events, beauty, fashion or hospitality is a plus.'],
      apply: 'Please email links to your social media accounts or examples of content you have created, and a short note on how you would grow Event Couture’s audience and bookings.' }];
  const roleHtml = j => `<section class="job" id="${j.id}"><div class="panel stack"><h2 style="margin:0">${esc(j.title)}</h2><p class="small muted" style="margin:0">${esc(j.meta)}</p><p>${esc(j.intro)}</p><div class="cta"><a class="btn gold" href="mailto:${EMAIL}?subject=${encodeURIComponent(j.subj)}">Apply by email</a></div></div>
<h3>What you’ll do</h3>${j.sections.map(([h, a]) => `<h4>${esc(h)}</h4>${li(a.map(esc))}`).join('')}
<h3>Who we’re looking for</h3>${li(j.ideal.map(esc))}
<h3>How to apply</h3><p>${esc(j.apply)} Send it to <a href="mailto:${EMAIL}?subject=${encodeURIComponent(j.subj)}"><b>${EMAIL}</b></a> with the subject line <b>“${esc(j.subj)}”</b>.</p></section>`;

  const order = ['manager', 'event-coordinator', 'coordinator', 'social-media'], jobs = order.map(id => others.find(j => j.id === id));
  const tag = { manager: 'Experienced · Remote / Houston', 'event-coordinator': 'Remote, optional on-site', coordinator: 'Entry-level welcome · Remote / Houston', 'social-media': 'Commission-based · Remote' };
  const roles = jobs.map(j => ({ id: j.id, title: j.title, meta: tag[j.id] }));
  const body = `<p class="lead">Event Couture is a global AI-powered event planning platform that helps people plan weddings, birthdays, corporate events, private parties and celebrations. We offer AI planning tools, personalized event planning services, vendor connections and optional on-site coordination.</p>
<h2>Open roles</h2><div class="job-list">${roles.map(r => `<a class="panel job-link" href="#${r.id}"><b>${esc(r.title)}</b><span class="small muted">${esc(r.meta)}</span></a>`).join('')}</div>
<style>.job-list{display:grid;gap:10px;margin-bottom:28px}.job-link{display:flex;flex-direction:column;gap:2px;text-decoration:none;color:inherit}.job-link:hover{border-color:#c9a35b}.job{margin-top:36px;scroll-margin-top:80px}.job h4{margin:14px 0 4px}</style>
${jobs.map(roleHtml).join('')}`;

  const desc = `Careers at Event Couture: ${jobs.map(j => j.title).join(', ')}. Remote, commission-based independent contractor roles in event planning, business development and social media.`;
  const canonical = `${BASE}careers/`;
  const org = { '@type': 'Organization', name: 'Event Couture', sameAs: BASE, logo: `${BASE}img/brand/ec-mark-256.png` };
  const job = (title, html, from, id, local) => Object.assign({ '@context': 'https://schema.org', '@type': 'JobPosting', title, description: html, datePosted: from, validThrough: until + 'T23:59:59',
    employmentType: 'CONTRACTOR', jobLocationType: 'TELECOMMUTE', applicantLocationRequirements: { '@type': 'Country', name: 'USA' }, hiringOrganization: org, directApply: false, url: canonical + '#' + id },
    local ? { jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: 'Houston', addressRegion: 'TX', postalCode: '77057', addressCountry: 'US' } } } : {});
  const ld = jobs.map(j => job(j.title, roleHtml(j), j.posted, j.id, j.id === 'manager' || j.id === 'coordinator'));
  const html = page({ rel: 1, title: 'Careers: Event Planning, Marketing & Social Media Roles | Event Couture', desc, h1: 'Careers at Event Couture', body, canonical, ld, crumb: 'Careers' })
    .replace(/<p class="small muted">All prices are [^<]*<\/p>/, '');
  write('careers/index.html', html);
  urls.push(canonical);
  return 1;
};
