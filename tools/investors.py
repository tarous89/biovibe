"""The investors and the in-laws, faces 86 to 106. tools/faces.py puts them into app/assets/actors2.webp.

Drawn at the size of the game, 76 x 76, with one ink. Each has three frames: calm, eyes closed, talking.
P.f is the frame: eye() closes in frame 1, smile() opens in frame 2, TALK is the mouth of everybody else.
Needs Pillow and numpy.
"""
from PIL import Image, ImageDraw
import numpy as np
N=76; S=6; INK=(23,27,46)
hx=lambda c: tuple(int(c[i:i+2],16) for i in (1,3,5))
mix=lambda a,b,t: tuple(int(a[i]*(1-t)+b[i]*t) for i in range(3))
def sh(m,dx,dy):
    o=np.zeros_like(m); H=N
    o[max(0,dy):H+min(0,dy),max(0,dx):H+min(0,dx)]=m[max(0,-dy):H+min(0,-dy),max(0,-dx):H+min(0,-dx)]; return o
class P:
    def __init__(s,f=0): s.a=np.zeros((N,N,4),np.uint8); s.f=f
    def mask(s,f):
        im=Image.new('L',(N*S,N*S),0); f(ImageDraw.Draw(im)); return np.asarray(im.resize((N,N),Image.BOX))>127
    def put(s,m,c,ink=True,shade=True,k=.24,clip=None):
        c=hx(c) if isinstance(c,str) else c
        if clip is not None: m=m&clip
        if ink:
            d=m|sh(m,1,0)|sh(m,-1,0)|sh(m,0,1)|sh(m,0,-1); s.a[d]=INK+(255,)
        s.a[m]=c+(255,)
        if shade:
            s.a[m&~sh(m,-3,-2)]=mix(c,(40,20,70),k)+(255,)
            s.a[m&~sh(m,2,2)]=mix(c,(255,255,255),.35)+(255,)
        return m
    def el(s,cx,cy,rx,ry,c,**k): return s.put(s.mask(lambda d:d.ellipse([(cx-rx)*S,(cy-ry)*S,(cx+rx)*S,(cy+ry)*S],fill=255)),c,**k)
    def po(s,pts,c,**k): return s.put(s.mask(lambda d:d.polygon([(x*S,y*S) for x,y in pts],fill=255)),c,**k)
    def rr(s,x,y,w,h,r,c,**k): return s.put(s.mask(lambda d:d.rounded_rectangle([x*S,y*S,(x+w)*S,(y+h)*S],r*S,fill=255)),c,**k)
    def r(s,x,y,w,h,c): s.a[max(0,y):max(0,y+h),max(0,x):max(0,x+w)]=(hx(c) if isinstance(c,str) else c)+(255,)
    def ln(s,pts,c=INK,w=2):
        m=s.mask(lambda d:d.line([(x*S,y*S) for x,y in pts],fill=255,width=int(w*S),joint='curve')); s.a[m]=(hx(c) if isinstance(c,str) else c)+(255,)
    def eye(s,x,y,look=0,lid=0,r=3,skin='#f2b98c',white='#ffffff'):
        if s.f==1: s.ln([(x-r,y),(x-r*.4,y+1.5),(x+r*.4,y+1.5),(x+r,y)]); return
        s.el(x,y,r,r+.5,white,shade=False); s.r(int(x-1+look),int(y-1),3,3,INK); s.r(int(x-1+look),int(y-1),1,1,'#ffffff')
        if lid: s.r(int(x-r),int(y-r-1),int(2*r)+1,int(lid),skin); s.r(int(x-r),int(y-r-1+lid),int(2*r)+1,1,INK)
SK='#f6bd92'; SK2='#e0935f'; SK3='#a9663d'; SK4='#ffd3b0'
def head(p,cx,cy,rx,ry,skin,ears=True,jaw=0):
    if ears:
        for e in(-1,1): p.el(cx+e*rx,cy+3,3.5,5,skin)
    if jaw: return p.po([(cx-rx*.8,cy-ry),(cx+rx*.8,cy-ry),(cx+rx,cy-ry*.5),(cx+rx,cy+ry*.3),(cx+rx*jaw,cy+ry),(cx-rx*jaw,cy+ry),(cx-rx,cy+ry*.3),(cx-rx,cy-ry*.5)],skin)
    return p.el(cx,cy,rx,ry,skin)
