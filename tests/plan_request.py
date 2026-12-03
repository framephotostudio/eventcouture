# "Let us plan it for you" form: no package prices, the client's full intake (event, times, venue, services, budgets, vision,
# planning stage, contact details), the $50 deposit explained and agreed to, and every field sent to the server. Phone and desktop.
# Run: python3 tests/plan_request.py <folder>
from playwright.sync_api import sync_playwright
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__))); import _open  # noqa
import json, sys
U='http://localhost:8765/'; OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp'; F=[]; SENT=[]
def check(n, ok, what): print(n, 'OK  ' if ok else 'FAIL', what); (None if ok else F.append(n+' '+what))
def api(route):
    u=route.request.url; h={'access-control-allow-origin':'*'}
    if u.endswith('/api/planreq/new'): SENT.append(json.loads(route.request.post_data)); route.fulfill(status=200, content_type='application/json', body='{"ok":true}', headers=h)
    elif u.endswith('/api/planreq'): route.fulfill(status=200, content_type='application/json', body=json.dumps({'requests':[dict(SENT[-1], id='a'*20, at='2026-12-03T05:00:00Z', status='new')]}), headers=h)
    elif u.endswith('/api/status'): route.fulfill(status=200, content_type='application/json', body='{"ai":false,"places":true}', headers=h)
    else: route.fulfill(status=200, content_type='application/json', body='{}', headers=h)
def cfg(route): r=route.fetch(); route.fulfill(response=r, body=r.text().replace("apiUrl: ''","apiUrl: 'http://api.test'"))
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h,n in [(390,844,'phone'),(1280,900,'desktop')]:
        SENT.clear(); ctx=b.new_context(viewport={'width':w,'height':h}); pg=ctx.new_page(); e=[]; pg.on('pageerror',lambda x:e.append(str(x)))
        pg.route('**/js/config.js*', cfg); pg.route('http://api.test/**', api)
        pg.goto(U+'#/plan-for-me'); pg.wait_for_selector('#prForm'); pg.wait_for_timeout(400)
        t=pg.inner_text('main')
        check(n, not any(x in t for x in ['$1,900','$2,500','$500','Atelier','Haute Couture','Soir','Holiday special','50% to start']), 'no package prices on the page')
        check(n, 'Budget for each service' not in t, 'no budget-per-service box')
        check(n, 'Best way to reach you' not in t and 'Email me' not in t and pg.query_selector('#prContact') is None, 'no contact-method buttons')
        check(n, '$50 deposit' in t and 'vendor research, availability checks and quotes' in t and 'fully refunded' in t, 'the $50 deposit and what it covers are explained')
        for lab in ['Type of event','Event date','Start time','End time','City','Venue, if selected','Number of guests','Maximum overall budget','Services needed','Preferred theme and colors','Inspiration photos','Any specific requirements','Where are you in planning?','Name','Phone','Email','text or call you within 24 hours']:
            check(n, lab in t, 'asks: '+lab)
        pg.screenshot(path=f'{OUT}/plan_request_{n}.png', full_page=True)
        pg.select_option('#prType', label='Sweet 16'); pg.fill('#prDate','March 14, 2027'); pg.fill('#prStart','7:00 PM'); pg.fill('#prEnd','11:00 PM')
        pg.fill('#prCity','Houston, TX'); pg.fill('#prVenue','The Grand Hall'); pg.fill('#prGuests','80'); pg.fill('#prBudget','$6,000')
        pg.click('[data-svc="Decor and styling"]'); pg.click('[data-svc="DJ or music"]'); pg.click('[data-svc="Live band"]'); check(n, pg.is_hidden('#prOther'), 'explain box hidden until Other'); pg.click('[data-svc="Other"]'); check(n, pg.is_visible('#prOther'), 'Other opens an explain box'); pg.fill('#prOther','Valet parking'); pg.click('[data-svc="Cake and desserts"]'); pg.click('[data-svc="Cake and desserts"]')
        pg.fill('#prTheme','Lavender and silver'); pg.fill('#prPhotos','https://pinterest.com/x'); pg.fill('#prNotes','Needs a dance floor')
        pg.click('[data-stage="ready"]'); pg.fill('#prName','Sara Test'); pg.fill('#prPhone','713 555 0100'); pg.fill('#prEmail','sara@example.com')
        pg.fill('#prPhone',''); pg.check('#prOk'); pg.click('#prSend'); pg.wait_for_timeout(400); check(n, not SENT, 'phone number is required'); pg.fill('#prPhone','713 555 0100'); pg.uncheck('#prOk')
        pg.click('#prSend'); pg.wait_for_timeout(400); check(n, not SENT, 'not sent until the deposit box is ticked')
        pg.check('#prOk'); pg.click('#prSend'); pg.wait_for_selector('.pr-done', timeout=8000); check(n, 'text or call you within 24 hours' in pg.inner_text('.pr-done'), 'thank-you says text or call')
        s=SENT[0] if SENT else {}
        want={'type':'Sweet 16','date':'March 14, 2027','start':'7:00 PM','end':'11:00 PM','city':'Houston, TX','venue':'The Grand Hall','guests':80,'budget':'$6,000','help':['Decor and styling','DJ or music','Live band','Other'],'other':'Valet parking','theme':'Lavender and silver','photos':'https://pinterest.com/x','notes':'Needs a dance floor','stage':'ready','name':'Sara Test','phone':'713 555 0100','email':'sara@example.com','depositOk':True}
        check(n, all(s.get(k)==v for k,v in want.items()), 'every answer is sent: '+str({k:s.get(k) for k in want if s.get(k)!=want[k]}))
        pg.goto(U+'#/admin/requests'); pg.wait_for_selector('#prCode'); pg.fill('#prCode','x'); pg.click('#prLogin button'); pg.wait_for_selector('#prList .panel', timeout=8000)
        at=pg.inner_text('#prList')
        check(n, all(x in at for x in ['7:00 PM to 11:00 PM','Venue: The Grand Hall','Ready to book','Lavender and silver','pinterest.com','Valet parking','$50 deposit','Decor and styling']), 'admin page shows the new answers')
        pg.screenshot(path=f'{OUT}/plan_request_admin_{n}.png', full_page=True)
        check(n, pg.evaluate('document.documentElement.scrollWidth')<=w, 'no sideways scroll')
        check(n, not e, 'no page errors '+str(e[:2])); ctx.close()
    b.close()
print('FAILURES:', F or 'none')
