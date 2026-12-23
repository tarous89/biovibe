"""Dependency-free checks for the design, not an integration test of live services."""
from pathlib import Path
import sqlite3, math, json, statistics, random

HERE=Path(__file__).parent
seed=json.loads((HERE/'../../game/content.json').read_text())
config=json.loads((HERE/'balance.json').read_text())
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
packs=config['packages']
assert [v['priceMinor'] for v in packs]==[499,999,1999,4999]
for v in packs:
    add('store_pack',v['sku'],v['name'],'price_demo_'+v['sku'],'usd',v['priceMinor'],v['gameCash'],v['after'],False)
price,units=packs[0]['priceMinor'],packs[0]['gameCash']
add('purchase','p','a','runa','pay','envelope','price_demo_envelope','usd',price,units,'test','cs1','pi1','paid',1,2)
add('provider_event','e1','checkout.session.completed','cs1','p','done',1,1,None,2)
reject('provider_event','e1','checkout.session.completed','cs1','p','done',1,1,None,2)
add('ledger_entry','l1','a','walleta',1,'p','purchase_credit','p',None,units,units,2)
reject('ledger_entry','l2','a','walleta',2,'second','purchase_credit','p',None,units,2*units,3)
reject('ledger_entry','l3','b','walletb',1,'other','purchase_credit','p',None,units,units,3)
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
print('Stage | founder seconds | Garage specialist | v1 lead without helpers')
for n in range(1,11):
    t=[j['seconds'] for j in jobs if j['stage']==n]
    f=seed['workers']['contract']['factor']
    print(n,sum(t),sum(math.ceil(x*f) for x in t),sum(math.ceil(x*max(f,config['leadMinBpsByStage'].get(str(n),0)/10000)) for x in t))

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


# Design contract for job staffing and rankings. Fixtures are intentionally tiny.
def factor(lead,n):
    return max(config['minEffectiveBps'],lead*(10000-config['helperReductionBps'][n])//10000)
def remaining(base,lead,n,done=0):
    return math.ceil(base*factor(lead,n)*(1-done)/10000)

assert [remaining(3600,10000,n) for n in range(6)]==[3600,2880,2160,1440,900,360]
assert remaining(3600,10000,5,.5)==180
assert remaining(85,10000,1)==68
assert remaining(3600,2800,4)==remaining(3600,2800,5)==360
assert sum(math.ceil(2500*.5*config['supportFeeBps'][role]/10000)
           for role in ['employee']*3+['ai']*2)==550
for job in jobs:
    for role in seed['workers'].values():
        lead=max(round(10000*role['factor']),config['leadMinBpsByStage'].get(str(job['stage']),0))
        durations=[remaining(job['seconds'],lead,n) for n in range(6)]
        assert durations==sorted(durations,reverse=True)
        assert durations[-1]==math.ceil(job['seconds']/10)
add('resource_reservation','runa','x','1',None,'lead',1)
reject('resource_reservation','runa','x','4',None,'helper',2)
add('inventory','runa','ai1','ai','reader','active',None,None,'{}')
add('resource_reservation','runa','ai1','4',None,'helper',2)
reject('resource_reservation','runa','ai1','1',None,'helper',2)
reject('job_progress','runa','1',0,60000,10000,999,0,1)

for player in ('a','b','c'):
    if player=='c':
        add('player','c','subc','active',0)
        add('company','runc','c','v1','active','{}',0,1,1,None)
    add('public_profile',player,'Alias'+player,True,1,1)
    finish=201 if player=='c' else 101
    db.execute("UPDATE company SET status='won',ended_ms=? WHERE player_id=?",(finish,player))
    add('competition_state','run'+player,'01','season',False,None,None)
    add('finish_result','run'+player,'e'+player,finish,301,'eligible',True,True)
def ranks(track):
    return db.execute('SELECT player_id,position_no FROM standings WHERE track=? ORDER BY player_id',(track,)).fetchall()
assert ranks('open')==ranks('bootstrapped')==[('a',1),('b',1),('c',3)]
add('ledger_entry','l4','a','walleta',2,'job','game_spend',None,'runa',-500,units-500,4)
assert ranks('bootstrapped')==[('b',1),('c',2)] and len(ranks('open'))==3
add('company','second','b','v1','won','{}',0,1,2,70)
add('competition_state','second','01','season',True,None,None)
add('finish_result','second','best',70,310,'eligible',True,True)
assert ranks('open')==[('a',2),('b',1),('c',3)]
db.execute("UPDATE public_profile SET visible=FALSE WHERE player_id='b'")
assert ranks('open')==[('a',1),('c',2)] and ranks('bootstrapped')==[('c',1)]
assert not db.execute('PRAGMA foreign_key_check').fetchall()
print('Pack pricing, acceleration bounds, resource contention, board eligibility, ties, best run and withdrawal passed.')