def blush(p,xs,y,c='#ef8a78'):
    for x in xs: p.r(x-2,y,5,2,c)
def nose(p,x,y,skin,w=5,h=6): 
    p.el(x,y,w/2+.5,h/2+.5,mix(hx(skin),(220,70,60),.25))
def body(p,c,w=54,top=60): return p.rr(38-w/2,top,w,30,9,c)
def suit(p,c,shirt='#ffffff',tie='#e0453f',w=56,top=60):
    body(p,c,w,top); p.po([(29,top-1),(47,top-1),(38,76)],shirt,shade=False); p.po([(35.5,top+1),(40.5,top+1),(41,76),(35,76)],tie,shade=False)
def smile(p,x,y,w=8,open_=False,c='#ffffff'):
    if p.f==2 and open_: p.ln([(x-w*.6,y+1),(x+w*.6,y+1)]); return
    if p.f==2: p.el(x,y+2,w*.5,3,'#7a1f2b',shade=False); return
    if open_: p.po([(x-w,y),(x+w,y),(x+w*.6,y+6),(x-w*.6,y+6)],'#7a1f2b',shade=False); p.r(int(x-w+1),int(y),int(2*w-2),2,c)
    else: p.ln([(x-w,y),(x-w*.4,y+2.5),(x+w*.4,y+2.5),(x+w,y)])
def frown(p,x,y,w=6): p.ln([(x-w,y+2),(x-w*.4,y),(x+w*.4,y),(x+w,y+2)])
def shades(p,x,y,c='#2b2350',w=13,h=8,gap=2,g='#7fd6ff'):
    for e in(-1,1):
        X=x+e*(w/2+gap/2); p.rr(X-w/2,y-h/2,w,h,2.5,c,shade=False); p.r(int(X-w/2+2),int(y-h/2+1),4,2,g)
    p.ln([(x-gap,y-1),(x+gap,y-1)],w=2)
def glasses(p,x,y,r=7,c=INK,fill=None,gap=16):
    for e in(-1,1):
        X=x+e*gap/2
        m=p.mask(lambda d:d.ellipse([(X-r)*S,(y-r)*S,(X+r)*S,(y+r)*S],fill=255)); i=p.mask(lambda d:d.ellipse([(X-r+1.6)*S,(y-r+1.6)*S,(X+r-1.6)*S,(y+r-1.6)*S],fill=255))
        p.a[m&~i]=(hx(c) if isinstance(c,str) else c)+(255,)
D={}
def ch(name,bg):
    def f(fn): D[name]=(bg,fn); return fn
    return f

@ch('parents','#ffb35c')
def _(p):
    p.rr(2,60,38,30,8,'#7b5bb5'); p.rr(38,60,38,30,8,'#3f7f6d')
    p.el(21,34,18,21,'#d9d4e6'); p.el(21,17,9,8,'#d9d4e6'); head(p,21,41,14,17,SK); p.po([(7,32),(12,23),(30,23),(35,32),(26,28),(16,28)],'#d9d4e6')
    p.eye(16,41,1,skin=SK); p.eye(26,41,0,skin=SK); glasses(p,21,41,6,'#c2477a',gap=11); nose(p,21,47,SK,4,4); smile(p,21,52,5); blush(p,[12,29],49); p.r(13,59,16,2,'#ffffff')
    head(p,55,38,15,19,SK2); p.el(41,33,3,6,'#8d93a8'); p.el(69,33,3,6,'#8d93a8'); p.eye(50,37,-1,skin=SK2); p.eye(61,37,-1,skin=SK2); p.ln([(45,30),(54,31)],'#8d93a8',3); p.ln([(58,31),(66,30)],'#8d93a8',3); nose(p,55,43,SK2,7,7); p.po([(44,48),(55,45),(66,48),(64,53),(55,50),(46,53)],'#8d93a8'); p.r(52,20,2,4,INK); p.r(56,19,2,4,INK)
