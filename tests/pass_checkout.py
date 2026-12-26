# Event Pass card checkout: free during the launch offer; with ?passtest=1 (test key) or once the offer ends (live key) keeping a plan
# opens Stripe Checkout from our server (price worked out on the server), and the plan unlocks only after the server confirms.
# Also checks the server's price tiers match PASSES in js/data.js. Run: python3 tests/pass_checkout.py <folder>
from playwright.sync_api import sync_playwright
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__))); import _open  # noqa
import json, sys, hashlib, subprocess, re
U='http://localhost:8765/'; OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp'; F=[]
def check(n, ok, what): print(n, 'OK  ' if ok else 'FAIL', what); (None if ok else F.append(n+' '+what))

# 1) server tiers == js/data.js PASSES
root=_os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
js="import('%s/worker/index.js').then(m=>console.log(JSON.stringify([1,50,51,100,101,200,201,350,351,500,501,1000,1001,2000,2001,5000,5001,10000,10001,15001].map(g=>m.passTier(g)))))" % root
srv=json.loads(subprocess.check_output(['node','-e',js]).decode())
data=open(root+'/js/data.js').read(); rows=re.findall(r"\{ name: '([^']+)', max: (\d+), price: ([\d.]+) \}", data[data.index('var PASSES'):data.index('var CREDIT_PACKS')])
def cli(g):
    for nm,mx,pr in rows:
        if g<=int(mx): return (nm,int(mx),round(float(pr)*100))
    ex=-(-(g-10000)//5000); return ('Mega Event',10000+ex*5000,34999+15000*ex)
for g,s in zip([1,50,51,100,101,200,201,350,351,500,501,1000,1001,2000,2001,5000,5001,10000,10001,15001],srv):
    check('server', (s['name'],s['max'],s['cents'])==cli(g), f'{g} guests priced the same on the server and site ({s["cents"]/100})')

STATE={'paid':False,'chk':[],'polls':0}
def api(route):
    u=route.request.url; h={'access-control-allow-origin':'*'}
    if u.endswith('/api/places'):
        b=json.loads(route.request.post_data); hh=hashlib.md5((b['query']+b.get('city','')).encode()).hexdigest()[:5]; city=b.get('city','').split(',')[0]
        route.fulfill(status=200, content_type='application/json', body=json.dumps({'places':[{'id':hh+str(i),'name':b['query'].split()[-1].title()+' House '+'ABCDE'[i],'rating':4.9-i*0.1,'reviews':200,'address':f'{i+1} Main St, {city}, TX 77001, USA','mapsUrl':'https://maps.google.com/?q='+hh,'website':'https://example.com/'+hh} for i in range(5)]}), headers=h)
    elif u.endswith('/api/pass/checkout'):
        b=json.loads(route.request.post_data); STATE['chk'].append(b); ref=('a1'*12) if not b.get('prev') else ('b2'*12)
        mx,price=(100,9.99) if not b.get('prev') else (100000,29.99)
        STATE['last']={'ev':b['ev'],'name':b['name'],'paid':False,'max':mx,'price':price,'test':True}; STATE['ref']=ref
        route.fulfill(status=200, content_type='application/json', body=json.dumps({'url':'https://checkout.stripe.com/c/pay/cs_test_1','ref':ref,'max':mx,'price':price}), headers=h)
    elif '/api/pass/' in u:
        STATE['polls']+=1; ps=dict(STATE['last']); ps['paid']=STATE['paid'] and STATE['polls']>=2; ps['paidAt']='2026-12-02T10:00:00Z'
        route.fulfill(status=200, content_type='application/json', body=json.dumps({'pass':ps}), headers=h)
    elif u.endswith('/api/status'): route.fulfill(status=200, content_type='application/json', body='{"ai":false,"places":true}', headers=h)
    else: route.fulfill(status=500, body='{}', headers=h)
def cfg(mode):
    def f(route):
        r=route.fetch(); t=r.text().replace("apiUrl: ''","apiUrl: 'http://api.test'")
        if mode=='test': t=t.replace("founding: true, stripe: false", "founding: true, stripe: 'test'")
        if mode=='promo': t=t.replace("founding: true, stripe: false", "founding: true, stripe: true").replace("launchFree: true","launchFree: false").replace("preview: true","preview: false").replace("freeUntil: '2026-12-10'","freeUntil: '2099-12-31'")
        if mode=='live': t=t.replace("founding: true, stripe: false", "founding: true, stripe: true").replace("launchFree: true","launchFree: false").replace("preview: true","preview: false").replace("freeUntil: '2026-12-10'","freeUntil: '2020-01-01'")
        route.fulfill(response=r, body=t)
    return f
def stripe(route): route.fulfill(status=200, content_type='text/html', body='<h1>Stripe test checkout</h1>')
def plan(pg, q=''):
    pg.goto(U+q+'#/new/1'); pg.wait_for_selector('#text'); pg.fill('#text', 'Garden birthday dinner for 80'); pg.click('#next'); pg.wait_for_selector('#type'); pg.select_option('#type', 'birthday')
    pg.select_option('#country', 'US'); pg.wait_for_timeout(150); pg.select_option('#city', 'Houston, TX'); pg.fill('#guests', '80'); pg.click('#setting [data-v=indoor]'); pg.click('#next')
    pg.wait_for_selector('.concept', timeout=20000); pg.click('.concept button >> nth=0'); pg.wait_for_selector('.plan-head')
    return '#/'+'/'.join(pg.url.split('#/')[1].split('/')[:2])
def evs(pg): return pg.evaluate("Object.values(JSON.parse(localStorage.getItem('ec.events')||localStorage.getItem('events')||'{}'))")
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h,n in [(390,844,'phone'),(1280,900,'desktop')]:
        for mode in ['public','test','live','promo']:
            STATE.update(paid=False, chk=[], polls=0)
            ctx=b.new_context(viewport={'width':w,'height':h}); pg=ctx.new_page(); e=[]; pg.on('pageerror',lambda x:e.append(str(x)))
            pg.route('**/js/config.js*', cfg(mode if mode in ('live','promo') else 'test')); pg.route('http://api.test/**', api); pg.route('https://checkout.stripe.com/**', stripe)
            base=plan(pg, '?passtest=1' if mode=='test' else '')
            pg.goto(U+base+'/overview'); pg.wait_for_selector('.plan-head'); pg.wait_for_timeout(500)
            pg.evaluate("document.querySelector('[data-keep]') || document.querySelector('[data-step=keep]')")
            if mode=='promo':
                t=pg.inner_text('.steps-card') if pg.query_selector('.steps-card') else ''
                check(n+' promo', pg.query_selector('[data-step=keep]') is None and 'Saved and unlocked' in t, 'a plan started during the launch offer stays free after payments switch on')
                check(n+' promo', not e, 'no page errors '+str(e[:2])); ctx.close(); continue
            k=pg.query_selector('[data-step=keep]') or pg.query_selector('[data-keep]')
            if not k: check(n+' '+mode, False, 'found a Keep button'); ctx.close(); continue
            k.click(); pg.wait_for_selector('.sheet #keepPay')
            label=pg.inner_text('.sheet #keepPay'); sheet=pg.inner_text('.sheet')
            if mode=='public':
                check(n+' public', 'Pay' not in label and '4242' not in sheet, 'test key: the public keeps plans free, no test checkout shown ('+label+')')
                pg.click('.sheet #keepPay'); pg.wait_for_timeout(600); check(n+' public', not STATE['chk'], 'no checkout asked for')
            else:
                check(n+' '+mode, 'Pay $9.99' in label, 'button asks for the right price: '+label)
                check(n+' '+mode, ('4242' in sheet) == (mode=='test'), 'test-card note only in test mode')
                pg.click('.sheet #keepPay'); pg.wait_for_url('https://checkout.stripe.com/**', timeout=8000)
                c=STATE['chk'][0] if STATE['chk'] else {}
                check(n+' '+mode, c.get('guests')==80 and 'price' not in c and not c.get('prev'), 'server asked with guest count only, no price from the browser')
                pg.goto(U+base+'/overview'); pg.wait_for_timeout(400)
                check(n+' '+mode, pg.query_selector('[data-step=keep]') is not None or 'Keep your plan' in pg.inner_text('main'), 'not unlocked just by coming back from Stripe')
                STATE['paid']=True; STATE['polls']=0
                pg.goto(U+'#/passpaid/'+STATE['ref']); pg.wait_for_url('**/overview', timeout=15000); pg.wait_for_timeout(800)
                ev=[x for x in evs(pg) if x.get('id')==c.get('ev')]
                check(n+' '+mode, ev and ev[0].get('paid',{}).get('ref')==STATE['ref'] and ev[0]['paid']['max']==100, 'unlocked only after the server confirmed, with the pass reference')
                check(n+' '+mode, STATE['polls']>=2, 'waited for confirmation')
                pg.screenshot(path=f'{OUT}/pass_{n}_{mode}_kept.png')
                if mode=='live':
                    STATE.update(paid=False, chk=[], polls=0)
                    pg.goto(U+base+'/extras'); pg.wait_for_selector('#upg', timeout=8000); pg.click('#upg'); pg.wait_for_selector('.sheet #upPay')
                    check(n+' live', 'Pay $20.00' in pg.inner_text('.sheet #upPay'), 'move up charges only the difference: '+pg.inner_text('.sheet #upPay'))
                    pg.click('.sheet #upPay'); pg.wait_for_url('https://checkout.stripe.com/**', timeout=8000)
                    c2=STATE['chk'][0] if STATE['chk'] else {}
                    check(n+' live', c2.get('prev')==('a1'*12) and c2.get('guests')==101, 'upgrade sends the paid pass reference and new size')
                    STATE['paid']=True; pg.goto(U+'#/passpaid/'+STATE['ref']); pg.wait_for_url('**/overview', timeout=15000); pg.wait_for_timeout(600)
                    ev=[x for x in evs(pg) if x.get('id')==c.get('ev')]
                    check(n+' live', ev and ev[0]['paid']['max']==100000 and ev[0]['paid']['ref']==('b2'*12), 'pass moved up after confirmation')
                    pg.screenshot(path=f'{OUT}/pass_{n}_live_upgrade.png')
            check(n+' '+mode, not e, 'no page errors '+str(e[:2]))
            ctx.close()
    b.close()
print('FAILURES:', F or 'none')
