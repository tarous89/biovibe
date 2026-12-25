// The living room of the two 3D styles. It only draws: it is handed what the game already knows (who is on the team, who works on what, who
// is cheering) and never changes the company. Build: node tools/room3d/build.js → app/room3d.js
import {THREE,M,mesh,G,rot,box,cyl,sph,ico,tor,limb,cabinet,shelf,sofa,chair,laptop,plant,mug,machine,rack,poster,crate,molecule} from './kit.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {actor,isPerson} from './cast.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),rnd=(a,b)=>a+Math.random()*(b-a),ease=(a,b,k)=>a+(b-a)*Math.min(1,k);
// Where work is done, and where somebody with nothing to do may stand. x to the right, z toward the viewer.
const PLACE={bench:{at:[-2,-1.35],face:Math.PI,top:[-2,1.75,-2.1]},desk:{at:[1.7,-1.35],face:Math.PI,top:[1.7,1.65,-2.1]},board:{at:[2.7,.3],face:Math.PI/2,top:[3.3,2.1,.3]},mine:{at:[.2,1.95],face:Math.PI,top:[.2,1.5,1.3]}};
const WHERE={flask:'bench',pill:'bench',scope:'bench',glass:'bench',star:'board',cup:'board',trophy:'board'},SPOTS=[[-.9,-.4],[.9,.2],[-2.3,.9],[2.3,.6],[-.2,-1.3],[-2.6,-.3],[1.2,-.6],[-1.5,.5],[2.6,-1.1],[0,.5]];
const TROPHY=['#f6c22c','#e65f4a','#35a6a3','#2f6fc4','#8062d6','#63b84a','#ff9ec2','#f6c22c','#e65f4a','#35a6a3'];
let R,S,cv,cam,ortho,persp,sun,hemi,lamps=[],left,ceil,sky,style='',night=null,W=0,H=0,last=0,T0=0,opt=null,raf=0,ok=null,yaw=0,pitch=0,drag=null,moved=false;
const cast=new Map(),rings={},fx=[],shelfTop=G([-.35,0,-2.33]);let hands,screen,steam;