@ch('gwynna','#b7ecd6')
def _(p):
    body(p,'#ff6fa3',44); p.el(38,26,25,21,'#f2c14b'); p.el(38,7,11,8,'#f2c14b'); head(p,38,38,19,21,SK4)
    p.po([(17,33),(19,20),(38,14),(57,20),(59,33),(48,25),(28,25)],'#f2c14b'); p.rr(17,24,42,6,2,'#4cc9b0'); p.r(24,26,3,2,'#ffffff'); p.r(36,26,3,2,'#ffffff'); p.r(48,26,3,2,'#ffffff')
    for x in(30,46): p.ln([(x-5,39),(x-2,41.5),(x+2,41.5),(x+5,39)]); p.r(x-6,37,2,2,INK); p.r(x+4,37,2,2,INK)
    nose(p,38,46,SK4,4,4); p.el(38,53,4,2.5,'#e0453f',shade=False); blush(p,[26,50],47)
    p.el(14,62,5,7,SK4); p.el(62,62,5,7,SK4); p.el(17,57,3,3,SK4); p.el(59,57,3,3,SK4)
@ch('satoshi','#c9b6ff')
def _(p):
    body(p,'#2b2f4a',62); head(p,38,36,23,24,SK2,jaw=.75); p.po([(14,30),(17,9),(58,7),(62,30),(56,19),(20,20)],'#4a3324')
    p.po([(16,44),(22,49),(54,49),(60,44),(56,59),(38,64),(20,59)],'#4a3324'); shades(p,38,33,'#f4b93a',17,10,2,'#fff3b0'); nose(p,38,41,SK2,9,8); smile(p,38,51,9,True); p.r(41,51,3,2,'#ffcf47')
    p.ln([(18,63),(28,71),(38,73),(48,71),(58,63)],'#ffcf47',3.4); p.el(38,71,6.5,6,'#ffcf47'); p.r(36,67,2,8,INK); p.r(39,68,2,2,INK); p.r(39,71,2,2,INK)
@ch('cathie','#a9d8ff')
def _(p):
    p.po([(2,72),(0,38),(8,30),(20,48),(24,72)],'#ffffff'); p.po([(74,72),(76,38),(68,30),(56,48),(52,72)],'#ffffff'); body(p,'#eaf3ff',38)
    p.el(38,32,24,23,'#9a4f2c'); p.el(18,46,8,12,'#9a4f2c'); p.el(58,46,8,12,'#9a4f2c'); head(p,38,39,17,20,SK3,ears=False); p.po([(20,36),(23,20),(38,16),(53,20),(56,36),(46,26),(34,29)],'#9a4f2c')
    p.eye(31,40,1,2,4,SK3); p.eye(45,40,1,2,4,SK3); nose(p,38,46,SK3,4,4); p.po([(32,51),(38,50),(44,51),(38,56)],'#d23b5e',shade=False)
    m=p.mask(lambda d:d.ellipse([22*S,1*S,54*S,11*S],fill=255)); i=p.mask(lambda d:d.ellipse([27*S,4*S,49*S,8*S],fill=255)); p.put(m&~i,'#ffcf47')
    p.rr(8,62,18,12,1,'#8fe08a'); p.el(17,68,3,3,'#2f9a4f',shade=False)
@ch('barren','#d8e6a8')
def _(p):
    suit(p,'#5b4a7d','#ffffff','#2b2350'); head(p,38,42,20,19,SK); p.rr(22,1,32,22,2,'#2b2350'); p.r(22,16,32,4,'#e0453f'); p.rr(14,21,48,5,2,'#2b2350')
    p.el(18,40,4,9,'#ffffff'); p.el(58,40,4,9,'#ffffff'); p.eye(30,38,0,3,3,SK); p.eye(47,38,0,0,4,SK); m=p.mask(lambda d:d.ellipse([40*S,31*S,54*S,45*S],fill=255)); i=p.mask(lambda d:d.ellipse([42*S,33*S,52*S,43*S],fill=255)); p.a[m&~i]=hx('#f4b93a')+(255,); p.ln([(53,42),(57,52),(54,64)],'#f4b93a',1.5)
    p.ln([(24,31),(34,33)],'#ffffff',3); nose(p,38,46,SK,9,9); p.po([(38,51),(28,48),(14,47),(18,55),(30,57),(38,54),(46,57),(58,55),(62,47),(48,48)],'#ffffff'); p.r(35,58,6,2,INK)
