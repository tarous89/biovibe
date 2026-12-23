"""Dependency-free checks for the design, not an integration test of live services."""
from pathlib import Path
import sqlite3, math, json, statistics, random

HERE=Path(__file__).parent
seed=json.loads((HERE/'../../game/content.json').read_text())
db=sqlite3.connect(':memory:', isolation_level=None)
db.execute('PRAGMA foreign_keys=ON')
db.executescript((HERE/'schema.sql').read_text())

def add(table,*values):
    db.execute('INSERT INTO '+table+' VALUES ('+','.join(['?']*len(values))+')',values)

def reject(table,*values):
    try:
        add(table,*values)
    except sqlite3.IntegrityError:
        return
    raise AssertionError('Expected rejection on '+table)

add('content_release','v1','c',1,'1','sha','{}','{}',1,'editor')
for i in ('a','b'):
    add('player',i,'sub'+i,'active',0)
    add('company','run'+i,i,'v1','active','{}',0,1,1,None)
    add('balance','wallet'+i,i,None,'paid_cash',0,0)
reject('company','again','a','v1','active','{}',0,1,1,None)
reject('balance','wrong','b','runa','hype',0,0)
reject('balance','negative','a','runa','earned_cash',-1,0)
reject('balance','duplicate','a',None,'paid_cash',0,0)
add('command_log','a','cmd','runa','assign','digest',0,'{}',1)
reject('command_log','a','cmd','runa','assign','digest',0,'{}',2)
add('store_pack','family','Rich In-Laws','price_demo','usd',199,3000,'1.1',False)
add('purchase','p','a','runa','pay','family','price_demo','usd',199,3000,'test','cs1','pi1','paid',1,2)
add('provider_event','e1','checkout.session.completed','cs1','p','done',1,1,None,2)
reject('provider_event','e1','checkout.session.completed','cs1','p','done',1,1,None,2)
add('ledger_entry','l1','a','walleta',1,'p','purchase_credit','p',None,3000,3000,2)
reject('ledger_entry','l2','a','walleta',2,'second','purchase_credit','p',None,3000,6000,3)
reject('ledger_entry','l3','b','walletb',1,'other','purchase_credit','p',None,3000,3000,3)
for worker in ('x','y'):
    add('inventory','runa',worker,'hire','scientist','active',None,None,'{}')
for i,stage,worker in [('1','4','x'),('2','4','y'),('3','5','x'),('4','5','y')]:
    add('quote','runa',i,0,stage,i,'lean',200)
    add('offer','runa',i,0,worker,100,60,10,'{}')
    fn=reject if i in ('2','3') else add
    fn('job','runa',i,i,stage,i,0,worker,worker,'running',100,55,0,60,None,None)
assert not db.execute('pragma foreign_key_check').fetchall()
print('Portable constraints passed on SQLite. PostgreSQL and provider tests remain release gates.')

jobs=seed['jobs']
assert len(jobs)==34 and len(seed['levels'])==10 and len(seed['studies'])==24
assert all(len(j['routes'])==3 and j['routes'][0]=='founder' for j in jobs)
assert seed['rules']['cash']==3000
print('Stage | founder seconds | specialist seconds | proposed specialist seconds')
for n in range(1,11):
    t=[j['seconds'] for j in jobs if j['stage']==n]
    f=seed['workers']['contract']['factor']
    print(n,sum(t),sum(math.ceil(x*f) for x in t),sum(math.ceil(x*max(f,{1:.58,2:.67}.get(n,0))) for x in t))

# Sensitivity check. Sequential play, lean branch, no spending except quotes.
# Use the shipped durations. Ignore hype discounts, parallelism and time spent
# reading, pitching, or fixing incidents. Resolve immediately, include delay.
def run(policy,rng):
    cash=seed['rules']['cash']
    total=paid=incidents=0
    for job in jobs:
        route=job['routes'][policy]
        worker=seed['workers'][route]
        price=math.floor(job['base']*worker['cost']+.5)
        if price>cash: worker=seed['workers']['founder']; price=0
        cash-=price
        paid+=int(price>0)
        total+=math.ceil(job['seconds']*worker['factor'])
        if rng.random()<worker['risk']/100:
            total+=seed['events'][worker['event']]['delay']
            incidents+=1
    return total,paid,incidents,cash
for route in range(3):
    runs=[run(route,random.Random(i)) for i in range(1000)]
    print('Route',route,'mean seconds, paid bookings, incidents, cash left',*[round(statistics.mean(c),2) for c in zip(*runs)])

