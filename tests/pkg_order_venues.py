# Dec 25, 2026 (owner): packages show cheapest first, a budget leads with her budget plan, a general venue Pick fills only one
# package (the others are real venues from her area), and an all-inclusive venue's package has no separate caterer.
# python3 tests/pkg_order_venues.py <folder>
from playwright.sync_api import sync_playwright
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__))); import _open  # noqa
import json, sys, hashlib, re
U='http://localhost:8765/'; OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp'; F=[]
def api(route):
    u=route.request.url; h={'access-control-allow-origin':'*'}
    if u.endswith('/api/places'):
        b=json.loads(route.request.post_data); q=b['query']; hh=hashlib.md5((q+b.get('city','')).encode()).hexdigest()[:5]; city=b.get('city','').split(',')[0]
        route.fulfill(status=200, content_type='application/json', body=json.dumps({'places':[{'id':hh+str(i),'name':q.split()[-1].title()+' Place '+'ABCDE'[i],'rating':4.9-i*0.1,'reviews':200,'address':f'{i+1} Post Oak Blvd, {city}, TX','mapsUrl':'https://maps.google.com/?q='+hh,'website':'https://example.com/'+hh} for i in range(5)]}), headers=h)
    elif u.endswith('/api/status'): route.fulfill(status=200, content_type='application/json', body='{"ai":true,"places":true}', headers=h)
    elif '/api/vendors' in u: route.fulfill(status=200, content_type='application/json', body='{"vendors":[]}', headers=h)
    else: route.fulfill(status=500, body='{}', headers=h)
def cfg(route):
    r=route.fetch(); route.fulfill(response=r, body=r.text().replace("apiUrl: ''","apiUrl: 'http://api.test'"))
def check(n, ok, what): print(n, 'OK  ' if ok else 'FAIL', what); (None if ok else F.append(n+' '+what))
money=lambda t: int(re.sub(r'[^\d]','',t) or 0)
def plan(pg, budget=None):
    pg.goto(U+'#/new/1'); pg.wait_for_selector('#text'); pg.fill('#text','black and gold 30th birthday dinner party'); pg.click('#next'); pg.wait_for_selector('#type')
    pg.select_option('#type','birthday'); pg.select_option('#city','Houston, TX'); pg.fill('#guests','60'); pg.click('#setting [data-v=indoor]')
    if budget: pg.fill('#budget', str(budget))
    pg.click('#next'); pg.wait_for_selector('.concept', timeout=20000); pg.click('.concept button >> nth=0'); pg.wait_for_selector('.plan-head')
    base='#/'+'/'.join(pg.url.split('#/')[1].split('/')[:2])
    pg.goto(U+base+'/budget'); pg.wait_for_selector('.pkg-cmp', timeout=25000); pg.wait_for_timeout(1500)
    return base
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h,n in [(390,844,'phone'),(1280,900,'desktop')]:
        ctx=b.new_context(viewport={'width':w,'height':h}); pg=ctx.new_page(); e=[]; pg.on('pageerror',lambda x:e.append(str(x)))
        pg.route('**/js/config.js*', cfg); pg.route('http://api.test/**', api)
        base=plan(pg)
        tiers=[t.inner_text() for t in pg.query_selector_all('.pk-colh .pk-tier')]; tots=[money(t.inner_text()) for t in pg.query_selector_all('.pk-colh .pk-tot')]
        check(n, tiers==['Luxe for Less','Signature','Ultra Luxe'] and tots==sorted(tots) and len(tots)==3, f'cheapest package first: {tiers} {tots}')
        check(n, [c.inner_text() for c in pg.query_selector_all('.pk-colh .pk-coln')]==['Package 1','Package 2','Package 3'], 'numbered 1, 2, 3 left to right')
        ven=[c.query_selector('b').inner_text() for c in pg.query_selector_all('tr[data-pkrow="venue"] td[data-pki]')]
        picks=len(pg.query_selector_all('tr[data-pkrow="venue"] td[data-pki] .badge.rec'))
        check(n, picks==1 and len(set(ven))==3, f'one venue Pick, two venues from her area: {ven}')
        check(n, 'Uptown Galleria' in pg.inner_text('.pkg-area'), 'area line names her upscale area when venues came from it')
        sa=pg.query_selector('tr[data-pkrow="venue"] td[data-pki="0"]'); food='Shirley Acres' in sa.inner_text()
        if food:
            ct=pg.inner_text('tr[data-pkrow="catering"] td[data-pki="0"]')
            check(n, 'Included with the venue' in ct and 'with food' in sa.inner_text(), 'all-inclusive venue: catering shows as included, venue estimate counts the food')
            others=[pg.inner_text(f'tr[data-pkrow="catering"] td[data-pki="{i}"]') for i in (1,2)]
            check(n, all('Included' not in o for o in others), 'other packages still have a caterer')
        else: check(n, False, 'expected Shirley Acres as the Signature package venue: '+sa.inner_text()[:60])
        pg.screenshot(path=f'{OUT}/pkgfix_{n}.png', full_page=False)
        # choose the Signature package (Package 2): its food comes with the venue, so no caterer to book
        pg.click('[data-pkuse="0"]'); pg.wait_for_timeout(800); (pg.query_selector('.sheet [data-close]') and pg.click('.sheet [data-close]')); pg.wait_for_timeout(300)
        st=pg.inner_text('#pkgSum'); check(n, 'Package 2' in st and 'Included' in st, 'summary says Package 2 and catering included')
        check(n, pg.get_attribute('.pkg-next','data-pkrow')!='catering' and 'Signature' in pg.inner_text('.pkg-top'), 'no caterer to book; the chosen tier is named')
        # with a budget: her budget plan leads, the other two are the tiers closest to it, lowest first
        base=plan(pg, budget=4000)
        tiers=[t.inner_text() for t in pg.query_selector_all('.pk-colh .pk-tier')]; tots=[money(t.inner_text()) for t in pg.query_selector_all('.pk-colh .pk-tot')]
        check(n, tiers==['Your budget plan','Luxe for Less','Signature'] and tots==sorted(tots), f'budget plan first (the leanest realistic plan for a $4,000 budget), then the two closest tiers: {tiers} {tots}')
        check(n, 'Ultra Luxe' not in tiers, 'no Ultra Luxe next to a small budget')
        check(n, not e, 'no page errors '+str(e[:2]))
        check(n, pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), 'no sideways scroll')
    b.close()
print('FAILURES:', F or 'none')
