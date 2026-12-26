# The packages unlock with the plan, with the price (Dec 15, 2026): python3 tests/keep_end.py <folder>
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
def ev_chosen(pg): return pg.evaluate("Object.values(JSON.parse(localStorage['ec.events'])).some(x=>x.pkgConfirmed)")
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
        pg.goto(U+base+'/budget'); pg.wait_for_selector('[data-pkuse]', state='attached', timeout=15000); pg.wait_for_timeout(500)
        names=pg.evaluate("Object.values(JSON.parse(localStorage['ec.events'])).flatMap(x=>(x.shortlist||[]).filter(o=>['venue','privateDining','restaurantFood'].indexOf(o.cat)<0).map(o=>o.name))")
        venues=pg.evaluate("Object.values(JSON.parse(localStorage['ec.events'])).flatMap(x=>(x.packages||[]).map(q=>(x.shortlist||[]).find(o=>o.id===(q.items||{}).venue)).filter(Boolean).map(o=>o.name))")
        check(n, pg.query_selector('#pkg.pkg-locked .pkg-lock') is not None, 'packages are locked until the plan is kept')
        t=pg.inner_text('.pkg-lock'); check(n, 'Unlock my packages, $' in t and 'No subscription' in t and 'matched for' in t, 'the lock shows the price: '+t.split('\n')[-1])
        # Dec 18, 2026 (owner, option 2): the packages show with prices and the venue; every other vendor is "Matched" until she pays
        check(n, pg.evaluate("getComputedStyle(document.querySelector('.pkg-lockwrap')).filter")=='none' and pg.query_selector('.pkg-peek .pk-hid') is not None, 'the packages show with prices; other vendors say Matched')
        vt=pg.inner_text('#pkg'); check(n, not venues or any(v in vt for v in venues), 'the venue name shows free '+str(venues[:2]))
        vis=pg.inner_text('#pkg'); leak=[nm for nm in names if nm and nm in vis and not nm.startswith('Catering')]; check(n, not leak and 'Catering Studio A' in vis, 'only the free first look (catering) shows by name; every other vendor stays locked '+str(leak[:4]))   # Dec 25, 2026 (owner): one free vendor line
        tabs=pg.evaluate("[...document.querySelectorAll('.rail a, .groupbar a')].map(a=>a.getAttribute('href')).filter((h,i,a)=>h&&h.indexOf('#/e/')===0&&a.indexOf(h)===i)")
        leaks=[]
        for hr in tabs:
            pg.goto(U+hr); pg.wait_for_timeout(700); txt=pg.inner_text('main') if pg.query_selector('main') else pg.inner_text('body')
            lk=[nm for nm in names if nm and nm in txt]
            recs=pg.evaluate("Object.values(JSON.parse(localStorage['ec.events'])).flatMap(x=>(x.shortlist||[]).filter(o=>o.rec).map(o=>o.name))")
            lk=lk
            if lk: leaks.append((hr.split('/')[-1], lk[:2], txt[max(0,txt.find(lk[0])-150):txt.find(lk[0])+60].replace('\n',' | ')))
        print('LEAKS', leaks)
        pg.goto(U+base+'/budget'); pg.wait_for_selector('#pkg', timeout=10000); pg.wait_for_timeout(400)
        try: pg.click('[data-pkuse] >> nth=0', timeout=1500); clicked=True
        except Exception: clicked=False
        check(n, not clicked, 'Choose this package can\'t be used before paying')
        check(n, pg.query_selector('.keep-end') is None, 'no second pay card while locked')
        pg.query_selector('.pkg-lock').scroll_into_view_if_needed(); pg.screenshot(path=f'{OUT}/lock_{n}.png')
        pg.click('.pkg-lock [data-keepend]'); pg.wait_for_selector('#keepPay', timeout=5000)
        check(n, 'Pay $' in pg.inner_text('#keepPay'), 'Unlock opens Stripe checkout: '+pg.inner_text('#keepPay'))
        pg.click('.sheet [data-close] >> nth=-1'); pg.wait_for_timeout(300)
        check(n, pg.query_selector('.sheet') is None, 'Not now closes it')
        # after paying: unlocked, the packages work
        pg.evaluate("(function(){var a=JSON.parse(localStorage['ec.events']);Object.keys(a).forEach(function(id){a[id].paid={price:19.99,max:100,at:new Date().toISOString()};});localStorage['ec.events']=JSON.stringify(a);})()")
        pg.reload(); pg.wait_for_selector('#pkg', timeout=10000); pg.wait_for_timeout(400)
        check(n, pg.query_selector('.pkg-locked') is None and pg.query_selector('.pkg-lock') is None, 'a kept plan shows its packages')
        pg.click('[data-pkuse] >> nth=0'); pg.wait_for_timeout(600); pg.query_selector('.sheet [data-close]') and pg.click('.sheet [data-close] >> nth=-1')
        check(n, ev_chosen(pg), 'and she can choose one')
        check(n, pg.query_selector('.keep-end') is None, 'kept plans never see a pay card')
        sw=pg.evaluate('document.documentElement.scrollWidth')<=w+1; check(n, sw, 'no sideways scroll')
        check(n, not e, 'no page errors '+str(e))
        ctx.close()
    b.close()
print('FAILURES:', fails or 'none')