@ch('why','#ffd98a')
def _(p):
    suit(p,'#7a5230','#fff1d0','#3f7f6d',58); head(p,38,38,24,23,SK2); p.po([(12,38),(9,6),(24,16),(38,21),(52,16),(67,6),(64,38),(58,24),(38,27),(18,24)],'#8b5a34')
    p.po([(14,25),(36,32),(35,36),(16,31)],'#5f3a1f'); p.po([(62,25),(40,32),(41,36),(60,31)],'#5f3a1f')
    for x in(27,49): p.el(x,39,9.5,9.5,'#ffcf47'); p.el(x,39,7,7,'#ffffff',ink=False,shade=False); p.el(x,39,4,4,INK,ink=False,shade=False); p.r(x-2,36,2,2,'#ffffff')
    p.po([(34,43),(42,43),(38,54)],'#f28c28'); p.r(35,57,7,2,INK)
@ch('softbonk','#ffc4e4')
def _(p):
    body(p,'#6a7fdb',58); p.rr(27,58,22,20,2,'#dfe7ff',shade=False); p.r(37,58,2,18,INK); p.r(16,68,7,5,'#ffcf47')
    head(p,38,42,20,20,SK4,jaw=.7); p.po([(16,40),(15,22),(26,16),(50,14),(61,24),(60,40),(55,29),(22,30)],'#ff8fc8'); p.po([(26,16),(40,13),(50,14),(44,29),(34,29)],'#8fd3ff',ink=False)
    p.po([(33,20),(43,20),(39,0)],'#ffe27a'); p.ln([(35,15),(42,13)],'#d79a1e',1.6); p.ln([(36.5,9),(41,7.5)],'#d79a1e',1.6)
    p.eye(30,40,1,0,4,SK4); p.eye(46,40,1,0,4,SK4); p.r(24,33,9,2,'#b5478a'); p.r(42,33,9,2,'#b5478a'); nose(p,38,46,SK4,4,5); smile(p,38,51,10,True); p.r(28,51,20,3,'#ffffff')
@ch('a15z','#ffd36b')
def _(p):
    body(p,'#3a3f58',56); p.ln([(30,62),(29,73)],'#ffffff',2); p.ln([(46,62),(47,73)],'#ffffff',2); p.el(38,42,26,24,'#3a3f58'); head(p,38,42,20,21,SK2,ears=False)
    p.po([(18,36),(20,18),(56,16),(58,36),(50,27),(40,30),(30,26)],'#23233a'); p.rr(13,29,50,17,5,'#f4f6ff'); p.rr(18,32,40,11,3,'#1b1f3a',shade=False)
    for i,c in enumerate(['#f4573f','#ffcf47','#4cc38a']): p.r(23+i*12,39-i*3,7,3+i*3,c)
    nose(p,38,48,SK2,6,5); smile(p,38,53,9,True)
@ch('sequel','#8fd3ff')
def _(p):
    p.po([(10,76),(4,56),(22,54),(54,54),(72,56),(66,76)],'#e0453f'); p.rr(17,57,42,30,8,'#6a4fc4'); p.el(38,67,9,8,'#ffcf47'); 
    for x,y,w,h in[(34,63,8,2),(40,65,2,2),(36,67,5,2),(34,69,2,2),(34,71,8,2)]: p.r(x,y,w,h,'#c92d2d')
    head(p,38,34,20,23,SK,jaw=.78); p.po([(17,32),(16,11),(30,4),(54,6),(61,18),(59,32),(55,20),(42,20),(34,16),(22,21)],'#23233a'); p.ln([(40,20),(37,25),(41,27),(43,24)],'#23233a',2.6)
    p.po([(18,27),(36,29),(40,29),(58,27),(57,36),(45,38),(38,33),(31,38),(19,36)],'#e0453f'); p.el(29,32,3.5,3,'#ffffff',shade=False); p.el(47,32,3.5,3,'#ffffff',shade=False); p.r(29,31,3,3,INK); p.r(47,31,3,3,INK)
    nose(p,38,39,SK,5,5); smile(p,38,45,10,True); p.r(29,45,18,4,'#ffffff'); p.r(37,54,3,3,mix(hx(SK),(60,20,40),.4)); p.r(52,46,4,2,'#ffffff')
