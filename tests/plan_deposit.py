# The $50 planning deposit: after the plan request is sent, a "Pay $50 deposit" button opens Stripe checkout (live Stripe on the website only).
import json, os
from playwright.sync_api import sync_playwright
U='http://localhost:8765/'; OUT=os.environ.get('OUT','/tmp'); F=[]; PAY=[]
def check(n,ok,msg): print(n,'OK  ' if ok else 'FAIL',msg); (None if ok else F.append(n+': '+msg))
def api(route):
    u=route.request.url; h={'access-control-allow-origin':'*'}
    if u.endswith('/api/planreq/new'): route.fulfill(status=200, content_type='application/json', body='{"ok":true,"id":"%s"}' % ('b'*20), headers=h)
    elif u.endswith('/api/planreq/pay'): PAY.append(json.loads(route.request.post_data)); route.fulfill(status=200, content_type='application/json', body=json.dumps({'url': U+'#/deposit-paid'}), headers=h)
    else: route.fulfill(status=200, content_type='application/json', body='{}', headers=h)
def cfg_on(route): r=route.fetch(); route.fulfill(response=r, body=r.text().replace("apiUrl: ''","apiUrl: 'http://api.test'").replace("founding: true, stripe: false","founding: true, stripe: true"))
def cfg_app(route): r=route.fetch(); route.fulfill(response=r, body=r.text().replace("apiUrl: ''","apiUrl: 'http://api.test'").replace("founding: true, stripe: false","founding: true, stripe: true")+"\nwindow.EC_CONFIG.app=true;")
def fill(pg):
    pg.select_option('#prType', label='Sweet 16'); pg.fill('#prCity','Houston, TX'); pg.fill('#prName','Sara Test'); pg.fill('#prPhone','713 555 0100'); pg.fill('#prEmail','sara@example.com'); pg.check('#prOk'); pg.click('#prSend'); pg.wait_for_selector('.pr-done', timeout=8000)
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h,n in [(390,844,'phone'),(1280,900,'desktop')]:
        PAY.clear(); ctx=b.new_context(viewport={'width':w,'height':h}); pg=ctx.new_page(); e=[]; pg.on('pageerror',lambda x:e.append(str(x)))
        pg.route('**/js/config.js*', cfg_on); pg.route('http://api.test/**', api)
        pg.goto(U+'#/plan-for-me'); pg.wait_for_selector('#prForm'); pg.wait_for_timeout(300)
        check(n, 'pay the $50 deposit by card right after' in pg.inner_text('main') and 'No payment now' not in pg.inner_text('main'), 'intro says the deposit can be paid by card after sending')
        fill(pg); t=pg.inner_text('.pr-done')
        check(n, pg.is_visible('#prPay') and 'fully refunded' in t and 'Stripe' in t, 'thank-you shows the Pay $50 deposit button')
        pg.screenshot(path=f'{OUT}/deposit_thanks_{n}.png', full_page=True)
        pg.click('#prPay'); pg.wait_for_selector('text=Deposit received', timeout=8000)
        check(n, PAY and PAY[0].get('id')=='b'*20, 'checkout asked for this request')
        pg.screenshot(path=f'{OUT}/deposit_paid_{n}.png', full_page=True)
        check(n, pg.evaluate('document.documentElement.scrollWidth')<=w, 'no sideways scroll')
        check(n, not e, 'no page errors '+str(e[:2])); ctx.close()
    ctx=b.new_context(viewport={'width':390,'height':844}); pg=ctx.new_page(); pg.route('**/js/config.js*', cfg_app); pg.route('http://api.test/**', api)
    pg.goto(U+'#/plan-for-me'); pg.wait_for_selector('#prForm'); fill(pg)
    check('app', pg.query_selector('#prPay') is None, 'no card button inside the app'); ctx.close(); b.close()
print('FAILURES:', F or 'none')
