# Vendor referral: ?ref= is kept and sent with the planning request; vendors page renders on phone and desktop.
import json, os
from playwright.sync_api import sync_playwright
U='http://localhost:8765/'; SITE=os.environ.get('SITE','http://localhost:8766/'); OUT=os.environ.get('OUT','/tmp'); F=[]; SENT=[]
def check(n,ok,msg): print(n,'OK  ' if ok else 'FAIL',msg); (None if ok else F.append(n+': '+msg))
def api(route):
    h={'access-control-allow-origin':'*'}
    if route.request.url.endswith('/api/planreq/new'): SENT.append(json.loads(route.request.post_data)); return route.fulfill(status=200, content_type='application/json', body='{"ok":true,"id":"%s"}'%('b'*20), headers=h)
    route.fulfill(status=200, content_type='application/json', body='{}', headers=h)
def cfg(route): r=route.fetch(); route.fulfill(response=r, body=r.text().replace("apiUrl: ''","apiUrl: 'http://api.test'"))
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h,n in [(390,844,'phone'),(1280,900,'desktop')]:
        SENT.clear(); ctx=b.new_context(viewport={'width':w,'height':h}); pg=ctx.new_page(); e=[]; pg.on('pageerror',lambda x:e.append(str(x)))
        pg.route('**/js/config.js*', cfg); pg.route('http://api.test/**', api)
        pg.goto(U+'?ref=abc123def456#/plan-for-me'); pg.wait_for_selector('#prForm'); pg.wait_for_timeout(300)
        pg.goto(U+'#/'); pg.wait_for_timeout(300); pg.goto(U+'#/plan-for-me'); pg.wait_for_selector('#prForm')   # later visit without the link
        pg.select_option('#prType', label='Sweet 16'); pg.fill('#prCity','Houston, TX'); pg.fill('#prName','Sara Test'); pg.fill('#prPhone','713 555 0100'); pg.check('#prOk'); pg.click('#prSend'); pg.wait_for_selector('.pr-done', timeout=8000)
        check(n, SENT and SENT[0].get('ref')=='abc123def456', 'referral id sent with the request: '+str(SENT[0].get('ref') if SENT else None))
        pg.goto(U+'#/vendors'); pg.wait_for_timeout(800)
        check(n, 'earn 10% of the planning fee' in pg.inner_text('main'), 'vendor sign-up page mentions the 10% referral')
        check(n, not e, 'no page errors '+str(e[:2])); ctx.close()
        ctx=b.new_context(viewport={'width':w,'height':h}); pg=ctx.new_page(); pg.goto(SITE+'vendors/'); pg.wait_for_timeout(500)
        t=pg.inner_text('body'); check(n, '10% of the planning fee' in t and 'Referral terms' in t, 'vendors page has the program and terms')
        check(n, pg.evaluate('document.documentElement.scrollWidth')<=w, 'vendors page: no sideways scroll')
        pg.screenshot(path=f'{OUT}/vendors_page_{n}.png', full_page=True); ctx.close()
    b.close()
print('FAILURES:', F or 'none')