@ch('fee','#7fd6e8')
def _(p):
    suit(p,'#23233a','#ffffff','#e0453f',58); p.po([(38,0),(52,20),(28,20)],'#5d7fa3'); p.el(38,38,25,24,'#7ea3c7'); p.po([(14,42),(62,42),(56,58),(38,64),(20,58)],'#e9f2fa',ink=False)
    p.eye(26,32,1,0,4,'#7ea3c7'); p.eye(50,32,-1,0,4,'#7ea3c7'); p.ln([(19,25),(32,29)],INK,3); p.ln([(57,25),(44,29)],INK,3); p.r(35,38,2,2,INK); p.r(40,38,2,2,INK)
    o=3 if p.f==2 else 0; p.po([(19,45),(57,45),(50,55+o),(38,58+o),(26,55+o)],'#7a1f2b',shade=False)
    for x in(22,28,34,40,46,52): p.po([(x,45),(x+5,45),(x+2.5,51)],'#ffffff',ink=False,shade=False)
    for x in(29,35,41): p.po([(x,55+o),(x+5,55+o),(x+2.5,51+o)],'#ffffff',ink=False,shade=False)
    p.rr(60,58,14,10,1,'#8fe08a'); p.el(67,63,2.5,2.5,'#2f9a4f',shade=False)
    for y in(34,38,42): p.ln([(60,y),(56,y+3)],'#5d7fa3',1.6)
@ch('tiger','#ffb7a0')
def _(p):
    suit(p,'#3f7f6d','#ffffff','#5b4a7d',54,62); p.po([(12,6),(28,14),(16,30)],'#ff9d3c'); p.po([(64,6),(48,14),(60,30)],'#ff9d3c'); p.po([(15,11),(23,15),(17,23)],'#ffe3c2',ink=False,shade=False); p.po([(61,11),(53,15),(59,23)],'#ffe3c2',ink=False,shade=False)
    p.po([(22,12),(54,12),(66,34),(54,60),(38,68),(22,60),(10,34)],'#ff9d3c',shade=False); p.po([(38,12),(54,12),(66,34),(54,60),(38,68)],'#f08322',ink=False,shade=False); p.po([(24,42),(52,42),(48,60),(38,66),(28,60)],'#fff6e8',ink=False,shade=False); p.po([(38,42),(52,42),(48,60),(38,66)],'#e8dcc6',ink=False,shade=False)
    for q in([(34,12),(42,12),(38,24)],[(24,13),(30,13),(30,22)],[(46,13),(52,13),(46,22)],[(11,34),(21,37),(13,41)],[(65,34),(55,37),(63,41)],[(16,46),(25,47),(19,52)],[(60,46),(51,47),(57,52)]): p.po(q,INK,ink=False,shade=False)
    p.eye(28,33,1,0,4,'#ff9d3c'); p.eye(48,33,1,0,4,'#f08322'); p.po([(34,43),(42,43),(38,48)],'#e0457f',shade=False); p.ln([(38,48),(38,52)],INK,1.6); p.ln([(30,53),(34,55),(38,52),(42,55),(46,53)],INK,1.8)
    for y in(48,52): p.ln([(24,y),(8,y-3)],INK,1.2); p.ln([(52,y),(68,y-3)],INK,1.2)
    p.rr(57,58,16,17,1,'#ffffff'); p.ln([(60,63),(69,63)],w=1.4); p.ln([(60,68),(63,66),(66,70),(70,66)],'#2f67c4',1.6)
