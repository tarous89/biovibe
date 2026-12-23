"""Offline checks for draft publication, tools, event ingestion and drop-off views."""
import json, sqlite3, server
db=sqlite3.connect(':memory:')
server.init(db)
def bundle():
    return json.loads(db.execute('select bundle from release join live on id=version').fetchone()[0])
v1=bundle()
assert len(v1['jobs'])==34
assert db.execute('select count(*) from assignment_options').fetchone()[0]==102
db.execute("""update definition set body=json_set(body,'$.seconds',27) where kind='jobs' and ref='1.1'""")
assert bundle()==v1
with db: server.publish(db)
v2=bundle()
assert v2['jobs'][0]['seconds']==27 and v2['release']!=v1['release']
try:
    with db:
        db.execute("""update definition set body=json_set(body,'$.routes[1]','missing') where kind='jobs'""")
        server.publish(db)
    raise AssertionError('Invalid draft published')
except ValueError: pass
assert bundle()==v2
e=dict(session='a',seq=1,run='r',release=v2['release'],at=100,action='view',screen='stage',stage=1,task='1.1',worker='',game=-1,cash=3000,hype=0)
with db: server.receive(db,[e,e])
assert db.execute('select count(*) from activity').fetchone()[0]==1
db.execute('update activity set received=unixepoch()-90000')
assert db.execute('select sum(runs) from quiet_runs').fetchone()[0]==1
server.receive(db,[dict(e,seq=2,at=105,action='job_start')])
db.execute('update activity set received=unixepoch()-90000')
assert db.execute('select count(*) from quiet_runs').fetchone()[0]==0
try:
    server.receive(db,[dict(e,name='no')])
    raise AssertionError('Name accepted')
except ValueError: pass
print('Database checks passed')
