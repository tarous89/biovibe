"""Local playtest server. Python 3.10+ and SQLite 3.38+."""
import argparse, hashlib, json, os, re, sqlite3, time
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit
from mimetypes import guess_type

ROOT = Path(__file__).parent
DB = os.environ.get('GAME_DB',str(ROOT/'playtest.sqlite'))
def compact(obj):
    return json.dumps(obj,ensure_ascii=False,separators=(',',':'),allow_nan=False)

def connect():
    db=sqlite3.connect(DB,timeout=10)
    db.execute('PRAGMA foreign_keys=ON')
    return db

def init(db):
    db.executescript((ROOT/'schema.sql').read_text())
    if db.execute('select count(*) from collection').fetchone()[0]:
        return
    with db:
        for kind,values in json.loads((ROOT/'content.json').read_text()).items():
            array=isinstance(values,list)
            db.execute('insert into collection values (?,?)',(kind,'array' if array else 'object'))
            for pos,(ref,body) in enumerate(enumerate(values) if array else values.items()):
                if array and isinstance(body,dict):
                    ref=body.get('id',ref)
                db.execute('insert into definition values(?,?,?,?)',(kind,str(ref),pos,compact(body)))
        publish(db)

def require(condition,msg):
    if not condition: raise ValueError(msg)

def publish(db):
    data={}
    for kind,shape in db.execute('select kind,shape from collection'):
        rows=db.execute('select ref,body from definition where kind=? order by ordinal',(kind,)).fetchall()
        data[kind]=[json.loads(x) for k,x in rows] if shape=='array' else {k:json.loads(x) for k,x in rows}
    seed=json.loads((ROOT/'content.json').read_text())
    require(seed.keys()<=data.keys(),'Missing collection')
    for k in ('G','Q','config','cards','activities','investors','wordsNew','badgePeople','staff'):
        require(len(data[k])>=len(seed[k]),k)
    require(data['rules']['cash']>=0 and data['rules']['decayHours']>0,'Invalid rules')
    for i,level in enumerate(data['levels'],1):
        require(level['id']==i and all(0<x<i for x in level['requires']),'Level order or prerequisite')
        require(any(j['stage']==i for j in data['jobs']),'Empty stage')
    for w in data['workers'].values():
        require(w['event'] in data['events'] and w['cost']>=0 and w['factor']>0 and 0<=w['risk']<=100,'Worker values')
    require(len({j['id'] for j in data['jobs']})==len(data['jobs']),'Duplicate task')
    for j in data['jobs']:
        require(1<=j['stage']<=len(data['levels']) and len(j['choice'])==7 and len(j['hype'])==2 and j['seconds']>0 and j['base']>=0,'Task '+j['id'])
        require(len(set(j['routes']))==len(j['routes'])==3 and j['routes'][0]=='founder' and all(k in data['workers'] for k in j['routes']),'Routes '+j['id'])
        require(all(0<=i<len(data['studies']) for i in j['clues']) and 0<=j['bonus']<len(data['cards']),'Task links')
    for a in data['studies']:
        require(len(a)==10 and 1<=int(a[0])<=len(data['levels']) and int(a[2])>=0,'Study')
    require(len(data['reportClues'])==len(data['studies']),'Report clues')
    require('<' not in compact(data),'Catalogue accepts plain text only')
    version=hashlib.sha256(compact(data).encode()).hexdigest()[:16]
    data['release']=version
    db.execute('insert or ignore into release(id,bundle) values(?,?)',(version,compact(data)))
    db.execute('insert or replace into live values(1,?)',(version,))
    return version

TEXT=set('session run release action screen task worker from decision'.split())
NUM=set('seq at stage game cash hype choice cost duration risk deltaCash deltaHype previousStage previousGame round question study investor cv correct variant'.split())
def receive(db,rows):
    require(type(rows)==list and 0<len(rows)<=40,'batch')
    for e in rows:
        require(type(e)==dict and e.keys()<=TEXT|NUM,'fields')
        for k,v in e.items():
            if k in TEXT: require(isinstance(v,str) and re.fullmatch(r'[A-Za-z0-9._ -]{0,80}',v),'string')
            else: require(v is None or isinstance(v,(int,float)) and abs(v)<10**16,'number')
        cols='session seq run release at action screen stage task worker game cash hype'.split()
        db.execute('insert or ignore into activity(session,seq,run,version,client_ms,action,screen,stage,task,worker,game,cash,hype,detail) values(?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
            [e[k] for k in cols]+[compact({k:v for k,v in e.items() if k not in cols})])
    db.execute('delete from activity where received<unixepoch()-30*86400')

class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def do_GET(self):
        path=urlsplit(self.path).path
        if path=='/content.json':
            with connect() as db:
                version,body=db.execute('select version,bundle from live join release on version=id').fetchone()
            etag='"'+version+'"'
            if self.headers.get('If-None-Match')==etag:
                self.send_response(304); self.end_headers();return
            self.send_response(200);self.send_header('ETag',etag)
            self.send_header('Cache-Control','no-cache')
            buf=body.encode()
        elif path in ('/','/index.html','/game.js','/style.css','/assets/garage.png','/assets/faces.png','/assets/rooms.png'):
            buf=(ROOT/(path.strip('/') or 'index.html')).read_bytes()
            self.send_response(200)
        else:
            self.send_error(404);return
        self.send_header('Content-Type',(guess_type(path)[0] or 'text/html')+'; charset=utf-8')
        self.send_header('Content-Length',str(len(buf)))
        self.end_headers();self.wfile.write(buf)
    def do_POST(self):
        if self.path!='/events' or self.headers.get_content_type()!='application/json' or self.headers.get('Sec-Fetch-Site','same-origin')!='same-origin':
            self.send_error(403);return
        try:
            n=int(self.headers.get('Content-Length',0))
            require(0<n<=64000,'size')
            with connect() as db: receive(db,json.loads(self.rfile.read(n)))
        except (ValueError,TypeError,KeyError,sqlite3.Error):
            self.send_error(400);return
        self.send_response(204);self.end_headers()

if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('action',nargs='?',choices=['serve','publish','init','report'],default='serve')
    args.add_argument('--port',type=int,default=8000)
    opt=args.parse_args()
    with connect() as db:
        init(db)
        db.execute('delete from activity where received<unixepoch()-30*86400')
        if opt.action=='publish':
            db.execute('BEGIN IMMEDIATE') if not db.in_transaction else None
            print(publish(db))
        if opt.action=='report':
            for name in ['step_funnel','quiet_runs','first_answers']:
                print(name)
                for row in db.execute('select * from '+name): print(*row)
    if opt.action=='serve':
        print('Local playtest at http://127.0.0.1:'+str(opt.port),flush=True)
        ThreadingHTTPServer(('127.0.0.1',opt.port),Handler).serve_forever()