@ch('thrill','#cde8b0')
def _(p): # his portrait hangs upside down, see frames()
    body(p,'#34455f',56); p.po([(28,59),(48,59),(38,74)],'#e9e6f5',shade=False); p.po([(27,58),(33,58),(38,74),(24,70)],'#23304a'); p.po([(49,58),(43,58),(38,74),(52,70)],'#23304a'); head(p,38,36,19,23,SK4,jaw=.7)
    p.po([(18,30),(18,14),(28,7),(50,8),(58,16),(58,30),(52,20),(40,17),(24,21)],'#8a5f3c'); p.eye(30,36,-1,2,4,SK4); p.eye(46,36,-1,2,4,SK4); p.ln([(24,28),(34,30)],'#5f3f26',2.6); p.ln([(42,27),(52,25)],'#5f3f26',2.6); nose(p,38,43,SK4,6,7); p.ln([(31,51),(36,52),(44,50),(47,48)],INK,2)
@ch('dune','#8fe3d0')
def _(p):
    body(p,'#fff6e8',60); p.po([(24,60),(52,60),(38,74)],'#e8b85a'); head(p,38,46,21,18,SK3); p.po([(12,34),(17,20),(59,20),(64,34)],'#e8b85a'); 
    for x,h in((18,9),(32,4),(48,9)): p.rr(x-1,h,12,20,0,'#e8b85a'); p.r(x-1,h,3,3,'#8fe3d0'); p.r(x+4,h,3,2,'#8fe3d0'); p.r(x+3,h+7,3,5,'#8a5a30')
    p.r(37,0,2,6,INK); p.r(39,0,7,4,'#e0453f'); shades(p,38,42,'#23233a',16,9,2,'#ffb35c'); nose(p,38,50,SK3,7,6); smile(p,38,55,9,True); p.r(33,55,3,2,'#ffcf47')
@ch('enormous','#b9c8ff')
def _(p):
    p.rr(-6,30,88,60,16,'#4a5578'); p.po([(26,30),(50,30),(38,64)],'#ffffff',shade=False); p.po([(35,34),(41,34),(43,60),(38,66),(33,60)],'#e0453f'); p.po([(20,29),(27,29),(38,58),(22,48)],'#5f6c94'); p.po([(56,29),(49,29),(38,58),(54,48)],'#5f6c94')
    p.el(38,18,11,13,SK,); p.el(27,19,2.5,3.5,SK); p.el(49,19,2.5,3.5,SK); p.po([(27,14),(29,5),(47,5),(49,14),(43,9),(33,9)],'#8d93a8'); p.r(32,16,4,3,'#ffffff'); p.r(41,16,4,3,'#ffffff'); p.r(34,17,2,2,INK); p.r(43,17,2,2,INK); nose(p,38,21,SK,4,4); p.r(34,26,9,1,INK)
    p.rr(56,46,15,8,4,'#ffffff'); p.rr(63,46,8,8,4,'#e0453f'); p.r(57,59,12,2,'#c9d2ee')
@ch('melinda','#ffd9c2')
def _(p):
    body(p,'#e87f5f',54); p.rr(22,58,32,22,4,'#ffffff'); p.el(38,28,23,20,'#e9e6f5'); p.el(38,8,10,8,'#e9e6f5'); head(p,38,40,20,20,SK4); p.po([(17,34),(22,19),(38,15),(54,19),(59,34),(46,25),(30,25)],'#e9e6f5')
    for x in(30,46): p.ln([(x-4,41),(x,38),(x+4,41)],w=2)
    glasses(p,38,40,7.5,'#5b9cf0',gap=17); nose(p,38,47,SK4,5,5); smile(p,38,51,8,True); blush(p,[23,53],47)
    p.rr(10,63,56,6,3,'#c9d2ee'); 
    for x in(18,30,44,57): p.el(x,60,6,5,'#d9964f'); p.r(x-2,58,2,2,'#5f3a1f'); p.r(x+2,61,2,2,'#5f3a1f'); p.r(x,58,1,2,'#5f3a1f')
