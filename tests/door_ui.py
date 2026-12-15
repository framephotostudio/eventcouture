# Door check-in page (#/admin/door): login, counts, search, check in, add a Zelle guest, Eventbrite CSV import. Phone and desktop.
import json, os
from playwright.sync_api import sync_playwright
U='http://localhost:8765/'; OUT=os.environ.get('OUT','/tmp'); F=[]
def check(n,ok,msg): print(n,'OK  ' if ok else 'FAIL',msg); (None if ok else F.append(n+': '+msg))
CSV='/tmp/eb_attendees.csv'
open(CSV,'w').write('﻿Order #,Order Date,First Name,Last Name,Email,Quantity,Ticket Type,Attendee #,Total Paid\n9001,2026-12-14,Eve,Brite,eve@x.com,1,VIP,555001,"$60.00"\n9001,2026-12-14,"Ed, Jr.",Brite,eve@x.com,1,VIP,555002,"$60.00"\n')
def run(p, w, h, n):
    S={'rows':[{'id':'w'+'a'*24,'source':'website','name':'Sara Web','email':'s@x.com','phone':'+17135550100','tier':'Regular early bird','qty':2,'paid':98,'guests':'Sara, Mo','in':None,'refunded':False},
               {'id':'w'+'b'*24,'source':'website','name':'Rob Refund','qty':1,'paid':49,'tier':'Regular early bird','in':None,'refunded':True}], 'n':0}
    def api(route):
        req=route.request; u=req.url; h={'access-control-allow-origin':'*'}
        if req.headers.get('x-admin-code')!='code123': return route.fulfill(status=403, content_type='application/json', body='{"error":"Wrong code"}', headers=h)
        if '/api/door/set' in u:
            b=json.loads(req.post_data); a=b['action']
            if a=='checkin': [r.update({'in':'2026-12-15T02:05:00Z'}) for r in S['rows'] if r['id']==b['id']]
            if a=='uncheck': [r.update({'in':None}) for r in S['rows'] if r['id']==b['id']]
            if a=='add': S['n']+=1; S['rows'].append(dict(b['guest'], id='m%016d'%S['n'], qty=int(b['guest']['qty']), paid=float(b['guest']['paid'] or 0), **{'in':None,'refunded':False}))
            if a=='remove': S['rows']=[r for r in S['rows'] if r['id']!=b['id']]
            if a=='import':
                for x in b['rows']: S['rows'].append(dict(x, id='e'+x['eb'], source='eventbrite', **{'in':None,'refunded':False}))
                return route.fulfill(status=200, content_type='application/json', body=json.dumps({'ok':True,'added':len(b['rows']),'updated':0}), headers=h)
            return route.fulfill(status=200, content_type='application/json', body='{"ok":true}', headers=h)
        route.fulfill(status=200, content_type='application/json', body=json.dumps({'event':'Masquerade Dinner Party','when':'Saturday, January 23, 2027 · 8 PM · ABAN Restaurant, Houston','rows':S['rows']}), headers=h)
    def cfg(route): r=route.fetch(); route.fulfill(response=r, body=r.text().replace("apiUrl: ''","apiUrl: 'http://api.test'"))
    ctx=p.new_context(viewport={'width':w,'height':h}); pg=ctx.new_page(); e=[]; pg.on('pageerror',lambda x:e.append(str(x)))
    pg.on('dialog', lambda d: d.accept())
    pg.route('**/js/config.js*', cfg); pg.route('http://api.test/**', api)
    pg.goto(U+'#/admin/door'); pg.wait_for_selector('#drLogin')
    pg.fill('#drCode','nope'); pg.click('#drLogin button'); pg.wait_for_timeout(600)
    check(n, pg.is_visible('#drLogin') and not pg.is_visible('#drMain'), 'wrong code keeps the list locked')
    pg.fill('#drCode','code123'); pg.click('#drLogin button'); pg.wait_for_selector('#drMain:not([hidden])')
    st=pg.inner_text('#drStats')
    check(n, '2\npaid guests' in st or st.startswith('2'), 'counts 2 paid guests (refunded not counted): '+st.replace('\n',' '))
    check(n, 'Refunded' in pg.inner_text('#drList'), 'refunded buyer is flagged')
    pg.click('[data-dr=checkin]'); pg.wait_for_timeout(500)
    check(n, 'In at' in pg.inner_text('#drList') and '2\nchecked in' in pg.inner_text('#drStats'), 'check in works and counts')
    pg.click('#drMain details summary >> nth=0'); pg.fill('#drName','Lina Zelle'); pg.fill('#drQty','3'); pg.fill('#drAmt','165'); pg.click('#drAdd button'); pg.wait_for_timeout(600)
    check(n, 'Lina Zelle' in pg.inner_text('#drList') and 'Zelle' in pg.inner_text('#drList'), 'Zelle guest added')
    pg.click('#drMain details summary >> nth=1'); pg.set_input_files('#drCsv', CSV); pg.wait_for_function("document.querySelector('#drCsvMsg').textContent.indexOf('Done')>=0", timeout=5000)
    pg.wait_for_timeout(400); t=pg.inner_text('#drList'); check(n, 'Eve Brite' in t and 'Ed, Jr. Brite' in t and 'Eventbrite' in t, 'Eventbrite CSV imported (quoted commas ok) '+('' if 'Ed, Jr. Brite' in t else t[:300]))
    check(n, '7\npaid guests' in pg.inner_text('#drStats'), 'total now 7 guests: '+pg.inner_text('#drStats').replace('\n',' '))
    pg.fill('#drFind','lina'); pg.wait_for_timeout(200); t=pg.inner_text('#drList')
    check(n, 'Lina Zelle' in t and 'Sara Web' not in t, 'search by name')
    pg.fill('#drFind','5550100'); pg.wait_for_timeout(200); check(n, 'Sara Web' in pg.inner_text('#drList'), 'search by phone')
    pg.fill('#drFind',''); pg.wait_for_timeout(200)
    check(n, pg.evaluate('document.documentElement.scrollWidth')<=w, 'no sideways scroll'); check(n, not pg.is_visible('.ec-text'), 'Text us button hidden on the owner page')
    pg.screenshot(path=f'{OUT}/door_{n}.png', full_page=True)
    check(n, not e, 'no page errors '+str(e[:2])); ctx.close()
with sync_playwright() as p:
    b=p.chromium.launch(); run(b,390,844,'phone'); run(b,1280,900,'desktop'); b.close()
print('FAILURES:', F or 'none')
