# End of the plan asks to keep it, with the price (Dec 15, 2026): python3 tests/keep_end.py <folder>
from playwright.sync_api import sync_playwright
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__))); import _open  # noqa
import json, sys, hashlib
U='http://localhost:8765/'; OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp'
def places_for(q, city=''):
    h=hashlib.md5((q+city).encode()).hexdigest()[:5]; word=q.split()[-1].title()
    return [{'id':h+str(i),'name':f'{word} Studio {"ABCDE"[i]}','rating':4.9-i*0.1,'reviews':300-i*40,'priceLevel':['PRICE_LEVEL_EXPENSIVE','PRICE_LEVEL_MODERATE'][i%2],'address':f'{i+1} Main St, Houston, TX','mapsUrl':'https://maps.google.com/?q='+h,'website':'https://example.com/'+h} for i in range(5)]
def api(route):
    u=route.request.url; h={'access-control-allow-origin':'*'}
    if u.endswith('/api/places'): b=json.loads(route.request.post_data); route.fulfill(status=200, content_type='application/json', body=json.dumps({'places':places_for(b['query'], b.get('city',''))}), headers=h)
    elif u.endswith('/api/status'): route.fulfill(status=200, content_type='application/json', body='{"ai":true,"places":true}', headers=h)
    else: route.fulfill(status=500, body='{}', headers=h)
def cfg(route):   # the live site: real payments on
    r=route.fetch(); t=r.text().replace("apiUrl: ''","apiUrl: 'http://api.test'").replace("preview: true","preview: false").replace("launchFree: true","launchFree: false").replace("stripe: false","stripe: true")
    route.fulfill(response=r, body=t)
fails=[]
def check(n, ok, what):
    print(n, 'OK ' if ok else 'FAIL', what)
    if not ok: fails.append(n+' '+what)
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h,n in [(390,844,'phone'),(1280,900,'desktop')]:
        ctx=b.new_context(viewport={'width':w,'height':h}); pg=ctx.new_page(); e=[]; pg.on('pageerror',lambda x:e.append(str(x)))
        pg.route('**/js/config.js*', cfg); pg.route('http://api.test/**', api)
        pg.goto(U+'#/new/1'); pg.wait_for_timeout(300); pg.fill('#text','black and gold 40th birthday party'); pg.click('#next'); pg.wait_for_timeout(250)
        pg.select_option('#type','birthday'); pg.fill('#guests','80'); pg.fill('#expected','80'); pg.fill('#time','19:00'); pg.select_option('#city','Houston, TX'); pg.select_option('#area','River Oaks')
        pg.click('#next'); pg.wait_for_selector('.concept', timeout=20000); pg.wait_for_timeout(300)
        pg.click('.concept button >> nth=0'); pg.wait_for_selector('.plan-head')
        base='#/'+'/'.join(pg.url.split('#/')[1].split('/')[:2])
        pg.goto(U+base+'/budget'); pg.wait_for_selector('[data-pkuse]', timeout=15000); pg.wait_for_timeout(500)
        check(n, pg.query_selector('.keep-end') is None, 'no keep card before a package is chosen')
        pg.click('[data-pkuse] >> nth=0'); pg.wait_for_timeout(800); pg.query_selector('.sheet [data-close]') and pg.click('.sheet [data-close] >> nth=-1')
        pg.wait_for_selector('#pkg .keep-end', timeout=5000); pg.query_selector('#pkg .keep-end').scroll_into_view_if_needed(); pg.wait_for_timeout(200)
        t=pg.inner_text('#pkg .keep-end'); check(n, '$' in t and 'one time' in t and 'Keep my plan' in t, 'package chosen: the plan offers to keep it, with the price: '+t.split('\n')[0])
        check(n, pg.evaluate("document.querySelector('#pkg .keep-end').getBoundingClientRect().top < document.querySelector('#pkg .pkg-final').getBoundingClientRect().top"), 'shown at the top of the final package, before booking')
        pg.screenshot(path=f'{OUT}/keep_card_{n}.png')
        pg.click('#pkg [data-keepend]'); pg.wait_for_selector('#keepPay', timeout=5000)
        check(n, 'Pay $' in pg.inner_text('#keepPay'), 'Keep my plan opens checkout: '+pg.inner_text('#keepPay'))
        pg.screenshot(path=f'{OUT}/keep_pay_{n}.png')
        pg.click('.sheet [data-close] >> nth=-1'); pg.wait_for_timeout(300)
        check(n, pg.query_selector('.sheet') is None, 'Not now closes it, and planning goes on')
        # a kept plan no longer shows the card
        pg.evaluate("Object.keys(JSON.parse(localStorage['ec.events'])).forEach(function(id){var a=JSON.parse(localStorage['ec.events']);a[id].paid={price:39,max:100,at:new Date().toISOString()};localStorage['ec.events']=JSON.stringify(a);})")
        pg.reload(); pg.wait_for_selector('#pkg', timeout=10000); pg.wait_for_timeout(400)
        check(n, pg.query_selector('.keep-end') is None, 'kept plans never see the card')
        sw=pg.evaluate('document.documentElement.scrollWidth')<=w+1; check(n, sw, 'no sideways scroll')
        check(n, not e, 'no page errors '+str(e))
        ctx.close()
    b.close()
print('FAILURES:', fails or 'none')