@ch('market','#a8e58f')
def _(p):
    suit(p,'#2f5d50','#ffffff','#4cc38a',60); p.ln([(37,63),(40,66),(36,69),(41,74)],'#ffffff',1.6); p.po([(20,20),(8,18),(2,2),(12,9),(24,11)],'#fff1d0'); p.po([(56,20),(68,18),(74,2),(64,9),(52,11)],'#fff1d0')
    head(p,38,37,22,24,'#e8785a',jaw=.8); p.po([(16,30),(18,12),(38,8),(58,12),(60,30),(52,20),(24,20)],'#5f3324'); p.eye(29,36,0,0,5,SK); p.eye(47,36,0,0,4,SK); p.ln([(21,27),(35,31)],INK,3); p.ln([(55,27),(41,31)],INK,3)
    p.el(38,46,9,6,'#f2a08a'); p.r(33,45,3,3,INK); p.r(41,45,3,3,INK); p.ln([(33,50),(34,55),(38,57),(42,55),(43,50)],'#ffcf47',2.4); p.po([(14,34),(11,40),(17,40)],'#7fd6ff',shade=False); p.po([(62,24),(59,30),(65,30)],'#7fd6ff',shade=False)
@ch('envelope','#ffe27a')
def _(p):
    body(p,'#8a4fbf',56); p.el(38,25,30,23,'#f28c28'); head(p,38,41,19,20,SK4); 
    for x,y in((15,24),(27,14),(41,11),(55,16),(62,28),(20,36),(57,37)): p.el(x,y,7,7,'#f28c28'); 
    for x,y in((15,24),(41,11),(62,28)): p.rr(x-6,y-4,12,7,2,'#ff8fc8')
    p.eye(30,40,1,3,4,SK4); p.eye(46,40,1,3,4,SK4); p.r(25,34,11,3,'#5b9cf0'); p.r(41,34,11,3,'#5b9cf0'); nose(p,38,46,SK4,6,6); p.el(38,53,6,3.5,'#e0457f',shade=False); p.r(45,49,2,2,INK); blush(p,[25,51],48)
    p.rr(44,61,28,15,1,'#ffffff'); p.ln([(45,62),(58,69),(71,62)],w=1.6); p.el(58,68,3,3,'#e0453f')
@ch('office','#c8ef9a')
def _(p):
    for x,s,h,c in((16,SK2,'#4a3324','#4a5578'),(60,SK4,'#d8d8e4','#4a5578'),(38,SK,'#23233a','#2b2f4a')):
        y=36 if x==38 else 30; b=0 if x==38 else -6
        p.rr(x-17,62+b,34,30,7,c); p.po([(x-6,61+b),(x+6,61+b),(x,74+b)],'#ffffff',shade=False); p.r(x-1,64+b,3,10,'#e0453f'); head(p,x,y+4,12 if x!=38 else 14,17 if x!=38 else 20,s); w=12 if x!=38 else 14
        p.po([(x-w,y),(x-w+1,y-13),(x+w-1,y-13),(x+w,y),(x+w-4,y-7),(x-w+4,y-7)],h); shades(p,x,y+2,'#23233a',10,6,1); p.r(x-4,y+14,8,2,INK)
@ch('favorite','#d3d9e6')
def _(p):
    body(p,'#f4b93a',60); p.po([(27,60),(49,60),(38,72)],SK2,shade=False); p.ln([(24,62),(38,73),(52,62)],'#fff3b0',2.4); head(p,38,40,24,20,SK2,jaw=.9); p.rr(10,31,56,6,2,'#8a6b3f',shade=False); p.po([(12,34),(14,14),(38,8),(62,14),(64,34),(54,26),(22,26)],'#8a6b3f'); p.r(20,17,12,2,'#c8a46a'); p.r(38,14,14,2,'#c8a46a')
    p.eye(29,37,0,2,4,SK2); p.eye(47,37,0,2,4,SK2); nose(p,38,43,SK2,11,10); p.po([(20,49),(38,46),(56,49),(58,57),(48,53),(38,52),(28,53),(18,57)],'#5f3a1f'); p.r(33,56,10,2,INK)
    p.rr(56,44,16,16,2,'#3b6fe0'); 
    for x,y,w,h in((61,47,2,10),(63,47,4,2),(66,49,2,2),(63,51,4,2)): p.r(x,y,w,h,'#ffffff')
