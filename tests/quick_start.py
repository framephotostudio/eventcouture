# The quick start (Nov 11, 2026): planning opens on one basics screen (occasion, city, guests), describing it is
# optional, "Not sure yet" is the default place, and the city fills in from the approximate location.
import json
from playwright.sync_api import sync_playwright
from playwright.sync_api import Page
# Dec 18, 2026: "Where is it?" moved into the optional More details; open it before tapping or reading a place
_c0 = Page.click
def _c1(self, sel, *a, **k):
    try: self.evaluate("document.querySelectorAll('details.more').forEach(d => d.open = true)")
    except Exception: pass
    return _c0(self, sel, *a, **k)
Page.click = _c1
U = 'http://localhost:8765/'; API = 'http://fake.api'; F = []
def check(n, ok, msg): print(('OK   ' if ok else 'FAIL ') + n + ' ' + msg); ok or F.append(n + ' ' + msg)
def fake(body):
    def f(route):
        route.fulfill(status=200, content_type='application/json', body=body if route.request.url.endswith('/api/where') else '{}', headers={'access-control-allow-origin': '*'})
    return f
with sync_playwright() as p:
    b = p.chromium.launch()
    for n, vp in [('phone', {'width': 390, 'height': 844}), ('desktop', {'width': 1280, 'height': 900})]:
        pg = b.new_page(viewport=vp); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(U + '#/new'); pg.wait_for_selector('#occ')
        check(n, '/new/2/' in pg.url and not pg.query_selector('#text'), 'Plan my event opens on the basics, no describe box')
        check(n, pg.get_attribute('#setting [data-v=indoor]', 'aria-pressed') == 'true', 'a place is pre-picked (event venue) so it can go straight on')
        check(n, len(pg.query_selector_all('#occ [data-occ2]')) == 9 and all(x.is_visible() for x in pg.query_selector_all('#occ [data-occ2]')), 'all 9 occasions are in view')
        pg.click('[data-occ2=kids-birthday]'); check(n, pg.get_attribute('#setting [data-v=home]', 'aria-pressed') == 'true', 'a kids\u2019 party pre-picks at home')
        pg.click('[data-occ2=baby-shower]'); check(n, pg.input_value('#type') == 'baby-shower' and pg.get_attribute('[data-occ2=baby-shower]', 'aria-pressed') == 'true' and pg.get_attribute('#setting [data-v=indoor]', 'aria-pressed') == 'true', 'one tap picks the occasion (and the usual place)')
        pg.click('#setting [data-v=outdoor]'); pg.click('[data-occ2=wedding]'); check(n, pg.get_attribute('#setting [data-v=outdoor]', 'aria-pressed') == 'true', 'a place she picked herself stays when she changes the occasion')
        pg.click('[data-occ2=baby-shower]')
        pg.click('#next'); pg.wait_for_timeout(300); check(n, '/new/2/' in pg.url, 'no city: stays and asks for it')
        pg.fill('#citySearch', 'Houston, TX'); pg.wait_for_timeout(200); pg.click('#next'); pg.wait_for_selector('.plan-head', timeout=30000)
        check(n, '/concepts' not in pg.url and pg.evaluate("(()=>{const id=location.hash.split('/')[2];return !!JSON.parse(localStorage['ec.events'])[id].concept})()"), 'occasion + city goes straight to the plan with a look picked, no looks screen')
        ev = pg.evaluate("(()=>{const id=location.hash.split('/')[2];return JSON.parse(localStorage['ec.events'])[id]})()")
        check(n, not ev.get('settingOpen'), 'the plan has a place, so packages can build right away (setting=' + str(ev.get('setting')) + ')')
        pg.goto(U + '#/start/birthday/Dallas, TX'); pg.wait_for_selector('#occ')
        check(n, pg.get_attribute('[data-occ2=birthday]', 'aria-pressed') == 'true' and pg.input_value('#city') == 'Dallas, TX', 'home Birthday button lands on the basics with birthday and the city set')
        pg.click('#vision'); pg.wait_for_selector('#text'); check(n, '/new/1/' in pg.url and 'optional' in pg.inner_text('main h2'), 'the vision screen is optional')
        pg.click('#next'); pg.wait_for_selector('#occ'); check(n, '/new/2/' in pg.url, 'Done with nothing typed goes back, nothing required')
        pg.goto(U + '#/inspiration/all'); pg.wait_for_selector('#igrid'); pg.click('#igrid [data-inspo] >> nth=0'); pg.click('.sheet #useInspo')
        pg.wait_for_timeout(800); check(n, '/new/' in pg.url and pg.query_selector('.inspo-chosen') is not None, 'a chosen photo shows on the screen it lands on')
        check(n, not errs, 'no page errors ' + str(errs[:2]))
        pg.close()
    # city from the approximate location
    for where, want in [({'city': 'Katy', 'region': 'TX', 'country': 'US'}, 'Houston, TX'), ({'city': 'London', 'region': 'ENG', 'country': 'GB'}, 'London, UK'), ({'city': 'Moses Lake', 'region': 'WA', 'country': 'US', 'lat': 47.13, 'lon': -119.28}, 'Seattle, WA'), ({'city': 'Midland', 'region': 'TX', 'country': 'US', 'lat': 31.99, 'lon': -102.08}, ''), ({'city': 'Brenham', 'region': 'TX', 'country': 'US', 'lat': 30.17, 'lon': -96.4}, 'The Woodlands, TX'), ({'city': 'Smallville', 'region': 'KS', 'country': 'US'}, '')]:
        pg = b.new_page(viewport={'width': 390, 'height': 844})
        def cfg(route):
            r = route.fetch(); route.fulfill(response=r, body=r.text().replace("apiUrl: ''", "apiUrl: '" + API + "'"))
        pg.route('**/js/config.js*', cfg); pg.route(API + '/**', fake(json.dumps(where)))
        pg.goto(U + '#/new'); pg.wait_for_selector('#city', state='attached'); pg.wait_for_timeout(1200)
        check('where', pg.input_value('#city') == want, where['city'] + ' -> ' + repr(pg.input_value('#city')))
        # a home page occasion goes straight to the looks when the city is known, and waits on the basics when it isn't
        pg.goto(U + '#/'); pg.wait_for_selector('.hero'); pg.click('.hero a[data-hchip=birthday]')
        if want:
            pg.wait_for_selector('.plan-head', timeout=30000); check('home', '/concepts' not in pg.url and '/e/' in pg.url, where['city'] + ': Birthday on the home page goes straight to the plan')
        else:
            pg.wait_for_timeout(1500); check('home', '/new/2/' in pg.url and pg.get_attribute('[data-occ2=birthday]', 'aria-pressed') == 'true', 'no city found: the basics screen waits with Birthday picked')
        pg.close()
    # city search box
    pg = b.new_page(viewport={'width': 390, 'height': 844}); pg.goto(U + '#/new/2'); pg.wait_for_selector('#citySearch')
    pg.fill('#citySearch', 'Toronto, ON'); pg.wait_for_timeout(300)
    check('search', pg.input_value('#country') == 'CA' and pg.input_value('#city') == 'Toronto, ON' and not pg.is_visible('#citySearch'), 'typing a city sets the country and city')
    pg.close()
    # save ideas for later (home page)
    sent = []
    pg = b.new_page(viewport={'width': 390, 'height': 844})
    def cfg2(route):
        r = route.fetch(); route.fulfill(response=r, body=r.text().replace("apiUrl: ''", "apiUrl: '" + API + "'"))
    def api2(route):
        if route.request.url.endswith('/api/optin'): sent.append(json.loads(route.request.post_data))
        route.fulfill(status=200, content_type='application/json', body='{"ok":true}', headers={'access-control-allow-origin': '*'})
    pg.route('**/js/config.js*', cfg2); pg.route(API + '/**', api2)
    pg.goto(U + '#/'); pg.wait_for_selector('#ideasOptin'); pg.fill('#ideasEmail', 'test@example.com'); pg.click('#ideasOptin button'); pg.wait_for_timeout(300)
    check('ideas', not sent, 'needs the agree box first')
    pg.check('#ideasOk'); pg.click('#ideasOptin button'); pg.wait_for_timeout(2500)
    check('ideas', len(sent) == 1 and sent[0].get('kind') == 'ideas' and sent[0].get('consent') is True and 'on the list' in pg.inner_text('main'), 'sign-up sent with consent and thanked: ' + str(sent[:1]))
    pg.close()
    b.close()
print('FAILURES:', F if F else 'none')
