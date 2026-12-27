import data from '../route-planning/routes.json'
import {actor} from './actor'
import {grid,dist,mix} from './nav'
import {times,soundtrack} from './sound'
const beats=data.beats.map((b,i)=>({...b,t:times[i]}))
const clamp=x=>Math.max(0,Math.min(1,x))
function track(points){
 let len=0,d=points.map((p,i)=>i?len+=dist(p,points[i-1]):0)
 return {len,points,at(k){
 let s=clamp(k)*len,i=1;while(i<d.length-1&&d[i]<s)i++
 return mix(points[i-1],points[i],(s-d[i-1])/(d[i]-d[i-1]||1))
 }}
}
export function play({T,scene,levels,zones,el,cam,ray,pointer,select,paint,view,roof,info,drag,end}){
// Swing the guest toilet leaf outward on its existing hinge for passage.
zones.find(z=>z.name==='客卫一').children.find(c=>c.isGroup&&c.position.x===12&&Math.abs(c.position.z-6.28)<.01).rotation.y=Math.PI
scene.updateMatrixWorld(true)
const nav=grid(T,levels),routes=[]
for(let [id,r] of Object.entries(data.routes)){
 let pts=r.xz.slice(),a=beats.find(b=>b.id===r.depart).t,b=beats.find(b=>b.id===r.arrive).t
 if(['2d','2e'].includes(id))pts=pts.map(([x,z])=>z===7.6667?[4.39,7.62]:[x,z])
 if(id==='2a')b=1.3
 if(id==='2b')b=14.75
 if(id==='2d')b=20.25
 if(id==='2e')b=30
 if(id==='4a')a=94.8
 if(id==='4b')a=108.3
 if(id==='5a')b=186.5
 if(id==='2c'||id==='5a'){pts.pop();pts[pts.length-1]=[8.02,9.1];b--}
 if(id==='4b'){pts.shift();pts[0]=[8.02,9.1];a++}
 if(id==='5d'){pts[1]=[11,13.18];pts.splice(2,0,[6,13.18],[2,12.45]);pts[0]=[10.85,11.75]}
 if(id==='5e'){pts[1]=[10.2,13.93];pts.splice(2,0,[6,13.93],[2,12.55])}
 if(id==='5b'){pts[1]=[11.59,11.6];pts[2]=[11.33,11.2]}
 if(id==='2b'||id==='3a')pts[id==='2b'?pts.length-1:0]=[9.78,9.02]
 if(id==='6b')pts[1]=[5.36,4.55]
 if(id==='4d')pts[1]=[10.38,12.8];if(id==='4c')pts[1]=[10.86,11.75]
 
 if(id==='6c')pts.splice(1,2,[4.9,5.52],[5.85,5.77],[6.75,5.8])
 if(id==='6d')pts=[[5.85,5.15],[6.1,5.12],[6.7,5.13],[6.65,5.35]]
 let line=[]
 for(let i=1;i<pts.length;i++){
 let seg=nav.path(pts[i-1],pts[i])
 if(!seg||track(seg).len>dist(pts[i-1],pts[i])+1.5)throw Error('无法通行 '+id+' / '+i)
 line.push(...(i===1?seg:seg.slice(1)))
 }
 let tr=track(line)
 if(id==='6d'){
 // Let the guide pass on the outside before closing the gap.
 const lead=track(line.slice(0,2)),tail=track(line.slice(1))
 tr.at=k=>k<.25?lead.at(k*4):tail.at((k-.76)/.24)
 }
 if(id==='5d'||id==='5e'){
 let first=track(line.slice(0,2)),rest=track(line.slice(1)),delay=id==='5d'?4.6:7
 tr.at=k=>k*17<1.4?first.at(k*17/1.4):rest.at((k*17-delay)/(17-delay))
 }
 if(id==='5b')beats.find(x=>x.id==='6.1').t=a+(b-a)*track(line.slice(0,-1)).len/tr.len
 if(id==='6a')beats.find(x=>x.id==='6.5').t=a+(b-a)*track(line.slice(0,line.findIndex(p=>p[1]===6.4)+1)).len/tr.len
 routes.push({...tr,id,a,b,n:+r.actor.slice(1)-1})
}
beats.sort((a,b)=>a.t-b.t)
const init=['轮椅','右椅','岛台','门厅','门外','操作台','师入','徒入','丽入']
const cast=[...data.actors,{name:"我",color:"#202521"}].map(({name,color},i)=>{
 let obj=new T.Group,model=new T.Group,tag=document.body.appendChild(document.createElement('i'))
 scene.add(obj);obj.add(model);model.scale.setScalar(.2)
 let pose=actor(model),p={name,obj,model,pose,tag,clock:0,w:0,phase:0,i}
 tag.textContent=name;tag.style.background=color;tag.hidden=true
 function prop(g,x,y,z,c){let m=new T.Mesh(g,new T.MeshStandardMaterial({color:c}));obj.add(m);m.position.set(x,y,z);return m}
 if(!i){
 prop(new T.BoxGeometry(.62,.08,.58),0,.44,0,0x435e60)
 prop(new T.BoxGeometry(.62,.58,.07),0,.7,-.28,0x435e60)
 for(let s of [-1,1])for(let [z,r] of [[-.07,.32],[.32,.09]])prop(new T.TorusGeometry(r,.025,8,42),s*.34,r+.025,z,0x293438).rotation.y=Math.PI/2
 }
 if(i===5)p.cloth=prop(new T.BoxGeometry(.24,.38,.17),.255,.57,.13,0x567c97)
 return p
})
function state(i,time){
 let x=data.nodes[init[i]],walking=false,angle=[2.78,-.82,Math.PI,0,Math.PI,Math.PI,Math.PI,Math.PI,Math.PI][i]
 for(let r of routes)if(r.n===i&&time>=r.a){
 let k=(time-r.a)/(r.b-r.a);x=r.at(k);walking=k<1&&dist(x,r.at(k+.01))>0.00001
 if(walking){let y=r.at(k+.015);angle=Math.atan2(y[0]-x[0],y[1]-x[1])}
 else angle=({'2b':-1.57,'3a':-1.57,'3b':0,'4a':0,'4b':1.57,'5b':-1.57,'6a':1.57,'6b':Math.PI}[r.id]??(time>=206.6?1.57:angle))
 }
 let q=i<2?1:i===4?clamp(time-19.6)-clamp(time-108.3)+clamp(time-185.5):0
 if([3,6,7].includes(i)&&time>=206.6)angle=Math.PI/2
 if(i===4&&q){angle=-Math.PI/2+1.15*clamp(time-98)*clamp(109.3-time);x=mix([8.02,9.1],[8.72,8.83],q*q*(3-2*q))}
 if(i===8&&time>=222.3)angle=1.57
 if(i===2&&time>=196&&time<220.3)angle=time<212.2?1.4:-1.1
 return {x,angle,q,walking}
}
function floor([x,z]){
 if(z>11)return x>10.37&&x<11.63&&z<11.81?0:Math.abs(x-11)<.63?-.22:-.28
 if(x<0)return -.22
 if(z<0)return x>2&&x<12.4&&z<-2?.04:-.3
 return x>4.5&&x<9.5&&z>5.85&&z<10.15?.055:0
}
const player=cast[9],audio=soundtrack(beats),done=new Set()
const stories={
 5:{start:12.25,end:227.3,ids:'039-1 041-1 053-1 055-1 061-1 065-1 065-2 065-3 065-4 065-5 117-4 119-1 119-2'},
 4:{start:0,end:186.5,ids:'031-1 033-1 035-1 047-1 085-1 087-1 091-1 091-2'},
 2:{start:12.25,end:232.3,ids:'039-1 041-1 053-1 055-1 067-1 069-1 071-1 077-1 115-1 117-1 117-2 117-3 117-4 119-1'}
}
for(const s of Object.values(stories)){
 s.ids=s.ids.split(' ').map(k=>'V'+k)
 for(const id of s.ids){
 const c=audio.clips.find(c=>c.id===id)
 if(!c||c.at<s.start||c.at+c.duration>s.end)throw Error(id)
 }
}
const $=s=>document.querySelector(s)
document.body.insertAdjacentHTML('beforeend',screenHTML)
let page='intro',line=0,chosen,t=0,previous,run=false,speed=1,ready=false,trail=[],follow,heading=0
const cover=$('#cover'),footer=$('footer')
footer.innerHTML='<button class="on">暂停</button><button>1×</button><input id="scrub" type="range" min="0" step="0.01" aria-label="剧情与音频进度"><time></time><b></b>'
const [pause,rate]=footer.querySelectorAll('button')
pause.onclick=()=>{audio.unlock();run=!run}
rate.onclick=()=>{speed=speed===8?1:speed*2}
function stage(p){page=p;document.body.dataset.page=p;cover.hidden=['tour','house'].includes(p)}
function intro(){
 stage('intro')
 cover.innerHTML='<div class="verse">'+['欢迎来到解忧馆','在这里你可以依次选择跟随你感兴趣的三名角色体验他们的剧情','最后回答一个问题','或许在体验的过程中你就解决了你自己的忧虑呢？'][line]+'</div><div class="advance"><kbd>E</kbd>　继续</div>'
}
intro()
let offset=[0,0]
let name=''
let generation=0,answer='',dragging=false,jumped=false
const bar=$('#scrub')
const stamp=v=>Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0')
bar.onpointerdown=e=>{
 if(e.button!==0)return
 dragging=true;bar.setPointerCapture(e.pointerId);audio.tick(t,0)
}
bar.onlostpointercapture=()=>{dragging=false}
bar.oninput=()=>{
 if(page!=='tour')return
 const story=stories[chosen]
 previous=t=Math.min(story.end,story.start+Number(bar.value))
 audio.seek();audio.tick(t,0)
 // Recover the last stretch of the guide's route, including stops and reversals.
 const origin=({2:[5.4,4.95],4:[11,13.05],5:[5,1.55]})[chosen]
 let tail=state(chosen,t).x,length=0
 trail=[tail]
 for(let at=t;at>story.start&&length<.8;){
   at=Math.max(story.start,at-.08)
   const x=state(chosen,at).x,d=dist(tail,x)
   if(d>.001){length+=d;trail.unshift(x);tail=x}
 }
 follow=length<.79?origin:trail.shift()
 offset=[0,0];jumped=true
}
function back(){
 generation++;dragging=false;jumped=false;run=false;audio.choose([])
 for(const p of cast)p.tag.hidden=true
 if(page==='intro'){line=Math.max(0,line-1);intro()}
 else if(page==='menu'){line=3;intro()}
 else menu()
}
onkeydown=e=>{
 if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.code==='KeyF'&&!e.repeat&&!e.target.matches('textarea,input:not([type=range]),[contenteditable]')){
   e.preventDefault();back();return
 }

 if(page!=='intro'||e.repeat||e.code!=='KeyE'||getComputedStyle($('.advance')).visibility==='hidden')return
 e.preventDefault();audio.unlock()
 if(++line===4)menu();else intro()
}
audio.ready.then(()=>{ready=true;if(page==='menu')menu()}).catch(e=>{cover.textContent='无法读取定稿音频';console.error(e)})
// Render portraits from the ten independent rigs without touching the house camera.
const portraits=[]
function portraitGallery(){
 const r=new T.WebGLRenderer({alpha:true,antialias:true}),sc=new T.Scene(),c=new T.OrthographicCamera(-3.1,3.1,8.8,-.45,.1,50)
 r.setSize(440,656);c.position.z=18
 sc.add(new T.HemisphereLight(0xffffff,0xbcb0a0,2))
 for(const p of cast){
   p.pose(0,0,0);const m=p.model;m.scale.setScalar(1);m.rotation.y=p.i===9?.25:(p.i%3-1)*-.28
   sc.add(m);r.render(sc,c);portraits.push(r.domElement.toDataURL())
   p.obj.add(m);m.scale.setScalar(.2);m.rotation.y=0
 }
 r.dispose()
}
function menu(){
 stage('menu')
 if(!portraits.length)portraitGallery()
 cover.innerHTML='<div class="book"><section><small>解 忧 馆　 /　你的角色</small><img src="'+portraits[9]+'"><input id="name" autocomplete="off" maxlength="12" placeholder="在这里输入你的名字" aria-label="玩家名字"></section><article><div class="row">选择跟随的人物 <em>'+done.size+' / 3</em></div><div id="cards"></div><div class="note">'+(ready?'可选择小何、黄文章和唐兰英，顺序由你决定。':'正在准备对白…')+'</div></article></div>'
 if(done.size===3){
 const go=$('.note');go.textContent='';const b=go.appendChild(document.createElement('button'));b.textContent='返回问题 →';b.onclick=question
 }
 $('#name').value=name;$('#name').oninput=e=>name=e.target.value
 for(const p of cast.slice(0,9)){
 const b=$('#cards').appendChild(document.createElement('button'))
 b.disabled=!stories[p.i]||(done.has(p.i)&&done.size<3)||!ready
 b.setAttribute('aria-label',p.name)
 b.innerHTML='<img src="'+portraits[p.i]+'"><strong>'+p.name+'</strong><em>'+(done.has(p.i)?'✓ 已体验':stories[p.i]?'跟随 →':'')+'</em>'
 b.onclick=()=>begin(p.i)
 }
}
function question(){
 stage('question')
 cover.innerHTML='<article class="answer"><small>解 忧 馆　 /　最后一个问题</small><h1>宋明明对谁很抱歉？宋明明想对ta说什么？</h1><textarea maxlength="2000" aria-label="你的回答" placeholder="写下你的回答…"></textarea><button>确认回答</button><output></output></article>'
 $('.answer button').onclick=()=>{$("output").textContent=$("textarea").value.trim()?'回答已保留在本页。':'请先写下你的回答。'}
 $('textarea').value=answer
 $('textarea').oninput=e=>{answer=e.target.value;$('output').textContent=''}
 const exit=$('.answer').appendChild(document.createElement('button'))
 exit.textContent='F 返回选角';exit.onclick=back
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function begin(i){
 if(page!=='menu')return
 const token=++generation
 bar.max=(stories[i].end-stories[i].start).toFixed(2);bar.value=0
 chosen=i;audio.unlock();audio.choose(stories[i].ids);audio.mix(cast.map(()=>1))
 player.tag.textContent=name.trim()||'我'
 t=stories[i].start;previous=t-.01;speed=1;run=false
 for(const p of cast){p.tag.hidden=true;p.obj.visible=false;p.phase=0;p.w=0;p.prev=null}
 if(i===4){
 stage('house');view(0);await wait(1600);if(token!==generation)return
 stage('black');cover.innerHTML='';await wait(850);if(token!==generation)return
 }
 view(i===4?1:6)
 if(i===4){levels[0].visible=true;cam.zoom=.66;cam.updateProjectionMatrix()}
 for(const q of zones)if(!q.blackout)q.roomLit.value=.48
 const start=state(i,t).x
 follow=({2:[5.4,4.95],4:[11,13.05],5:[5,1.55]})[i]
 offset=[0,0];trail=[follow,start];heading=0
 stage('tour');run=true
}
function finish(){
 audio.choose([]);run=false;done.add(chosen)
 for(const p of cast)p.tag.hidden=true
 if(done.size===3)question();else menu()
}
// Walk the guide's trail at a short distance, stopping outside occupied seats.
function followGuide(goal,dt){
 if(dist(trail.at(-1),goal)>.035)trail.push(goal)
 let length=dist(follow,trail[0])
 for(let i=1;i<trail.length;i++)length+=dist(trail[i-1],trail[i])
 let budget=Math.min(1.65*dt,length-.79),walk=false
 while(budget>0&&trail.length){
 const next=trail[0],d=dist(follow,next)
 if(d<.001){trail.shift();continue}
 const step=Math.min(d,budget,.05),point=mix(follow,next,step/d)
 if(nav.blocked(point)){
 const detour=nav.path(follow,goal)
 if(!detour||detour.length<2)break
 trail=detour.slice(1);break
 }
 heading=Math.atan2(next[0]-follow[0],next[1]-follow[1])
 follow=point;walk=true;budget-=step
 }
 // Yield only the player when a guide reverses or another actor crosses the trail.
 const people=cast.slice(0,9).filter(p=>p.i<6||t>=83)
 const free=p=>!nav.blocked(p)&&people.every(o=>dist(o.x,p)>.54)
 let target=[0,0]
 if(!free(follow)){
   let best=Infinity
   for(let radius of [.22,.4,.57,.73])for(let k=0;k<16;k++){
     const dx=radius*Math.cos(k*Math.PI/8),dz=radius*Math.sin(k*Math.PI/8)
     const point=[follow[0]+dx,follow[1]+dz]
     const cost=radius+Math.hypot(dx-offset[0],dz-offset[1])*.8
     if(cost<best&&free(point)&&!nav.blocked(mix(follow,point,.5))){target=[dx,dz];best=cost}
   }
 }
 const change=dist(offset,target)
 offset=mix(offset,target,Math.min(1,dt*1.6/(change||1)))
 const actual=[follow[0]+offset[0],follow[1]+offset[1]]
 if(nav.blocked(actual))offset=[0,0]
 return {x:nav.blocked(actual)?follow:actual,angle:walk?heading:Math.atan2(goal[0]-follow[0],goal[1]-follow[1]),walking:walk,q:0}
}
window.review={audio,cast,stories,routes,state,beats,done,get page(){return page},get t(){return t},get chosen(){return chosen}}
return ()=>{
 if(page!=='tour')return page==='house'
 const story=stories[chosen],before=t
 t=Math.min(story.end,audio.tick(t,run&&!dragging?speed:0))
 const dt=Math.max(0,t-before)
 for(const b of beats)if(b.t>previous&&b.t<=t)window.dispatchEvent(new CustomEvent('storybeat',{detail:b}))
 previous=t
 const placed=[]
 for(const p of cast){
 const {i,obj,tag,model}=p
 const {x,q,walking,angle}=p===player?followGuide(cast[chosen].x,jumped?.5:dt):state(i,t)
 p.x=x;p.q=q;p.clock=t
 obj.visible=(i<6||i===9||t>=83)&&(x[1]<0||x[1]>11||x[0]<0?levels[0].visible:levels[1].visible&&!roof.visible)
 tag.hidden=!obj.visible;if(!obj.visible)continue
 if(p.cloth)p.cloth.visible=t>=206.2
 obj.position.set(x[0],floor(x)+q*([.105,.19,0,0,.14][i]||0),x[1]);obj.rotation.y=angle
 model.position.z=.328*Math.sin(q*q*(3-2*q)*Math.PI/2)
 if(jumped){p.prev=null;p.w=+walking;p.phase=t*6.283}
 p.w+=Math.sign(+walking-p.w)*Math.min(Math.abs(+walking-p.w),dt*2.45)
 p.phase=p.w?p.phase+dt*6.283:-1.57
 if(q)p.w=0
 if(p.w||p.prev!==q||p.was!==p.w)p.pose(p.w,q,p.phase)
 p.prev=q;p.was=p.w
 const v=obj.position.clone();v.y+=1.78-.32*q;v.project(cam)
 let left=(1+v.x)*innerWidth/2,top=(1-v.y)*innerHeight/2
 while(placed.some(([a,b])=>Math.abs(left-a)<66&&Math.abs(top-b)<21))top-=22
 placed.push([left,top]);Object.assign(tag.style,{left:left+'px',top:top+'px',outline:i===chosen?'2px solid #ffe39b':''})
 }
 pause.textContent=run?'暂停':'继续';rate.textContent=speed+'×'
 jumped=false
 if(!dragging)bar.value=t-story.start
 $('time').textContent=stamp(t-story.start)+' / '+stamp(story.end-story.start)
 $('footer b').textContent='跟随 · '+cast[chosen].name
 info.textContent='第 '+Math.min(3,done.size+1)+' / 3 段　　F 返回选角 · 拖动进度条快进或回看'
 if(!dragging&&t===story.end){finish();return false}
 return true
}
}
const screenHTML=`<style>
body:not([data-page=tour]) :is(nav,header,aside,footer,span,i){display:none!important}
#cover{position:fixed;inset:0;z-index:20;background:black;color:#fffcf2;font-family:"Songti SC",SimSun,serif}
#cover:not([hidden]){display:grid;place-items:center;overflow:auto}
.verse{animation:appear 1.35s both;text-align:center;max-width:82vw;letter-spacing:.14em;font-size:clamp(22px,2.2vw,42px);line-height:2}
.advance{position:absolute;top:68%;font:14px system-ui;color:#cac5bb;animation:appear .45s 1.4s both}
kbd{border:1px solid #888;border-radius:5px;padding:5px 10px}
@keyframes appear{from{opacity:0;visibility:hidden;filter:blur(6px)}to{opacity:1;visibility:visible;filter:none}}
body[data-page=menu] #cover{background:radial-gradient(ellipse at 22% 40%,#faf1dc,#e8dfcc);color:#2a4139}
.book{width:min(1140px,91vw);display:grid;grid-template-columns:36% 60%;gap:4%;align-items:center;padding:4vh 0}
.book section{text-align:center;border-right:1px solid #bfb498;padding-right:9%}
.book img{display:block;margin:auto;object-fit:contain;filter:drop-shadow(0 7px 6px #39281538)}
section img{width:100%;height:57vh;background:radial-gradient(ellipse,#bdac90,transparent 70%)}
#name{background:transparent;border:none;border-bottom:1px solid #a19574;padding:12px;font:18px SimSun;text-align:center;width:80%;color:inherit}
.row{display:flex;align-items:center;justify-content:space-between;font-size:clamp(22px,2vw,34px);letter-spacing:.08em;margin-bottom:2vh}
em,.note{font:13px system-ui;letter-spacing:.05em}
.note{margin-top:2vh;color:#645940}
#cards{display:grid;grid-template-columns:repeat(3,1fr);gap:1.35vh}
#cards button{display:grid;place-items:center;padding:1vh 0;border-radius:12px;border:1px solid #b79f6a;background:#415e55;color:white;transition:.2s}
#cards button:enabled:hover{background:#294b42;transform:translateY(-3px);box-shadow:0 6px 20px #80653b25}
#cards button:disabled{background:#d9d0bd;border-color:transparent;cursor:default;color:#635f56}
#cards button:disabled img{filter:saturate(.3);opacity:.9}
#cards img{width:100%;height:clamp(60px,15vh,168px)}
#cards strong{font:600 16px SimSun;letter-spacing:.1em}
#cards button:enabled em{color:#f1d8a7}#cards em{color:#785021;height:19px}
.answer{width:min(82vw,740px)}
.answer h1{font-weight:400;line-height:1.7;font-size:clamp(22px,2vw,30px)}
textarea{box-sizing:border-box;display:block;width:100%;height:26vh;padding:20px;border:1px solid #867a66;background:#141412;color:white;font:17px/1.8 system-ui;border-radius:10px}
.answer button{background:#eee4ce;color:#25251f;margin:20px 18px 0 0}
i{position:fixed;transform:translate(-50%,-100%);font:600 12px system-ui;color:white;padding:2px 6px;border-radius:8px;pointer-events:none;white-space:nowrap}
footer{display:flex;align-items:center;gap:12px;padding:5px 12px}#scrub{accent-color:#254638;width:24vw;cursor:pointer;touch-action:none}time{font-variant-numeric:tabular-nums}@media(max-width:640px){footer b{display:none}}
aside,header{pointer-events:none;background:#fffdf6ed;padding:10px 16px;border-radius:12px}
@media(max-width:680px){.book{display:block}.book section{border:0;padding:0;margin-bottom:24px}section img{height:26vh}#cards img{height:11vh}footer{gap:4px}}
</style><main id="cover"></main>`
