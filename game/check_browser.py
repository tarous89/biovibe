"""Integration checks against a running local server. Requires Playwright Chromium."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None,args=['--no-sandbox'])
 p=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on("response", lambda r:errors.append(str(r.status)) if r.status>=400 else None)
 p.set_default_timeout(2200)
 p.add_init_script('''window.epoch=0;let real=Date.now.bind(Date); Date.now=()=>real()+epoch; Math.random=()=>.95''')
 p.goto(os.getenv('URL','http://127.0.0.1:8000/'))
 p.wait_for_selector('#name')
 def state():return p.evaluate("JSON.parse(localStorage[Object.keys(localStorage).find(x=>x.startsWith('biovibe.garage.')&&!x.endsWith('events'))])")
 def click(s):
  for a in s.split():
   el=p.locator('button[data-a="'+a+'"]:visible').last
   try: el.click()
   except:
    print('Failure at',a,errors,p.locator('body').inner_text()[-480:]);raise
   if a in ('keep','pass'):p.wait_for_timeout(90)
 def skip(ms):
  p.evaluate('ms=>epoch+=ms',ms)
  p.wait_for_timeout(580)
 click('guide pref4 dismiss gender1 look7')
 p.fill('#name','Test Founder')
 p.fill('#age','44')
 click('launch')
 assert state()['hero']['name']=='Test Founder' and state()['money']==3000
 assert p.locator('.actor').count()==1
 click('decide take0 assign0 to3')
 assert p.locator('[data-a="cat1"]').count()==0
 click('inspect1 pause to3 study1 read1 retry read0 dismiss to0 inspect1 resume')
 skip(50000)
 assert state()['cleared']==['1.1'] and state()['money']==2650
 click('dismiss to2 result1x0 dismiss to0 decide take0 assign1 to3 cat0 pick0')
 skip(60000)
 assert len(state()['cleared'])==2
 click('next pick0 next pick0 next dismiss to3 cat1 stop pick0 next dismiss to3 cat3 keep pass keep offer0 hire dismiss')
 assert state()['hired']==0
 click('decide take0 assign1')
 assert state()['work'][0]['id']=='hire0'
 p.reload();p.wait_for_selector('.worktile')
 skip(300000)
 assert len(state()['cleared'])==3
 click('dismiss to3 cat4 word0 word1 word2 publish tap0 tap1 tap2')
 assert state()['posted']
 click('dismiss to1 stage2 take0 dismiss to0')
 p.evaluate('Math.random=()=>.001')
 click('decide take0 assign2')
 skip(150000)
 assert state()['work'][0]['issue']
 click('fix')
 skip(180000)
 assert len(state()['cleared'])==4
 click('dismiss')
 p.evaluate('Math.random=()=>.99')
 print('Founder, hiring, marketing, timers, interruption and risk passed',errors,flush=True)
 for i in range(4,34):
  click('decide take0 assign0')
  if i==13:
   click('to1 stage5 take0 assign2')
   assert len(state()['work'])==2
  skip(25000000)
  click('dismiss to0')
  if state()['won']:break
 assert len(state()['cleared'])==34 and state()['won']
 print('All 34 milestones complete',flush=True)
 p.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
 p.wait_for_function("""() => Object.keys(localStorage).filter(k=>k.endsWith('-events')).every(k=>JSON.parse(localStorage[k]).length===0)""",timeout=12000)
 assert not errors,errors
 b.close()
