// Pictures of the main screens for store and directory listings, phone and computer, into /tmp/vtl: node tools/play/listing.js
const L=require('./lib.js'),{E}=L;(async()=>{require('fs').mkdirSync('/tmp/vtl',{recursive:true});const srv=await L.files(),browser=await L.chromium.launch();
const mk=async(tag,save,w,h,f)=>{const R=await L.open(srv.url,{browser,w,h,save,tag,context:{deviceScaleFactor:2}});await L.wait(R,900);if(f)await f(R);await R.p.screenshot({path:`/tmp/vtl/${tag}.png`});await R.close();};
const clear=async R=>{for(let i=0;i<12&&await L.where(R)!=='root';i++){await L.click(R,'[data-act=uncard]')||await L.click(R,'#page .x')||await L.click(R,'#page .foot [data-act=close]');await L.wait(R,200);}};
const s=()=>{const s=L.wanted('careful',s=>s.peak>6&&!s.end&&!s.limbo&&!Object.keys(s.jobs).length,true);return s;};
await mk('desk_land',null,1280,720);await mk('land',null,390,800);
await mk('desk_hq',s(),1280,720,clear);await mk('hq',s(),390,800,clear);
await mk('road',s(),390,800,async R=>{await clear(R);await L.click(R,'nav [data-k=roadmap]');await L.wait(R,500);});
await mk('crew',s(),390,800,async R=>{await clear(R);await L.click(R,'nav [data-k=resources]');await L.wait(R,500);});
await mk('decide',L.savedAt(3),390,800,async R=>{await clear(R);await L.click(R,'[data-act=decide]');await L.wait(R,600);});
await mk('decide5',L.savedAt(5),390,800,async R=>{await clear(R);await L.click(R,'[data-act=decide]');await L.wait(R,600);});
await mk('card',s(),390,800);
await browser.close();srv.close();})().catch(e=>{console.error(e);process.exit(1)});
