# Drinks the planner starts with: never alcohol for a Sweet 16, quinceañera or kids' party (even when "champagne" is a color),
# none for Arabic weddings and in the Gulf unless the host asks, and the usual full bar otherwise. Phone and desktop.
# Run: python3 tests/drinks_default.py <folder>
from playwright.sync_api import sync_playwright
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__))); import _open  # noqa
import sys
U='http://localhost:8765/'; F=[]
def check(n, ok, what): print(n, 'OK  ' if ok else 'FAIL', what); (None if ok else F.append(n+' '+what))
CASES=[('Sweet 16 debutante ball, royal purple gold and champagne','Sweet 16','US','Tampa, FL','none'),
       ('Quinceañera in champagne and rose gold','Quinceañera','US','Houston, TX','none'),
       ('Arabic wedding, gold and ivory, zaffe entrance','Arabic wedding','US','Houston, TX','none'),
       ('Arabic wedding with an open bar','Arabic wedding','US','Houston, TX','full'),
       ('Engagement party, blush and gold','Engagement party','AE','Abu Dhabi, UAE','none'),
       ('Wedding in red and gold with white flowers','Wedding','VN','Ho Chi Minh City, Vietnam','full'),
       ('Champagne and ivory wedding','Wedding','US','Houston, TX','full'),
       ('Bridal shower with a champagne toast','Bridal shower','US','Houston, TX','wine')]
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h,n in [(390,844,'phone'),(1280,900,'desktop')]:
        for text,typ,cc,city,want in CASES:
            pg=b.new_page(viewport={'width':w,'height':h}); e=[]; pg.on('pageerror',lambda x:e.append(str(x)))
            pg.goto(U+'#/new/1'); pg.wait_for_selector('#text'); pg.fill('#text', text); pg.click('#next'); pg.wait_for_selector('#type')
            pg.select_option('#type', label=typ); pg.select_option('#country', cc); pg.wait_for_timeout(200); pg.select_option('#city', label=city); pg.wait_for_timeout(200)
            got=pg.eval_on_selector('#alcohol [aria-pressed="true"]','b=>b.dataset.v')
            check(n, got==want and not e, f'{typ} in {city} ("{text}"): starts with {got}, want {want}')
            pg.close()
    b.close()
print('FAILURES:', F or 'none')