@ch('inheritance','#d9c4ff')
def _(p):
    p.po([(2,76),(8,50),(24,60),(38,64),(52,60),(68,50),(74,76)],'#ffffff'); body(p,'#5a1f4f',44,64); p.el(38,18,20,19,'#f1eefb'); p.el(38,34,24,16,'#f1eefb'); head(p,38,40,16,21,SK4,ears=False); p.po([(20,34),(26,20),(50,20),(56,34),(46,25),(30,25)],'#f1eefb')
    p.po([(22,12),(20,0),(30,6),(38,-2),(46,6),(56,0),(54,12)],'#ffcf47'); p.r(37,6,3,3,'#e0453f'); p.r(27,7,2,2,'#3b6fe0'); p.r(48,7,2,2,'#3b6fe0')
    p.eye(31,40,0,4,4,SK4); p.eye(45,40,0,4,4,SK4); p.ln([(26,32),(31,29),(36,32)],'#b7a9c9',2); p.ln([(40,32),(45,29),(50,32)],'#b7a9c9',2); nose(p,38,46,SK4,4,7); p.r(35,54,7,2,'#c4122f'); p.r(49,47,2,2,INK)
    for x in(26,32,38,44,50): p.el(x,64+(2-abs(x-38)/6),2.8,2.8,'#ffffff')
@ch('estate','#8fc7ff')
def _(p):
    suit(p,'#23233a','#ffffff','#f28c28',50); head(p,34,42,21,20,SK); p.po([(14,42),(12,30),(56,30),(54,42),(50,34),(18,34)],'#8a4a22'); p.po([(13,42),(17,50),(51,50),(55,42),(51,59),(34,65),(17,59)],'#8a4a22')
    p.rr(8,8,52,22,1,'#d9a25f'); p.r(30,8,8,22,'#f0cf98'); p.r(47,21,8,2,INK); p.r(47,25,8,2,INK); p.po([(8,8),(16,2),(66,2),(60,8)],'#e8bd80'); p.po([(60,8),(66,2),(66,23),(60,30)],'#b57d3f')
    p.eye(26,41,0,0,4,SK); p.eye(42,41,0,0,4,SK); p.ln([(20,35),(31,34)],'#8a4a22',3); p.ln([(37,34),(48,35)],'#8a4a22',3); nose(p,34,47,SK,6,6); smile(p,34,53,9,True); p.r(26,53,16,3,'#ffffff')
    p.po([(60,60),(60,46),(66,36),(72,46),(72,60)],'#f4f6ff'); p.el(66,49,2.6,2.6,'#5b9cf0'); p.po([(60,54),(56,62),(60,61)],'#e0453f'); p.po([(72,54),(76,62),(72,61)],'#e0453f'); p.po([(62,62),(70,62),(66,72)],'#ffb13b',shade=False)

ORDER = ['parents', 'gwynna', 'cathie', 'satoshi', 'why', 'fee', 'softbonk', 'a15z', 'sequel', 'tiger', 'thrill', 'melinda', 'enormous', 'market', 'barren', 'dune', 'envelope', 'office', 'favorite', 'inheritance', 'estate']
TALK = {'gwynna': (38, 53), 'cathie': (38, 53), 'why': (38, 53), 'tiger': (38, 57), 'thrill': (38, 51), 'enormous': (38, 26), 'market': (38, 54), 'barren': (38, 59), 'envelope': (38, 53), 'office': (38, 54), 'favorite': (38, 57), 'inheritance': (38, 55)}


def frames(name):
    out = []
    for f in range(3):
        p = P(f); D[name][1](p)
        if f == 2 and name in TALK: x, y = TALK[name]; p.el(x, y, 4 if name not in ('enormous', 'office') else 3, 3 if name not in ('enormous', 'office') else 2, '#7a1f2b', shade=False)
        if name == 'thrill': p.a = p.a[::-1].copy()
        out.append(Image.fromarray(p.a))
    return out


TINT = [D[n][0] for n in ORDER]