export function able(force){
  if(ok!==null)return ok;try{const c=document.createElement('canvas'),g=c.getContext('webgl2')||c.getContext('webgl');if(!g)return ok=false;const d=g.getExtension('WEBGL_debug_renderer_info'),n=d?String(g.getParameter(d.UNMASKED_RENDERER_WEBGL)):'';g.getExtension('WEBGL_lose_context')?.loseContext();return ok=force||!/swiftshader|llvmpipe|software|basic render/i.test(n)}catch(e){return ok=false}
}
function build(){
  cv=document.createElement('canvas');cv.className='room3d';cv.setAttribute('aria-hidden','true');R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'low-power'});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.02;
  S=new THREE.Scene();S.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;hemi=new THREE.HemisphereLight('#fff4e2','#b98d6c',.75);S.add(hemi);
  sun=new THREE.DirectionalLight('#ffe3bd',2.6);sun.position.set(-3.5,8,4.5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-5.5,right:5.5,top:5.5,bottom:-5.5,near:.1,far:30});sun.shadow.radius=4;sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;S.add(sun,sun.target);
  for(const[p,c,i,d]of[[[0,2.3,.2],'#ffb765',14,7],[[2.2,2,1.6],'#ff9d5c',7,5],[[-2.4,1.6,-1.2],'#ffc27a',6,4]]){const l=new THREE.PointLight(c,0,d,1.8);l.position.set(...p);l.userData.i=i;S.add(l);lamps.push(l)}
  // the room
  S.add(box(7.3,.2,5.3,'#8d8882',[0,-.1,0],.02),box(7,.02,5,'floor',[0,.005,0],.005),box(7.3,2.5,.2,'wall',[0,1.25,-2.6],.02),box(.2,2.5,5.3,'wall',[3.6,1.25,0],.02),box(2.6,.012,1.7,'#35a6a3',[-.6,.02,.5],.005));
  left=box(.2,2.5,5.3,'wall',[-3.6,1.25,0],.02);ceil=mesh(new THREE.BoxGeometry(7.3,.12,5.3),new THREE.MeshBasicMaterial({color:'#f4ead8'}),[0,2.56,0]);ceil.castShadow=false;S.add(left,ceil);
  sky=new THREE.MeshStandardMaterial({color:'#bfe6f5',emissive:'#bfe6f5',emissiveIntensity:.55});S.add(box(1.7,1.05,.06,'white',[-.35,1.55,-2.5],.02),mesh(new THREE.PlaneGeometry(1.5,.88),sky,[-.35,1.55,-2.465]),box(.04,.9,.03,'white',[-.35,1.55,-2.46],.01),box(1.5,.04,.03,'white',[-.35,1.55,-2.46],.01));
  // lab bench
  const b=cabinet(1.9,.82,.6,3);b.position.set(-2,0,-2.15);const r=rack(4);r.position.set(-2.55,.82,-2.15);const m=machine(1);m.position.set(-1.6,.82,-2.15);S.add(b,r,m);
  // desk with a computer
  const d=cabinet(1.5,.78,.6,2);d.position.set(1.7,0,-2.15);const lp=laptop();lp.position.set(1.7,.78,-2.1);lp.rotation.y=0;const ch=chair('yel');ch.position.set(1.15,0,-1.2);ch.rotation.y=2.6;S.add(d,lp,ch);
  screen=new THREE.MeshStandardMaterial({color:'#bfe9e2',emissive:'#7fe6d0',emissiveIntensity:0});S.add(rot(mesh(new THREE.PlaneGeometry(.44,.28),screen,[1.7,.965,-2.279]),-.22));
  // coffee, shelf, whiteboard, sofa, plants, boxes
  const cf=cabinet(.8,.82,.55,1);cf.position.set(.35,0,-2.18);const cm=machine(0);cm.scale.setScalar(.7);cm.position.set(.35,.82,-2.2);const mg=mug(.8);mg.position.set(.62,.82,-2.05);S.add(cf,cm,mg,shelfTop,box(1.5,.05,.24,'wood',[-.35,.98,-2.38],.015));
  const wb=G([3.47,0,.3],box(.06,1.1,1.7,'white',[0,1.35,0],.02),box(.08,.06,1.8,'ink',[0,1.93,0],.02),box(.08,.06,1.8,'ink',[0,.78,0],.02));for(let i=0;i<4;i++)wb.add(box(.02,.03,.5+i%2*.4,['coral','tealb','yel','blue'][i],[-.035,1.7-i*.2,-.3+i%2*.2],.008));S.add(wb);
  const so=sofa();so.position.set(-2.95,0,.9);so.rotation.y=Math.PI/2;const p1=plant(1.1);p1.position.set(-3.05,0,-1.9);const p2=plant(.9,1);p2.position.set(3.05,0,1.95);const c1=crate(.5);c1.position.set(2.95,0,-1.9);const c2=crate(.38);c2.position.set(2.9,.4,-1.95);c2.rotation.y=.4;const po=poster(.8,1);po.position.set(1.7,1.75,-2.47);S.add(so,p1,p2,c1,c2,po);
  // the founder's own desk, nearest to the viewer
  const md=G([.2,0,1.3],box(1.7,.07,.8,'wood',[0,.74,0],.02));for(const[x,z]of[[-.78,-.33],[.78,-.33],[-.78,.33],[.78,.33]])md.add(box(.07,.72,.07,'teal2',[x,.36,z],.01));const ml=laptop();ml.scale.setScalar(.72);ml.position.set(-.5,.775,-.1);ml.rotation.y=.3;const mm=mug(.85);mm.position.set(.55,.775,.05);const mo=molecule(.2);mo.position.set(.68,.93,-.24);md.add(ml,mm,mo);S.add(md);
  hands=G([.2,0,1.3]);for(const k of[-1,1])hands.add(sph(.075,'#3b7fd0',[k*.17,.84,.3],[1,.7,1.25]),limb([k*.17,.84,.36],[k*.26,.8,.75],.06,'white'));S.add(hands);
  steam=G([.35,1.3,-2.2]);for(let i=0;i<3;i++)steam.add(sph(.05,M('#ffffff',{transparent:true,opacity:.5}),[0,i*.14,0]));S.add(steam);
  ortho=new THREE.OrthographicCamera(-1,1,1,-1,.1,60);persp=new THREE.PerspectiveCamera(58,1,.05,40);
  for(const[k,c]of[['bench','#35a6a3'],['desk','#f6c22c'],['board','#e65f4a'],['mine','#2f6fc4']]){const g=G(PLACE[k].top,tor(.17,.03,M('#1a2233',{transparent:true,opacity:.22})),mesh(new THREE.TorusGeometry(.17,.045,8,40,.01),M(c,{emissive:c,emissiveIntensity:.5})));g.visible=false;g.userData.p=-1;S.add(g);rings[k]=g}
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false;cv.remove();cancelAnimationFrame(raf);raf=0;document.querySelector('.scene.live3d')?.classList.remove('live3d')});
}
function look(){
  const a=W/H;if(style==='above'){cam=ortho;const s=Math.max(2.75,4.5/a);Object.assign(ortho,{left:-s*a,right:s*a,top:s,bottom:-s});ortho.updateProjectionMatrix();const y=-.62+yaw*.45;ortho.position.set(Math.sin(y)*11,8.2+pitch*2,Math.cos(y)*11);ortho.lookAt(.25,1.9,-.15)}
  else{cam=persp;persp.aspect=a;persp.fov=a>1.4?52:62;persp.updateProjectionMatrix();persp.position.set(.2,1.48,2.35);persp.lookAt(.2+Math.sin(-yaw)*3,.92+pitch*1.2,2.35-Math.cos(yaw)*3)}
  left.visible=ceil.visible=style==='eyes';hands.visible=style==='eyes';
}
function light(){
  hemi.color.set(night?'#7f9bff':'#fff4e2');hemi.groundColor.set(night?'#2a2350':'#b98d6c');hemi.intensity=night?.5:.75;S.environmentIntensity=night?.16:.75;sun.color.set(night?'#8aa6ff':'#ffe3bd');sun.intensity=night?.7:2.6;lamps.forEach(l=>l.intensity=night?l.userData.i:0);sky.color.set(night?'#0d1738':'#bfe6f5');sky.emissive.set(night?'#1c2a66':'#bfe6f5');
}
/* ---------- the people ---------- */
function join(c){
  const g=G(0),poses={};for(const k of isPerson(c.face)?['stand','work','cheer']:['stand']){poses[k]=actor(c.face,k);poses[k].visible=k==='stand';g.add(poses[k])}
  const sp=SPOTS[cast.size%SPOTS.length],a={id:c.id,face:c.face,g,poses,x:sp[0]+rnd(-.2,.2),z:sp[1]+rnd(-.2,.2),tx:sp[0],tz:sp[1],rot:rnd(0,6),next:rnd(1,5),ph:rnd(0,6),poke:0,was:''};g.position.set(a.x,0,a.z);S.add(g);cast.set(c.id,a);return a;
}
const pose=(a,k)=>{k=a.poses[k]?k:'stand';for(const n in a.poses)a.poses[n].visible=n===k};
function burst(x,y,z,n,cols,up=2.6){for(let i=0;i<n;i++){const m=box(.06,.06,.02,cols[i%cols.length],[x,y,z],.005);m.castShadow=false;m.userData={vx:rnd(-1.2,1.2),vy:rnd(up*.5,up),vz:rnd(-1.2,1.2),life:rnd(1,1.8),spin:rnd(-9,9)};S.add(m);fx.push(m)}}
function act(a,c,t,dt,jobs){
  const job=jobs.find(j=>j.ids.includes(a.id)),st=c.mood||(job?'busy':'idle'),mt=c.moodT||0;let speed=1.15,arrived;
  if(st!==a.was){a.was=st;a.t0=t;if(st==='cheer')burst(a.x,1.5,a.z,26,['#f6c22c','#e65f4a','#35a6a3','#ffffff']);if(st==='wall'){a.tx=a.x;a.tz=-2.15}if(st==='spill'&&!a.cup){a.cup=G(0,rot(mug(.7),0,0,1.45),rot(cyl(.02,.02,.01,M('#6b4226',{transparent:true,opacity:.85}),[0,.012,0]),0,0,0));a.cup.children[1].scale.set(1,1,1);S.add(a.cup)}if(st==='idle')a.next=0}
  if(job){const P=PLACE[job.at],k=job.ids.indexOf(a.id);if(st!=='wall'){a.tx=P.at[0]+(k?(k%2?.55:-.55)*Math.ceil(k/2):0)+(job.at==='board'?0:job.shift);a.tz=P.at[1]+(job.at==='board'?(k?(k%2?.6:-.6):0)+job.shift:0);if(job.at==='mine'&&a.id!=='you'){a.tx+=1.1;a.tz-=.5}}a.face0=P.face;if(st==='go')speed=2.6}
  else if(st==='idle'&&(a.next-=dt)<0){const s=SPOTS[Math.floor(rnd(0,SPOTS.length))];a.tx=s[0]+rnd(-.3,.3);a.tz=s[1]+rnd(-.3,.3);a.next=rnd(4,11);a.face0=null}
  if(st==='wall'&&mt>1.2){a.tx=a.x;a.tz=-1.3}
  if(style==='eyes'&&a.id!=='you'&&a.tz>-.2)a.tz=-.2; // nobody stands in front of your nose
  const dx=a.tx-a.x,dz=a.tz-a.z,d=Math.hypot(dx,dz);arrived=d<.06;let y=0,tilt=0,want=a.rot;
  if(!arrived&&st!=='spill'){const s=Math.min(d,(st==='wall'&&mt<1.2?2.8:speed)*dt);a.x+=dx/d*s;a.z+=dz/d*s;want=Math.atan2(dx,dz);if(st==='wall'&&mt>1.2)want+=Math.PI;a.ph+=dt*(speed>2?14:9.5);y=Math.abs(Math.sin(a.ph))*.06;tilt=Math.sin(a.ph)*.07}
  else if(st==='busy'||st==='go'){want=a.face0??want}
  else if(st==='idle'&&a.next>2&&a.next<6)want=Math.atan2(cam.position.x-a.x,cam.position.z-a.z);
  let dr=((want-a.rot+Math.PI*3)%(Math.PI*2))-Math.PI;a.rot+=dr*Math.min(1,dt*8);const head=a.poses.stand.userData.head,work=a.poses.work?.userData.head;let hx=0,hy=0;
  pose(a,'stand');
  if(st==='cheer'){pose(a,'cheer');y=Math.abs(Math.sin(mt*7.5))*.28;a.rot+=dt*3.2;if(a.poses.cheer?.userData.head)a.poses.cheer.userData.head.rotation.x=-.25}
  else if(st==='busy'&&arrived){pose(a,'work');y=Math.sin(t*5+a.ph)*.012;hx=.22+Math.sin(t*2.3+a.ph)*.1;if(work)work.rotation.x=hx}
  else if(st==='spill'){hx=.5;tilt=Math.sin(t*16)*(mt<1.5?.07:.01);if(a.cup){a.cup.position.set(a.x+Math.sin(a.rot+.7)*.45,0,a.z+Math.cos(a.rot+.7)*.45);const k=Math.min(1,mt/2.5);a.cup.children[0].position.y=.07;a.cup.children[1].scale.set(1+k*16,1,1+k*12)}}
  else if(st==='wall'&&mt>1.2){tilt=Math.sin(t*5)*.16;hy=Math.sin(t*5)*.4;if(!a.stars){a.stars=G(0);for(let i=0;i<3;i++)a.stars.add(ico(.06,M('#f6c22c',{emissive:'#f6c22c',emissiveIntensity:.6}),[Math.cos(i*2.09)*.34,0,Math.sin(i*2.09)*.34],0));S.add(a.stars)}a.stars.position.set(a.x,1.78,a.z);a.stars.rotation.y=t*4}
  else if(st==='idle'&&arrived){y=Math.sin(t*1.7+a.ph)*.008;hy=Math.sin(t*.6+a.ph)*.35}
  if(st!=='spill'&&a.cup){S.remove(a.cup);a.cup=null}if(!(st==='wall'&&mt>1.2)&&a.stars){S.remove(a.stars);a.stars=null}
  if(a.poke>0){a.poke-=dt;y+=Math.abs(Math.sin(a.poke*12))*.16}
  if(head){head.rotation.x=ease(head.rotation.x,hx,dt*6);head.rotation.y=ease(head.rotation.y,hy,dt*4)}
  a.g.position.set(a.x,y,a.z);a.g.rotation.set(0,a.rot,tilt);a.g.visible=!(style==='eyes'&&a.id==='you');
}
/* ---------- one picture ---------- */
function frame(ms){
  raf=requestAnimationFrame(frame);if(!opt||document.hidden)return;const el=opt.el();if(!el||!el.offsetParent){last=0;return}const v=opt.view();if(!v){el.classList.remove('live3d');cv.remove();return}if(v.pause){last=0;return}
  if(ms-last<(v.calm?240:30))return;const dt=Math.min(.1,last?(ms-last)/1000:.016),t=ms/1000;last=ms;
  if(cv.parentNode!==el){el.prepend(cv);el.classList.add('live3d');wire(el)}
  const w=el.clientWidth,h=el.clientHeight,pr=Math.min(2,devicePixelRatio||1);if(w!==W||h!==H||v.style!==style){W=w;H=h;style=v.style;R.setPixelRatio(pr);R.setSize(w,h,false);look()}
  if(!drag&&(yaw||pitch)){yaw=ease(yaw,0,dt*2.5);pitch=ease(pitch,0,dt*2.5);if(Math.abs(yaw)<.002)yaw=0;look()}else if(drag)look();
  if(v.night!==night){night=v.night;light()}
  // who is here
  for(const c of v.crew)if(!cast.has(c.id)||cast.get(c.id).face!==c.face){const o=cast.get(c.id);if(o){S.remove(o.g);cast.delete(c.id)}join(c)}
  for(const[id,a]of cast)if(!v.crew.some(c=>c.id===id)){S.remove(a.g);if(a.cup)S.remove(a.cup);if(a.stars)S.remove(a.stars);cast.delete(id)}
  // who works where
  const used={},jobs=v.jobs.map(j=>{const at=j.ids[0]==='you'&&style==='eyes'?'mine':WHERE[j.icon]||'desk',n=used[at]||0;used[at]=n+1;return{...j,at,shift:n*.0}});
  for(const k in rings){const j=jobs.find(j=>j.at===k),g=rings[k];g.visible=!!j&&k!=='mine';if(j){const p=Math.round(j.p*40)/40;if(p!==g.userData.p){g.userData.p=p;g.children[1].geometry.dispose();g.children[1].geometry=new THREE.TorusGeometry(.17,.045,8,40,Math.max(.02,p*6.2832))}g.quaternion.copy(cam.quaternion);g.children[1].rotation.z=1.571;g.position.y=PLACE[k].top[1]+Math.sin(t*2)*.03}}
  screen.emissiveIntensity=used.desk?.5+Math.sin(t*9)*.25:0;steam.children.forEach((s,i)=>{const k=(t*.5+i/3)%1;s.position.y=k*.45;s.material.opacity=used.bench?.5*(1-k):0;s.scale.setScalar(.6+k)});steam.position.set(used.bench?-1.6:.35,used.bench?1.3:1.25,-2.15);
  hands.children.forEach((m,i)=>{if(i%2===0)m.position.y=.84+(used.mine?Math.abs(Math.sin(t*11+i))*.035:0)});
  for(const c of v.crew)act(cast.get(c.id),c,t,dt,jobs);
  // what the company has reached stands on the shelf
  if(shelfTop.userData.n!==v.done.join()){shelfTop.userData.n=v.done.join();shelfTop.clear();v.done.forEach((n,i)=>{const o=G([-.6+i*.15,1.005,-.05],cyl(.045,.055,.03,'wood2',[0,.015,0]),ico(.05,M(TROPHY[n-1]||'#f6c22c',{emissive:TROPHY[n-1],emissiveIntensity:.25}),[0,.085,0],1));shelfTop.add(o)});if(shelfTop.userData.seen&&v.done.length)burst(-.35,1.3,-2.2,18,['#f6c22c','#ffffff']);shelfTop.userData.seen=1}
  for(let i=fx.length;i--;){const m=fx[i],u=m.userData;u.life-=dt;u.vy-=6*dt;m.position.x+=u.vx*dt;m.position.y=Math.max(.03,m.position.y+u.vy*dt);m.position.z+=u.vz*dt;m.rotation.x+=u.spin*dt;m.rotation.z+=u.spin*dt*.7;if(u.life<0){S.remove(m);fx.splice(i,1)}}
  R.render(S,cam);
  // the buttons of the page sit on the figures, so that a tap does what it always did
  const p=V(0,0,0),q=V(0,0,0);for(const b of el.querySelectorAll('.mover[data-id]')){const a=cast.get(b.dataset.id);if(!a)continue;let x,y,hh,z;if(style==='eyes'&&a.id==='you'){x=w/2;y=h-30;hh=30;z=999}else{p.set(a.x,0,a.z).project(cam);q.set(a.x,1.72,a.z).project(cam);x=(p.x+1)/2*w;y=(1-p.y)/2*h;hh=Math.max(30,(q.y-p.y)/2*h);z=Math.round(500-p.z*400)}const s=b.style;s.setProperty('--px',x.toFixed(1)+'px');s.setProperty('--py',y.toFixed(1)+'px');s.setProperty('--ph',hh.toFixed(0)+'px');s.zIndex=z}
}
function wire(el){
  if(el._r3)return;el._r3=1;
  el.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,yaw,pitch};moved=false;const b=e.target.closest?.('.mover[data-id]'),a=b&&cast.get(b.dataset.id);if(a)a.poke=.5});
  el.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)>8)moved=true;if(moved){yaw=Math.max(-.6,Math.min(.6,drag.yaw+dx/el.clientWidth*1.4));pitch=Math.max(-.12,Math.min(.2,drag.pitch+dy/el.clientHeight*.5))}});
  const up=()=>{drag=null};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('pointerleave',up);
  el.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
}
export function start(o){opt=o;if(!R)build();if(!raf)raf=requestAnimationFrame(frame)}
export function stop(){opt=null;cancelAnimationFrame(raf);raf=0;last=0;if(cv){cv.parentNode?.classList.remove('live3d');cv.remove()}}
export const state=()=>({on:!!raf,style,night,cast:[...cast.values()].map(a=>({id:a.id,x:+a.x.toFixed(2),z:+a.z.toFixed(2),was:a.was}))});
