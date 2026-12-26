"""Generate the standalone design review sheet from the scope and balance seed."""
import json,re,sys
from pathlib import Path
here=Path(__file__).parent
config=json.loads((here/'balance.json').read_text())
rows=[]
for line in (here/'REVIEW.md').read_text().splitlines():
    if re.match(r'^\| [1-4][A-D] ·',line):
        cells=[c.strip() for c in line.strip('|').split('|')]
        rows.append([cells[0],cells[1],cells[-1],cells[2] if len(cells)==4 else ''])
assert len(rows)==13
page="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>BioVibe · Review desk</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#142d47;background:#fff8e4;font:16px/1.45 system-ui,sans-serif}
main{max-width:970px;margin:auto;padding:20px}header,.row,nav{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
header{margin-bottom:20px}h1{font-size:clamp(23px,4vw,36px);line-height:1.13;letter-spacing:-1.3px;margin:6px 0}h2{font-size:21px;margin:0 0 10px;line-height:1.25}h3{font-size:16px;margin:15px 0 3px}p{margin:5px 0 10px}
button,input,textarea,select{font:inherit;color:inherit;background:#fffef9;border:2px solid #142d47;border-radius:9px;padding:8px;min-width:0;max-width:100%}button,select{cursor:pointer;min-height:44px;font-weight:700}
button{box-shadow:0 3px 0 #142d47}button:active{translate:0 2px;box-shadow:none}button[aria-pressed=true],#download{background:#ffcf47}
nav{margin:0 0 18px;display:grid;grid-template-columns:repeat(4,1fr)}section{background:#fffefa;border:2px solid #142d47;border-radius:15px;box-shadow:0 4px #142d47;padding:18px;margin:0 0 18px}
.cols{display:grid;grid-template-columns:1.15fr 1fr;gap:18px;align-items:start}.mini{font:bold 12px monospace;letter-spacing:1.3px;text-transform:uppercase}
.note,small{font-size:13px;color:#425870}textarea{width:100%;resize:vertical;min-height:110px}
#steps{display:flex;gap:7px;margin:0 0 19px}#steps button{flex:1}
#step{background:#dcf4f4}#timer{background:#cbf0da}#sheet{background:#fffefa;border-radius:12px;padding:14px}
label{display:block;font-weight:600;margin:10px 0 4px}select{width:100%}#timer b{font:800 30px monospace;letter-spacing:-1px}
input[type=range]{width:100%;accent-color:#142d47;min-height:26px;margin:0;padding:0}
.bar{margin:6px 0 9px;border-radius:6px;height:15px;background:#fffefa;border:2px solid #142d47;overflow:hidden}
#fill{height:100%;background:#ffb848;transition:width .18s}.price{display:grid;grid-template-columns:1fr 106px;align-items:center;gap:10px;border-top:1px solid #cbced4;padding-top:10px;font-size:15px}.price input{width:100%}
#foot{margin:10px 0;font-size:13px}#overview{margin:10px 0 14px}a{color:inherit}button:focus-visible,input:focus-visible{outline:3px solid #3082d4}
@media(max-width:720px){.cols{grid-template-columns:1fr;gap:0}nav{grid-template-columns:1fr 1fr}main{padding:14px}section{padding:14px}header{gap:12px}}
</style>
<main><header><div><span class="mini">BioVibe / v1</span><h1>Review desk</h1><div id="count"></div></div><button id="download">Export notes ↓</button></header>
<nav id="tabs"></nav>
<div class="cols"><div>
<section id="step"><div id="steps"></div><h2 id="title"></h2><p id="demo"></p><small id="edit"></small>
<div id="sheet"><span class="mini">Acceptance test</span><p id="test"></p></div>
<label for="status">Review decision</label><select id="status"><option>Pending</option><option>Keep</option><option>Change</option><option>Defer</option></select>
<label for="notes">Notes for this checkpoint</label><textarea id="notes" placeholder="What should change in the next build?"></textarea>
<div class="row"><small id="saved">Stored locally when available</small><button id="next">Next →</button></div></section>
<section><h2>Leaderboard rules</h2><label for="funds">Simulate a completed run</label>
<select id="funds"><option>Earned cash only</option><option>Purchased cash held, never spent</option><option>Purchased cash spent</option></select><p id="rank"></p>
<small>Only verified, opted-in finishes qualify. Funding a wallet alone keeps both tracks available.</small></section></div>
<div><section id="timer"><h2>What does a better team buy?</h2>
<label for="stage">Stage</label><select id="stage"></select>
<label for="lead">One contract per step</label><select id="lead"></select>
<label for="agents" id="amount"></label><input id="agents" type="range" min="0" max="60" value="0">
<div class="row"><b id="remain"></b><span id="fee"></span></div><div class="bar"><div id="fill"></div></div>
<div id="summary"></div><small id="team"></small></section>
<section><div class="row"><h2>The round at this stage</h2></div>
<label for="hype" id="hypeText"></label><input id="hype" type="range" min="0" max="100" value="55"><div id="round"></div></section>
<section><div class="row"><h2>Rich In-Laws</h2><span class="mini">USD</span></div><small>What each pack gives at the chosen stage.</small><div id="packs"></div></section></div></div>
<div id="foot">Planning sheet only. This file sends nothing, makes no purchases and never updates GitHub. Export notes to keep a portable copy.</div>
</main><script>
const cfg=CONFIG_HERE,rows=ROWS_HERE,$=id=>document.getElementById(id),key='biovibe-review-02',usd=n=>'$'+n.toLocaleString('en-US')
let state={items:rows.map(()=>({status:'Pending',notes:''}))},cursor=0
try{let stored=JSON.parse(localStorage.getItem(key));if(stored?.items?.length===rows.length)state=stored}catch(e){}
function count(){$('count').textContent=state.items.filter(x=>x.status!=='Pending').length+' of '+rows.length+' reviewed'}
function save(){count();try{localStorage.setItem(key,JSON.stringify(state));$('saved').textContent='Saved on this device'}catch(e){$('saved').textContent='Export to keep edits'}}
function button(where,name,active,click){let b=document.createElement('button');b.textContent=name;b.setAttribute('aria-pressed',active);b.onclick=click;$(where).appendChild(b)}
function show(i){cursor=i;let phase=rows[i][0][0];$('tabs').replaceChildren();$('steps').replaceChildren()
;['1 First playable','2 Look and feel','3 Whole game','4 Launch'].forEach((t,j)=>button('tabs',t,phase===t[0],()=>show(rows.findIndex(r=>r[0][0]===t[0]))))
rows.forEach((r,j)=>{if(r[0][0]===phase)button('steps',r[0].slice(0,2),j===i,()=>show(j))})
;['title','demo','test','edit'].forEach((id,j)=>$(id).textContent=(j===3&&rows[i][3]?'Adjust here · ':'')+rows[i][j])
$('status').value=state.items[i].status;$('notes').value=state.items[i].notes;$('next').textContent=i===rows.length-1?'First checkpoint':'Next →';count()}
$('next').onclick=()=>show((cursor+1)%rows.length)
for(let id of ['status','notes'])$(id).oninput=()=>{state.items[cursor][id]=$(id).value;save()}
cfg.stages.forEach(s=>$('stage').add(new Option(s.id+' · '+s.name,s.id)));$('stage').value=7
[['','Nobody'],['solo','Freelancer'],['agent','AI agent'],['firm','Firm'],['house','Big house'],['big','Big ticket']].forEach(([k,v])=>$('lead').add(new Option(v,k)))
function span(s){return s<60?Math.round(s)+' s':s<3600?(s/60).toFixed(s<600?1:0)+' min':(s/3600).toFixed(1)+' h'}
function time(){
let s=cfg.stages.find(x=>x.id==$('stage').value),k=s.id-1,c=cfg.tasks[$('lead').value],n=+$('agents').value,T=cfg.team,solo=s.seconds.reduce((a,b)=>a+b)*T.work[k]
let points=T.founder+n*4.5+(c?c.points[k]:0),f=T.founder/points,rent=T.offices.filter(o=>n>=o.from).pop().lease
$('amount').textContent=n+' employee'+(n===1?'':'s');$('remain').textContent=span(solo*f)
$('fee').textContent=usd(c?c.price[k]*s.seconds.length:0)+' in contracts';$('fill').style.width=f*100+'%'
$('summary').textContent='Whole stage, one job after another. Alone it takes '+span(solo)+'. '+points+' points, a good team has '+T.need[k]+'.'
$('team').textContent='Study cost '+usd(s.studyCost.reduce((a,b)=>a+b))+' in every case. An average team of this size costs about '+usd(Math.round((n*1636+rent)*24))+' a day.'
let h=+$('hype').value,m=s.id===5?cfg.stages[3].round:s.round,score=((s.id-1)*10+h)/2
$('hypeText').textContent='Hype '+h;$('round').textContent=m.name+': '+usd(m.min)+' guaranteed, up to '+usd(m.min+(m.max-m.min)*cfg.investors.share*(cfg.investors.perStage-1))+' with '+cfg.investors.perStage+' investors. Score '+score+(score>=cfg.ipo.level?', high enough to go public.':'.')
$('packs').replaceChildren(...cfg.packages.map(v=>{let d=document.createElement('div');d.className='price';for(const x of [v.name+' · $'+(v.priceMinor/100).toFixed(2),usd(v.cash)]){let e=document.createElement('span');e.textContent=x;d.append(e)}return d}))}
for(let id of ['stage','lead','agents','hype'])$(id).oninput=time
$('funds').onchange=()=>$('rank').textContent=$('funds').selectedIndex===2?'Open only':'Bootstrapped + Open'
$('download').onclick=()=>{let t=['BioVibe v1 review',...rows.map((r,i)=>r[0]+' — '+state.items[i].status+'\\n'+state.items[i].notes)].join('\\n\\n')
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/plain'}));a.download='BioVibe-Notes.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
show(0);time();$('funds').onchange()
</script></html>"""
def embed(x):
    return json.dumps(x,ensure_ascii=False).replace("<","\\u003c")
Path(sys.argv[1] if len(sys.argv)>1 else 'BioVibe-Review.html').write_text(page.replace('CONFIG_HERE',embed(config)).replace('ROWS_HERE',embed(rows)))

