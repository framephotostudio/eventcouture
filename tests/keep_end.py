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
        # Dec 25, 2026 (owner): the packages are free to see in full; the pass covers booking help and the PDF
        check(n, pg.query_selector('.pkg-locked') is None and pg.query_selector('.pkg-lock') is None and pg.query_selector('.pk-hid') is None, 'packages are free to see, nothing locked')
        vis=pg.inner_text('#pkg'); shown=[nm for nm in names if nm and nm in vis]; check(n, len(shown) >= 3 and (not venues or any(v in vis for v in venues)), 'every vendor shows by name: '+str(shown[:3]))
        check(n, pg.query_selector('.book-for-me a[href="#/plan-for-me"]') is not None, 'the planning service offer is on the packages')
        pg.click('[data-pkuse] >> nth=0'); pg.wait_for_timeout(600); pg.query_selector('.sheet [data-close]') and pg.click('.sheet [data-close] >> nth=-1'); pg.wait_for_timeout(300)
        check(n, ev_chosen(pg), 'she can choose a package before paying')
        pg.evaluate("(document.querySelector('[data-pkmsg]')||{}).click && document.querySelector('[data-pkmsg]').click()"); pg.wait_for_timeout(500)
        st=pg.inner_text('.sheet') if pg.query_selector('.sheet') else ''
        check(n, 'Booking help comes with your pass' in st and pg.query_selector('#keepPay') is not None, 'Message a vendor asks for the pass first: '+st[:80].replace('\n',' '))
        pg.click('.sheet [data-close] >> nth=-1'); pg.wait_for_timeout(300)
        check(n, pg.query_selector('.sheet') is None, 'Not now closes it')
        # after paying: unlocked, the packages work
        pg.evaluate("(function(){var a=JSON.parse(localStorage['ec.events']);Object.keys(a).forEach(function(id){a[id].paid={price:19.99,max:100,at:new Date().toISOString()};});localStorage['ec.events']=JSON.stringify(a);})()")
        pg.reload(); pg.wait_for_selector('#pkg', timeout=10000); pg.wait_for_timeout(400)
        check(n, pg.query_selector('.pkg-locked') is None and pg.query_selector('.pkg-lock') is None, 'a kept plan shows its packages')
        check(n, ev_chosen(pg), 'her chosen package stays chosen')
        check(n, pg.query_selector('.keep-end') is None, 'kept plans never see a pay card')
        sw=pg.evaluate('document.documentElement.scrollWidth')<=w+1; check(n, sw, 'no sideways scroll')
        check(n, not e, 'no page errors '+str(e))
        ctx.close()
    b.close()
print('FAILURES:', fails or 'none')
