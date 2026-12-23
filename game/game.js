async function mount(){
const embedded=!!window.GARAGE
const C=window.GARAGE||await fetch('content.json',{cache:'no-cache'}).then(r=>r.json())
// Content loaded once at startup. Deadlines are absolute so a suspended tab catches up.
const {levels,jobs,config,cards,staff,studies,reportClues,wordsNew,badgePeople,G,Q,rules,workers,events,stories}=C
const D={stages:levels,milestones:jobs,hypeBands:C.hypeBands,investors:C.investors}
const single=0,decisions=jobs.map(x=>x.choice),nick=levels.map(x=>x.short)
const key='biovibe.garage.'+(C.release||'v1')
const label=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
const hero=()=>label(S.hero.name.trim()||'Alex')
const pad=n=>String(n).padStart(2,'0')
function clock(ms){let n=Math.max(0,Math.ceil(ms/1000));return (n>=3600?Math.floor(n/3600)+'h ':'')+(n>=60?Math.floor(n%3600/60)+'m ':'')+n%60+'s'}
let picked=0,focusStage=1,offlineNote='',jobOwner='',unreadAward=null
const running=n=>S.work.find(w=>w.stage===n)
const founderJob=()=>S.work.find(w=>w.id==='founder'&&!w.paused)
const routeName=(id,d)=>id==='founder'?hero():id==='contract'?d.role:workers[id].name
function icon(id,size=40){
const paths=[
'<path d="M5 8h10v8H5zM11 16v13M3 29h16M15 8l13-5v18l-13-5" fill="#ff8556"/><path d="M28 10q8 2 0 5" fill="#ffe89b"/>',
'<rect x="3" y="9" width="27" height="19" rx="4" fill="#ffefbc"/><path d="M11 9V5h11v4M3 16h27" fill="none"/><circle cx="23" cy="21" r="8" fill="#63d6a0"/><path d="M23 17v8m3-7h-5v3h5v3h-5" fill="none"/>',
'<path d="M11 3h11M13 3v10L4 26q-1 4 3 4h20q4 0 2-4l-9-13V3" fill="#fff"/><path d="M10 19q4-3 13 0l6 9H5z" fill="#64dbb9"/><circle cx="15" cy="23" r="1" fill="#fff"/>',
'<rect x="4" y="3" width="21" height="27" rx="3" fill="#fff4cc"/><circle cx="14" cy="11" r="4" fill="#ff977c"/><path d="M8 22q6-12 12 0z" fill="#b799fb"/><circle cx="24" cy="23" r="7" fill="#67e0af"/><path d="M21 23h6m-3-3v6"/>',
'<path d="M3 11h10l14-7v22L13 19H3z" fill="#ff765a"/><path d="M7 19l3 10h6l-3-10M13 11v8" fill="#fffadf"/><path d="M30 11v7" stroke-width="3"/>']
if(id===0)paths[0]='<path d="M4 23l12-16 12 16z" fill="none"/><circle cx="16" cy="7" r="5" fill="#ffe78a"/><circle cx="6" cy="24" r="5" fill="#6ec1ff"/><circle cx="26" cy="24" r="5" fill="#ff8474"/>'
return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 34 34" stroke="#142d47" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+paths[id]+'</svg>'}
function onboard(){
let f=S.hero
return '<div class="under" '+(modal?'inert':'')+'><header class="firstTop">'+px('Lab Life',18)+B('guide',I('choice')+' Settings','more')+'</header><div class="scroll"><div class="garageHero"></div>'+padded(h(C.copy.founder)+
'<div class="identity">'+face(f.icon,76)+'<label>Name<input id="name" maxlength="24" value="'+label(f.name)+'" placeholder="Alex"></label><label>Age<input type="number" min="18" max="90" id="age" value="'+f.age+'"></label></div>'+
'<div class="gender">'+['Female','Male','Nonbinary'].map((x,i)=>B('gender'+i,x,f.gender===i?'on':'')).join('')+'</div><div class="looks">'+[6,1,3,8,0,5,7,2,4].map(n=>B('look'+n,face(n,34),f.icon===n?'chosen':'','aria-label="Portrait '+(n+1)+'"')).join('')+'</div>'+
small('Spend your '+cash(seed)+' on a backstory or save it for your first hire.')+
backgrounds.map((t,n)=>B('setup'+n,'<span class="grow">'+small(t)+'<b>'+option(n)[0]+'</b></span><b>'+(option(n)[1]?cash(option(n)[1]):'Free')+'</b>'+I('chev',16),'panel row setup')).join(''))+'</div><div class="startFoot">'+r('<b>'+iconPixel()+cash(seed-spentStart())+' left</b>','<b>'+iconPixel(true)+startBuzz()+' hype</b>')+go('launch','Start Helix Bio')+'</div></div>'}
function settings(){
return h(C.copy.settings)+['Sound','Reduce motion','Larger text','Job alerts','Playtest data'].map((name,i)=>B('pref'+i,'<b>'+name+'</b>'+tag(S.prefs[i]?'On':'Off'),'panel row pref')).join('')+small('Job alerts appear in the game. Playtest data records screens, choices and timing without your name or profile. '+(embedded?'This file keeps data on this device.':'The local game server receives events when enabled.'))+B('help',C.copy.help,'link')+B('erase','Clear playtest data','link')+B('reset','Restart company','link')}
function profile(){
return r(face(S.hero.icon,74),'<div class="grow">'+h(hero())+small(['Female','Male','Nonbinary'][S.hero.gender]+' · '+S.hero.age+' · '+city())+'</div>')+p(degree()+' · '+ip())+small(option(2)[3])+go('money',C.copy.balance)+B('guide',C.copy.settings,'link')}
function scene(){
let roster=[['founder',50,57]]
if(S.hired>=0)roster.push(['hire'+S.hired,22,44])
S.work.filter(w=>!roster.some(x=>x[0]===w.id)).forEach((w,i)=>roster.push([w.id,...[[78,46],[29,76],[72,78]][i]]))
return '<div class="scene basecamp">'+B('money','<span>HQ</span>','building','style="left:50%;top:16%"')+roster.map(([id,x,y],j)=>{
let a=S.work.find(w=>w.id===id),tool=id==='desk',pid=id==='founder'?S.hero.icon:a?.avatar??workers[id].icon
return B(a?'inspect'+a.stage:j?'employee':'profile','<span class="figure">'+(tool?'<span class="terminal">AI</span>':walker(pid))+'<span class="shadow"></span></span><strong>'+(a?jobStatus(a):j?'Ready':hero().split(' ')[0])+'</strong>','actor agent '+(a&&!a.issue&&!a.paused?'busy':''),'style="left:'+x+'%;top:'+y+'%;--dx:10px;--dy:2px;--dur:3s"')}).join('')+'</div>'}
function jobStatus(w){return w.issue?'Help!':w.paused?'Paused':'<span data-t="'+w.stage+'">'+clock(w.due-Date.now())+'</span>'}
function jobTile(w){
let d=jobs.find(x=>x.id===w.task)
return B('inspect'+w.stage,face(w.avatar,40)+'<span class="grow">'+small(w.owner+' · '+cash(w.total))+'<b>'+w.choice+'</b><i class="track"><i data-bar="'+w.stage+'"></i></i></span><b>'+jobStatus(w)+'</b>','panel row worktile')}
function hq(){
return scene()+padded(r(px('Garage HQ',16),shortcut('guide',C.copy.settings),'subhead')+B('money',scale('Runway',runway()+' mo')+scale('Raised',cash(S.raised))+scale('Team & tools',String(1+Number(S.hired>=0)+S.work.filter(w=>w.id!=='founder'&&!w.id.startsWith('hire')).length))+I('chev',16),'panel ledger row')+S.work.map(jobTile).join('')+(!running(S.stage)?mission():parallel())+latest())}
function parallel(){
let n=levels.find(x=>ready(x.id)&&!end(x.id)&&!running(x.id))
return n?go('stage'+n.id,'Start '+n.name):go(founderJob()?'inspect'+founderJob().stage:'to3',founderJob()?'Manage your time':'Use founder time')}
function resources(){
return padded(head(0,'Resources',S.hired<0?'Solo':'Team of 2')+B('profile',face(S.hero.icon,52)+'<span class="grow"><b>'+hero()+'</b>'+small('Founder · '+(founderJob()?'Working':'Available'))+'</span>'+I('chev'),'panel row worker')+
(S.hired>=0?B('employee',face(S.hired,50)+'<span class="grow"><b>'+staff[S.hired][0]+'</b>'+small(staff[S.hired][1])+'</span>'+I('chev'),'panel row worker'):go('play13','Recruit a teammate'))+
section('In progress',tag(S.work.length))+(S.work.length?S.work.map(jobTile).join(''):p('No jobs running. Pick a development decision and put someone to work.'))+
go('decide',C.copy.decision)+section('Completed',tag(S.history.length))+S.history.slice().reverse().map(w=>B('result'+w.stage+'x'+w.index,face(w.avatar,36)+'<span class="grow"><b>'+w.choice+'</b>'+small(w.owner+' · '+cash(w.total)+' · '+clock(w.duration))+'</span>','panel row worker')).join(''))}
function offers(d,b){
let fee=b?choiceCost(d.stage,d):0
let routes=d.routes.slice()
if(S.hired>=0)routes[1]='hire'+S.hired
return routes.map(id=>{
let w=workers[id],owner=routeName(id,d),duration=Math.ceil(d.seconds*w.factor)*1000,rate=Math.round(d.base*w.cost*(1-band()[1]/100)),risk=S.active.includes(w.event==='late'?1:w.event==='fiction'?2:-1)?0:w.risk
return {id,owner,task:d.id,stage:d.stage,index:d.i,b,choice:d.id==='2.3'&&b&&S.files.includes(4)?'Investigate C28’s cell damage':fill(d.choice[b?4:2]),avatar:id==='founder'?S.hero.icon:w.icon,fee,rate,total:fee+rate,duration,risk,event:w.event,blocked:S.work.some(x=>x.id===id)}})}
function assignUI(){
let d=cur(peek),opts=offers(d,picked)
return h(C.copy.assign)+p(opts[0].choice)+small('Totals include '+cash(opts[0].fee)+' for the decision. Tap a route to start.')+opts.map((w,i)=>B('assign'+i,face(w.avatar,42)+'<span class="grow"><b>'+w.owner+'</b>'+small(clock(w.duration)+' · '+(w.blocked?'Already assigned':w.id==='founder'?'Pauses your activities':w.risk+'% · '+(workers[w.id]||workers.contract).riskText))+'</span><b>'+(w.total?cash(w.total):'Free')+'</b>','panel row jobpick',''+(w.blocked||w.total>S.money?'disabled':''))).join('')+small('A contractor or tool frees you to raise funds and run other activities.')+(opts.every(w=>w.total>S.money)?go('play11','Pitch for funds'):'')+B('stage'+peek,'Change decision','link')}
function assign(i){
let d=cur(peek)
if(!d||running(peek)||!ready(peek))return
let w=offers(d,picked)[i]
if(!w||w.blocked||S.money<w.total)return
pay(w.total);if(w.fee)S.assist=false
if(w.event==='late')use(1);if(w.event==='fiction')use(2)
let now=Date.now()
Object.assign(w,{started:now,due:now+w.duration,check:now+Math.floor(w.duration*rules.incidentsAt),roll:Math.random()*100})
S.work.push(w);S.stage=peek;log(w.choice,w.owner+' took the job. The board would like to know if it’s done yet.',w.avatar,'Working','−'+cash(w.total)+' · '+clock(w.duration));k=0;hold=false;trace('job_start',w)}
function inspect(){
let w=running(focusStage)
if(!w)return h(C.copy.done)+go('decide','Next decision')
if(w.issue){let e=events[w.event];return cardFace({title:e.title,txt:e.copy,icon:w.avatar,effect:w.choice})+go('fix',e.fix+' · +'+clock(e.delay*1000))}
return r(face(w.avatar,58),'<div class="grow">'+h(w.owner)+small(stageName(w.stage))+'</div>')+p(w.choice)+panel(r('<b>'+jobStatus(w)+'</b>',cash(w.total)+' paid')+'<i class="track"><i data-bar="'+w.stage+'"></i></i>'+small(w.risk+'% risk · '+(workers[w.id]||workers.contract).riskText))+
go(w.paused?'resume':'pause',w.paused?'Resume work':'Pause work')+(!founderJob()||w.id!=='founder'?B('to3','Go to Action','link'):small('Pause to free your founder. You keep all progress.'))}
function timing(a){
let w=running(focusStage),now=Date.now()
if(!w)return
if(a==='pause'&&!w.paused&&!w.issue)w.paused=now
if(a==='resume'&&w.paused){let gap=now-w.paused;w.due+=gap;w.check+=gap;w.paused=0}
if(a==='fix'&&w.issue){let gap=now-w.issue+events[w.event].delay*1000;w.due+=gap;w.issue=0;w.roll=101;if(w.event==='quit'){S.hired=-1;S.cv=0;S.kept=[];w.owner='Jo · replacement';w.avatar=8;w.id='relief'}}
k=0;hold=false;trace('job_'+a,w)}
function meters(){
for(let w of S.work){
let remain=w.due-(w.issue||w.paused||Date.now())
document.querySelectorAll('[data-t="'+w.stage+'"]').forEach(e=>e.textContent=clock(remain))
document.querySelectorAll('[data-bar="'+w.stage+'"]').forEach(e=>e.style.width=Math.max(0,Math.min(100,100-remain/w.duration*100))+'%')}}
function advance(){
if(!S.founded||locked||press)return
let now=Date.now(),change=false
for(let w of [...S.work]){
 if(w.paused||w.issue)continue
 if(w.check<=now&&w.roll<w.risk){
 w.issue=w.check;let e=events[w.event];log(e.title,e.copy,w.avatar,'Issue',w.owner);trace('job_issue',w);change=true
 if((!modal&&k===0&&S.prefs[3])||(modal==='inspect'&&focusStage===w.stage)){focusStage=w.stage;modal='inspect'}
 }else if(w.due<=now){
 S.work.splice(S.work.indexOf(w),1)
 S.history.push(w);let lastPost=post,lastPeek=peek,show=(!modal&&k===0&&S.prefs[3])||(modal==='inspect'&&focusStage===w.stage)
 peek=w.stage;commitChoice(w.b,w);trace('job_complete',w)
 if(!show){post=lastPost;peek=lastPeek}else{modal='milestone';ding()}
 change=true
 }}
if(change){save();if(k!==5||modal==='inspect')render(true);else refreshHeader()}
meters()}
function refreshHeader(){let el=document.querySelector('.under header');if(el)el.outerHTML=stats()}


const paths={
dna:'M4 3c0 11 16 7 16 18M20 3C20 14 4 10 4 21M5 5h14M5 19h14M8 8h8M8 16h8',
lab:'M9 3h6M10 3v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15c3-2 7 2 10 0',
choice:'M5 6h14M5 12h14M5 18h14M8 4v4M15 10v4M10 16v4',
team:'M4 21v-2a6 5 0 0 1 12 0v2M14 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 4a4 4 0 0 1 0 7M18 15q4 1 3 6',
cards:'M4 6l-2 1 4 14 3-1M7 4h13v16H7zM13.5 8l3 4-3 4-3-4z',
bell:'M4 18h16l-2-4V9a6 6 0 0 0-12 0v5zM10 21h4M12 2v1',
right:'M5 12h14m-6-6 6 6-6 6',chev:'M9 6l6 6-6 6',back:'M19 12H5m6-6-6 6 6 6',tick:'M4 13l5 5L20 6',close:'M5 5l14 14M19 5L5 19',
cash:'M4 6h15a2 2 0 0 1 2 2v11H5a2 2 0 0 1-2-2V6l14-3v3M21 11h-7v4h7M17 13h.1',
fire:'M12 22A8 8 0 0 1 5 10c0 2 1 3 2 3-1-6 4-7 4-11 5 3 6 7 5 10 2-1 2-3 2-4 6 10-1 14-6 14ZM12 21c-4-1-2-4 0-6 1 1 4 5 0 6Z',
clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',pause:'M8 6v12M16 6v12',
spark:'M10 4q0 8 8 8-8 0-8 8 0-8-8-8 8 0 8-8ZM19 2v6m-3-3h6M19 16v5m-2.5-2.5h5',
share:'M12 15V3m-5 5 5-5 5 5M5 12H3v9h18v-9h-2',star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
expand:'M9 4H4v5M4 4l6 6m5 10h5v-5m0 5-6-6',reset:'M4 4v6h6M4 10a8.6 8.6 0 1 1 1 7',info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.4',
book:'M5 3h14v18H5zM9 8h6M9 12h6M9 16h4',dots:'M4 12h.2M12 12h.2M20 12h.2',
helix:'M2 14l5-8 5 12 5-12 5 8M2 9l5 8 5-12 5 12 5-8',
wifi:'M3 9q9-8 18 0M6 13q6-6 12 0m-9 4q3-3 6 0m-3 3h.1',bars:'M4 20v-3m5 3v-7m5 7V9m5 11V5',battery:'M2 7h18v10H2zM5 10h12v4H5zm17 1v2'
}
function I(k,size=20){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='bars'||k==='dots'?3:1.9)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
const pixelMap={A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',I:'0e04040404040e',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191513111111',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f'};
function pix(t,h=18){
let off=0,path='';for(let ch of t.toUpperCase()){let a=pixelMap[ch];if(!a){off+=3.8;continue}for(let y=0;y<7;y++)for(let x=0;x<5;x++)if(parseInt(a.slice(2*y,2*y+2),16)&(16>>x))path+='M'+(off+x)+' '+y+'h1.14v1.13h-1.14z';off+=6.25}
return '<svg role="img" aria-label="'+t+'" class="titlepix" width="'+off*h/7+'" height="'+h+'" viewBox="0 0 '+off+' 7.2" fill="currentColor"><path d="'+path+'"/></svg>'}
function iconPixel(fire=false){return fire?'<svg width="20" height="23" viewBox="0 0 16 18"><path fill="#cf4627" d="M7 0h3v3h2v4h2V5h1v9h-2v2h-2v2H5v-2H3v-2H1V8h2V6h1v3h2V4h1Z"/><path fill="#ffa527" d="M8 5h1v3h2v4h1v3h-2v2H6v-2H4v-4h2V9h2Z"/><path fill="#ffef82" d="M8 12h2v4H7v-2h1Z"/></svg>':'<svg width="21" height="21" viewBox="0 0 18 18"><path d="M5 1h8v2h2v2h2v8h-2v2h-2v2H5v-2H3v-2H1V5h2V3h2Z" fill="#ffc737" stroke="#712e13" stroke-width="1.5"/><path d="M4 9V6h2V4h5M7 7h2v5H7" stroke="#fffa94" stroke-width="2" fill="none"/><path d="M11 7v5m-4 2h5" stroke="#c26b0b" stroke-width="2"/></svg>'}
Object.assign(paths,{map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15',play:'M6 4l13 8-13 8z',sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q6 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',cup:'M4 8h13v6a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 9h2a3 3 0 0 1 0 6h-2M7 3v2m4-3v3m4-2v2'})
const sprites=[
['0000111111110000','0001655555511000','0016556666551000','0015551111551000','0111111111111110','1644444444444431','1446666666666641','1555555555555551','1533331661333351','1111111441111111','1433331551333341','1455333113333341','1444444444444431','0111111111111110'],
['0011111110000000','0166666651000000','0166776651000000','1666666665100000','1666666665111100','0111111111696810','0122222221686810','0126666621996810','0126666621116810','0122222221666810','0012222211666810','0011111111111100','0000000000000000'],
['0000110001100000','0001661016100000','0000110001100000','0011111111110000','0164444444451100','0165333333356110','0166666666651610','0166666666651810','0166722227651100','0166672276651000','0016667766510000','0001111111100000','0116666666661100','0011111111111000'],
['0000000000001100','0000000000117710','0000000011667810','0000011166667810','0011199166667810','0169699166667810','0169999166667810','0189999188887810','0011111177887810','0000188100117710','0000188100001100','0000188100000000','0000011000000000'],
['0000011100000000','0000169910000000','0001699911110000','0016999166611000','0169991888861000','0019911000186100','0001100000186100','0011111100186100','0000000011161000','0000000168911000','0000000189910000','0011111111111000','0166666666668100','0111111111111100'],
['0000011111000000','0000166666100000','0000018881000000','0000016861000000','0000016861000000','0000168886100000','0001644448610000','0016444464861000','0164844444586100','0164444644586100','0164444455586100','0011111111110000']
]
sprites[1]=['0000001111000000','0000016666100000','0011111111111100','0166619999166610','0166666666666810','0161111661116810','0161771666666810','0161771661116810','0161111666666810','0166666661116810','0168888888888810','0011111111111100']
function sprite(n,size=40){
let art=sprites[n],colors=['','#202044','#38b899','#b7632d','#ffe666','#ffa521','#fffcf4','#ff7675','#aebcf9','#48dcd0'],s=''
art.forEach((row,y)=>[...row].forEach((ch,x)=>{if(ch!=='0')s+='<path fill="'+colors[ch]+'" d="M'+x+' '+y+'h1v1h-1Z"/>'}))
return '<svg class="sprite" width="'+size+'" height="'+size+'" viewBox="0 -1 16 16" shape-rendering="crispEdges" aria-hidden="true">'+s+'</svg>'}
const root=document.querySelector('#root'),names=['Campus','Night Shift','Lab Rats'],tabs=['Activities','Roadmap','Networking','Recruitment','Fundraising','Marketing','Research'],labels=['Activities','Roadmap','Network','Recruit','Pitch'],icons=['grid','map','cup','team','cash']
const cash=x=>'$'+x.toLocaleString('en-US'),px=(t,h=17)=>pix(t,h)
const B=(a,t,c='',extra='')=>'<button type="button" class="'+c+'" data-a="'+a+'" '+extra+'>'+t+'</button>',go=(a,t,icon='right')=>B(a,t+I(icon,20),'primary'),face=(n,w=48)=>'<i aria-hidden="true" class="face" style="--f:'+w+'px;background-position:'+([.25,50,99.75][n%3])+'% '+([.25,50,99.75][Math.floor(n/3)])+'%"></i>',r=(l,t,c='')=>'<div class="row '+c+'">'+l+t+'</div>',tag=t=>'<span class="tag">'+t+'</span>',p=t=>'<p>'+t+'</p>',small=t=>'<small>'+t+'</small>',h=t=>'<h3>'+t+'</h3>',panel=(t,c='')=>'<section class="panel '+c+'">'+t+'</section>'
const navq=[1,0,2,3,4],section=(t,q='')=>r(px(t,14),q,'section'),progress=(n,m)=>'<div class="meter">'+Array.from({length:m},(_,i)=>'<i class="'+(i<n?'fill':'')+'"></i>').join('')+'</div>'
let v=Math.max(0,single),k=0,zoom=false,sound=false,S,modal='',timer,press=null,ctx,menu,locked=false
function init(){S={money:184750,hype:44,round:0,correct:0,pick:-1,net:false,invite:false,cal:false,cv:0,kept:[],hired:-1,delay:false,inv:4,spent:[],phase:0,hit:false,freeze:0,raised:0,tweet:[0,0,0],posted:false,select:[],review:false,feed:[],stage:2}}
init()
function ding(win=1){if(!sound)return;try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume();(win?[523,659,784]:[330,247]).forEach((freq,i)=>{let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.07;o.type='square';o.frequency.value=freq;g.gain.setValueAtTime(.022,t);g.gain.exponentialRampToValueAtTime(.0001,t+.11);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.13)})}catch{}}
function art(n,inside='',cl=''){
let pos=({0:0,2:2,4:1,6:3})[n]||0
return '<div class="land '+cl+'" style="--lx:'+(pos%2?99.6:.4)+'%;--ly:'+(pos>1?99.6:.4)+'%">'+inside+'</div>'}
function quips(i,txt,n){return '<div class="quip">'+face(n??[8,7,8][i],38)+'<span>'+txt+'</span></div>'}
function head(i,t,sub){return r('<div class="title">'+px(t,17)+'</div>',tag(sub),'pagehead')}

const places=[[16,10],[50,10],[84,10],[70,37],[34,37],[16,59],[50,59],[84,59],[84,83],[40,83]]

function dur(s){return s<3600?s/60+'m':s/3600+'h'}
function result(n,top,title,body,effect,cta){return '<div class="pad result">'+tag(top)+face(n,118)+h(title)+p(body)+panel(effect,'reward')+cta+'</div>'}

const band=()=>D.hypeBands.filter(b=>S.hype>=b[0]).pop(),fee=j=>Math.round(staff[j][2]*(1-band()[1]/100)*(S.active.includes(3)?rules.swipeCut:1)*(S.active.includes(4)?rules.trendCut:1)),time=t=>Math.floor(t/60)+'m '+String(t%60).padStart(2,'0')+'s'
function recruit(i){

let top=head(i,'Recruitment',S.cv<3?'CV '+(S.cv+1)+' / 3':S.kept.length+' saved')
if(S.cv===3)return '<div class="pad">'+top+h(S.kept.length?C.copy.hire:'You passed on everyone.')+p(S.kept.length?'Check the project file. Rates include your '+band()[1]+'% hype discount.':'The vacancy has excellent job security.')+S.kept.map(j=>B('offer'+j,face(j,54)+'<div class="grow"><b>'+staff[j][0]+'</b>'+small(staff[j][1]+' · '+Math.round(workers['hire'+j].factor*100)+'% of founder time')+'</div><b>'+cash(fee(j))+'</b>'+I('chev',16),'panel row contract')).join('')+B('restartcv',I('reset',16)+' Review CVs again','link')+'</div>'
const j=S.cv,a=staff[j],summary=r(tag('Evidence review'),small('Check the project file'),'cvtop')
let id='<div class="idphoto">'+face(j,118)+'<div>'+h(a[0])+small(a[1])+'</div></div>'
return '<div class="pad">'+top+summary+'<div class="pile"><article class="cv">'+id+p(a[5])+r('<b>'+cash(fee(j))+'</b>','<b>'+I('clock',16)+Math.round(workers['hire'+j].factor*100)+'% time'+'</b>','terms')+small(j===1&&S.active.includes(1)?'Calendar shield ready':j===2&&S.active.includes(2)?'Verification shield ready':a[4])+'<span class="stamp"></span></article></div>'+r(B('pass',I('close')+' Pass','primary pass'),B('keep',I('tick')+' Shortlist','primary yes'),'choices')+small('Swipe left to pass or right to save. Booking comes later.')+'</div>'
}
const ids=[4,2,3,7,5,0,4,3],short=j=>D.investors[j].name.split(' · ')[0],limit=j=>Math.min(levels[S.stage-1].fundCap
,+D.investors[j].capThousands*1000),quote=(j,hit=true)=>Math.round(limit(j)*rules.pitchFactor*(1+band()[2]/100)*(hit?1:rules.missFactor))
function allowed(j){let a=D.investors[j];return j===0||S.cleared.includes(a.unlock)||S.hype>=+a.hype||(j===7&&S.invite)}
function investors(){return h('Pick an investor')+small('A new stage reopens the round.')+[0,1,2,3,4,5,6,7].map(j=>{
let a=D.investors[j],locked=S.spent.includes(j)||!allowed(j)
return B('inv'+j,face(ids[j],38)+'<span class="grow"><b>'+short(j)+'</b>'+small(S.spent.includes(j)?'Closed · next stage':!allowed(j)?'Reach '+a.unlock+' or '+a.hype+' hype'+(j===7?' or intro':''):a.name.split(' · ')[1])+'</span>'+(locked?I('lock',17):'<b>'+cash(quote(j))+'</b>'),'panel row investor',locked?'disabled':'')}).join('')}
const words=[['a proven cure','an early signal'],['in patients','in a model'],['ready to prescribe','awaiting confirmation']],papers=[['A','Registry 17','Original report'],['B','Registry 17','Conference abstract'],['C','Registry 42','Independent report'],['D','Registry 42','Follow-up letter']]
function shower(){
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
document.querySelectorAll('.visible .device, .unit:not(.visible) .device').forEach(e=>{
if(!e.offsetWidth)return
for(let n=0;n<26;n++){
let s=document.createElement('i');s.className='conf';s.style.cssText='left:'+Math.random()*99+'%;background:'+['#ff607a','#35cfbd','#ffd648','#9f8dfa'][n%4]+';animation-delay:'+Math.random()*.38+'s';e.appendChild(s);s.onanimationend=()=>s.remove()
}})
}
const categories=C.activities,prices=rules.entry
,navNames=['HQ','Roadmap','Resources','Action'],shortcut=(a,t)=>B(a,t+I('chev',15),'more'),padded=t=>'<div class="pad">'+t+'</div>',scale=(t,u)=>'<div class="value">'+small(t)+'<b>'+u+'</b></div>'

let cat=0,game=-1,who=0,post,back='',last,fx=false,wrong=false,hold=false,help='',g,selected=0,arc,closeTo='',vol=0
function log(title,txt,icon=8,kind='Update',effect=''){S.feed.unshift({title,txt,icon,kind,effect});S.unread=true}
function badge(title,txt,icon=8,effect=''){if(S.badges.some(x=>x.title===title))return;S.badges.unshift({title,txt,icon,effect,kind:'Achievement'})}

const seed=rules.cash,option=(n,j=S.setup[n])=>config[n][j],spentStart=()=>S.setup.reduce((a,j,n)=>a+option(n,j)[1],0),startBuzz=()=>S.setup.reduce((a,j,n)=>a+option(n,j)[2],0),burn=()=>rules.citySpend[S.setup[1]],runway=()=>(S.money/burn()).toFixed(1),degree=()=>option(0)[0],city=()=>option(1)[0],ip=()=>option(2)[0]
const backgrounds=['Background','City','Starting IP'],initials=[6,3,2]
let choosing=0,peek=1,paidID=-1,popTitle='',going='',shotOrder=[],sourceFlag=false

function setupMenu(){
let n=choosing
return tag('Founder · '+(n+1)+' / 3')+h(backgrounds[n])+small('Budget after your other picks · '+cash(seed-spentStart()+option(n)[1]))+config[n].map(([t,c,y,u],j)=>{let blocked=spentStart()-option(n)[1]+c>seed;return B('choose'+j,'<span class="grow"><b>'+t+'</b>'+small(u)+'</span><span class="fee">'+(c?cash(c):'Free')+small('+'+y+' hype')+'</span>'+I(blocked?'lock':S.setup[n]===j?'tick':'chev',17),'panel row setup '+(j===S.setup[n]?'chosen':''),blocked?'disabled':'')}).join('')}
function fresh(){
init();Object.assign(S,{setup:[0,0,0],founded:false,rot:[0,0,0,0,0],money:seed,hype:0,stage:1,inv:0,initial:seed,spend:0,badges:[],active:[],hand:[],history:[],work:[],run:crypto.randomUUID?.()||Math.random().toString(36).slice(2),hero:{icon:rules.avatar,gender:0,name:rules.name,age:rules.age},prefs:[false,matchMedia('(prefers-reduced-motion: reduce)').matches,false,true,false],counts:Array(15).fill(0),idx:Array(10).fill(0),cleared:[],issues:[true,true],unread:false,games:0,saveAt:Date.now(),dec:{},files:[],openFile:{},discount:{},assist:false,chosen:{},won:false})
}
fresh()
try{let old=JSON.parse(localStorage.getItem(key));if(old&&old.setup)S=old}catch{}
function launch(){
S.money=seed-spentStart();S.initial=S.money;S.hype=startBuzz();S.founded=true;S.saveAt=Date.now();k=0
log(stories.launch[0],'You founded Helix Bio in '+city()+'. '+stories.launch[1],S.hero.icon,'Founding',ip()+' · '+cash(S.money)+' left')
badge(C.copy.win,C.copy.winText,S.hero.icon,'Helix Bio founded')
}


function tick(){let n=Math.floor((Date.now()-S.saveAt)/(rules.decayHours*3600000));if(n>0){S.hype=Math.max(0,S.hype-n);S.saveAt+=(rules.decayHours*3600000)*n;return true}return false}
function save(){try{localStorage.setItem(key,JSON.stringify(S))}catch{}}
function draw(n){if(n===0&&(S.invite||S.spent.includes(7))||n===3&&S.hired>=0)n=6;if(S.hand.includes(n)||S.active.includes(n))n=S.hand.includes(7)?6:7;S.hand.push(n);return cards[n][0]}
const shuffle=a=>{let b=[...a];for(let j=b.length-1;j>0;j--){let n=Math.floor(Math.random()*(j+1));[b[n],b[j]]=[b[j],b[n]]}return b}

function stats(){return '<header>'+B('profile',face(S.hero.icon,35)+'<span>'+px('Helix Bio',12)+small(city()+' · '+(S.won?'Won':'S'+S.stage))+'</span>','company')+B('money',iconPixel()+cash(S.money),'wallet')+B('money',iconPixel(true)+S.hype,'wallet heat','aria-label="Hype '+S.hype+'"')+B('feed',I('bell')+(S.unread?'<i></i>':''),'tiny','aria-label="Notifications"')+'</header>'}


paths.house='M3 11l9-8 9 8v10h-6v-7H9v7H3z'
function nav(){return '<nav>'+navNames.map((x,j)=>B('to'+j,I(['house','map','team','spark'][j],22)+x,Math.min(k,3)===j?'sel':'')).join('')+'</nav>'}
function walker(n){n=[0,1,5,3,5,2,0,4,1][n]??0
const rows=['....hhhh....','...hhhhhh...','..hhhhhhhh..','..hhsshhsh..','..hssssssh..','..hsxsxsxh..','...ssssss...','....slls....','...ccllcc...','..cccllccc..','..sccllccs..','...cccccc...','....xx.xx...','....xx.xx...']
let colors={h:['#833e28','#3a223a','#954114','#efad34','#352436','#777099','#222042'][n],s:['#efa679','#ab6341','#f5b784','#fac399','#cb875c','#fff','#f8c298'][n],x:'#202237',c:['#fc7650','#fff','#9676ed','#ff92b0','#77d8d1','#f9d661','#ffffff'][n],l:'#2971a5'}
let out='';rows.forEach((v,y)=>[...v].forEach((c,x)=>{if(c!=='.')out+='<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+colors[c]+'"/>'}))
return '<svg class="walk" viewBox="0 0 12 14" shape-rendering="crispEdges">'+out+'</svg>'}

function eventRow(x,j,isBadge=false){
return B((isBadge?'badge':'story')+j,face(x.icon,42)+'<span class="grow">'+'<b>'+x.title+'</b></span>'+I('chev',18),'panel row eventRow')}
function latest(b=false){let arr=b?S.badges:S.feed;return '<div class="recent">'+section(b?'Achievements':'Company feed',shortcut(b?'badges':'feed','All '+arr.length))+eventRow(arr[0],0,b)+'</div>'}
const steps=n=>D.milestones.map((m,i)=>({...m,i})).filter(m=>m.stage===n),cur=(n=S.stage)=>steps(n).find(m=>!S.cleared.includes(m.id)),end=n=>!cur(n),stageName=(n=S.stage)=>D.stages[n-1].name,ready=n=>levels[n-1].requires.every(end)
function fill(text){
let t=S.setup[2],a=!!S.dec['1.1'],lead=S.dec['2.3']?'C28':'C17'
return text.replaceAll('{lead}',lead).replace('{target}',a?'Two clinics are tracking sleep and fatigue.':'One clinic is tracking interrupted sleep.').replace('{backup}',S.dec['1.5']?'You kept the backup in scope.':'Reviving the backup will cost extra.').replace('{ipstory}',t===1?'You own rights around a new target. Pick a treatment type to explore.':t===0?'Your small-molecule idea has no exclusive rights. Which gap comes first?':ip()+' needs a credible target for disrupted sleep.').replace('{lean}',t===1?'Explore a small molecule':t?'Review an established target':'Map published targets').replace('{bold}',t===1?'Explore an antibody':t?'Scout a new target':'Review compound rights')
}

function mission(){if(running(S.stage))return jobTile(running(S.stage))
let d=cur(),m=steps(S.stage)
return B('decide',sprite(5,35)+'<span class="grow">'+small(d?stageName()+' · '+d.id:'Approval · Complete')+'<b>'+(d?fill(decisions[d.i][0]):'Open victory card')+'</b>'+progress(d?m.indexOf(d):m.length,m.length)+'</span>'+I('chev',18),'panel row mission')}

function money(){return h(C.copy.balance)+small(city()+' · '+stageName())+panel([['Starting cash',cash(seed)],['Setup','−'+cash(seed-S.initial)],['New funding','+'+cash(S.raised)],['Development & activities','−'+cash(S.spend)],['Available',cash(S.money)],['Monthly forecast',cash(burn())],['Runway',runway()+' months']].map(([t,q])=>r(t,'<b>'+q+'</b>','bookline')).join(''))+p('Runway estimates how long cash would last. Monthly spending is a forecast. Only your choices deduct cash.')+small(S.hype+' hype · '+band()[1]+'% team discount · '+band()[2]+'% pitch bonus')+go('play11','Pitch an investor')+B('guide','Game settings','link')}
function mapView(){
let dot=n=>B('stage'+n,'<i>'+(end(n)?I('tick',22):n===10?I('star',21):String(n).padStart(2,'0'))+'</i><b>'+nick[n-1]+'</b>','node m'+n+(end(n)?' complete':ready(n)?' current':' future'),'style="left:'+places[n-1][0]+'%;top:'+places[n-1][1]+'%"')
let line='<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="route"><path d="M16 10H84V24H70V37H60V49H16V59H84V83H40M84 24H34V37H48V49"/></svg>'
return padded(head(0,'Roadmap',S.cleared.length+' / '+jobs.length+' cleared')+mission()+'<div class="world">'+line+nick.slice(0,10).map((_,n)=>dot(n+1)).join('')+'<span class="parallel">4 + 5 together</span></div>'+levels.slice(10).map(x=>go('stage'+x.id,x.name)).join('')+latest(true))}
const countReports=n=>S.files.filter(i=>+studies[i][0]===n).length
const openStudy=n=>studies.findIndex((a,j)=>+a[0]===n&&!S.files.includes(j))
function reportPrice(i){return S.openFile[i]?0:+studies[i][2]}
function priceText(i){return S.openFile[i]?'Resume free':cash(reportPrice(i))}
function choiceCost(n,d){
if(countReports(n)&&openStudy(n)<0&&d.id===steps(n).at(-1).id)return 0
let rate=levels[n-1].choiceFee
,surcharge=d.id==='2.5'&&!S.dec['1.5']?rules.backupFee:0
let cuts=Math.min(rules.maxDiscount,rules.discount*countReports(n)+(S.assist?.25:0)+(S.discount[n]||0))
return Math.round((rate+surcharge)*(1-cuts))}
const rewards=[7,6,2,1,3]
function showStage(){
let n=peek,m=steps(n),d=cur(n),active=ready(n),idx=openStudy(n)
if(running(n)){focusStage=n;return inspect()}
if(!d)return tag('Stage complete')+h(stageName(n))+m.map(x=>panel(small(x.id)+'<b>'+fill(decisions[x.i][S.dec[x.id]?4:2])+'</b>','logline')).join('')+shortcut('package'+n,S.openFile[openStudy(n)]?'Resume paid research':'Research reports · '+countReports(n)+' filed')+go('decide',S.won?'View victory':'Next decision')
let a=decisions[d.i].map(fill),price=choiceCost(n,d),data=countReports(n)
if(d.id==='2.3'){
a[1]=(S.dec['2.1']?'You chose to investigate the biggest effect.':'You prioritized repeatability.')+' '+'Neither candidate has human results.'
if(S.files.includes(4)){a[4]='Investigate C28’s cell damage';a[5]='Check if the effect holds without that damage.'}
}
let make=j=>B('take'+j,'<div class="row"><b>'+a[j?4:2]+'</b>'+tag(j?(price?cash(price):'Covered'):'Free')+'</div>'+small(a[j?5:3])+small(j?'+'+d.hype[1]+' hype · '+cards[d.bonus][0]:'+'+d.hype[0]+' hype · Keep cash'),'panel optionChoice '+(j?'premium':''))
return tag(active?stageName(n)+' · '+d.id:'Preview · '+stageName(n))+h(a[0])+p(a[1])+evidence(d)+(d.id==='2.3'?panel('<b>Predicted effect out of 100</b>'+small('C17 · 48, 50, 52')+small('C28 · 20, 50, 80'),'slim'):'')+make(0)+make(1)+(active?(idx!==-1?B('study'+n,sprite(4,27)+'<span class="grow"><b>'+studies[idx][1]+'</b>'+small('Optional research · '+priceText(idx)+' · +'+studies[idx][3]+' hype')+'</span>'+I('chev',15),'panel row slim studyline'):'')+shortcut('package'+n,data+' reports · '+(price?(data*Math.round(rules.discount*100))+'% research discount':'Final review covered')):small('Practice either choice. Progress and balances stay unchanged.'))}
function commitChoice(b,w){
let n=peek,d=cur(n);if(!d)return
let a=decisions[d.i].map(fill),choice=a[b?4:2],fee=w?w.fee:(b?choiceCost(n,d):0)
if(!ready(n)){tell('Practice · '+choice,a[b?5:3]+' '+a[6]+' Clear earlier stages to commit this choice.');return}
if(!w){picked=b;modal='assign';offers(d,b).forEach((q,i)=>trace('offer_'+i,q));return}
S.stage=n;S.dec[d.id]=b;S.cleared.push(d.id)
let plus=d.hype[b],bonus=b?draw(d.bonus):''
if(end(n)){plus+=+D.stages[n-1].completionHype;S.spent=[];S.posted=false;S.won=levels.every(l=>end(l.id));if(!S.won)S.stage=levels.map(l=>l.id).find(x=>!end(x)&&ready(x))}
S.hype+=plus
let note='+'+plus+' hype'+(w.total?' · −'+cash(w.total):'')+(bonus?' · '+bonus:'')
if(S.won)a[6]=fill("{lead}")+" approved for interrupted sleep. "+S.files.length+"/"+studies.length+" reports filed. "+(b?"The patient guide is clearer than your investor deck.":stories.finish[1])
let title=S.won?stories.finish[0]:d.title
log(title,a[6],w.avatar,'Milestone '+d.id,note)
badge(title,a[6],w.avatar,note)
post=S.badges[0];back='badges'
}


function evidence(d){
let id=d.clues.find(i=>S.files.includes(i))
if(id==null)return ''
return '<aside class="insight"><b>'+studies[id][1]+' ✓</b> '+reportClues[id]+'</aside>'}

function chart(t,vals,max=100){return '<div class="chart">'+t.map((a,j)=>'<div><b>'+a+'</b><span><i style="--w:'+vals[j]*100/max+'%"></i></span><strong>'+vals[j]+'</strong></div>').join('')+'</div>'}
function nextActivity(j){
if(j===2)return -1
if(j===4&&!S.posted)return 14
let pool=rules.rotation[j].filter(x=>x!==13||S.hired<0)
if(j===1&&S.invite&&!S.spent.includes(7))return 11
return pool[S.rot[j]%pool.length]}
function action(){if(founderJob())return padded(h(C.copy.focus)+jobTile(founderJob())+p('Pause the job to free your founder. The board still expects you in two places at once.')+go('inspect'+founderJob().stage,C.copy.manage))
let n=S.stage,id=openStudy(n)
return padded(head(0,'Action',S.games+' played')+B('study'+n,icon(2,38)+'<span class="grow">'+small('Research · '+stageName())+'<b>'+(id<0?'View evidence package':studies[id][1])+'</b>'+small(id<0?'All reports filed':'Correct answer · +'+studies[id][3]+' hype')+'</span><span class="cost">'+(id<0?I('tick'):(S.openFile[id]?'Resume':'Pay '+priceText(id)))+'</span>','panel row researchBtn')+'<div class="activities">'+[1,0,3,4].map(j=>{
let a=nextActivity(j)
return B('cat'+j,'<div class="row">'+icon(j,36)+'<strong>'+((S.active.includes(7)&&!j)||!prices[j]||a===14&&!S.posted?'Free':cash(prices[j]))+'</strong></div><b>'+categories[j]+'</b>'+small(S.delay&&j===3?'Resolve incident':G[a][0]),'activity quick q'+j)}).join('')+'</div>'
+section('Wildcards',tag(S.hand.length+' held'))+(S.hand.length?S.hand.map((n,j)=>B('card'+j,I('cards',24)+'<span class="grow"><b>'+cards[n][0]+'</b>'+small(cards[n][1])+'</span>'+I('chev',18),'panel row wc')).join(''):quips(0,C.copy.intro))+S.active.map(n=>small('Active · '+cards[n][0])).join('')+B('guide','Game settings','link'))}
function beginStudy(n){if(founderJob()){focusStage=founderJob().stage;modal='inspect';return}
let id=openStudy(n);peek=n
if(id===-1||!ready(n)||(end(n)&&!S.openFile[id])){modal='package';return}
let amount=reportPrice(id)
if(S.money<amount){tell('The lab wants money.','Apparently “excellent exposure” isn’t accepted. Pitch an investor from Action to cover '+cash(amount)+'.');return}
if(amount){pay(amount);S.openFile[id]=true;log(studies[id][1]+' commissioned','The report is in. Management would like a conclusion that fits on one slide.',1,'Research','−'+cash(amount))}
paidID=id;shotOrder=shuffle([0,1]);modal='study';hold=true
}
function studyUI(){
let a=studies[paidID]
return h(a[1])+([3,4].includes(paidID)?art(6,'','event studyArt'):r(face([1,8,2][paidID%3],50),'<b class="grow">Report received</b>'+small(cash(+a[2])+' paid'),'labReady'))+p(a[4])+h(a[5])+shotOrder.map(n=>B('read'+n,'<b>'+a[n+6]+'</b>'+I('chev',18),'panel row answer')).join('')+small('Correct answer · +'+a[3]+' hype, an achievement and '+Math.round(rules.discount*100)+'% off this stage. File all reports to cover its last decision.')}
function judge(n){
let a=studies[paidID]
if(!a||S.files.includes(paidID))return
if(n===1){log('The report disagrees',a[8],5,'Research','Try again free');post=S.feed[0];back='feed';modal='misread';wrong=true;return}
S.hype+=+a[3];S.files.push(paidID);S.games++;delete S.openFile[paidID]
let note='+'+a[3]+' hype · Report filed'+(end(+a[0])?' · Archived':' · '+countReports(+a[0])*Math.round(rules.discount*100)+'% off this stage'+(openStudy(+a[0])<0?' · Last decision covered':''))
log(a[1],a[9],1,'Research',note);badge(a[1],a[9],1,note);post=S.badges[0];back='badges';modal='filed';fx=true
}
function packageUI(){
return tag('Research file')+h(stageName(peek))+small(end(peek)?'Stage complete. You can finish a paid report for its achievement and hype.':'Each report takes '+Math.round(rules.discount*100)+'% off paid choices here. File the full set to cover the last decision in this stage.')+studies.map((a,j)=>+a[0]===peek?panel('<b>'+a[1]+'</b>'+p(S.files.includes(j)?a[9]:S.openFile[j]?'Open report · already paid':end(peek)?'Not commissioned':'Upcoming · '+cash(+a[2])),'slim'):'').join('')+(S.openFile[openStudy(peek)]?go('study'+peek,'Resume paid report'):'' )+go('stage'+peek,end(peek)?'View decisions':'View decision')}



const titleGame=()=>r(B('to3',I('back',17)+categories[cat],'more'),tag(G[game][0]),'gamehead')
function quiz(id){
let q=Q[id][g.set[g.at]],isNet=id<2,answers=g.order,done=g.pick!==null
let shot=isNet?art(2,'','event'):id===5&&g.set[g.at]===0?panel(chart(['C17','C17','C17','C28','C28','C28'],[48,50,52,20,50,80])):id===5&&g.set[g.at]===2?panel(chart(['A','B'],[12,7],15)):id===5&&g.set[g.at]===5?panel(chart(['Other','Study'],[4,5],6)):quips(0,['','','Show your math. The fund just hired someone who can divide.','Your market slide has a population larger than the country.','I read your deck. Let’s start much earlier.','You can zoom in on the chart. You can’t zoom out of the question.','The CV is outstanding. We should probably check if it’s true.','Our hiring budget is technically still a number.','Legal would like one day off.','The likes are free. The ads very much weren’t.'][id],[1,1,4,3,2,1,6,0,8,5][id])
let options=answers.map((value,j)=>{
let label=q[isNet?[1,2,4][value]:1+value],title,cl=done?(value===0?'yes':value===g.pick?'no':'fade'):''
if(isNet){let [name,role]=label.split(',');let icon=({Mia:1,Zac:5,Clive:4,Nia:8,Lena:3,'Dr Vale':7,Mo:0,Kit:3,Ned:5,Ana:6,'Dr Lin':2,Jo:1,Vic:5})[name]??[2,6,7][j];title=face(icon,80)+'<b>'+name+'</b>'+small(role)}
else title='<b>'+label+'</b>'+I(done&&value===0?'tick':done?'close':'chev',18)
return B('pick'+value,title,(isNet?'guest g'+j:'panel row answer')+' '+cl,done?'disabled':'')
}).join('')
let right=isNet?q[1].replace(',', ' · '):q[1]
return (done?'':shot)+r(tag(game===11?(g.hit?'Full pitch':'They chose X over you'):'Round '+(g.at+1)+' / 3'),game===11?'<b>'+cash(g.amount)+'</b>':progress(g.at+(done?1:0),3),'questline')+h(q[0])+'<div class="'+(isNet?'guests':'answers')+'">'+options+'</div>'+(done?panel('<b>'+(g.pick===0?'Correct. Your board is visibly surprised.':q[isNet?(g.pick===1?3:5):3])+'</b>'+p('<b>Answer · '+right+'</b>')+p(q.at(-1)),g.pick===0?'rightbox':'wrongbox')+go('next',game===11?'See the verdict':g.at===2?'Get results':'Next question'):isNet?quips(0,['Pick a guest. Read the job title. Everyone here has the same lanyard.','Two correct answers earn a favor. Three get you a meeting with someone who has money.','Last guest. The better coffee is reserved for people with a term sheet.'][g.at]):'')
}
function prepare(id){g.order=shuffle(id<2?[0,1,2]:[0,1]);g.pick=null}
function start(n){
if(founderJob()){focusStage=founderJob().stage;modal='inspect';return}
if(n===11&&(!allowed(S.inv)||S.spent.includes(S.inv))){let best=[7,6,5,4,3,2,1,0].find(j=>allowed(j)&&!S.spent.includes(j));S.inv=best??0}

if(n===13&&S.hired>=0){modal='employee';return}
cat=n<10?Math.floor(n/2):n-10
let free=cat===0&&S.active.includes(7)||n===14&&!S.posted,cost=free?0:prices[cat]
if(S.money<cost){warn('The card declined.','Your bank has a stricter definition of “funded” than your LinkedIn profile. Pitch an investor first.');return}
if(free&&cat===0)use(7)
pay(cost);S.rot[cat]++;game=n;k=5;g={at:0,score:0,pick:null,mis:0,cost};S.counts[n]++
if(n<10){g.set=Array.from({length:3},(_,j)=>(S.idx[n]+j)%Q[n].length);prepare(n)}
if(n===10){g.groups=shuffle([0,1,2,3]);g.target=shuffle([0,1,2,3]);g.hidden=false}
if(n===12){g.files=shuffle([['17','Original study'],['17','Meeting abstract'],['42','Study report'],['42','Follow-up letter']]);g.selected=[]}
if(n===14){g.w=[0,0,0];g.bot=false;g.stream=shuffle([0,1,2,3,4,5]);g.tapped=[]}
if(cost)log(G[n][0],'The founder has left the building. The receipts arrived first.',6,'Activity','−'+cash(cost))
}
function memory(){
let n=g.target[g.at],z=g.pick!==null
return h(g.hidden?'Who can help?':'Learn the name tags')+p(g.hidden?badgePeople[n][2]+' · '+(g.at+1)+' of 3':'Remember who sits where. The conference printer is about to run out of ink.')+'<div class="matrix">'+g.groups.map((j,b)=>{let [name,role,q,id]=badgePeople[j];return B('guess'+j,(g.hidden&&!z?'<div class="mask">'+px(['A','B','C','D'][b],24)+'</div>':face(id,65)+'<b>'+name+'</b>'+small(role)),'panel memo '+(z?(j===n?'yes':j===g.pick?'no':''):''),g.hidden&&!z?'':'disabled')}).join('')+'</div>'+(!g.hidden?go('hide','Flip the badges'):z?panel((n===g.pick?'Found them. They were trying to avoid eye contact.':badgePeople[g.pick][4])+p('Ask '+badgePeople[n][0]+' from '+badgePeople[n][1]+'.'))+go('another',g.at===2?'Reveal result':'Next guest'):'')}
function pitchGame(){
let j=S.inv
if(g.set)return quiz(g.q)
return B('investors',face(ids[j],45)+'<span class="grow"><b>'+short(j)+'</b>'+small(D.investors[j].name.split(' · ')[1]+' · Change investor')+'</span>'+I('chev'),'panel row picker')+art(4,'<span class="bubble">$?</span>','event')+(S.spent.includes(j)?h('That check is spent.')+p('They said “stay in touch.” Their calendar has a different opinion.')+go('investors','Pick a different fund'):h('Catch their attention')+p('Stop in green for '+cash(quote(j))+'. Miss and you get the email offer of '+cash(quote(j,false))+'. Answer a business question correctly to close.')+'<button class="timing" data-a="stop" aria-label="Stop meter"><i></i><b></b></button><div class="ends">'+small('Checking X')+small('Listening')+small('Ghosting')+'</div>'+go('stop','Pitch now','play'))}
function trail(){return h('Four papers. How many groups?')+p('A registry is a list of people. These reports come from two separate registries. Select one report per registry so nobody gets counted twice.')+'<div class="papers">'+g.files.map(([b,c],j)=>B('file'+j,r(tag('File '+(j+1)),I(g.selected.includes(j)?'tick':'book'))+'<b>Registry '+b+'</b>'+small(c),'panel paper '+(g.selected.includes(j)?'selected':''))).join('')+'</div>'+go('check','Check '+g.selected.length+' selected','tick')}
function tweet(){
if(g.bot)return h('Catch three real readers')+p('Tap the people. Ignore the bots who offer to get your paper into a journal by lunchtime.')+progress(g.score,3)+'<div class="matrix swarm">'+g.stream.map((n,j)=>B('tap'+n,(n<3?face([6,7,0][n],52):'<span class="bot">'+I('helix',36)+'</span>')+small(['Doctor','Analyst','Reporter','AutoLike','Bot 9000','Spam AI'][n]),'panel memo '+(g.tapped.includes(n)?'used':''),'style="--lag:-'+(j*.33)+'s" '+(g.tapped.includes(n)?'disabled':''))).join('')+'</div>'
return quips(0,'The lawyer wants three changes. Your sentence has three parts.')+h('Fix the X post')+panel(r(face(S.hero.icon,42),'<b class="grow">Helix Bio</b>'+small('DRAFT'))+'<div class="post">We found '+g.w.map((j,n)=>B('word'+n,wordsNew[n][j],'word '+(j?'fixed':''))).join(' ')+'.</div>'+small('0 replies · 0 reposts · 1 lawyer'))+p('You only have a computer forecast. Tap each phrase to make it accurate, then win real attention.')+go('publish','Post inside game','share')}
function play(){return (game===13&&S.hired>=0?resources():game===13?padded(titleGame())+recruit(0):padded(titleGame()+(game<10?quiz(game):game===10?memory():game===11?pitchGame():game===12?trail():tweet())))}
function finish(){
let success=g.score>=2,good=g.score===3,bonus='',effect='',title='',copy='',icon=[1,4,2,6,8][cat];S.games++
if(game===11){
 let j=S.inv;icon=ids[j];success=g.score===1
 if(success){S.spent.push(j);S.money+=g.amount;S.raised+=g.amount;S.hype+=Number(D.investors[j].closeHype);effect='+'+cash(g.amount)+' · +'+D.investors[j].closeHype+' hype';title=short(j)+' signed';copy=D.investors[j].line}
 else{title=C.copy.pass;copy=g.joke;effect='No check · Try again'}
}else if(game===12){S.issues[0]=false;success=true;title='Four reports. Two groups.';copy='The paper count survived. The patient count has been cut in half. The board would like to discuss your attitude.';effect='Registry issue cleared';bonus=draw(2)}
else if(game===14){success=true;;[title,copy]=stories.marketing;effect=S.posted?'Repeat post · No extra hype':'+'+rules.marketingHype+' hype · Game post';if(!S.posted)S.hype+=rules.marketingHype;S.posted=true}
else{
 title=good?['They remember you','You found the missing zero','Peer review survived','A CV held up','Legal slept through the night'][cat]:success?'Two out of three':'Your badge was upside down'
 copy=good?['A partner asked for your deck. This time they waited for the attachment.','The investor wants to know who built your spreadsheet. Say “me” slowly.','Your team opened the appendix. It contained the entire story.','The reference answered. It wasn’t the candidate doing a voice.','Your announcement has survived contact with the actual results.'][cat]:success?'You got two right. The board minutes say “broad consensus”.':'The intern is now listed as the subject matter expert. You report to her.'
 effect=g.score+' / 3 correct';if(success)bonus=draw([[1,0],[6,5],[2,2],[3,3],[6,4]][cat][good?1:0]);if(game===1&&success){S.issues[1]=false;effect+=' · Clinic checked'}}
if(bonus)effect+=' · Card earned'
if(success)badge(G[game][0],copy,icon,effect)
log(title,copy,icon,G[game][0],effect);last={title,copy,icon,effect,bonus,success,event:S.feed[0]};k=3;modal='recap';fx=success;wrong=!success
}
function cardFace(item){return '<div class="poster">'+face(item.icon,90)+h(item.title)+p(item.txt)+small(item.effect)+'</div>'}
let queue=[],session=crypto.randomUUID?.()||Math.random().toString(36).slice(2),seq=0,flushing=false
function stateView(){return modal||(!S.founded?'create':navNames[k]||'game')}
function trace(action,w={},more={}){
if(!S.prefs[4])return
let d=cur(S.stage)
let entry={session,seq:++seq,run:S.run,at:Date.now(),action,screen:stateView(),stage:w.stage||S.stage,task:w.task??d?.id??'',worker:w.id||'',game:k===5?game:-1,cash:S.money,hype:S.hype,release:C.release||'v1',...more}
if(w.duration)Object.assign(entry,{choice:w.b,cost:w.total,duration:w.duration,risk:w.risk})
queue.push(entry);queue=queue.slice(-1200)
try{localStorage.setItem(key+'-events',JSON.stringify(queue))}catch{}
}
async function flush(){
if(embedded||flushing||!S.prefs[4]||!queue.length)return
let batch=queue.slice(0,40);flushing=true
try{let r=await fetch('/events',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(batch),keepalive:true})
if(r.ok){if(queue.length>batch.length)setTimeout(flush,150);queue=queue.filter(x=>!batch.includes(x));localStorage.setItem(key+'-events',JSON.stringify(queue))}}catch{}finally{flushing=false}}
function doAction(a,el){
if(locked)return
let before=stateView(),money=S.money,hype=S.hype,task=cur(peek)?.id||'',round=g?.at??-1,question=g?.set?.[round]??-1,which=game,screen=k,oldStudy=paidID,investor=S.inv,cv=S.cv,oldStage=S.stage
if(a==='confirm')trace('reset_confirm')
act(a,el)
trace(/^(gender|look)/.test(a)?'edit_appearance':a,{}, {from:before,deltaCash:S.money-money,deltaHype:S.hype-hype,previousStage:oldStage,decision:task,previousGame:screen===5?which:-1,round,question,study:a.startsWith('study')?paidID:oldStudy,investor,cv,correct:/^(read|pick|guess)/.test(a)?!wrong:null})
if(before!==stateView()||a.startsWith('stage')){let info=modal==='assign'||modal==='stage'?{stage:peek,task:cur(peek)?.id||''}:{};trace('view',info)}
}
function sharing(a){
let t='Playing Lab Life — '+post.title+'\n'+post.txt+'\n'+post.effect
let say=s=>{let e=document.querySelector('#notice');if(e)e.textContent=s}
if(a==='xshare'){window.open('https://twitter.com/intent/tweet?text='+encodeURIComponent(t.slice(0,260)),'_blank','noopener,noreferrer');say('X opens a draft. You decide whether to post.');return}
if(navigator.share){navigator.share({text:t}).then(()=>trace('share_return')).catch(()=>say('Share closed.'));return}
if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>say('Copied for sharing.')).catch(()=>say(t))
else say(t)}
function shareTools(){return '<div class="sharebar">'+B('xshare','Share on X','link')+B('share',I('share',17)+(navigator.share?' Share':' Copy text'),'link')+'</div><div role="status" id="notice"></div>'}
function eventChoice(a,num,prev){
if(a.startsWith('gender')){S.hero.gender=num;S.hero.icon=[6,0,1][num]}
else if(a.startsWith('look'))S.hero.icon=num
else if(a.startsWith('pref')){S.prefs[num]=!S.prefs[num];if(num===0)sound=S.prefs[0];if(num===4){if(S.prefs[4])trace('consent');else{queue=[];localStorage.removeItem(key+'-events')}}modal='guide'}
else if(a==='erase'){queue=[];S.prefs[4]=false;localStorage.removeItem(key+'-events');tell('Local playtest queue cleared.','Collection is now off. Previously received server events follow the retention schedule.')}
else if(a==='help'||a==='employee')modal=a
else if(a.startsWith('inspect')){focusStage=num;modal='inspect'}
else if(a.startsWith('assign'))assign(num)
else if(['pause','resume','fix'].includes(a))timing(a)
else if(a.startsWith('result')){let w=S.history.find(x=>x.index===+a.split('x')[1]);post={icon:w.avatar,title:w.choice,txt:fill(decisions[w.index][6]),effect:w.owner+' · '+cash(w.total)+' · '+clock(w.duration)};modal='post'}
else return false
return true}
root.addEventListener('input',e=>{
if(e.target.id==='name')S.hero.name=e.target.value.slice(0,24)
else if(e.target.id==='age')S.hero.age=Math.max(18,Math.min(90,Math.round(Number(e.target.value)||18)))
else return
save()})
root.addEventListener('change',e=>{if(e.target.id==='age')e.target.value=S.hero.age;if(['name','age'].includes(e.target.id))trace('edit_'+e.target.id)})
function boot(){
try{if(S.prefs[4])queue=JSON.parse(localStorage.getItem(key+'-events')||'[]')}catch{}
sound=S.prefs[0];tick(); render();trace('session_start');trace('view');advance()
setInterval(advance,500);setInterval(flush,4500)
document.addEventListener('visibilitychange',()=>{trace(document.hidden?'hidden':'visible');flush();if(!document.hidden)advance()})
window.addEventListener('pagehide',()=>{trace('pagehide');flush()})}

function popup(){
let t=''
if(modal==='setup')t=setupMenu()
if(modal==='profile')t=profile()
if(modal==='guide')t=settings()
if(modal==='assign')t=assignUI()
if(modal==='inspect')t=inspect()
if(modal==='employee')t=h(staff[S.hired][0])+p('Your teammate takes the specialist slot on each decision. A smaller fee covers each job.')+go('decide','See current job')
if(modal==='help')t=h(C.copy.help)+p('Pick a yellow decision at HQ. Select an approach, then compare three routes. Assigning yourself is free for basic work. Pause any job to keep its progress.')+p('Other workers and tools run while you pitch or research. Deadlines keep moving offline. An incident pauses the job until you respond.')+p('A paid research report earns hype and a discount if you read it correctly. Retry for free. Hype falls by one every '+rules.decayHours+' hours. Sharing is optional.')+small('Fictional educational simulation. Progress is saved in this browser when available.')+B('guide',C.copy.settings,'link')

if(modal==='feed'||modal==='badges'){let b=modal==='badges';t=h(b?'Achievements':'Company feed')+(b?S.badges:S.feed).map((x,j)=>eventRow(x,j,b)).join('')}
if(modal==='post')t=cardFace(post)+shareTools()
if(modal==='stage')t=showStage()
if(modal==='person')t=workerDetail()
if(modal==='money')t=money()
if(modal==='investors')t=investors()
if(modal==='card'){let [name,act,txt,id]=cards[S.hand[selected]];post={title:name,txt,icon:id,kind:'Wildcard',effect:act};t=cardFace(post)+go('use','Play this card')+shareTools()}
if(modal==='study')t=studyUI()
if(modal==='package')t=packageUI()
if(modal==='misread')t=cardFace(post)+p(studies[paidID][9])+go('retry','Try again free')+shareTools()
if(modal==='filed')t=cardFace(post)+go('stage'+peek,end(peek)?'View decisions':'Use the evidence')+shareTools()
if(modal==='milestone')t=cardFace(post)+go(S.won?'to0':'decide',S.won?'Back to HQ':'Next · '+stageName())+shareTools()
if(modal==='recap'){post=last.event;t=cardFace(post)+(last.bonus?tag('New · '+last.bonus):'')+go('to3','Back to Action')+shareTools()}

if(modal==='answer'){
let a=game===10?null:Q[game===11?g.q:game][g.set[g.at]],isNet=game===0||game===1
let ok=a?g.pick===0:g.pick===g.target[g.at],right=a?(isNet?a[1].replace(',',', '):a[1]):badgePeople[g.target[g.at]][0]
post={icon:ok?1:5,title:ok?'You’re right. They checked.':'That went well.',txt:a?(ok?a.at(-1):g.joke):(ok?'You found them, despite the conference’s best efforts.':badgePeople[g.pick][4]),effect:'Answer · '+right,kind:G[game][0]}
t=cardFace(post,ok?'Correct':'Incorrect')+(!ok&&a?p(a.at(-1)):'')+go(game===10?'another':'next',game===11?'See the verdict':g.at===2?'See results':'Next question')+shareTools()
}
if(modal==='out'||modal==='warn')t=r(face(modal==='warn'?5:8,58),'<div class="grow">'+h(S.warn[0])+'</div>')+p(S.warn[1])+go('dismiss','Got it','tick')
if(modal==='offer'){let j=S.offer,a=staff[j];t=r(face(j,70),'<div class="grow">'+h(a[0])+small(a[1])+'</div>')+p(a[6])+panel(r(cash(fee(j)),'Retainer')+small('Future tasks cost '+Math.round(workers['hire'+j].cost*100)+'% of the specialist base rate. '+a[4]))+go('hire','Hire · '+cash(fee(j)))+B('dismiss','Keep looking','link')}
if(modal==='reset')t=h('Start over?')+p('Your current company, reports and achievements will be cleared on this device.')+go('confirm','Reset company','reset')+B('dismiss','Keep my company','link')
return '<div class="shade"><div class="sheet" role="dialog" aria-modal="true" aria-label="Game card">'+B('dismiss',I('close'),'tiny x','aria-label="Close dialog"')+t+'</div></div>'}



function use(n){S.active=S.active.filter(j=>n!==j)}
function pay(amount){S.money-=amount;S.spend+=amount}
function warn(a,b){S.warn=[a,b];modal='warn';wrong=true;hold=true}
function tell(a,b){S.warn=[a,b];modal='out';hold=true}
function render(keep=false){sound=S.prefs[0];
if(!S.founded){document.body.className='solo'+(S.prefs[1]?' calm':'')+(S.prefs[2]?' large':'');root.innerHTML='<div class="compare"><div class="unit visible"><div class="device t0">'+onboard()+(modal?popup(0):'')+'</div></div></div>';save();return}
let lastTop=document.querySelector('.scroll')?.scrollTop||0
document.body.className='solo'+(S.prefs[1]?' calm':'')+(S.prefs[2]?' large':'')
root.innerHTML='<div class="compare"><div class="unit visible" data-i="0"><div class="device t0"><div class="under" '+(modal?'inert':'')+'>'+stats()+'<div class="scroll"><div class="body">'+[hq,mapView,resources,action,action,play,action][k](0)+'</div></div>'+nav()+'</div>'+(modal?popup(0):'')+'</div></div></div>'
if(keep)document.querySelector('.scroll').scrollTop=lastTop
if(modal)document.querySelector('.sheet .x').focus({preventScroll:true})
document.querySelector('#announce').textContent=modal||navNames[k]||G[game]?.[0]||''
save();meters()
}
function act(a,el){
if(a==='dismiss'&&modal==='answer')a=game===10?'another':'next'
if(locked)return
if(a==='share'||a==='xshare'){sharing(a);return}
let prev=modal,num=+a.replace(/[^0-9]/g,'');hold=!!modal;fx=wrong=false;modal=''
if(eventChoice(a,num,prev)){}
else if(a==='dismiss'){}
else if(a==='confirm'){let prefs=S.prefs;fresh();S.prefs=prefs;k=0;game=-1;hold=false}
else if(a==='audio'){sound=!sound;modal=prev;ding()}
else if(/^to[0-3]$/.test(a)||a==='action'){k=a==='action'?3:num;hold=false}
else if(a.startsWith('setup')){choosing=num;modal='setup'}
else if(a.startsWith('choose')){if(spentStart()-option(choosing)[1]+option(choosing,num)[1]<=seed)S.setup[choosing]=num}
else if(a==='launch'){launch();fx=true;hold=false}
else if(a.startsWith('cat')){hold=false;if(num===2)beginStudy(S.stage);else start(nextActivity(num))}
else if(a==='decide'||a.startsWith('stage')){
peek=a==='decide'?S.stage:num
if(S.won&&a==='decide'){post=S.badges.find(x=>x.title===stories.finish[0]);back='badges';modal='post'}
else if(running(peek)){focusStage=peek;modal='inspect'}else modal='stage'}
else if(a.startsWith('take'))commitChoice(num)
else if(a.startsWith('study'))beginStudy(num)
else if(a.startsWith('read'))judge(num)
else if(a.startsWith('package')){peek=num;modal='package'}
else if(a==='retry'){shotOrder=shuffle([0,1]);modal='study'}
else if(a.startsWith('person')){who=num;modal='person'}
else if(a.startsWith('play')){hold=false;start(num)}


else if(/^story\d+$|^badge\d+$/.test(a)){let b=a.startsWith('badge');back=b?'badges':'feed';post=(b?S.badges:S.feed)[num];modal='post';if(!b)S.unread=false}
else if(a.startsWith('card')){selected=num;modal='card'}
else if(a==='use'){
let n=S.hand[selected],c=cards[n]
if(S.active.includes(n)||n===0&&(S.invite||S.spent.includes(7))||n===3&&S.hired>=0){tell('Keep that one.','This favor is already active or the booking has closed. Your card stays in the deck.')}
else{S.hand.splice(selected,1);if(n===0){S.inv=7;S.invite=true}
S.hype+=rules.cardHype[n]||0;if(n===5){S.money+=rules.grant;S.raised+=rules.grant}
if([1,2,3,4,7].includes(n))S.active.push(n)
log(c[0],c[2],c[3],'Wildcard',c[1]);tell(c[0],c[1]);fx=true}}

else if(a.startsWith('pick')&&g.pick===null){
let id=game===11?g.q:game,q=Q[id][g.set[g.at]];g.pick=num;modal='answer';S.idx[id]=(g.set[g.at]+1)%Q[id].length
if(num===0){g.score++;ding()}else{wrong=true;g.joke=q[id<2?(num===1?3:5):3];log('You chose '+q[num===1?2:4].split(',')[0],g.joke,cat===0?5:8,G[game][0],'Correct · '+q[1].split(',')[0])}}
else if(a==='next'){if(game===11||g.at===2)finish();else{g.at++;prepare(game);hold=false}}
else if(a==='hide'){g.hidden=true}
else if(a.startsWith('guess')&&g.pick===null){g.pick=num;modal='answer';if(num===g.target[g.at]){g.score++;ding()}else wrong=true}
else if(a==='another'){if(g.at===2)finish();else{g.pick=null;g.at++}}
else if(/^inv\d+$/.test(a)){if(allowed(num)&&!S.spent.includes(num)){S.inv=num;hold=false}}
else if(a==='stop'){
let cur=document.querySelector('.timing b').getBoundingClientRect(),area=document.querySelector('.timing i').getBoundingClientRect(),x=cur.left+cur.width/2
g.hit=x>=area.left&&x<=area.right;g.amount=quote(S.inv,g.hit);g.q=2+(S.counts[11]%2);g.set=[S.idx[g.q]];prepare(g.q);if(!g.hit){wrong=true;log('They opened X','Your pitch lost to a stranger arguing with a graph.',4,'Pitch','Email offer only')}}
else if(a.startsWith('file')){hold=true;g.selected=g.selected.includes(num)?g.selected.filter(j=>j!==num):[...g.selected,num]}
else if(a==='check'){
let c=new Set(g.selected.map(j=>g.files[j][0])).size
if(c!==2||g.selected.length!==2)warn(c<2?'One group has gone missing.':'You cloned a patient list.',c<2?'The other registry also took time out of its day. Choose one report from 17 and one from 42.':'The board likes the bigger number. The people counted twice have questions. Keep one report per registry.')
else finish()}
else if(a==='keep'||a==='pass'){
 if(S.cv>=3)return
 locked=true;ding(a==='keep')
 document.querySelectorAll('.cv').forEach(e=>{e.style.transform='';e.classList.add(a);e.querySelector('.stamp').textContent=a==='keep'?'SAVED':'PASS'})
 setTimeout(()=>{if(a==='keep')S.kept.push(S.cv);S.cv++;locked=false;render()},matchMedia('(prefers-reduced-motion:reduce)').matches?15:240);return
}
else if(a==='restartcv'){S.cv=0;S.kept=[]}
else if(a.startsWith('offer')){S.offer=num;modal='offer'}

else if(a==='hire'&&S.hired===-1&&prev==='offer'){
let j=S.offer,f=fee(j);if(f>S.money)warn('Your offer bounced.','Cash is a surprisingly popular employee benefit. Raise funds first.')
else{S.paid=f;pay(f);S.hired=j;use(3);use(4);k=0;S.games++;log(staff[j][0]+' joined',staff[j][5],j,'Hire','−'+cash(f)+' · Available for development');post=S.feed[0];modal='post';fx=true}}
else if(a.startsWith('word')){g.w[num]^=1;hold=true}
else if(a==='publish'){let j=g.w.indexOf(0);if(j>=0)warn(['A cure? Already?','Which patients?','Put the prescription pad down.'][j],['The only thing cured was your fear of exaggeration. Call it an early signal.','The model is a computer. It does not have a waiting room. Name where the prediction came from.','The approval team would love to hear how you skipped the next eight stages. Say that confirmation is still needed.'][j]);else g.bot=true}
else if(a.startsWith('tap')){hold=true;if(num>=3)warn('Your new follower is software.',['AutoLike engaged with your post and 4,000 competitors in the same second. Look for a human role.','Bot 9000 agrees with you. It also agrees with your correction. Choose a person.','Spam AI offered publication before reading the paper. Try someone with a job title.'][num-3]);else if(!g.tapped.includes(num)){g.tapped.push(num);g.score++;ding();if(g.score===3){finish();hold=false}}}
else if(['reset','feed','badges','guide','money','profile','case','investors'].includes(a)){modal=a;if(a==='feed')S.unread=false}
else return
render(hold||!!modal);if(fx){shower();ding()}if(wrong){ding(0);document.querySelector(modal?'.sheet':'.body').classList.add('shake')}
if(modal==='sleep'&&S.sleepPick>=0){let e=document.querySelector('.sheet');e.scrollTop=e.scrollHeight}
if(!modal&&(a.startsWith('pick')||a.startsWith('guess')))document.querySelector('.scroll').scrollTop=document.querySelector('.scroll').scrollHeight
}
root.addEventListener('click',e=>{let el=e.target.closest('button[data-a]');if(!el){if(e.target.classList.contains('shade'))doAction('dismiss');return}let box=el.closest('.unit');if(box)v=+box.dataset.i;doAction(el.dataset.a,el)})
root.addEventListener('pointerdown',e=>{let card=e.target.closest('.cv');if(!card||locked||e.isPrimary===false)return;v=+card.closest('.unit').dataset.i;card.setPointerCapture(e.pointerId);press={x:e.clientX,card,id:e.pointerId}})
root.addEventListener('pointermove',e=>{if(!press||e.pointerId!==press.id)return;let dx=e.clientX-press.x,el=press.card;el.style.transform='translateX('+dx+'px) rotate('+dx/13+'deg)';el.querySelector('.stamp').textContent=Math.abs(dx)<20?'':dx<0?'PASS':'SAVED'})
;['pointerup','pointercancel'].forEach(evt=>root.addEventListener(evt,e=>{if(!press||e.pointerId!==press.id)return;let dx=e.clientX-press.x;press.card.style.transform='';press.card.querySelector('.stamp').textContent='';press=null;if(evt==='pointerup'&&Math.abs(dx)>48)doAction(dx<0?'pass':'keep')}))
document.addEventListener('keydown',e=>{if(e.key==='Escape')doAction(modal?'dismiss':zoom?'all':'to0');if(!modal&&k===5&&game===13&&S.cv<3&&['ArrowLeft','ArrowRight'].includes(e.key))doAction(e.key==='ArrowRight'?'keep':'pass')})

boot()
setInterval(()=>{if(tick()){save();if(!press&&!locked&&!modal)render(true)}},30000)


}
mount().catch(e=>{console.error(e);document.querySelector('#root').textContent='Could not load this game. Please reload.'})