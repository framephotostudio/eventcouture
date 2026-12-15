# Short vendor sign-up (owner, Dec 14 2026): only name, phone, what you offer, cities and the confirm box are needed;
# email, Instagram and website are optional; everything else is folded under "Add more details". Phone and desktop.
import json, os
from playwright.sync_api import sync_playwright
U='http://localhost:8765/'; OUT=os.environ.get('OUT','/tmp'); F=[]; SAVED=[]
def check(n,ok,msg): print(n,'OK  ' if ok else 'FAIL',msg); (None if ok else F.append(n+': '+msg))
def api(route):
    h={'access-control-allow-origin':'*'}
    if route.request.url.endswith('/api/vendor/save'):
        b=json.loads(route.request.post_data); SAVED.append(b)
        return route.fulfill(status=200, content_type='application/json', body=json.dumps({'ok':True,'id':'abc123def456','live':True,'pending':True,'vcode':'EC-1234'}), headers=h)
    route.fulfill(status=200, content_type='application/json', body='{}', headers=h)
def cfg(route): r=route.fetch(); route.fulfill(response=r, body=r.text().replace("apiUrl: ''","apiUrl: 'http://api.test'"))
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h,n in [(390,844,'phone'),(1280,900,'desktop')]:
        SAVED.clear(); ctx=b.new_context(viewport={'width':w,'height':h}); pg=ctx.new_page(); e=[]; pg.on('pageerror',lambda x:e.append(str(x)))
        pg.route('**/js/config.js*', cfg); pg.route('http://api.test/**', api)
        pg.goto(U+'#/vendors'); pg.wait_for_selector('#submit'); pg.wait_for_timeout(300)
        vis=[el for el in pg.query_selector_all('#main input, #main textarea, #main select') if el.is_visible()]
        check(n, len(vis) <= 10, f'only a short box is showing ({len(vis)} visible inputs)')
        check(n, 'Become an Event Couture preferred vendor' in pg.inner_text('h2'), 'heading says preferred vendor')
        check(n, not pg.is_visible('#v_pkgName'), 'package and price questions are folded away')
        pg.screenshot(path=f'{OUT}/vendor_quick_{n}.png', full_page=True)
        pg.fill('#v_name','Gilded Events'); pg.click('#submit'); pg.wait_for_timeout(300)
        check(n, not SAVED and 'Still needed' in pg.inner_text('body'), 'phone and other basics are required')
        pg.fill('#v_phone','713 555 0100')
        pg.click('#v_cats .vcat summary >> nth=0'); pg.click('#v_cats .chip >> nth=0')
        check(n, pg.eval_on_selector('#v_cities','e=>e.tagName')=='SELECT', 'city is a dropdown'); pg.select_option('#v_cities','Houston, TX')
        pg.check('#v_agree'); pg.click('#submit'); pg.wait_for_selector('.sheet h3', timeout=6000)
        s=SAVED[-1]['listing'] if SAVED else {}
        check(n, SAVED and s.get('phone')=='713 555 0100' and not s.get('email') and not s.get('ig') and not s.get('site') and s.get('cities')==['Houston, TX'], 'signed up with no email, Instagram or website')
        check(n, pg.evaluate('document.documentElement.scrollWidth')<=w, 'no sideways scroll')
        check(n, not e, 'no page errors '+str(e[:2])); ctx.close()
    b.close()
print('FAILURES:', F or 'none')
